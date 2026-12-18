import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, box, lerp, repeat, smooth } from "../../world/kit";
import { aim, curve, type Shot } from "./camera";

import { logicField } from "./logic";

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
  const gate = alloy(0x70747a,.476,.816);
  const oxide = alloy(0xb4bab5,.39,.5);
  const silicon = alloy(0x969f9d,.54,.635);
  silicon.roughnessMap = gate.roughnessMap = grain;
  const polymer = alloy(0x343738,.51,.56);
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
  // Thin conformal films follow the gate wall. Side spacers and raised
  // contacts leave the fin visible all the way to the last macro frame.
  repeat(scene,gateProfile(.21,.397,.686,.846),gate,steps*width,place);
  const barrier = alloy(0x997850,.41,.8);
  repeat(scene,gateProfile(.187,.207,.664,.684),barrier,steps*width,place);
  repeat(scene,new RoundedBoxGeometry(.081,.701,.572,1,.025),oxide,steps*width*2,(part,i)=>{
    place(part,i%(steps*width));
    part.position.x+=i<steps*width ? -.449:.449;
    part.position.y+=.359;
    part.position.z+=.308;
  });
  repeat(scene,new T.BoxGeometry(.597,.021,.023),barrier,steps*width*3,(part,i)=>{
    place(part,i%(steps*width));
    part.position.y+=.866;
    part.position.z+=.136+Math.floor(i/(steps*width))*.176;
  });
  repeat(scene,gateProfile(.149,.185,.625,.662),oxide,steps*width,place);
  repeat(scene,new RoundedBoxGeometry(.683,.212,.31,1,.042),gold,steps*(width-1),(part,i)=>{
    part.position.set((i%(width-1)-5.5)*lane,floor+.328,-29.21-2.48*Math.floor(i/(width-1)));
  });
  repeat(scene,new T.CylinderGeometry(.09,.113,1.8,18),gate,(width-1)*steps,(part,i)=>{
    part.position.set((i%(width-1)-5.5)*lane,floor+1.265,-29.21-2.48*Math.floor(i/(width-1)));
  });
  repeat(scene,new T.CylinderGeometry(.172,.148,.103,16),gold,(width-1)*steps*2,(part,i)=>{
    const j = i%((width-1)*steps);
    part.position.set((j%(width-1)-5.5)*lane,floor+(i===j ? .478:1.993),-29.21-2.48*Math.floor(j/(width-1)));
  });
  repeat(scene,new RoundedBoxGeometry(22,.17,.52,1,.045),copper,steps,(part,i)=>{
    part.position.set(0,floor+2.136,-29.21-i*2.48);
  });
  repeat(scene,new RoundedBoxGeometry(.408,.491,.236,1,.05),copper,width*steps,(part,i)=>{
    place(part,i);
    part.position.y+=.23;
    part.position.z-=1.036;
  });
  const channel = alloy(0xcca66e,.382,.618);
  channel.emissive.set(0xffca61);
  box(scene,channel,[.147,.015,.614],[0,floor+.611,-34.12],.004);
  return (p:number) => {
    channel.emissiveIntensity = .079+1.29*smooth(8.31,8.557,p);
  };
}

const distance = curve([7.36,16.7],[7.55,5.9],[7.765,-7.1],[8,-19.86],
  [8.21,-26.97],[8.39,-31.2],[8.53,-32.787],[8.68,-33.494],[8.79,-33.76]);
const offset = curve([7.36,-3.44],[7.61,-2.38],[7.91,1.04],[8.15,-.194],[8.364,.287],
  [8.58,-.034],[8.76,0]);
const height = curve([7.36,9.42],[7.59,6.17],[7.86,1.59],[8.09,.11],
  [8.31,.098],[8.47,-.261],[8.64,-.558],[8.79,-.593]);
const tilt = curve([7.36,0],[7.755,.079],[8.18,-.051],[8.45,.013],[8.693,0]);

export function siliconPaths(scene: T.Scene, grain: T.Texture) {
  const copper = alloy(0xc08a63,.489,.873);
  const gold = alloy(0xd6ad63,.44,.879);
  copper.roughnessMap = gold.roughnessMap = grain;
  const field = logicField(scene,copper,gold);
  const gate = channels(scene,gold,copper,grain);
  scene.background = new T.Color(0x101114);
  scene.fog = new T.FogExp2(0x1c1e21,.027);
  attach(scene,new T.HemisphereLight(0xe5e9ed,0x9d8c7a,.78));
  attach(scene,new T.DirectionalLight(0xffe3bf,2.16),[-4,6,1]);
  attach(scene,new T.DirectionalLight(0xe4efff,1.78),[3,2,-3]);
  const key = attach(scene,new T.PointLight(0xffe8c1,4.1,9,2));
  const edge = attach(scene,new T.PointLight(0xddeaff,2.9,6.7,2));
  return (camera: T.PerspectiveCamera, rack: T.PerspectiveCamera, die: T.Vector3, frame: Shot) => {
    const { p,x,y,aspect } = frame;
    // The camera first inherits the PCB's local positive-Z view, then
    // follows the conductors continuously down to a single channel.
    const handoff = smooth(7.365,7.61,p);
    const ready = smooth(8.073,8.62,p);
    const z = lerp((rack.position.x-die.x)*1024,distance(p),handoff);
    const dx = lerp((die.z-rack.position.z)*1024,offset(p)+x*lerp(.132,.053,ready),handoff);
    const dy = lerp((rack.position.y-die.y)*1024,height(p)-y*lerp(.085,.033,ready),handoff);
    const fov = lerp(rack.fov,lerp(63,41,ready)+(1-smooth(.47,1.57,aspect))*19,handoff);
    const focus = smooth(8.13,8.54,p);
    const skim = smooth(7.82,8.15,p);
    const lookY = lerp(0,lerp(lerp(-.81,-.13,skim),-.599,smooth(8.25,8.57,p)),handoff);
    const lookZ = lerp(0,lerp(z-lerp(9.2,5.49,skim),-34.192,focus),handoff);
    aim(camera,aspect,[dx,dy,z],[0,lookY,lookZ],fov,0,tilt(p));
    key.position.set(-.76,lerp(1.95,.77,skim),z-1.04);
    edge.position.set(.75,lerp(1.38,.26,skim),z-4.64);
    const finish = smooth(8.35,8.64,p);
    key.intensity = lerp(3.73,.39,finish);
    edge.intensity = lerp(2.29,.26,finish);
    field(p,z);
    gate(p);
  };
}
