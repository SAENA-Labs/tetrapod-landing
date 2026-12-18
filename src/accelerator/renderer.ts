import * as T from "three";
import { attach, grain, lerp, release, smooth } from "../world/kit";
import { curve } from "../campus/world/camera";
import { cardAssembly, dieScale, dieSurface } from "./board";
import { cellCenter, pattern } from "./die";
import { lens, lightTent } from "./optics";

export type AcceleratorFrame = {
  progress:number;
  time:number;
  input:number;
  reducedMotion?:boolean;
};

// Frame height and minimum width are interpolated in log space. A wheel
// reversal changes neither the selected hardware nor the focus distance.
function span(...keys:[number,number][]) {
  const size=curve(...keys.map(([p,v]):[number,number]=>[p,Math.log(v)]));
  return (p:number)=>Math.exp(size(p));
}
const height=span([0,4.31],[.17,6.32],[.34,3.33],[.5,1.94],[.67,1.01],
  [.738,.292],[.786,.176],[.84,.15],[.93,.069],[1,.056]);
const width=span([0,7.71],[.17,8.24],[.34,5.75],[.5,2.46],[.67,1.086],
  [.738,.312],[.786,.224],[.84,.168],[.93,.091],[1,.063]);
const elevation=curve([0,73],[.17,26],[.34,52],[.50,65],[.593,76],[.67,68],
  [.748,15],[.785,16],[.84,39],[.919,63],[1,54]);
const yaw=curve([0,-.27],[.17,-.56],[.34,-.48],[.5,.29],[.652,.203],
  [.736,-.031],[.786,.062],[.842,.458],[.931,-.39],[1,-.213]);
const tallYaw=curve([0,-.878],[.17,-.317],[.34,.63],[.5,0]);
const roll=curve([0,.092],[.17,-.048],[.34,.061],[.5,0],[.63,-.108],
  [.747,.018],[.84,-.061],[.93,.035],[1,0]);
const centerY=curve([0,.223],[.17,.756],[.34,.082],[.5,.215],
  [.64,dieSurface+.006],[.84,dieSurface+.004],[1,dieSurface+.00297]);
const focusX=curve([0,-.135],[.17,-.036],[.34,.072],[.5,0],[.65,0],
  [.78,.0019],[.84,cellCenter*dieScale],[1,cellCenter*dieScale]);
const focusZ=curve([0,0],[.32,.021],[.5,0],[.651,0],[.734,.124],
  [.79,.037],[.84,0],[1,0]);
const angle=curve([0,31],[.17,36],[.34,33],[.5,34],[.67,36],[.764,51],[.84,39],[1,32]);

function backdrop(scene:T.Scene){
  const surface=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}
    `,
    fragmentShader:`
      varying vec2 v;
      void main() {
        vec2 d=v-vec2(.39,.567);
        vec3 c=mix(vec3(.005,.006,.011),vec3(.039,.041,.06),exp(-dot(d,d)*8.7));
        c+=vec3(.021,.013,.009)*exp(-dot(v-vec2(.25,.67),v-vec2(.25,.67))*16.);
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const screen=attach(scene,new T.Mesh(new T.PlaneGeometry(2,2),surface));
  screen.frustumCulled=false;
  screen.renderOrder=-1;
}

// This viewer owns neither scroll nor an animation clock. The surrounding
// Atlas can seek to a still, pause the scene or change the sample directly.
export function createAccelerator(canvas:HTMLCanvasElement){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:"high-performance"});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(36,1,.01,45);
  const optics=lens(renderer);
  const studio=lightTent();
  const grainMap=grain();
  grainMap.repeat.set(3.1,56);
  scene.environment=studio;
  scene.environmentIntensity=.88;
  backdrop(scene);
  const hardware=cardAssembly(scene,grainMap);
  const silicon=pattern(scene);
  const key=attach(scene,new T.DirectionalLight(0xfff0db,2.73),[-2.87,5.61,2.4]);
  const rim=attach(scene,new T.DirectionalLight(0xbac8ff,1.79),[.64,1.94,-3.46]);
  attach(scene,new T.HemisphereLight(0xd3dcff,0x775d61,.56));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  key.castShadow=true;
  key.shadow.mapSize.set(1536,1536);
  key.shadow.normalBias=.0013;
  key.shadow.bias=-.00031;
  const frustum=key.shadow.camera;
  frustum.left=frustum.bottom=-3.75;
  frustum.right=frustum.top=3.75;
  frustum.near=.2;
  frustum.far=14;
  frustum.updateProjectionMatrix();

  const target=new T.Vector3();
  let aspect=1;
  let disposed=false;
  let last:AcceleratorFrame|undefined;
  let artwork:T.Texture|undefined;

  function render(frame:AcceleratorFrame) {
    if(disposed) return;
    last=frame;
    const p=T.MathUtils.clamp(frame.progress,0,1);
    const t=frame.reducedMotion ? 0:frame.time;
    const x=T.MathUtils.clamp(Math.round(frame.input),0,7);
    const portrait=1-smooth(.53,1.34,aspect);
    const macro=smooth(.53,.75,p);
    const quiet=smooth(.83,1,p);
    const breathing=Math.sin(t*.311)*.014*(1.-quiet);
    const h=Math.max(height(p),width(p)/Math.max(.28,aspect));
    const fov=angle(p)+portrait*3;
    const radius=h/(2*Math.tan(fov*Math.PI/360));
    const pitch=elevation(p)*Math.PI/180;
    const rotation=yaw(p)+tallYaw(p)*portrait+breathing;
    target.set(focusX(p),centerY(p),focusZ(p));
    camera.position.setFromSphericalCoords(radius,Math.PI/2-pitch,rotation).add(target);
    camera.lookAt(target);
    camera.rotateZ(roll(p)+portrait*.39*(1-smooth(.02,.18,p)));
    camera.fov=fov;
    camera.near=radius*.017;
    camera.far=Math.max(radius*9,1.9);
    camera.setViewOffset(aspect,1,0,.044+.027*portrait,aspect,1);
    scene.environmentRotation.y=.16+.42*p+breathing;
    rim.intensity=1.79-.71*macro;
    key.intensity=2.73-.43*macro;
    key.shadow.autoUpdate=p<.731;
    hardware.update(p,t);
    silicon.update(p,t,x);
    optics.expose(scene,camera,radius,macro);
  }

  // Geometry and circuit remain available if the optional micrograph
  // cannot load. Redraw a paused view once anisotropic mipmaps arrive.
  new T.TextureLoader().load("/accelerator/silicon.webp",map=>{
    if(disposed){map.dispose();return;}
    artwork=map;
    map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    silicon.artwork(map);
    if(last) render(last);
  });

  return {
    resize(width:number,height:number,dpr=1) {
      if(disposed || width<=0 || height<=0) return;
      aspect=width/height;
      const limit=width<800 ? 1_048_576 : 2_073_600;
      const scale=Math.min(2,Math.max(.5,dpr),Math.sqrt(limit/(width*height)));
      const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
      renderer.setSize(w,h,false);
      optics.resize(w,h);
    },
    render,
    dispose() {
      if(disposed) return;
      disposed=true;
      last=undefined;
      release(scene);
      key.shadow.dispose();
      artwork?.dispose();
      hardware.dispose();
      grainMap.dispose();
      studio.dispose();
      optics.dispose();
      renderer.dispose();
    },
  };
}
