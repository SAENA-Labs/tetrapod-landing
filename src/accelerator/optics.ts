import * as T from "three";
import { release } from "../world/kit";

// HDR strip lights with different widths and colour temperatures produce
// broad highlights in the aluminium and narrow lines in the polished lid.
export function lightTent() {
  const w=512,h=256;
  const data=new Uint16Array(w*h*4);
  const panel=(v:number,extent:number,edge:number)=>{
    const t=T.MathUtils.clamp((extent-Math.abs(v))/edge+.5,0,1);
    return t*t*(3-2*t);
  };
  for(let j=0;j<h;j++){
    const y=j/h-.5;
    for(let i=0;i<w;i++){
      const x=i/w;
      const a=panel(x-.193,.138,.057)*panel(y-.205,.105,.059)*4.7;
      const b=panel(x-.792,.067,.017)*panel(y-.082,.278,.036)*2.8;
      const c=panel(x-.459,.017,.008)*panel(y-.127,.288,.047)*6.4;
      const rim=panel(x-.646,.211,.026)*panel(y-.323,.021,.019)*4.1;
      const ambient=.035+.139*Math.max(0,y+.17);
      const k=4*(j*w+i);
      data[k]=T.DataUtils.toHalfFloat(ambient+a+b*.67+c+rim*.83);
      data[k+1]=T.DataUtils.toHalfFloat(ambient+a*.934+b*.76+c*.58+rim*.76);
      data[k+2]=T.DataUtils.toHalfFloat(ambient+a*.859+b+c*.32+rim);
      data[k+3]=T.DataUtils.toHalfFloat(1);
    }
  }
  const texture=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.mapping=T.EquirectangularReflectionMapping;
  texture.needsUpdate=true;
  return texture;
}

export function lens(renderer:T.WebGLRenderer) {
  const hdr=renderer.extensions.has("EXT_color_buffer_float");
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
  const capture=new T.WebGLRenderTarget(1,1,{depthTexture:depth,
    type:hdr ? T.HalfFloatType:T.UnsignedByteType,stencilBuffer:false});
  const view=new T.Scene();
  const flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={
    source:{value:capture.texture},range:{value:depth},pixel:{value:new T.Vector2()},
    focus:{value:1},clip:{value:new T.Vector2()},macro:{value:0},
  };
  const filter=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D source,range;
      uniform vec2 clip,pixel;
      uniform float focus,macro;
      float distanceAt(vec2 p){
        float d=texture2D(range,p).r;
        return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
      }
      void main(){
        float depth=distanceAt(st);
        float defocus=abs(focus/depth-1.);
        float blur=smoothstep(.055,.53,defocus);
        float radius=mix(.59,3.8+macro*2.3,blur);
        vec2 uv=st-.5;
        vec3 center=texture2D(source,st).rgb;
        vec3 color=center*2.;
        float weight=2.;
        vec3 shine=vec3(0.);
        float contact=0.;
        vec2 dir=vec2(1.,0.);
        for(int i=0;i<12;i++) {
          dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
          float r=sqrt((float(i)+.5)/12.);
          vec2 tap=st+dir*r*pixel*radius;
          vec3 c=texture2D(source,tap).rgb;
          float dz=(depth-distanceAt(tap))/focus;
          float amount=1.-.91*smoothstep(.006,.05,abs(dz))*(1.-blur);
          color+=c*amount;
          weight+=amount;
          vec2 nearby=st+dir*r*pixel*(7.+8.*macro);
          vec3 light=texture2D(source,nearby).rgb;
          shine+=max(light-vec3(.94),vec3(0.))*(1.-r*.74);
          float gap=(depth-distanceAt(nearby))/focus;
          contact+=smoothstep(.002,.013,gap)*(1.-smoothstep(.025,.1,gap));
        }
        color/=weight;
        color*=1.-.065*contact;
        color+=shine*.021;
        color*=1.-.58*dot(uv,uv);
        color=color*(2.51*color+.03)/(color*(2.43*color+.59)+.14);
        gl_FragColor=vec4(clamp(color,0.,1.),1.);
        #include <colorspace_fragment>
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        gl_FragColor.rgb+=(grain-.5)*.008;
      }
    `,
  });
  view.add(new T.Mesh(new T.PlaneGeometry(2,2),filter));
  return {
    resize(w:number,h:number){
      capture.setSize(w,h);
      uniforms.pixel.value.set(1/w,1/h);
    },
    expose(scene:T.Scene,camera:T.PerspectiveCamera,distance:number,macro:number){
      uniforms.clip.value.set(camera.near,camera.far);
      uniforms.focus.value=distance;
      uniforms.macro.value=macro;
      renderer.setRenderTarget(capture);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(view,flat);
    },
    dispose(){
      capture.dispose();
      release(view);
    },
  };
}
