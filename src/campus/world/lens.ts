import * as T from "three";
import { release, smooth } from "../../world/kit";
import type { Shot } from "./camera";
import { sunVector } from "./glazing";

const vertexShader = `
  varying vec2 st;
  void main() {
    st = uv;
    gl_Position = vec4(position.xy,0.,1.);
  }
`;

const geometry = `
  uniform sampler2D zbuffer;
  uniform vec2 pixel, clipRange;
  varying vec2 st;
  float distanceAt(vec2 uv) {
    float d = texture2D(zbuffer,uv).x;
    return (clipRange.x*clipRange.y) / mix(clipRange.y,clipRange.x,d);
  }
`;

// Reconstruct the surface in view space, including the tower camera's
// off-axis projection. The shorter derivative avoids crossing silhouettes.
const contacts = geometry + `
  uniform vec4 frustum;
  vec3 point(vec2 uv) {
    return vec3((uv*2.-1.)*frustum.xy+frustum.zw,-1.)*distanceAt(uv);
  }
  vec3 tangent(vec3 at, vec2 stepUV) {
    vec3 a = point(st+stepUV)-at;
    vec3 b = at-point(st-stepUV);
    return abs(a.z)<abs(b.z) ? a : b;
  }
  void main() {
    vec3 at = point(st);
    if (-at.z>.995*clipRange.y) {
      gl_FragColor = vec4(0.);
      return;
    }
    vec3 dx = tangent(at,vec2(pixel.x,0.));
    vec3 dy = tangent(at,vec2(0.,pixel.y));
    vec3 normal = normalize(cross(dx,dy));
    float roll = 6.28319*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    vec2 ray = vec2(cos(roll),sin(roll));
    float reach = clamp(.021/pixel.y,7.,19.);
    float span = -at.z*pixel.y*frustum.y*reach*3.2;
    float obstruction = 0.;
    for (int i=0;i<8;i++) {
      float dist = 1.65 + float(i)*reach*.121;
      vec3 v = point(st+pixel*ray*dist)-at;
      float lengthSq = max(dot(v,v),1.e-12);
      float facing = max(dot(normal,v)*inversesqrt(lengthSq)-.112,0.);
      obstruction += facing * max(1.-lengthSq/(span*span),0.);
      ray = mat2(-.73737,.67549,-.67549,-.73737)*ray;
    }
    gl_FragColor = vec4(min(obstruction*.26,.64),0.,0.,1.);
  }
`;

// Quarter-resolution soft-knee highlights and separable blur. These passes
// operate on linear radiance before the single output transform.
const highlights = `
  uniform sampler2D frameA; varying vec2 st;
  void main(){vec3 c=texture2D(frameA,st).rgb;
    float y=max(c.r,max(c.g,c.b)); float knee=smoothstep(1.05,2.45,y);
    gl_FragColor=vec4(c*knee,1.);}
`;
const blur = `
  uniform sampler2D blurInput; uniform vec2 blurStep; varying vec2 st;
  void main(){vec3 c=texture2D(blurInput,st).rgb*.227027;
    c+=.316216*(texture2D(blurInput,st+blurStep*1.384615).rgb+texture2D(blurInput,st-blurStep*1.384615).rgb);
    c+=.070270*(texture2D(blurInput,st+blurStep*3.230769).rgb+texture2D(blurInput,st-blurStep*3.230769).rgb);
    gl_FragColor=vec4(c,1.);}
`;
const finish = geometry + `
  uniform sampler2D frameA, frameB, ambient, bloom;
  uniform float bloomWeight, motionAmount, shaftWeight;
  uniform vec2 sunUV;
  uniform float blend, iris, exposure, focusDistance, aperture, contactWeight;
  float lightness(vec3 c) {
    float y = dot(c,vec3(.2126,.7152,.0722));
    return sqrt(max(y,0.)/(1.+max(y,0.)));
  }
  // Use compressed luminance to find edges and linear radiance to filter
  // them. Very bright metal will otherwise bleed into the adjacent normals.
  vec3 antialias(vec2 uv,vec3 base) {
    float l = lightness(texture2D(frameA,uv-vec2(pixel.x,0.)).rgb);
    float r = lightness(texture2D(frameA,uv+vec2(pixel.x,0.)).rgb);
    float d = lightness(texture2D(frameA,uv-vec2(0.,pixel.y)).rgb);
    float u = lightness(texture2D(frameA,uv+vec2(0.,pixel.y)).rgb);
    float m = lightness(base);
    float lo = min(m,min(min(l,r),min(d,u)));
    float hi = max(m,max(max(l,r),max(d,u)));
    float range = hi-lo;
    float limit = max(.032,hi*.095);
    if (range<limit) return base;
    vec2 slope = vec2(u-d,l-r);
    vec2 tangent = pixel*slope/max(.022,max(abs(slope.x),abs(slope.y)));
    vec3 pair = .5*(texture2D(frameA,uv+tangent*.69).rgb+texture2D(frameA,uv-tangent*.69).rgb);
    vec3 across = .5*(texture2D(frameA,uv+.34*pixel).rgb+texture2D(frameA,uv-.34*pixel).rgb);
    vec3 edge = mix(across,pair,.54*smoothstep(.03,.16,length(slope)));
    return mix(base,edge,.74*smoothstep(limit,limit*3.,range));
  }
  // Circle of confusion from the current camera's focus plane. A distant
  // sample may soften a foreground edge, never the other way around.
  vec3 lensAt(vec2 uv,vec3 base) {
    if (aperture<.1) return antialias(uv,base);
    float z = distanceAt(uv);
    float coc = min(aperture*abs(1.-focusDistance/z),5.2);
    if (coc<.61) return antialias(uv,base);
    vec3 light = base;
    float count = 1.;
    vec2 ray = vec2(.39,-.92);
    for(int i=0;i<9;i++) {
      vec2 sampleUV = uv + pixel*ray*coc*sqrt((float(i)+.72)/9.);
      float weight = smoothstep(.79,.99,distanceAt(sampleUV)/z);
      light += texture2D(frameA,sampleUV).rgb*weight;
      count += weight;
      ray = mat2(-.73737,.67549,-.67549,-.73737)*ray;
    }
    return mix(base,light/count,smoothstep(.61,1.35,coc));
  }
  // Depth-limited short radial motion sampling. Never smear the UI or
  // cause a trail from a previous shot, and preserve hard silhouettes.
  vec3 travel(vec2 uv,vec3 base){
    if(abs(motionAmount)<.025) return base;
    vec2 ray=normalize(uv-.5+vec2(.0001))*pixel*motionAmount;
    float d=distanceAt(uv);vec3 sum=base*3.;float weight=3.;
    for(int i=1;i<=3;i++){
      vec2 q=clamp(uv-ray*float(i)*.52,vec2(0.),vec2(1.));
      float k=1.-smoothstep(.035,.14,abs(distanceAt(q)-d)/max(d,.01));
      sum+=texture2D(frameA,q).rgb*k;weight+=k;
    }return mix(base,sum/weight,.56);
  }
  // Short screen-space light shaft approximation, not a full volumetric
  // simulation. Near geometry occludes the scattering toward the bright sky.
  vec3 inscatter(vec2 uv){
    if(shaftWeight<.001) return vec3(0.);
    vec2 stepRay=(sunUV-uv)*.085;vec2 q=uv;float scattered=0.;float decay=1.;
    for(int i=0;i<10;i++){
      q+=stepRay;
      float farSide=smoothstep(32.,145.,distanceAt(clamp(q,vec2(0.),vec2(1.))));
      float l=dot(texture2D(frameA,clamp(q,vec2(0.),vec2(1.))).rgb,vec3(.2126,.7152,.0722));
      scattered+=farSide*smoothstep(.7,2.1,l)*decay;decay*=.84;
    }
    return vec3(1.,.71,.45)*scattered*.075*shaftWeight*exp(-1.7*length(sunUV-uv));
  }
  void main() {
    vec2 xy = st-.5;
    vec3 scene = lensAt(st,travel(st,texture2D(frameA,st).rgb));
    if (contactWeight>0.) {
      vec2 k = pixel*1.27;
      vec2 h = vec2(k.x,-k.y);
      float ao = .25*(texture2D(ambient,st+k).r + texture2D(ambient,st-k).r
                    + texture2D(ambient,st+h).r + texture2D(ambient,st-h).r);
      scene *= 1.-ao*contactWeight;
    }
    if (blend>0.) {
      float edge = mix(st.y,length(xy)*1.41421,iris);
      float pct = smoothstep(edge-.29,edge+.29,1.58*blend-.29);
      scene = mix(scene,texture2D(frameB,st).rgb,pct);
    }
    scene += texture2D(bloom,st).rgb*bloomWeight + inscatter(st);
    // Native AgX keeps the horizon and specular highlights on a common
    // shoulder. Apply the output transfer function and dither only once.
    gl_FragColor = vec4(max(scene,vec3(0.))*exposure*(1.-.255*dot(xy,xy)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor.rgb += (grain-.5)*.0052;
  }
`;

export function optics(renderer: T.WebGLRenderer) {
  const hdr = renderer.extensions.has("EXT_color_buffer_float") ||
    renderer.extensions.has("EXT_color_buffer_half_float");
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const depthTexture = new T.DepthTexture(1,1,T.UnsignedIntType);
  const gl=renderer.getContext() as WebGL2RenderingContext;
  const colorSamples=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES) as Int32Array);
  const depthSamples=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES) as Int32Array);
  const msaa=colorSamples.filter(n=>n>=2&&n<=4&&depthSamples.includes(n)).sort((a,b)=>a-b)[0]??0;
  const primary = new T.WebGLRenderTarget(1,1,{ type,depthTexture });
  const secondary = new T.WebGLRenderTarget(1,1,{ type });
  const ambient = new T.WebGLRenderTarget(1,1,{ format:T.RedFormat,depthBuffer:false });
  const bright=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false});
  const blurTemp=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false});
  const values = {
    frameA:{value:primary.texture},frameB:{value:secondary.texture},ambient:{value:ambient.texture},
    zbuffer:{value:depthTexture},clipRange:{value:new T.Vector2()},pixel:{value:new T.Vector2(1,1)},
    frustum:{value:new T.Vector4()},blend:{value:0},iris:{value:0},exposure:{value:1},
    focusDistance:{value:1},aperture:{value:0},contactWeight:{value:0},
    bloom:{value:bright.texture},bloomWeight:{value:0},blurInput:{value:bright.texture},
    blurStep:{value:new T.Vector2()},motionAmount:{value:0},shaftWeight:{value:0},sunUV:{value:new T.Vector2()},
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
  const shading = pass(contacts);
  const output = pass(finish);
  const extract = pass(highlights); const soften = pass(blur);
  const sun=new T.Vector3(); const forward=new T.Vector3();

  return {
    primary,secondary,
    resize(w: number,h: number) {
      if (primary.width===w && primary.height===h) return;
      primary.samples=w>=1100?msaa:0;
      primary.setSize(w,h);
      secondary.setSize(w,h);
      ambient.setSize(Math.max(1,Math.ceil(w/2)),Math.max(1,Math.ceil(h/2)));
      bright.setSize(Math.max(1,Math.ceil(w/4)),Math.max(1,Math.ceil(h/4)));
      blurTemp.setSize(bright.width,bright.height);
      values.pixel.value.set(1/w,1/h);
    },
    paint({p,motion=0}: Shot,camera: T.PerspectiveCamera,mix: number) {
      const range = (a:number,b:number,c:number,d:number) => smooth(a,b,p)*(1-smooth(c,d,p));
      const street = range(-1.4,-1.1,-.89,-.62);
      const atrium = range(1.2,1.56,2.13,2.71);
      const desk = range(1.84,2.17,2.41,2.9);
      const screen = range(2.43,2.89,3.05,3.34);
      const rack = range(4.6,5.64,6.89,7.19);
      const traces = range(7.51,7.75,8.39,8.55);
      const lattice = range(8.76,8.94,9.42,9.6);
      const light = range(4.21,4.79,6.79,7.22);
      const m = camera.projectionMatrix.elements;
      values.frustum.value.set(1/m[0],1/m[5],m[8]/m[0],m[9]/m[5]);
      values.clipRange.value.set(camera.near,camera.far);
      values.focusDistance.value = camera.focus;
      values.aperture.value = Math.min(1.22,primary.height/920)*
        (1.36*street+1.89*desk+3.64*rack+3.4*traces+3.9*lattice);
      values.blend.value = mix;
      values.iris.value = p>8 ? 1:0;
      values.exposure.value = 1.37-.10*atrium+.24*light+.24*screen-.17*smooth(9.33,9.91,p);
      const contact = .66*range(-4.5,-4,-3.71,-3.33)+.83*range(-2.26,-1.86,.62,1.32)
        +.76*range(1.42,1.61,2.48,2.96)+.92*range(3.4,3.67,7,7.31)
        +.87*range(7.51,7.71,8.43,8.67)+.48*lattice;
      values.contactWeight.value = contact>.01 ? contact : 0;
      const intro=range(-3.57,-3.28,-2.42,-1.9);
      const movement=intro+range(-1.96,-1.67,-1.38,-1.08)+range(-.6,-.35,.73,1.22)+range(3.4,3.6,4.22,4.6);
      values.motionAmount.value=mix===0?1.6*motion*Math.min(1,movement):0;
      camera.getWorldDirection(forward);
      sun.copy(sunVector).multiplyScalar(800).add(camera.position).project(camera);
      values.sunUV.value.set(.5+.5*sun.x,.5+.5*sun.y);
      const visibleSun=forward.dot(sunVector)>.15 && Math.abs(sun.x)<1.35 && Math.abs(sun.y)<1.35;
      values.shaftWeight.value=visibleSun?.31*intro:0;
      // No bloom on the AX screen or on the illustrative atomic details.
      values.bloomWeight.value=hdr && mix===0 ? .046*intro+.065*atrium+.092*rack+.052*traces : 0;
      if(values.bloomWeight.value>0){
        renderer.setRenderTarget(bright);renderer.render(extract,lens);
        values.blurInput.value=bright.texture;values.blurStep.value.set(1/bright.width,0);
        renderer.setRenderTarget(blurTemp);renderer.render(soften,lens);
        values.blurInput.value=blurTemp.texture;values.blurStep.value.set(0,1/bright.height);
        renderer.setRenderTarget(bright);renderer.render(soften,lens);
      }
      if (values.contactWeight.value>0) {
        renderer.setRenderTarget(ambient);
        renderer.render(shading,lens);
      }
      renderer.setRenderTarget(null);
      renderer.render(output,lens);
    },
    async warm() {
      renderer.setRenderTarget(ambient);
      const first = renderer.compileAsync(shading,lens);
      renderer.setRenderTarget(null);
      await Promise.all([first,renderer.compileAsync(output,lens),renderer.compileAsync(extract,lens),renderer.compileAsync(soften,lens)]);
    },
    dispose() {
      primary.dispose();
      secondary.dispose();
      ambient.dispose();
      bright.dispose();blurTemp.dispose();
      release(extract);release(soften);
      release(shading);
      release(output);
    },
  };
}
