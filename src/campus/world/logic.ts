import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, box, node, repeat, smooth } from "../../world/kit";

// A fabricated layout for the explanatory flyover. Large plates, SRAM
// bands, patterned cells, metal pads and vias stay at different heights
// so reflections and parallax resolve the nested structure on approach.
function cells(parent: T.Group, gold:T.Material, silver:T.Material) {
  const base = alloy(0x273332,.346,.63);
  const active = alloy(0x68735e,.317,.59);
  const trench = alloy(0x222728,.53,.58);
  const banks = 6*5;
  const count = banks*4*4;
  const island = (obj:T.Object3D,i:number) => {
    obj.position.set((i%6-2.5)*4.5,-.975,-2.56-Math.floor(i/6)*5.32);
  };
  const cell = (obj:T.Object3D,i:number) => {
    island(obj,Math.floor(i/16));
    obj.position.x+=(i%4-1.5)*.908;
    obj.position.z+=(Math.floor(i%16/4)-1.5)*1.179;
  };
  repeat(parent,new RoundedBoxGeometry(4.13,.18,5.05,1,.034),base,banks,island);
  repeat(parent,new T.BoxGeometry(.164,.041,4.75),silver,banks*2,(obj,i)=>{
    island(obj,i%banks);
    obj.position.x+=i<banks ? -1.918:1.918;
    obj.position.y+=.105;
  });
  repeat(parent,new T.BoxGeometry(.853,.059,1.082),trench,count,(obj,i) => {
    cell(obj,i);
    obj.position.y+=.117;
  });
  repeat(parent,new T.BoxGeometry(.366,.038,.319),active,count*4,(obj,i) => {
    cell(obj,i%count);
    obj.position.x+=Math.floor(i/count)%2 ? .193:-.193;
    obj.position.y+=.16;
    obj.position.z+=i<2*count ? -.318:.021;
  });
  repeat(parent,new T.BoxGeometry(.754,.025,.043),silver,count*2,(obj,i) => {
    cell(obj,i%count);
    obj.position.y+=.159;
    obj.position.z+=i<count ? .221:.276;
  });
  repeat(parent,new T.BoxGeometry(.763,.044,.155),gold,count,(obj,i) => {
    cell(obj,i);
    obj.position.y+=.166;
    obj.position.z+=.399;
  });
  repeat(parent,new T.BoxGeometry(.018,.008,.095),trench,count*3,(obj,i)=>{
    cell(obj,i%count);
    obj.position.x+=(Math.floor(i/count)-1)*.221;
    obj.position.y+=.188;
    obj.position.z+=i<count ? .362:.438;
  });
  repeat(parent,new T.BoxGeometry(.015,.009,.62),base,count*6,(obj,i)=>{
    cell(obj,i%count);
    const line = Math.floor(i/count);
    obj.position.x+=(line%3)*.035+(line<3 ? -.329:.054);
    obj.position.y+=.179;
    obj.position.z-=.144;
  });
}

function bus(parent:T.Group, metal:T.Material, oxide:T.Material) {
  const side = alloy(0x555962,.41,.67);
  const pitch = 1.55;
  const rows = 8;
  // Step the section open towards the centre of the field. The camera
  // can skim the uppermost metal, then turn down into the transistor row.
  for (const sign of [-1,1]) {
    repeat(parent,new RoundedBoxGeometry(7.76,.111,26.59,1,.024),oxide,rows,(obj,i) => {
      obj.position.set(sign*(13.06+.72*i),-.98+.485*i,-13.37);
    });
    repeat(parent,new RoundedBoxGeometry(.386,.113,26.66,1,.018),metal,rows*5,(obj,i) => {
      const level = Math.floor(i/5);
      obj.position.set(sign*(9.97+.72*level+i%5*pitch),-.87+.485*level,-13.37);
    });
    const register = (obj:T.Object3D,i:number) => {
      const level = Math.floor(i/15);
      obj.position.set(sign*(10.36+.72*level),-.662+.485*level,-.38-i%15*1.79);
    };
    repeat(parent,new T.CylinderGeometry(.096,.099,.45,12),side,(rows-1)*15,register);
    repeat(parent,new T.BoxGeometry(1.56,.062,.212),metal,(rows-1)*15,(obj,i)=>{
      register(obj,i);
      obj.position.y-=.184;
    });
    repeat(parent,new T.BoxGeometry(.03,.026,26.9),metal,3,(obj,i)=>{
      obj.position.set(sign*(.086+.042*i),-.836,-13.32);
    });
  }
}

export function logicField(scene:T.Scene, copper:T.Material, gold:T.Material) {
  const surface = node(scene,0,0,0);
  const silver = alloy(0xb1b6bf,.29,.87);
  const oxide = alloy(0x41464d,.41,.48);
  box(surface,oxide,[36,.44,27.55],[0,-1.265,-13.22],.025);
  cells(surface,gold,silver);
  bus(surface,copper,oxide);

  // A moving highlight follows a continuous conductor. Its phase is tied
  // to scroll position so dragging backwards retraces the same path.
  const guide = new T.CatmullRomCurve3([
    new T.Vector3(0,-.803,.11),new T.Vector3(0,-.803,-24.78),
    new T.Vector3(0,-.808,-26.71),new T.Vector3(.07,-.846,-27.46),
    new T.Vector3(.091,-.703,-28.43),new T.Vector3(.091,-.636,-29.36),
    new T.Vector3(.091,-.634,-33.97),
  ]);
  guide.curveType = "centripetal";
  const wire = new T.ShaderMaterial({
    uniforms:{ advance:{value:0} },
    vertexShader:`
      varying float depth;
      varying vec3 direction;
      void main() {
        depth = -position.z;
        direction = normal;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float advance;
      varying float depth;
      varying vec3 direction;
      void main() {
        float distanceToFront = depth-advance;
        float pulse = exp(-distanceToFront*distanceToFront*.77);
        vec3 metal = vec3(.53,.34,.091)*(.52+.68*max(0.,direction.y));
        metal += vec3(.48,.34,.066)*(1.-smoothstep(-.3,.3,distanceToFront));
        gl_FragColor = vec4(metal+vec3(2.41,1.87,.76)*pulse,1.);
      }`,
  });
  attach(scene,new T.Mesh(new T.TubeGeometry(guide,112,.023,10),wire));
  return (p:number,z:number) => {
    surface.visible = z>-27.16;
    wire.uniforms.advance.value = 34*smooth(7.39,8.54,p);
  };
}
