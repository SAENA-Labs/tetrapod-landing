import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { alloy, attach, repeat, tau } from "../kit";

// The board is vertical. +X faces the champagne shell, −X the fastened
// graphite backplate, and −Z the rear I/O. Each card lifts independently.
const length=2.495;
const tail=-length/2;
const centreZ=-1.2725;
const rear=-2.66-centreZ;
const key=-2.125-centreZ;
export const slotX=(i:number)=>-1.415+.44*i;

function bevel(shape:T.Shape,depth:number,edge=.0014,segments=3) {
  return new T.ExtrudeGeometry(shape,{
    depth,curveSegments:segments,bevelEnabled:true,bevelSegments:2,
    bevelThickness:edge,bevelSize:edge,
  });
}

function outline(points:[number,number][]) {
  const shape=new T.Shape();
  points.forEach(([u,v],i)=>i ? shape.lineTo(u,v):shape.moveTo(u,v));
  shape.closePath();
  return shape;
}

function hole(x:number,y:number,r:number) {
  const path=new T.Path();
  path.absarc(x,y,r,0,tau);
  return path;
}

function oblong(x:number,y:number,w:number,h:number,r:number) {
  const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2;
  const slot=new T.Shape();
  slot.moveTo(a+r,c);
  slot.lineTo(b-r,c);
  slot.quadraticCurveTo(b,c,b,c+r);
  slot.lineTo(b,d-r);
  slot.quadraticCurveTo(b,d,b-r,d);
  slot.lineTo(a+r,d);
  slot.quadraticCurveTo(a,d,a,d-r);
  slot.lineTo(a,c+r);
  slot.quadraticCurveTo(a,c,a+r,c);
  return slot;
}

// Static parts of each removable layer share a draw call. Colour,
// roughness and metalness survive batching as per-vertex data. Streaks
// stay in metal coordinates when a board leaves its slot.
function metalFinish() {
  const mat=new T.MeshStandardMaterial({vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute vec2 finish;
      varying vec2 surfaceFinish;
      varying vec3 metalPoint;
    `+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      metalPoint=position;
      surfaceFinish=finish;
    `);
    shader.fragmentShader=`
      varying vec2 surfaceFinish;
      varying vec3 metalPoint;
      float grainAt(vec2 pt) {
        vec3 n=fract(pt.xyx*vec3(.1031,.103,.0973));
        n+=dot(n,n.yzx+33.33);
        return fract((n.x+n.y)*n.z);
      }
    `+shader.fragmentShader
      .replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        vec2 uvBrush=vec2(metalPoint.x+metalPoint.z*.27,metalPoint.y+metalPoint.x*.12);
        float cut=grainAt(floor(uvBrush*vec2(48.,1620.)))-.5;
        float grit=grainAt(floor(metalPoint.yz*1320.))-.5;
        float micro=mix(grit,cut,surfaceFinish.y);
        float rib=metalPoint.y*156.;
        float resolution=1.-smoothstep(.23,.51,fwidth(rib));
        float brush=cos(6.283185*rib)*resolution*step(.165,metalPoint.x);
        roughnessFactor=clamp(surfaceFinish.x+.081*micro+.022*brush,.128,.86);
        diffuseColor.rgb*=1.+.044*micro+.024*brush;
      `)
      .replace("#include <metalnessmap_fragment>",`
        #include <metalnessmap_fragment>
        metalnessFactor=surfaceFinish.y;
      `);
  };
  return mat;
}

class Layer {
  private readonly shapes:T.BufferGeometry[]=[];
  add(surface:T.BufferGeometry,color:number,roughness=.34,metalness=.73) {
    const geometry=surface.index ? surface.toNonIndexed():surface;
    const count=geometry.getAttribute("position").count;
    const pigment=new T.Color(color);
    const colors=new Float32Array(count*3), finishes=new Float32Array(count*2);
    for(let i=0;i<count;i++){
      pigment.toArray(colors,i*3);
      finishes[i*2]=roughness;
      finishes[i*2+1]=metalness;
    }
    geometry.setAttribute("color",new T.BufferAttribute(colors,3));
    geometry.setAttribute("finish",new T.BufferAttribute(finishes,2));
    this.shapes.push(geometry);
    if(surface!==geometry) surface.dispose();
  }

  group(material:T.Material) {
    const group=new T.Group();
    const geometry=mergeGeometries(this.shapes);
    for(const part of this.shapes) part.dispose();
    attach(group,new T.Mesh(geometry,material));
    return group;
  }
}

const champagne=0xdec093;
const graphite=0x25252a;
const chrome=0xd9d6d2;
const inset=0x08090d;
const darkSteel=0x434348;

// The same relief clears the latch on both broad covers.
function silhouette() {
  return outline([
    [tail,-.448],[tail+.012,-.46],[.057,-.46],[.081,-.429],[.218,-.429],
    [.24,-.46],[-tail-.012,-.46],[-tail,-.448],[-tail,.45],[-tail-.009,.46],
    [tail+.01,.46],[tail,.45],
  ]);
}

function coolingShell(finish:T.Material) {
  const housing=new Layer();
  housing.add(bevel(silhouette(),.022,.0022).rotateY(-Math.PI/2).translate(.196,0,0),champagne,.415,.672);
  const rail=(y:number,z:number,d:number)=>
    housing.add(new RoundedBoxGeometry(.24,.029,d,1,.004).translate(.068,y,z),champagne,.34,.72);
  rail(.439,0,2.489);
  rail(-.439,(tail+.057)*.5,.057-tail);
  rail(-.439,(.24-tail)*.5,-tail-.24);
  rail(-.414,.148,.188);
  for(const sign of [-1,1]){
    housing.add(new T.BoxGeometry(.209,.865,.018).translate(.067,0,sign*1.229),inset,.57,.275);
    for(const x of [-.045,.172]){
      housing.add(new RoundedBoxGeometry(.017,.891,.024,1,.003).translate(x,0,sign*1.232),champagne);
    }
  }
  // The exposed grill at each end uses the same pitch as the long
  // folded fins. Deep black channels remain open at grazing angles.
  const shell=housing.group(finish);
  const fin=alloy(0xa08158,.358,.77);
  repeat(shell,new T.BoxGeometry(.199,.009,.017),fin,74,(item,i)=>{
    item.position.set(.065,(i%37-18)*.0228,i<37 ? -1.235:1.235);
  });
  const ridge=alloy(0xe7cea5,.37,.7);
  const rows=116;
  repeat(shell,new T.CylinderGeometry(.0074,.0074,.242,9).rotateZ(Math.PI/2),ridge,2*rows,(item,i)=>{
    const z=(i%rows-(rows-1)/2)*(2.468/rows);
    const top=i<rows;
    item.position.set(.068,top ? .4525 : z>.057 && z<.24 ? -.4235 : -.4525,z);
  });
  return shell;
}

function rearPlate(finish:T.Material) {
  const layer=new Layer();
  const skin=silhouette();
  const sites:[number,number][]=[];
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      const z=i===0 ? (sign<0?-1.071:-1.17) : -.545+(i-1)*.532;
      sites.push([sign*.417,z]);
      skin.holes.push(hole(z,sign*.417,.024));
    }
  }
  layer.add(bevel(skin,.029,.002,6).rotateY(-Math.PI/2).translate(-.165,0,0),graphite,.56,.31);
  layer.add(new RoundedBoxGeometry(.116,.862,2.46,2,.018).translate(-.107,.007,0),0x14151c,.524,.285);
  for(const side of [-1,1]){
    layer.add(new T.BoxGeometry(.123,.014,2.43).translate(-.106,side*.419,0),0x34343b,.481,.435);
    for(const z of [-1.216,1.216]) {
      layer.add(new T.BoxGeometry(.093,.022,.034).translate(-.097,.381*side,z),darkSteel);
    }
  }
  // Recessed washers, domed screw heads and separate cross slots.
  sites.forEach(([y,z],i)=>{
    layer.add(new T.CylinderGeometry(.0224,.024,.013,18).rotateZ(Math.PI/2).translate(-.182,y,z),inset);
    layer.add(new T.CylinderGeometry(.0174,.0195,.0061,18).rotateZ(Math.PI/2).translate(-.19,y,z),0x4a4a4e,.32,.76);
    for(const a of [0,Math.PI/2]){
      layer.add(new T.BoxGeometry(.0016,.0051,.023).rotateX(a+i*.239).translate(-.1931,y,z),inset,.81,.1);
    }
  });
  return layer.group(finish);
}

function edgeBoard(finish:T.Material) {
  const layer=new Layer();
  const lo=-2.268-centreZ,hi=-1.102-centreZ;
  const shape=outline([
    [-1.23,-.403],[lo,-.403],[lo,-.535],[lo+.009,-.544],
    [key-.013,-.544],[key-.013,-.453],[key+.013,-.453],[key+.013,-.544],
    [hi-.009,-.544],[hi,-.535],[hi,-.404],[.206,-.404],[.206,-.466],
    [.269,-.466],[.269,-.514],[.214,-.514],[.196,-.501],[.196,-.461],
    [.189,-.451],[.189,-.404],[1.226,-.404],[1.226,.411],[-1.23,.411],
  ]);
  layer.add(bevel(shape,.019,.00045).rotateY(-Math.PI/2).translate(.0095,0,0),0x151c21,.58,.26);
  const board=layer.group(finish);
  const pitch=.01368;
  const fingers=alloy(0xf0c273,.244,.863);
  const contacts=new T.BoxGeometry(.002,.055,.0107);
  repeat(board,contacts,fingers,164,(o,i)=>{
    const j=i%82;
    const z=j<9 ? lo+.011+j*pitch : key+.024+(j-9)*pitch;
    o.position.set(i<82?-.011:.011,-.513,z);
    if(j===8||j===80) {
      o.scale.y=.73;
      o.position.y+=.007;
    }
  });
  return board;
}

function displayPort(x:number,y:number,width:number,height:number) {
  const a=x-width/2, b=x+width/2, c=y-height/2, d=y+height/2;
  return outline([[a,c],[b,c],[b,d-.023],[b-.023,d],[a,d]]);
}

function bracket(finish:T.Material) {
  const layer=new Layer();
  const face=outline([
    [-.195,.456],[.195,.456],[.195,-.364],[.169,-.39],[.169,-.48],
    [.146,-.48],[.146,-.545],[.063,-.545],[.063,-.481],[0,-.421],
    [-.063,-.481],[-.063,-.545],[-.144,-.545],[-.144,-.48],[-.162,-.48],
    [-.162,-.39],[-.195,-.367],
  ]);
  // Vertical vent slots remain open all the way through the sheet.
  for(let i=0;i<11;i++){
    face.holes.push(oblong(.065,-.281+i*.062,.209,.054,.009));
  }
  for(const y of [-.35,.405]){
    face.holes.push(oblong(.065,y,.111,.034,.006));
    for(const x of [-.021,.152]) {
      layer.add(new T.CylinderGeometry(.019,.022,.013,16).rotateX(Math.PI/2).translate(x,y,rear-.008),chrome,.28,.81);
      for(const angle of [.39,1.961]){
        layer.add(new T.BoxGeometry(.023,.005,.002).rotateZ(angle).translate(x,y,rear-.0147),darkSteel);
      }
    }
  }
  for(let i=0;i<4;i++){
    const x=-.12,y=-.263+i*.194;
    face.holes.push(displayPort(x,y,.094,.173));
    const collar=displayPort(x,y,.09,.17);
    collar.holes.push(displayPort(x,y,.077,.155));
    layer.add(bevel(collar,.071,.0012).translate(0,0,rear-.003),chrome,.223,.86);
    layer.add(new T.BoxGeometry(.102,.177,.079).translate(x,y,rear+.105),inset,.67,.15);
    layer.add(new T.BoxGeometry(.013,.124,.068).translate(x-.007,y,rear+.039),0x272830,.38,.283);
    for(let j=0;j<13;j++){
      layer.add(new T.BoxGeometry(.002,.004,.03).translate(x-.014,y+.0084*(j-6),rear+.026),0xd7bd89,.26,.78);
    }
  }
  layer.add(bevel(face,.011,.0011).translate(0,0,rear-.0055),0xc8c6c1,.315,.811);
  const flange=oblong(0,0,.383,.102,.008);
  flange.holes.push(hole(.015,0,.025));
  layer.add(bevel(flange,.011,.0011,6).rotateX(-Math.PI/2).translate(0,.446,rear-.05),chrome);
  // A short air duct spans the chassis wall between card and bracket.
  for(const x of [-.049,.177]){
    layer.add(new T.BoxGeometry(.009,.81,.142).translate(x,0,rear+.074),darkSteel);
  }
  for(const sign of [-1,1]){
    layer.add(new T.BoxGeometry(.231,.012,.146).translate(.064,.4*sign,rear+.074),darkSteel);
  }
  return layer.group(finish);
}

export function installCards(parent:T.Group) {
  const finish=metalFinish();
  const layers={
    shell:coolingShell(finish),backplate:rearPlate(finish),board:edgeBoard(finish),bracket:bracket(finish),
  };
  return Array.from({length:4},(_,i)=>{
    // Cloning retains the prototype buffers and physical materials while
    // allowing the campus camera to extract only the third assembly.
    const parts=i===0 ? layers : {
      shell:layers.shell.clone(),backplate:layers.backplate.clone(),
      board:layers.board.clone(),bracket:layers.bracket.clone(),
    };
    const root=new T.Group();
    root.position.set(slotX(i),.07,centreZ);
    root.add(parts.board,parts.backplate,parts.shell,parts.bracket);
    parent.add(root);
    return {root,...parts};
  });
}
