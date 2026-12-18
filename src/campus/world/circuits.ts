import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, box, glow, lamp, lerp, repeat, smooth } from "../../world/kit";
import { aim, curve, type Shot } from "./camera";

// Stylized cross section for the change of scale, deliberately independent
// of any manufacturer's layer count, dimensions, or actual routing.
function interconnect(scene: T.Scene, copper: T.Material, gold: T.Material) {
  const lanes = 17;
  const levels = 10;
  const pitch = 2.24;
  const step = 2.48;
  const depth = 27.4;
  const slab = new T.MeshPhysicalMaterial({
    color:0x9faebb,roughness:.16,metalness:.47,transparent:true,
    opacity:.17,depthWrite:false,
  });
  const traces = new RoundedBoxGeometry(.822,.222,depth,1,.074);
  repeat(scene,traces,copper,lanes*levels,(obj,i) => {
    obj.position.set((i%lanes-8)*pitch,(Math.floor(i/lanes)-4.5)*step,-depth/2);
  });
  repeat(scene,new T.BoxGeometry(38,.244,depth),slab,levels,(part,i) => {
    part.position.set(0,(i-4.5)*step + (i<5 ? -.233:.233),-depth/2);
  });
  repeat(scene,new RoundedBoxGeometry(38,.163,.71,1,.048),copper,levels*8,(obj,i) => {
    obj.position.set(0,(i%levels-4.5)*step + (i%levels<5 ? -.185:.185),-1-3.52*Math.floor(i/levels));
  });
  const count = (lanes-1)*(levels-1)*8;
  const register = (part: T.Object3D, i: number, h=0) => {
    const row = Math.floor(i/(lanes-1));
    part.position.set(((i%(lanes-1))-7.5)*pitch,((row%(levels-1))-4)*step+h,
      -1-3.52*Math.floor(row/(levels-1)));
  };
  repeat(scene,new T.CylinderGeometry(.17,.17,step,14),copper,count,register);
  repeat(scene,new T.CylinderGeometry(.278,.26,.145,14),gold,count*2,(part,i)=>{
    register(part, i%count, i<count ? 1.105:-1.105);
  });
  repeat(scene,new T.CylinderGeometry(.213,.213,.065,14),copper,count*2,(part,i)=>{
    register(part,i%count,i<count ? .994:-.994);
  });
  // Edge routes turn across the channel. Their raised radius catches
  // grazing highlights even when the camera is nearly parallel.
  const radius = new T.CatmullRomCurve3([
    new T.Vector3(0,0,0),new T.Vector3(0,0,-2.71),
    new T.Vector3(.16,0,-3.16),new T.Vector3(.68,0,-3.39),
    new T.Vector3(2.79,0,-3.43),new T.Vector3(3.11,0,-3.78),
    new T.Vector3(3.15,0,-6.48),
  ]);
  repeat(scene,new T.TubeGeometry(radius,31,.082,8),gold,54,(obj,i) => {
    obj.position.set((i%6-3)*5.32,(Math.floor(i/6)-4.5)*step,-.27);
  });
}

function gateProfile(inner: number, outer: number, high: number, roof: number) {
  const q = .092, r = .038;
  const shape = new T.Shape();
  shape.moveTo(-outer,0);
  shape.lineTo(-outer,roof-q);
  shape.quadraticCurveTo(-outer,roof,-outer+q,roof);
  shape.lineTo(outer-q,roof);
  shape.quadraticCurveTo(outer,roof,outer,roof-q);
  shape.lineTo(outer,0);
  shape.lineTo(inner,0);
  shape.lineTo(inner,high-r);
  shape.quadraticCurveTo(inner,high,inner-r,high);
  shape.lineTo(-inner+r,high);
  shape.quadraticCurveTo(-inner,high,-inner,high-r);
  shape.lineTo(-inner,0);
  shape.closePath();
  return new T.ExtrudeGeometry(shape,{
    depth:.617,curveSegments:4,bevelEnabled:true,bevelThickness:.017,bevelSize:.011,bevelSegments:2,
  });
}

function channels(scene: T.Scene, gold: T.Material, copper: T.Material, grain: T.Texture) {
  const gate = alloy(0x615d67,.37,.85);
  const oxide = alloy(0xbfaabe,.28,.52);
  const silicon = alloy(0xc7c0d1,.41,.67);
  silicon.roughnessMap = gate.roughnessMap = grain;
  const polymer = alloy(0x393245,.35,.71);
  const floor = -1.24;
  const lane = 1.296;
  const steps = 10;
  const width = 13;
  box(scene,polymer,[27,.63,29],[0,floor-.315,-41.5],.067);
  repeat(scene,new RoundedBoxGeometry(.281,.613,24.7,2,.049),silicon,width,(part,i) => {
    part.position.set((i-6)*lane,floor+.298,-39.6);
  });
  const place = (part: T.Object3D, i: number) => {
    part.position.set((i%width-6)*lane,floor,-29.47-2.48*Math.floor(i/width));
  };
  repeat(scene,gateProfile(.21,.397,.686,.846),gate,steps*width,place);
  repeat(scene,gateProfile(.149,.185,.625,.662),oxide,steps*width,place);
  repeat(scene,new RoundedBoxGeometry(.683,.212,.31,1,.042),gold,steps*(width-1),(part,i)=>{
    part.position.set((i%(width-1)-5.5)*lane,floor+.328,-29.21-2.48*Math.floor(i/(width-1)));
  });
  repeat(scene,new T.CylinderGeometry(.133,.147,1.8,18),gold,(width-1)*steps,(part,i)=>{
    part.position.set((i%(width-1)-5.5)*lane,floor+1.265,-29.21-2.48*Math.floor(i/(width-1)));
  });
  repeat(scene,new RoundedBoxGeometry(22,.17,.52,1,.045),copper,steps,(part,i)=>{
    part.position.set(0,floor+2.136,-29.21-i*2.48);
  });
  repeat(scene,new RoundedBoxGeometry(.408,.491,.236,1,.05),copper,width*steps,(part,i)=>{
    place(part,i);
    part.position.y+=.23;
    part.position.z-=1.036;
  });
}

const distance = curve([7.36,16.7],[7.55,5],[7.765,-8.47],[8,-20.72],
  [8.21,-26.97],[8.39,-31.2],[8.53,-32.787],[8.68,-33.494],[8.79,-33.87]);
const offset = curve([7.36,-1.14],[7.61,.24],[7.91,-.238],[8.15,-.194],[8.364,.287],
  [8.58,-.034],[8.76,0]);
const height = curve([7.36,1.42],[7.59,.172],[7.86,-.12],[8.12,-.146],
  [8.31,.098],[8.47,-.261],[8.64,-.558],[8.79,-.593]);
const tilt = curve([7.36,0],[7.755,.153],[8.18,-.065],[8.45,.013],[8.693,0]);

export function siliconPaths(scene: T.Scene, grain: T.Texture) {
  const copper = alloy(0xe48c5e,.342,.868);
  const gold = alloy(0xffc97a,.293,.842);
  copper.roughnessMap = gold.roughnessMap = grain;
  interconnect(scene,copper,gold);
  channels(scene,gold,copper,grain);
  scene.background = new T.Color(0x171628);
  scene.fog = new T.FogExp2(0x27243d,.031);
  attach(scene,new T.HemisphereLight(0xf7e8fe,0x6084ab,1.43));
  attach(scene,new T.DirectionalLight(0xffcb9c,3.14),[-4,6,1]);
  attach(scene,new T.DirectionalLight(0xbcaaff,2.4),[3,2,-3]);
  const key = attach(scene,new T.PointLight(0xffcea5,4.71,9,2));
  const edge = attach(scene,new T.PointLight(0xae9dff,4.13,6.7,2));
  const spark = attach(scene,new T.Group());
  const trail = lamp(0xffd8aa,5.7);
  box(spark,trail,[.054,.016,.26],[0,0,0]);
  glow(spark,[0,.012,0],.87,.25,0xff9459,1.71);
  return (camera: T.PerspectiveCamera, rack: T.PerspectiveCamera, die: T.Vector3, frame: Shot) => {
    const { p,x,y,aspect,t } = frame;
    // The camera first inherits the PCB's local positive-Z view, then
    // follows the conductors continuously down to a single channel.
    const handoff = smooth(7.365,7.61,p);
    const ready = smooth(8.073,8.62,p);
    const z = lerp((rack.position.x-die.x)*1024,distance(p),handoff);
    const dx = lerp((die.z-rack.position.z)*1024,offset(p)+x*lerp(.132,.053,ready),handoff);
    const dy = lerp((rack.position.y-die.y)*1024,height(p)-y*lerp(.085,.033,ready),handoff);
    const fov = lerp(rack.fov,lerp(63,41,ready)+(1-smooth(.47,1.57,aspect))*19,handoff);
    const focus = smooth(8.13,8.54,p);
    const lookY = lerp(0,lerp(-.042,-.599,smooth(8.05,8.57,p)),handoff);
    const lookZ = lerp(0,lerp(z-6.83,-34.192,focus),handoff);
    aim(camera,aspect,[dx,dy,z],[0,lookY,lookZ],fov,0,tilt(p));
    key.position.set(-.76,.77,z-1.04);
    edge.position.set(.75,.26,z-4.64);
    const finish = smooth(8.35,8.64,p);
    key.intensity = lerp(5.91,.86,finish);
    edge.intensity = lerp(4.13,.79,finish);
    spark.position.set(.047,-1.118,-(t*3.51 % 26));
  };
}
