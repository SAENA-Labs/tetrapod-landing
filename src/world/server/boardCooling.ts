import * as T from "three";
import { tau, type XYZ } from "../kit";
import { across, Parts } from "./boardParts";

type Fan = { x:number; y:number; z:number; scale:number };
const centerX=.955, centerZ=-1.28;
const towerFans: Fan[]=[-.416,.416].map(d=>({x:centerX,y:.087,z:centerZ+d,scale:1}));
const wallFans: Fan[]=[-1.27,-.424,.424,1.27].map(x=>({x,y:-.086,z:.9,scale:.857}));

// Each vane is a twisted airfoil. Chord, pitch, camber and sweep change
// independently along the span. Close both faces along the trailing edge.
function vane() {
  const vertices:number[]=[], triangles:number[]=[];
  const steps=14, width=8, count=(steps+1)*(width+1);
  const face=(a:number,b:number,c:number,d:number)=>triangles.push(a,b,c,a,c,d);
  for (let side=0;side<2;side++) {
    for (let i=0;i<=steps;i++) {
      const u=i/steps;
      const sweep=.82*u**1.6-.35*Math.sin(Math.PI*u);
      const arc=.855+.274*Math.sin(u*Math.PI*.88);
      for (let j=0;j<=width;j++) {
        const v=j/width;
        const theta=sweep+(v-.5)*arc;
        const radius=.11+.312*u-.05*u**5*(2*v-1)**4;
        const camber=.024*Math.sin(v*Math.PI)+.009*Math.sin(u*Math.PI);
        const thickness=.0017+.0039*(1-u)*Math.sin(v*Math.PI);
        const z=(.5-v)*(.118-.033*u)+camber+(side===0 ? 1:-1)*thickness;
        vertices.push(radius*Math.cos(theta),radius*Math.sin(theta),z);
        const k=i*(width+1)+j;
        if (side!==0) continue;
        if (i<steps && j<width) {
          face(k,k+width+1,k+width+2,k+1);
          face(k+count,k+count+1,k+count+width+2,k+count+width+1);
        }
        if (j===0 && i<steps) face(k,k+count,k+count+width+1,k+width+1);
        if (j===width && i<steps) face(k,k+width+1,k+count+width+1,k+count);
        if (i===steps && j<width) face(k,k+count,k+count+1,k+1);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function fanBank(p:Parts) {
  const fans=[...towerFans,...wallFans];
  // Return path down the inside of the bell mouth gives the housing an
  // actual opening. Both tower rotors push air towards the rear of the tray.
  const section=[
    [.428,-.087],[.449,-.087],[.453,-.082],[.453,-.068],[.449,-.066],
    [.449,.071],[.454,.076],[.454,.084],[.451,.089],[.438,.089],
    [.428,.078],[.425,.062],[.425,-.074],[.428,-.087],
  ];
  const shroud=new T.LatheGeometry(section.map(([r,y])=>new T.Vector2(r,y)),64);
  fans.forEach(({x,y,z,scale:s},i)=>{
    p.at(x,y,z);
    p.add(shroud,"black",[0,0,0],[s,s,s],across);
    p.post("charcoal",[0,0,0],.13*s,.15*s,across,40);
    for (const face of [-1,1]) {
      p.post("graphite",[0,0,face*.076*s],.115*s,.006*s,across,40);
      p.post("ink",[0,0,face*.081*s],.105*s,.006*s,across,40);
      p.post("black",[0,0,face*.0845*s],.091*s,.002*s,across,40);
    }
    // Motor struts are behind the swept volume.
    for (let k=0;k<4;k++) {
      const t=k*tau/4+.61;
      p.box("charcoal",[.27*s*Math.cos(t),.27*s*Math.sin(t),-.079*s],
        [.354*s,.027*s,.012*s],[0,0,t+.19]);
    }
    for (const a of [-1,1]) for (const b of [-1,1]) {
      p.eased("black",[a*.378*s,b*.378*s,0],[.145*s,.145*s,.172*s]);
      p.post("ink",[a*.395*s,b*.395*s,.086*s],.026*s,.005*s,across);
      p.post("steel",[a*.395*s,b*.395*s,.090*s],.018*s,.006*s,across,8);
      p.post("ink",[a*.395*s,b*.395*s,.094*s],.009*s,.003*s,across,6);
      if (i>=2) continue;
      const sign=i===0 ? -1:1;
      p.eased("charcoal",[a*.392,b*.383,-sign*.094],[.095,.134,.113]);
      // Short serrated ribs hook over the leading edge of the fins.
      for (let n=0;n<7;n++) {
        p.box("black",[a*.425,b*(.134+n*.023),-sign*.074],[.038,.009,.121]);
        p.box("black",[a*(.126+n*.023),b*.427,-sign*.074],[.011,.047,.117]);
      }
    }
  });
  p.at();

  const vanes=new T.InstancedMesh(vane(),new T.MeshStandardMaterial({
    color:0x28292c,roughness:.419,metalness:.18,
  }),fans.length*5);
  vanes.receiveShadow=true;
  p.parent.add(vanes);
  const transform=new T.Object3D();
  let last=Number.NaN;
  const spin=(seconds:number)=>{
    if (last===seconds) return;
    last=seconds;
    fans.forEach(({x,y,z,scale},i)=>{
      transform.position.set(x,y,z);
      transform.scale.setScalar(scale);
      for (let j=0;j<5;j++) {
        transform.rotation.z=j*tau/5+seconds*(i<2 ? 5.64:6.71)+i*.38;
        transform.updateMatrix();
        vanes.setMatrixAt(5*i+j,transform.matrix);
      }
    });
    vanes.instanceMatrix.needsUpdate=true;
  };
  spin(0);
  return spin;
}

function socket(p:Parts) {
  p.box("ink",[0,-.463,0],[.75,.054,.774]);
  p.box("enamel",[0,-.430,0],[.574,.014,.609]);
  p.eased("nickel",[0,-.411,0],[.51,.028,.56]);
  for (const s of [-1,1]) {
    p.box("tin",[s*.319,-.416,0],[.092,.04,.746]);
    p.box("alloy",[0,-.416,s*.335],[.597,.04,.068]);
    p.box("steel",[s*.326,-.394,.023],[.036,.007,.31]);
    for (const t of [-1,1]) {
      p.post("steel",[s*.316,-.391,t*.273],.037,.026);
      p.screw(s*.316,-.375,t*.273,.023);
      p.eased("alloy",[s*.154,-.383,t*.353],[.213,.021,.084]);
      p.screw(s*.203,-.371,t*.353,.015);
    }
  }
  p.eased("tin",[0,-.38,0],[.487,.039,.558]);
  p.box("alloy",[0,-.339,0],[.427,.027,.53]);
}

function tower(p:Parts) {
  p.at(centerX,0,centerZ);
  socket(p);
  // Seven continuous copper U sections cross the cold plate. Alternating
  // shoulder widths make the caps fall in two staggered rows on either side.
  const pipes=[.261,.307].map(r=>{
    const path:XYZ[]=[
      [-r,.502,0],[-r,-.208,0],[-r,-.267,0],[-r+.008,-.303,0],
      [-r+.025,-.327,0],[-r+.053,-.348,0],[-r+.091,-.354,0],
      [0,-.354,0],[r-.091,-.354,0],[r-.053,-.348,0],[r-.025,-.327,0],
      [r-.008,-.303,0],[r,-.267,0],[r,-.208,0],[r,.502,0],
    ];
    return new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v))),60,.0225,10);
  });
  const fat=new T.CylinderGeometry(.016,.023,.031,16);
  const narrow=new T.CylinderGeometry(.011,.016,.034,14);
  for (let n=0;n<7;n++) {
    const z=(n-3)*.075;
    const r=n%2 ? .307:.261;
    p.add(pipes[n%2],"copper",[0,0,z]);
    for (const sign of [-1,1]) {
      const large=(n%2===0)===(sign>0);
      p.post("alloy",[sign*r,.503,z],.029,.009);
      p.post("copper",[sign*r,.510,z],.022,.012);
      p.add(large ? fat:narrow,"copper",[sign*r,.530,z]);
      p.post("copper",[sign*r,.547,z],large ? .015:.01,.005);
    }
  }

  // Real separated leaves with short return folds. Side light catches the
  // outer folded edges, while the gaps remain visible across both fan faces.
  const pitch=.0158;
  for (let i=0;i<48;i++) {
    const y=.495-(47-i)*pitch;
    p.box(i===47 || i%5===0 ? "aluminum":"tin",[0,y,0],[.838,.0058,.661]);
    for (const sign of [-1,1]) {
      p.box("aluminum",[sign*.418,y-.003,0],[.003,.01,.626]);
      p.box("alloy",[0,y-.002,sign*.33],[.708,.007,.003]);
    }
  }
  p.at();
}

export function installCooling(p:Parts) {
  tower(p);
  for (const s of [-1,1]) {
    p.box("steel",[0,-.084+s*.406,.9],[3.39,.024,.191]);
    p.box("darkSteel",[0,-.084+s*.414,.818],[3.397,.017,.022]);
  }
  for (const {x} of wallFans) {
    for (const side of [-1,1]) {
      p.box("darkSteel",[x+side*.407,-.083,.9],[.022,.798,.181]);
      p.box("black",[x+side*.319,.339,.9],[.127,.017,.126]);
      p.box("orange",[x+side*.319,.349,.897],[.081,.008,.04]);
    }
  }
  return fanBank(p);
}
