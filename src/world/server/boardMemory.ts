import * as T from "three";
import { node } from "../kit";
import { Parts } from "./boardParts";

function memoryOutline() {
  // Extrude a laminate with real retention cuts, registration holes and key.
  const shape=new T.Shape();
  shape.moveTo(-.729,-.194);
  shape.lineTo(-.056,-.194);
  shape.lineTo(-.056,-.157);
  shape.quadraticCurveTo(-.046,-.143,-.036,-.157);
  shape.lineTo(-.036,-.194);
  shape.lineTo(.729,-.194);
  shape.lineTo(.739,-.184);
  for (const [y,x] of [[-.099,.739],[-.099,.717],[-.058,.717],[-.058,.739],
                        [-.019,.739],[-.019,.717],[.022,.717],[.022,.739]]) shape.lineTo(x,y);
  shape.lineTo(.739,.184);
  shape.quadraticCurveTo(.739,.194,.729,.194);
  shape.lineTo(-.729,.194);
  shape.quadraticCurveTo(-.739,.194,-.739,.184);
  for (const [y,x] of [[.022,-.739],[.022,-.717],[-.019,-.717],[-.019,-.739],
                        [-.058,-.739],[-.058,-.717],[-.099,-.717],[-.099,-.739]]) shape.lineTo(x,y);
  shape.lineTo(-.739,-.184);
  shape.closePath();
  for (const x of [-.719,.719]) {
    for (const y of [-.168,.105]) {
      const hole=new T.Path();
      hole.absarc(x,y,.008,0,Math.PI*2,true);
      shape.holes.push(hole);
    }
  }
  return new T.ExtrudeGeometry(shape,{depth:.015,curveSegments:5,bevelEnabled:false})
    .translate(0,0,-.0075).rotateY(Math.PI/2);
}

function moduleParts(parts:Parts,pcb:T.BufferGeometry) {
  parts.add(pcb,"mask");
  for (const side of [-1,1]) {
    // The interruptions between the two groups of five leave space for
    // the register clock driver and its surrounding passives.
    for (const half of [-1,1]) {
      for (let i=0;i<5;i++) {
        const z=half*(.149+i*.122);
        for (const y of [-.033,.105]) {
          parts.box("ink",[side*.013,y,z],[.011,.131,.113]);
          parts.box("charcoal",[side*.019,y,z],[.002,.121,.104]);
          parts.box("graphite",[side*.0203,y+.048,z-.039],[.0009,.008,.008]);
        }
        for (let n=0;n<3;n++) {
          const v=z+(n-1)*.032;
          parts.box("alloy",[side*.009,-.125,v],[.004,.022,.011]);
          parts.box("charcoal",[side*.012,-.125,v],[.004,.013,.011]);
        }
      }
    }
    parts.eased("charcoal",[side*.014,-.039,.001],[.014,.159,.095]);
    for (const z of [-.055,.055]) {
      for (let k=0;k<6;k++) parts.box("tin",[side*.009,k*.022-.094,z],[.004,.011,.016]);
      for (let k=0;k<4;k++) {
        parts.box("nickel",[side*.010,.058+k*.036,z],[.006,.026,.015]);
        parts.box("cap",[side*.013,.058+k*.036,z],[.005,.015,.015]);
      }
    }
    // The copper stops at the laminate key. All gold fingers live below
    // the seated latch line, exposed when the outer stick is lifted.
    for (const [start,end,n] of [[-.696,.03,76],[.063,.696,68]]) {
      const pitch=(end-start)/n;
      for (let i=0;i<n;i++)
        parts.box("gold",[side*.0084,-.177,start+(i+.5)*pitch],[.0017,.031,pitch*.77]);
    }
  }
}

export function populateMemory(parts:Parts) {
  const pcb=memoryOutline();
  // The outer module has its own origin for the close-up. Its slot, keys
  // and end latches stay attached to the motherboard.
  const positions=[.217,.284,.351,.418,1.465,1.528,1.591,1.654];
  positions.forEach((x,index)=>{
    parts.at(x,-.278,-1.28);
    parts.box("charcoal",[0,-.205,0],[.054,.014,1.5]);
    for (const sign of [-1,1]) {
      parts.box("black",[sign*.018,-.171,0],[.015,.064,1.498]);
      parts.box("ink",[sign*.011,-.165,0],[.004,.05,1.496]);
      parts.box("charcoal",[0,-.145,sign*.756],[.05,.134,.034]);
      parts.eased("graphite",[0,-.094,sign*.756],[.048,.076,.031],[.27*sign,0,0]);
      parts.box("black",[0,-.081,sign*.736],[.039,.027,.023]);
    }
    parts.box("graphite",[0,-.173,.046],[.021,.044,.014]);
    if (index===positions.length-1) {
      const focus=node(parts.parent,x,-.278,-1.28);
      focus.name="ShowroomDimm";
      const module=new Parts(focus);
      moduleParts(module,pcb);
      module.emit();
    } else moduleParts(parts,pcb);
  });
  parts.at();
}

export function cardSockets(parts:Parts) {
  for (let slot=0;slot<4;slot++) {
    parts.at(-1.415+.44*slot,-.435,-1.685);
    parts.box("ink",[0,-.049,0],[.096,.012,1.22]);
    for (const s of [-1,1]) {
      parts.box("charcoal",[s*.028,.005,0],[.029,.100,1.22]);
      parts.box("tin",[s*.044,.018,0],[.006,.073,1.205]);
      parts.box("nickel",[s*.036,.055,0],[.022,.003,1.205]);
      parts.box("black",[0,.006,s*.597],[.084,.097,.023]);
      for (let i=0;i<82;i++) {
        const z=(i-40.5)*.0142;
        if (Math.abs(z+.440)<.015) continue;
        parts.box("gold",[s*.0138,.032,z],[.0028,.038,.0064]);
      }
      // The hook on the PCB enters the latch from above on assembly.
      parts.box("black",[s*.03,0,.643],[.028,.092,.084]);
      parts.box("smoke",[s*.03,.036,.674],[.022,.069,.044],[.32,0,0]);
    }
    parts.box("graphite",[0,0,-.44],[.045,.098,.019]);
  }
  parts.at();
}
