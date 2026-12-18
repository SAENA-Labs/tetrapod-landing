import * as T from "three";
import { release, smooth } from "../../world/kit";
import type { Shot } from "./camera";
import { sunVector } from "./district";

const vertexShader = `
  varying vec2 st;
  void main() {
    st = uv;
    gl_Position = vec4(position.xy,0.,1.);
  }
`;

// The two scale changes with no physical aperture are composed in scene
// linear light: a floor slab passing the lens and a crystal in the channel.
const mixScenes = `
  uniform sampler2D frameA, frameB;
  uniform float blend, iris;
  uniform vec2 pixel;
  varying vec2 st;
  vec3 frameAt(vec2 uv) {
    vec3 a = texture2D(frameA,uv).rgb;
    if (blend<=0.) return a;
    vec2 ray = uv-.5;
    float radius = length(ray)*1.41421;
    float edge = mix(uv.y,radius,iris);
    float travel = 1.52*blend-.26;
    float pct = smoothstep(edge-.26,edge+.26,travel);
    vec3 b = texture2D(frameB,uv).rgb;
    float passing = 4.*pct*(1.-pct);
    vec3 spill = mix(vec3(.013,.003,.029),vec3(.122,.096,.171),iris);
    return mix(a,b,pct)*(1.-passing*.38)+spill*passing;
  }
`;

const gather = mixScenes + `
  vec3 bright(vec2 uv) {
    vec3 c = frameAt(uv);
    return min(c,vec3(4.8))*smoothstep(.45,1.74,max(c.r,max(c.g,c.b)));
  }
  void main() {
    vec2 r = pixel*1.57;
    vec3 c = bright(st)*.28;
    c += .18*(bright(st+r)+bright(st-r)+bright(st+vec2(r.x,-r.y))+bright(st+vec2(-r.x,r.y)));
    gl_FragColor=vec4(c,1.);
  }
`;

const resolve = mixScenes + `
  uniform sampler2D spill;
  uniform vec2 sun;
  uniform float strength, atmosphere, exposure, bloom;
  float lightness(vec3 c) { return dot(c,vec3(.27,.61,.12)); }
  vec3 antialias(vec2 uv) {
    vec3 base = frameAt(uv);
    if (blend>0.) return base;
    float l = lightness(texture2D(frameA,uv-vec2(pixel.x,0.)).rgb);
    float r = lightness(texture2D(frameA,uv+vec2(pixel.x,0.)).rgb);
    float d = lightness(texture2D(frameA,uv-vec2(0.,pixel.y)).rgb);
    float u = lightness(texture2D(frameA,uv+vec2(0.,pixel.y)).rgb);
    vec2 slope = vec2(u-d,l-r);
    float steepness = max(abs(slope.x),abs(slope.y));
    vec2 tangent = pixel*slope/max(.023,steepness);
    float mixIn = .52*smoothstep(.049,.34,steepness);
    vec3 sides = texture2D(frameA,uv+tangent*.72).rgb+texture2D(frameA,uv-tangent*.72).rgb;
    return mix(base,.5*sides,mixIn);
  }
  vec3 diffuseGlow(vec2 uv) {
    vec2 w = pixel*8.;
    vec3 flare = .22*texture2D(spill,uv).rgb;
    flare += .115*(texture2D(spill,uv+vec2(w.x,0.)).rgb+texture2D(spill,uv-vec2(w.x,0.)).rgb
       +texture2D(spill,uv+vec2(0.,w.y)).rgb+texture2D(spill,uv-vec2(0.,w.y)).rgb);
    vec2 a = w*vec2(2.36,1.43);
    vec2 b = w*vec2(-2.36,1.43);
    flare += .08*(texture2D(spill,uv+a).rgb+texture2D(spill,uv-a).rgb
       +texture2D(spill,uv+b).rgb+texture2D(spill,uv-b).rgb);
    return flare;
  }
  void main(){
    vec2 xy = st-.5;
    vec3 scene = antialias(st);
    vec3 spillLight = diffuseGlow(st)*bloom;
    vec2 toLight = (sun-st)*vec2(pixel.y/pixel.x,1.);
    float aperture = dot(toLight,toLight);
    float flare = strength * (exp(-aperture*9.)*.164+exp(-aperture*107.)*.45);
    vec3 haze = atmosphere*mix(vec3(.131,.087,.087),vec3(.039,.038,.068),st.y);
    scene += spillLight + haze + vec3(.952,.463,.19)*flare;
    scene *= exposure * (1.-.59*dot(xy,xy));
    vec3 color = scene*(2.51*scene+.03)/(scene*(2.43*scene+.59)+.14);
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor=vec4(clamp(color,0.,1.),1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (grain-.5)*.0071;
  }
`;

export function optics(renderer: T.WebGLRenderer) {
  const hdr = renderer.extensions.has("EXT_color_buffer_float") ||
    renderer.extensions.has("EXT_color_buffer_half_float");
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const primary = new T.WebGLRenderTarget(1,1,{ type });
  const secondary = new T.WebGLRenderTarget(1,1,{ type });
  const glow = new T.WebGLRenderTarget(1,1,{ type,depthBuffer:false });
  const values = {
    frameA:{value:primary.texture},frameB:{value:secondary.texture},spill:{value:glow.texture},
    pixel:{value:new T.Vector2()},sun:{value:new T.Vector2()},
    blend:{value:0},iris:{value:0},exposure:{value:1},bloom:{value:0},atmosphere:{value:0},strength:{value:0},
  };
  const lens = new T.OrthographicCamera(-1,1,1,-1,0,1);
  const sheet = new T.PlaneGeometry(2,2);
  const pass = (fragmentShader: string) => {
    const stage = new T.Scene();
    const surface = new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:values,depthTest:false,depthWrite:false,
    });
    const quad = new T.Mesh(sheet,surface);
    quad.frustumCulled = false;
    stage.add(quad);
    return stage;
  };
  const pool = pass(gather);
  const finish = pass(resolve);
  const light = new T.Vector3();
  const eye = new T.Vector3();

  return {
    primary,secondary,
    resize(w: number,h: number) {
      if (primary.width===w && primary.height===h) return;
      primary.setSize(w,h);
      secondary.setSize(w,h);
      glow.setSize(Math.max(1,Math.ceil(w/4)),Math.max(1,Math.ceil(h/4)));
      values.pixel.value.set(1/w,1/h);
    },
    paint({p}: Shot,camera: T.PerspectiveCamera,mix: number) {
      const sunrise = smooth(-3.89,-3.487,p)*(1-smooth(-3.44,-2.28,p));
      const street = smooth(-.82,-.21,p)*(1-smooth(.34,.92,p));
      const city = smooth(-3.62,-3.08,p)*(1-smooth(-2.61,-1.62,p));
      const screen = smooth(2.24,2.92,p)*(1-smooth(3.04,3.31,p));
      const dark = smooth(4.29,4.92,p)*(1-smooth(6.16,6.79,p));
      const atom = smooth(9.31,9.92,p);
      values.blend.value = mix;
      values.iris.value = p>8 ? 1:0;
      values.atmosphere.value = .52*city;
      values.exposure.value = 1.03+.237*dark+.14*screen-.082*sunrise-.159*atom;
      values.bloom.value = .182+.25*sunrise+.147*dark-.143*screen-.086*atom;
      values.strength.value = 0;
      if (sunrise+street>0 && camera.getWorldDirection(eye).dot(sunVector)>.45) {
        light.copy(camera.position).addScaledVector(sunVector,43).project(camera);
        values.sun.value.set(light.x*.5+.5,light.y*.5+.5);
        values.strength.value = .72*sunrise+.43*street;
      }
      renderer.setRenderTarget(glow);
      renderer.render(pool,lens);
      renderer.setRenderTarget(null);
      renderer.render(finish,lens);
    },
    async warm() {
      renderer.setRenderTarget(glow);
      const first = renderer.compileAsync(pool,lens);
      renderer.setRenderTarget(null);
      await Promise.all([first,renderer.compileAsync(finish,lens)]);
    },
    dispose() {
      primary.dispose();
      secondary.dispose();
      glow.dispose();
      release(pool);
      release(finish);
    },
  };
}
