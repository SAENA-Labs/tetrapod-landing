import * as T from "three";
import { alloy, attach, box, disc, glow, lamp, node, repeat, tau } from "../kit";
import { keyX, keyY, radius, silhouette, socketY, vents } from "./intakeProfile";

function rounded(x:number,y:number,w:number,h:number,r:number){
  const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2;
  const p=new T.Shape();
  p.moveTo(a+r,c);
  p.lineTo(b-r,c);
  p.quadraticCurveTo(b,c,b,c+r);
  p.lineTo(b,d-r);
  p.quadraticCurveTo(b,d,b-r,d);
  p.lineTo(a+r,d);
  p.quadraticCurveTo(a,d,a,d-r);
  p.lineTo(a,c+r);
  p.quadraticCurveTo(a,c,a+r,c);
  return p;
}

function circle(x:number,y:number,r:number){
  const p=new T.Path();
  p.absarc(x,y,r,0,tau);
  return p;
}

function milled(p:T.Shape,depth:number,edge:number,segments=3){
  return new T.ExtrudeGeometry(p,{
    depth,curveSegments:segments,bevelSize:edge,bevelThickness:edge,
    bevelEnabled:true,bevelSegments:2,
  });
}

function satin(){
  const sheet=alloy(0xd5d4d9,.371,.68);
  sheet.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec2 brushing;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\nbrushing=position.xy;");
    shader.fragmentShader="varying vec2 brushing;\n"+shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        vec2 q=floor(brushing*vec2(169.,2418.));
        vec3 seed=fract(q.xyx*vec3(.1031,.103,.0973));
        seed+=dot(seed,seed.yzx+33.33);
        float groove=fract((seed.x+seed.y)*seed.z)-.5;
        float lightFalloff=.918+.082*smoothstep(-.78,.71,brushing.y);
        diffuseColor.rgb*=lightFalloff+.041*groove;
        roughnessFactor+=.047*groove;
      `);
  };
  return sheet;
}

export function serverFront(chassis:T.Group) {
  const blank=rounded(0,0,3.506,1.36,.042);
  for(const {x,y} of vents) {
    const opening=new T.Path();
    silhouette.forEach((p,i)=>{
      if(!i) opening.moveTo(x+radius*p[0],y+radius*p[1]);
      else if (p.length===2) opening.lineTo(x+radius*p[0],y+radius*p[1]);
      else opening.quadraticCurveTo(x+radius*p[0],y+radius*p[1],x+radius*p[2],y+radius*p[3]);
    });
    opening.closePath();
    blank.holes.push(opening);
  }
  blank.holes.push(circle(keyX,keyY,.113));
  blank.holes.push(rounded(keyX,socketY,.223,.087,.041));
  const front=satin(),black=alloy(0x111217,.56,.21);
  const recess=alloy(0x25272c,.52,.32);
  const lip=alloy(0x9999a1,.246,.88);
  // Chamfered through-holes meet a dark backing a short distance
  // behind the plane. The fourth arm projects forward from that backing.
  const intake=attach(chassis,new T.Mesh(milled(blank,.021,.0031),front),[0,0,2.68]);
  box(chassis,black,[3.507,1.356,.04],[0,0,2.637],.018);
  const boss=new T.CylinderGeometry(.0157,.0246,.038,18).rotateX(Math.PI/2);
  repeat(chassis,boss,recess,vents.length,(item,i)=>{
    item.position.set(vents[i].x,vents[i].y-.006,2.675);
  });
  const accent=lamp(0xbc90ff,2.29);
  // The key is seated behind the face. Both the ring and the glyph have
  // independent geometry and remain legible under an oblique view.
  const key=node(chassis,keyX,keyY,2.657);
  disc(key,recess,.111,.029,[0,0,.014]).rotation.x=Math.PI/2;
  disc(key,lip,.096,.011,[0,0,.032],56).rotation.x=Math.PI/2;
  disc(key,front,.086,.009,[0,0,.037],56).rotation.x=Math.PI/2;
  attach(key,new T.Mesh(new T.TorusGeometry(.101,.0057,8,64),accent),[0,0,.038]);
  const arc=attach(key,new T.Mesh(new T.TorusGeometry(.041,.0049,8,40,tau-1.16),black),[0,-.005,.0415]);
  arc.rotation.z=Math.PI/2+.58;
  box(key,black,[.009,.048,.004],[0,.024,.042],.0018);
  const light=glow(key,[0,0,.053],.298,.298,0xb688ff,.115);
  for (const sign of [-1,1]) {
    const x=keyX+.033*sign;
    disc(chassis,recess,.014,.005,[x,.021,2.705],24).rotation.x=Math.PI/2;
    disc(chassis,sign<0?accent:lamp(0xe3eaff,1.84),.0079,.006,[x,.021,2.707],20).rotation.x=Math.PI/2;
  }
  const throat=rounded(0,0,.217,.082,.038);
  throat.holes.push(rounded(0,0,.196,.066,.031));
  attach(chassis,new T.Mesh(milled(throat,.039,.0018,7),lip),[keyX,socketY,2.659]);
  box(chassis,recess,[.149,.014,.032],[keyX,socketY,2.673],.006);
  repeat(chassis,new T.BoxGeometry(.005,.002,.019),alloy(0xd9b477,.231,.747),12,(o,i)=>{
    o.position.set(keyX+(i-5.5)*.0104,socketY+.007,2.678);
  });
  return {intake,light};
}

function inlet(width:number,height:number){
  const a=width*.5,b=height*.5;
  const path=new T.Shape();
  path.moveTo(-a,-b);
  path.lineTo(a,-b);
  path.lineTo(a,b-.047);
  path.lineTo(a-.047,b);
  path.lineTo(-a+.047,b);
  path.lineTo(-a,b-.047);
  path.closePath();
  return path;
}

// Two rear AC input modules feed the internal supplies. The jackets run
// beside the CPU cooler, then rise over the front fan wall.
export function supplyInputs(chassis:T.Group) {
  const graphite=alloy(0x44474f,.36,.71);
  const nickel=alloy(0xc2c4c5,.229,.824);
  const polymer=alloy(0x141619,.632,.034);
  const guard=alloy(0x666972,.28,.64);
  for(let index=0;index<2;index++){
    const x=.585+.739*index;
    const unit=node(chassis,x,.314,-2.668);
    box(unit,graphite,[.715,.419,.224],[0,0,.134],.013);
    const face=rounded(0,0,.719,.426,.016);
    face.holes.push(circle(.147,0,.164));
    face.holes.push(rounded(-.184,.017,.273,.217,.014));
    attach(unit,new T.Mesh(milled(face,.019,.0025,6),graphite));
    const plug=node(unit,-.184,.017,0);
    const housing=inlet(.246,.19);
    housing.holes.push(inlet(.211,.151));
    attach(plug,new T.Mesh(milled(housing,.091,.003),polymer),[0,0,-.083]);
    box(plug,polymer,[.26,.208,.014],[0,0,.014],.006);
    for(const i of [-1,0,1]){
      box(plug,nickel,[.019,.043,.067],[i*.063,i===0 ? .034 : -.026,-.021],.004);
    }
    const exhaust=node(unit,.147,0,0);
    disc(exhaust,polymer,.169,.009,[0,0,.018],40).rotation.x=Math.PI/2;
    disc(exhaust,graphite,.052,.021,[0,0,.005],28).rotation.x=Math.PI/2;
    repeat(exhaust,new T.BoxGeometry(.103,.036,.011),graphite,9,(o,i)=>{
      const a=i*tau/9;
      o.position.set(.099*Math.cos(a),.099*Math.sin(a),.007);
      o.rotation.z=a+.349;
    });
    for(let n=0;n<5;n++){
      attach(exhaust,new T.Mesh(new T.TorusGeometry(.053+.026*n,.0046,6,40),guard),[0,0,-.011]);
    }
    for(const angle of [-.77,.77]){
      box(exhaust,guard,[.379,.011,.011],[0,0,-.017],.004).rotation.z=angle;
    }
    box(unit,polymer,[.182,.028,.041],[-.217,-.161,-.011],.009);
    box(unit,lamp(0x94ebce,1.8),[.036,.011,.01],[-.144,-.159,-.035],.004);
    for(const sign of [-1,1]){
      disc(unit,nickel,.014,.009,[sign*.324,.173,-.005],16).rotation.x=Math.PI/2;
    }

    const cableX=index ? 1.58:.31;
    const destination=index ? 1.255:.417;
    const wire=new T.CatmullRomCurve3([
      new T.Vector3(cableX,.255,-2.461),new T.Vector3(cableX,.348,-2.26),
      new T.Vector3(cableX,.386,-1.89),new T.Vector3(cableX,.386,-.61),
      new T.Vector3(cableX,.436,.32),new T.Vector3(cableX,.448,.84),
      new T.Vector3(cableX,.406,1.045),new T.Vector3(destination,.153,1.092),
      new T.Vector3(destination,.113,1.191),
    ]);
    attach(chassis,new T.Mesh(new T.TubeGeometry(wire,56,.027,12),polymer));
    for(const at of [.15,.346,.666,.843]){
      const position=wire.getPointAt(at);
      const band=disc(chassis,guard,.031,.029,[position.x,position.y,position.z],16);
      band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),wire.getTangentAt(at));
    }
    box(chassis,polymer,[.116,.108,.089],[destination,.113,1.156],.014);
  }
}
