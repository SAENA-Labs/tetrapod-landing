import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, box, node, random, repeat, smooth, tau, type XYZ } from "../world/kit";

// World Y points out of the card. All nested parts are registered to the
// same die centre, so reversing the zoom seats the spreader on the die.
export const dieSurface = .171;
export const dieScale = .0075;

function rounded(width:number,height:number,r:number) {
  const w=width/2, h=height/2;
  const shape = new T.Shape();
  shape.moveTo(-w+r,-h);
  shape.lineTo(w-r,-h);
  shape.quadraticCurveTo(w,-h,w,-h+r);
  shape.lineTo(w,h-r);
  shape.quadraticCurveTo(w,h,w-r,h);
  shape.lineTo(-w+r,h);
  shape.quadraticCurveTo(-w,h,-w,h-r);
  shape.lineTo(-w,-h+r);
  shape.quadraticCurveTo(-w,-h,-w+r,-h);
  return shape;
}

function machined(shape:T.Shape,depth:number,bevel=.004) {
  return new T.ExtrudeGeometry(shape,{
    depth,curveSegments:5,bevelEnabled:true,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel,
  });
}

function canvasMap(width:number,height:number,draw:(context:CanvasRenderingContext2D)=>void) {
  const canvas = document.createElement("canvas");
  canvas.width=width;
  canvas.height=height;
  const context=canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  draw(context);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=8;
  return texture;
}

// Solder mask, exposed annular rings, staggered differential pairs and
// silkscreen. This is also the board's microrelief and roughness mask.
function solderMask() {
  return canvasMap(3072,1024,c=>{
    const rng=random(784);
    c.fillStyle="#17252a";
    c.fillRect(0,0,3072,1024);
    c.translate(1536,512);
    c.scale(530,530);
    c.lineCap="round";
    const via=(x:number,z:number)=>{
      c.fillStyle=rng()<.23 ? "#a1885d" : "#475655";
      c.beginPath(); c.arc(x,z,.009,0,tau); c.fill();
      c.fillStyle="#0a1219";
      c.beginPath(); c.arc(x,z,.0057,0,tau); c.fill();
    };
    for(const side of [-1,1]){
      for(let lane=0;lane<14;lane++){
        const start= .53+rng()*.36;
        const length=.52+rng()*1.49;
        const direction=rng()>.5 ? 1:-1;
        for(let j=0;j<9;j++) {
          const x= (start+.006*j)*side;
          const z= (lane-6.5)*.119+(j-4)*.011;
          const v=direction*(.102+.014*(lane%4));
          c.strokeStyle= j%2 ? "#2d4443":"#344745";
          c.lineWidth=.0051;
          c.beginPath(); c.moveTo(.43*side,z); c.lineTo(x,z);
          c.lineTo(x+side*Math.abs(v),z+v);
          c.lineTo(x+side*length,z+v);
          c.stroke();
          via(x+side*length,z+v);
        }
      }
      for(let i=0;i<69;i++) {
        const x=(i-34)*.015;
        const d=side*(.694+.0019*i);
        c.strokeStyle="#42504b";
        c.lineWidth=.0054;
        c.beginPath(); c.moveTo(x,.42*side); c.lineTo(x,d);
        c.lineTo(x-.123,d+.123*side); c.lineTo(x-1.089,d+.123*side); c.stroke();
      }
      for(let i=0;i<258;i++){
        via(side*(.42+.0199*Math.floor(rng()*118)),.0197*(Math.floor(rng()*92)-46));
      }
      c.strokeStyle="#8a9394";
      c.lineWidth=.0033;
      for(const x of [.887,1.391,1.814,2.126]){
        for(let z=-2;z<=2;z++) c.strokeRect(side*x-.166,z*.285-.128,.332,.256);
      }
    }
    c.lineWidth=.004;
    c.strokeStyle="#a2abae";
    c.strokeRect(-.696,-.699,1.392,1.398);
    c.fillStyle="#cfb87e";
    c.beginPath(); c.moveTo(-.68,-.772); c.lineTo(-.627,-.711); c.lineTo(-.684,-.711); c.fill();
    c.font="bold .048px monospace";
    c.fillStyle="#c4c8c4";
    c.fillText("TETRAPOD    /    GPU AC",.942,.855);
  });
}

function lidMark() {
  return canvasMap(1024,1024,c=>{
    c.fillStyle="#eeeeef";
    c.fillRect(0,0,1024,1024);
    c.fillStyle="#848488";
    c.textAlign="center";
    c.font="500 94px Arial, sans-serif";
    c.fillText("GPU AC",512,515);
    c.font="500 25px monospace";
    c.fillText("T E T R A P O D",512,589);
    c.beginPath(); c.arc(112,112,12,0,tau); c.fill();
  });
}

function brushed(color:number,roughness:number,field:T.Texture) {
  const metal=alloy(color,roughness,.87);
  metal.roughnessMap=field;
  metal.bumpMap=field;
  metal.bumpScale=.000061;
  return metal;
}

// Duplicates of the same part are always a single draw call.
function place(group:T.Group, geometry:T.BufferGeometry, material:T.Material, sites:XYZ[]) {
  return repeat(group,geometry,material,sites.length,(o,i)=>o.position.set(...sites[i]));
}

function edgeBracket(board:T.Group,steel:T.Material) {
  const panel=rounded(2.046,.809,.027);
  for(let j=-2;j<=2;j++){
    for(let i=-4;i<=4;i++) {
      const slot=new T.Path();
      const x=.197*i+(j%2)*.036, y=.141*j;
      slot.moveTo(x-.043,y-.038);
      slot.lineTo(x+.043,y-.038);
      slot.absarc(x+.043,y,.038,-Math.PI/2,Math.PI/2,false);
      slot.lineTo(x-.043,y+.038);
      slot.absarc(x-.043,y,.038,Math.PI/2,1.5*Math.PI,false);
      panel.holes.push(slot);
    }
  }
  const mounting=attach(board,new T.Mesh(machined(panel,.033),steel),[-2.925,.326,0]);
  mounting.rotation.y=-Math.PI/2;
  const flange=rounded(.296,.793,.016);
  for (const y of [-.256,0,.256]) {
    const hole=new T.Path();
    hole.absarc(0,y,.044,0,tau);
    flange.holes.push(hole);
  }
  attach(board,new T.Mesh(machined(flange,.031),steel),[-3.075,.325,-1.027]);
  box(board,steel,[.035,.592,.247],[-2.943,.251,1.125],.014);
  box(board,steel,[.035,.415,.172],[-2.943,.214,1.299],.014);
}

export function cardAssembly(scene:T.Scene,field:T.Texture) {
  const board=node(scene,0,0,0);
  const cooler=node(scene,0,0,0);
  const vapor=node(scene,0,0,0);
  const back=node(scene,0,0,0);
  const lid=node(scene,0,0,0);
  const brushedSilver=brushed(0xd6d5dd,.47,field);
  const nickel=alloy(0xb6b5b6,.237,.8);
  const ceramic=alloy(0x292a31,.514,.19);
  const black=alloy(0x0c0d14,.367,.42);
  const anodized=alloy(0x282934,.336,.72);
  const copper=alloy(0xda8959,.299,.821);
  const gold=alloy(0xe9b061,.257,.82);
  const boardEdge=alloy(0x182326,.58,.22);
  const mask=solderMask();
  const pcb=new T.MeshStandardMaterial({
    map:mask,bumpMap:mask,bumpScale:.0016,roughness:.386,metalness:.36,
  });
  box(board,boardEdge,[5.776,.057,1.952],[0,-.031,0],.018);
  attach(board,new T.Mesh(new T.PlaneGeometry(5.77,1.945),pcb)).rotation.x=-Math.PI/2;
  box(board,copper,[5.717,.003,1.954],[0,-.029,0]);
  edgeBracket(board,brushedSilver);

  // A split edge connector, opposing contacts and the retention hook.
  for(const [x,count] of [[-2.461,11],[-2.127,51]]){
    const w=count*.0239;
    box(board,boardEdge,[w+.021,.056,.205],[x+w/2,-.03,1.065],.014);
    repeat(board,new T.BoxGeometry(.018,.006,.165),gold,count*2,(o,i)=>{
      o.position.set(x+.0239*(i%count+.5),i<count ? -.001:-.059,1.074);
    });
  }
  box(board,boardEdge,[.181,.051,.135],[-.783,-.031,1.012],.016);

  const holes:XYZ[] = [], screws:XYZ[] = [], chokes:XYZ[] = [], regulators:XYZ[] = [];
  const caps:XYZ[] = [], small:XYZ[] = [], pins:XYZ[] = [], contacts:XYZ[] = [];
  for(const side of [-1,1]) {
    for(const z of [-.842,.842]){
      for(const x of [.774,2.711]) holes.push([side*x,.003,z]);
      for(const x of [1.89,2.65]) screws.push([side*x,.75,Math.sign(z)*.95]);
    }
    for(let j=-2;j<=2;j++) {
      const z=j*.285;
      chokes.push([1.815*side,.078,z]);
      regulators.push([1.377*side,.038,z]);
      caps.push([2.168*side,.101,z]);
      for(let i=-3;i<=3;i++) {
        for (const direction of [-1,1]) {
          pins.push([1.377*side+i*.034,.022,z+.113*direction]);
        }
      }
    }
    for(let row=-3;row<=3;row++){
      for(let j=0;j<4;j++){
        const x=(.768+.084*j)*side;
        const z=row*.196;
        small.push([x,.027,z]);
        for(const dir of [-1,1]) contacts.push([x+dir*.028,.026,z]);
      }
    }
    {
      const z=side*.412;
      // Auxiliary power connectors with recessed pin cavities.
      box(board,black,[.419,.194,.69],[2.578,.097,z],.021);
      for(let j=0;j<8;j++){
        const at:XYZ=[2.491+.17*(j%2),.193,z+.15*(Math.floor(j/2)-1.5)];
        box(board,anodized,[.145,.019,.132],at,.007);
        box(board,black,[.119,.008,.115],[at[0],.205,at[2]]);
      }
    }
    for(let i=0;i<19;i++){
      const x=(i-9)*.063;
      small.push([x,.027,.865*side]);
      for(const direction of [-1,1]) contacts.push([x+direction*.022,.028,.865*side]);
    }
  }
  place(board,new T.CylinderGeometry(.061,.061,.009,32),gold,holes);
  place(board,new T.CylinderGeometry(.037,.038,.011,24),black,holes);
  place(board,new RoundedBoxGeometry(.276,.152,.226,2,.023),ceramic,chokes);
  place(board,new RoundedBoxGeometry(.242,.014,.198,1,.006).translate(0,.075,0),anodized,chokes);
  place(board,new RoundedBoxGeometry(.293,.057,.192,1,.011),black,regulators);
  place(board,new T.BoxGeometry(.018,.038,.069),nickel,pins);
  place(board,new T.CylinderGeometry(.108,.103,.201,36),anodized,caps);
  place(board,new T.CylinderGeometry(.102,.102,.019,36).translate(0,.101,0),nickel,caps);
  for(const angle of [0,Math.PI/2]){
    place(board,new T.BoxGeometry(.148,.002,.006).rotateY(angle).translate(0,.111,0),black,caps);
  }
  place(board,new RoundedBoxGeometry(.056,.049,.031,1,.006),alloy(0x94775f,.52,.32),small);
  place(board,new T.BoxGeometry(.015,.049,.033),nickel,contacts);

  // The lower plate, vapour chamber, fin array and outer rim lift on
  // different curves. There is no fan in this concept.
  box(back,brushedSilver,[5.79,.062,1.973],[0,-.134,0],.028);
  box(back,black,[5.706,.047,1.912],[0,-.089,0],.021);
  box(vapor,brushedSilver,[5.668,.087,1.891],[0,.296,0],.034);
  box(vapor,copper,[1.283,.039,1.255],[0,.246,0],.017);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const pipe = new T.CatmullRomCurve3([
        new T.Vector3(side*.58,.268,(i-2)*.156),
        new T.Vector3(side*.943,.239,(i-2)*.163),
        new T.Vector3(side*1.596,.231,(i-2)*.323),
        new T.Vector3(side*2.603,.253,(i-2)*.329),
      ]);
      attach(vapor,new T.Mesh(new T.TubeGeometry(pipe,32,.035,12),copper));
    }
  }
  const frame=rounded(5.766,1.985,.086);
  frame.holes.push(rounded(5.627,1.837,.032));
  const rim=attach(cooler,new T.Mesh(machined(frame,.717,.005),brushedSilver),[0,.033,0]);
  rim.rotation.x=-Math.PI/2;
  box(cooler,black,[5.664,.026,1.86],[0,.348,0],.011);
  repeat(cooler,new RoundedBoxGeometry(5.63,.38,.023,1,.0075),anodized,19,(o,i)=>{
    o.position.set(0,.542,(i-9)*.0966);
  });
  const cutMetal=alloy(0x757580,.267,.83);
  repeat(cooler,new T.BoxGeometry(5.62,.005,.016),cutMetal,19,(o,i)=>{
    o.position.set(0,.733,(i-9)*.0966);
  });
  const inlay=alloy(0x9e53c9,.22,.58);
  inlay.emissive.set(0x7525c3);
  box(cooler,inlay,[5.622,.011,.024],[0,.74,-.2898],.004);
  place(cooler,new T.CylinderGeometry(.032,.037,.018,16),nickel,screws);
  place(cooler,new T.CylinderGeometry(.017,.016,.007,6).translate(0,.009,0),black,screws);

  // Single-die carrier. The exposed plated lands around its edge stay in
  // place as the polished spreader moves away.
  box(board,black,[1.353,.031,1.35],[0,.019,0],.012);
  box(board,gold,[1.29,.013,1.29],[0,.042,0],.006);
  box(board,alloy(0x24433c,.458,.299),[1.302,.047,1.302],[0,.069,0],.019);
  box(board,black,[.802,.038,.802],[0,.109,0],.012);
  box(board,alloy(0x40364b,.2,.78),[.764,.044,.764],[0,.149,0],.009);
  repeat(board,new T.BoxGeometry(.036,.008,.022),gold,112,(o,i)=>{
    const a = Math.floor(i/28)*Math.PI/2;
    const u = (i%28-13.5)*.0415;
    o.rotation.y=a;
    o.position.set(u*Math.cos(a)+.596*Math.sin(a),.097,.596*Math.cos(a)-u*Math.sin(a));
  });
  const studs:XYZ[]=[];
  for(let i=0;i<17;i++){
    for(const side of [-1,1]) {
      studs.push([side*.506,.114,(i-8)*.057],[(i-8)*.057,.114,side*.506]);
    }
  }
  place(board,new T.BoxGeometry(.031,.035,.037),nickel,studs);
  place(board,new T.BoxGeometry(.029,.009,.023).translate(0,.016,0),ceramic,studs);
  const engraving=lidMark();
  box(lid,anodized,[.931,.013,.931],[0,.183,0],.006);
  box(lid,nickel,[1.069,.024,1.069],[0,.197,0],.012);
  box(lid,brushedSilver,[1.026,.028,1.026],[0,.212,0],.013);
  const lidTop=new T.MeshStandardMaterial({
    map:engraving,roughnessMap:field,metalness:.79,roughness:.426,
    bumpMap:engraving,bumpScale:.00042,
  });
  attach(lid,new T.Mesh(new T.PlaneGeometry(.998,.998),lidTop),[0,.2262,0]).rotation.x=-Math.PI/2;
  for (const layer of [board,back,cooler,vapor,lid]) {
    layer.traverse(part=>{
      if(part instanceof T.Mesh) part.castShadow=part.receiveShadow=true;
    });
  }
  return {
    update(p:number,t:number){
      const lift=smooth(.031,.182,p), clear=smooth(.183,.319,p);
      cooler.position.set(0,1.56*lift+6.41*clear,-3.62*clear);
      vapor.position.set(0,.613*smooth(.074,.186,p)+6.89*clear,-4.49*clear);
      back.position.y=-.473*lift;
      const open=smooth(.494,.617,p);
      lid.position.set(-.19*open,1.87*open,-2.44*open);
      lid.rotation.x=-.112*open;
      inlay.emissiveIntensity=.57+.095*Math.cos(1.68*t);
      cooler.visible=vapor.visible=back.visible=p<.323;
      lid.visible=p<.635;
      board.visible=p<.9;
    },
    dispose(){ mask.dispose(); engraving.dispose(); },
  };
}
