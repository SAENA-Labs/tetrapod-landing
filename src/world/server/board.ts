import * as T from "three";
import { node, random, tau } from "../kit";
import { Parts } from "./boardParts";
import { installCooling } from "./boardCooling";
import { cardSockets, populateMemory } from "./boardMemory";
import { rearPorts } from "./boardPorts";

// Board coordinates match the chassis. The top of the solder mask is Y=-.49.
// Fine etched buses and via lands use a mipmapped surface. The sockets,
// power stages, chips, memory and cooling parts retain genuine depth.
function solderMask(parent:T.Group) {
  if (typeof document==="undefined") return;
  const canvas=document.createElement("canvas");
  canvas.width=1536;
  canvas.height=2048;
  const c=canvas.getContext("2d");
  if (!c) return;
  c.scale(canvas.width/3.4,canvas.height/4.68);
  c.translate(1.70,2.52);
  c.fillStyle="#26272b";
  c.fillRect(-1.7,-2.52,3.4,4.68);
  const rng=random(416);
  const land = (x:number,z:number) => {
    c.fillStyle="#77746b";
    c.beginPath(); c.arc(x,z,.0048,0,tau); c.fill();
    c.fillStyle="#151517";
    c.beginPath(); c.arc(x,z,.0028,0,tau); c.fill();
  };
  const bundle = (x:number,z:number,run:number,offset:number,count:number) => {
    const s=Math.sign(run);
    for (let i=0;i<count;i++) {
      const dx=.012*i;
      const start=x+dx;
      const turn=z+run*.46-s*dx*.36*Math.sign(offset);
      c.strokeStyle=["#343739","#37383a","#3b3a37","#24262a"][i%4];
      c.lineWidth=i%8===0 ? .005:.0035;
      c.beginPath();
      c.moveTo(start,z);
      c.lineTo(start,turn);
      c.lineTo(start+offset,turn+s*Math.abs(offset));
      c.lineTo(start+offset,z+run);
      c.stroke();
      land(start+offset,z+run);
    }
  };
  for (let i=0;i<4;i++) {
    const x=-1.415+.44*i;
    bundle(x-.191,-2.435,2.33,.105,12);
    bundle(x+.062,-1.435,1.63,-.127,11);
    bundle(x-.062,.272,-1.345,.074,13);
  }
  for (let i=0;i<12;i++) {
    bundle(.18+.118*i,-2.41,.66,.052,7);
    bundle(.18+.118*i,.654,-1.29,.088,9);
  }
  for (let i=0;i<95;i++) {
    const x=-1.62+3.17*rng(),z=-2.42+3.12*rng();
    const length=.045+.15*rng();
    c.strokeStyle="#797a78";
    c.lineWidth=.002;
    c.strokeRect(x,z,.039,length);
    for (let j=0;j<length/.021;j++) {
      c.fillStyle="#737577";
      c.fillRect(x+.007,z+.004+j*.021,.007,.009);
      c.fillRect(x+.025,z+.004+j*.021,.007,.009);
    }
    land(x-.013,z);
  }
  for (const x of [-1.415,-.975,-.535,-.095]) {
    c.fillStyle="#08090d99";
    c.fillRect(x-.073,-2.31,.146,1.33);
    for (let j=0;j<66;j++) land(x-.066,-2.27+.018*j);
  }
  // Local occlusion around the socket base and between the memory banks.
  for (const [x,z,radius] of [[.955,-1.28,.83],[.313,-1.28,.47],[1.55,-1.28,.47],
      [-.442,.294,.67],[.974,-.26,.5]]) {
    const shadow=c.createRadialGradient(x,z,0,x,z,radius);
    shadow.addColorStop(0,"#020308cf");
    shadow.addColorStop(1,"#02030800");
    c.fillStyle=shadow;
    c.fillRect(x-radius,z-radius,2*radius,2*radius);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,roughness:.49,metalness:.23});
  material.addEventListener("dispose",()=>map.dispose());
  const foil=new T.Mesh(new T.PlaneGeometry(3.4,4.68),material);
  foil.rotation.x=-Math.PI/2;
  foil.position.set(0,-.49,-.18);
  foil.receiveShadow=true;
  parent.add(foil);
}

function components(p:Parts) {
  const cap=(x:number,z:number,r=.025)=>{
    p.post("charcoal",[x,-.483,z],r*1.12,.014);
    p.post("alloy",[x,-.452,z],r,.059);
    p.post("tin",[x,-.422,z],r*.84,.003);
    p.box("steel",[x+r*.42,-.420,z],[r*.24,.002,r*1.07]);
  };
  for (const z of [-2.192,-.319]) {
    p.eased("steel",[.955,-.454,z],[1.364,.072,.163]);
    for (let i=0;i<12;i++) {
      const x=.333+.113*i;
      p.eased("graphite",[x,-.443,z+.127],[.091,.094,.071]);
      p.box("steel",[x,-.395,z+.127],[.084,.003,.058]);
    }
    // A dark break in the silver extrusion exposes the lower heat spreader.
    for (let i=0;i<8;i++) {
      const line=z+(i-3.5)*.0196;
      p.box("darkSteel",[.955,-.365,line],[1.336,.106,.012]);
      for (const side of [-1,1])
        p.box("aluminum",[.955+side*.414,-.348,line],[.505,.141,.012]);
    }
    for (const x of [.31,1.60]) p.screw(x,-.276,z,.021);
  }
  for (let i=0;i<14;i++) cap(.15,-2.043+i*.112,.024);
  for (let i=0;i<9;i++) cap(.343+.116*i,-.09);
  for (let i=0;i<4;i++) {
    const x=-1.415+.44*i;
    for (let j=0;j<4;j++) cap(x-.131,-2.25+j*.34,.021);
    p.box("ink",[x,-.468,-.542],[.344,.044,.74]);
    p.eased("black",[x,-.438,-.542],[.338,.021,.727]);
    for (let n=0;n<14;n++) p.box("darkSteel",[x+(n-6.5)*.0225,-.422,-.542],[.009,.016,.709]);
    for (const z of [-.86,-.22]) p.screw(x,-.411,z,.016);
  }

  // Coin cell, spring contacts and exposed insulating collar.
  p.post("ink",[1.509,-.463,.038],.147,.054,[0,0,0],40);
  p.post("nickel",[1.509,-.422,.038],.126,.033,[0,0,0],48);
  p.post("tin",[1.509,-.405,.038],.117,.004,[0,0,0],48);
  p.box("silver",[1.509,-.401,-.062],[.042,.008,.083]);
  for (const t of [0,tau/4]) p.box("alloy",[1.509,-.402,.058],[.047,.003,.004],[0,t,0]);

  for (const [x,z,w,d] of [[-1.10,.30,.91,.49],[-.418,.30,.38,.49],[.714,.406,.405,.254]]) {
    p.eased("ink",[x,-.437,z],[w,.106,d]);
    p.eased("charcoal",[x,-.361,z],[w*.98,.049,d*.96]);
    for (const s of [-1,1]) for (const t of [-1,1])
      p.screw(x+s*(w*.5-.046),-.336,z+t*(d*.5-.046),.014);
  }
  // Low-profile chipset cooler, with a small horizontal blower.
  p.eased("black",[.113,-.421,.31],[.521,.138,.498]);
  for (let i=0;i<17;i++) p.box("darkSteel",[.113+(i-8)*.028,-.325,.31],[.014,.062,.468]);
  p.post("ink",[.113,-.292,.31],.174,.013,[0,0,0],36);
  p.post("charcoal",[.113,-.274,.31],.057,.034,[0,0,0],24);
  for (let i=0;i<11;i++) {
    const t=tau*i/11;
    p.eased("graphite",[.113+.099*Math.cos(t),-.278,.31+.099*Math.sin(t)],[.135,.019,.03],[0,-t+.28,0]);
  }

  // Controllers with exposed terminations and two rows of soldered passives.
  for (const [x,z] of [[1.203,.302],[1.524,.498],[.613,.116],[-1.58,-.055],[-.599,-.035]]) {
    p.box("ink",[x,-.469,z],[.141,.042,.141]);
    p.box("charcoal",[x,-.446,z],[.132,.006,.132]);
    for (let k=0;k<9;k++) {
      for (const s of [-1,1]) {
        p.box("tin",[x+s*.078,-.474,z+(k-4)*.014],[.024,.009,.006]);
        p.box("tin",[x+(k-4)*.014,-.474,z+s*.078],[.006,.009,.024]);
      }
    }
  }
  for (const [x,z,n] of [[-1.596,-1.863,28],[-1.137,-1.833,30],[-.681,-1.433,24],
      [-.231,-1.551,28],[.105,-.467,9],[1.408,.261,14],[.41,.065,18]]) {
    for (let k=0;k<n;k++) for (const s of [-1,1]) {
      const u=x+s*.02,v=z+k*.023;
      p.box("alloy",[u,-.483,v],[.029,.011,.013]);
      p.box(k%4===0 ? "cap":"charcoal",[u,-.475,v],[.016,.008,.013]);
    }
  }
  for (const x of [-1.641,-.712,.142,1.624]) for (const z of [-2.445,.653,2.101]) {
    if (x>0.2 && z<0) continue;
    p.post("gold",[x,-.49,z],.038,.005);
    p.post("steel",[x,-.58,z],.03,.073);
    p.screw(x,-.484,z);
  }
}

function frontBays(p:Parts) {
  // Two serviceable trays and two supply enclosures sit behind the perforated
  // front. The power harness terminates on the two inward-facing sockets.
  for (let i=0;i<4;i++) {
    const x=[-1.268,-.424,.417,1.255][i];
    const supply=i>1;
    const z=1.704;
    p.box("darkSteel",[x,-.447,z],[.793,.086,1.111]);
    if (supply) {
      p.eased("steel",[x,-.169,z],[.764,.552,1.037]);
      p.box("alloy",[x,.111,z],[.739,.009,1.019]);
      p.box("ink",[x,.112,1.204],[.198,.081,.091]);
      p.eased("black",[x,.116,1.217],[.175,.087,.077]);
      p.box("black",[x,.118,1.665],[.601,.009,.548]);
      for (let k=0;k<19;k++) {
        p.box("tin",[x,.126,1.665+(k-9)*.029],[.596,.013,.011]);
      }
      for (const s of [-1,1]) {
        p.box("alloy",[x+s*.108,.132,1.665],[.016,.007,.546]);
        p.box("darkSteel",[x+s*.352,-.108,z],[.041,.312,1.037]);
        for (const t of [-1,1]) p.screw(x+s*.312,.118,z+t*.42,.022);
      }
      p.eased("charcoal",[x,.128,2.042],[.395,.028,.071]);
      p.box("graphite",[x,.146,2.042],[.304,.017,.052]);
    } else {
      for (const s of [-1,1]) {
        p.box("steel",[x+s*.371,-.159,z],[.046,.525,1.077]);
        p.box("tin",[x+s*.36,.116,z],[.061,.024,1.095]);
      }
      for (let k=0;k<3;k++) {
        const y=-.32+.167*k;
        p.eased("silver",[x,y,z],[.685,.128,1.031]);
        p.box("graphite",[x,y+.069,z],[.648,.013,.973]);
        p.eased("ink",[x,y,2.23],[.687,.135,.054]);
        p.eased("black",[x,y,2.263],[.466,.083,.031]);
        p.box("green",[x-.30,y,2.261],[.031,.016,.013]);
      }
      p.box("black",[x,.092,z],[.587,.016,.884]);
      for (let k=0;k<19;k++) p.box("darkSteel",[x+(k-9)*.03,.11,z],[.012,.038,.791]);
      for (const s of [-1,1]) for (const t of [-1,1])
        p.screw(x+s*.319,.088,z+t*.45,.015);
    }
  }
}

export function installBoard(chassis:T.Group) {
  const parent=node(chassis,0,0,0);
  parent.name="SystemBoard";
  const parts=new Parts(parent);
  parts.box("charcoal",[0,-.5205,-.18],[3.40,.059,4.68]);
  solderMask(parent);
  cardSockets(parts);
  populateMemory(parts);
  rearPorts(parts);
  components(parts);
  frontBays(parts);
  const spin=installCooling(parts);
  parts.emit();
  return spin;
}
