import { across, Parts, type Paint } from "./boardParts";

// The rear panel is viewed along +Z. Local X therefore increases to the
// viewer's left. The chassis opening overlaps the rolled edge on all sides.
export function rearPorts(p:Parts) {
  p.at(.955,-.175,-2.658);
  p.eased("steel",[0,0,.178],[1.436,.402,.35]);
  p.box("tin",[0,0,0],[1.48,.446,.012]);
  p.box("darkSteel",[0,0,-.007],[1.447,.411,.006]);
  for (const side of [-1,1]) {
    p.box("nickel",[0,side*.215,-.009],[1.476,.008,.008]);
    p.box("nickel",[side*.733,0,-.009],[.008,.429,.008]);
    for (const y of [-.205,.205]) {
      p.post("alloy",[side*.727,y,-.011],.010,.008,across);
      p.post("graphite",[side*.727,y,-.016],.005,.003,across,6);
    }
  }

  function socket(x:number,y:number,w:number,h:number,frame:Paint="tin") {
    p.box("ink",[x,y,-.012],[w,h,.006]);
    for (const side of [-1,1]) {
      p.box(frame,[x,y+side*h*.5,-.018],[w+.006,.005,.016]);
      p.box(frame,[x+side*w*.5,y,-.018],[.005,h,.016]);
    }
  }

  // Six teal insert receptacles in pairs under three shielded network jacks.
  for (const x of [.09,-.261,-.455]) {
    for (const y of [-.054,-.128]) {
      socket(x,y,.124,.053);
      p.box("jade",[x,y+.008,-.019],[.111,.017,.007]);
      for (let i=0;i<4;i++)
        p.box("gold",[x+(i-1.5)*.024,y-.002,-.018],[.006,.006,.006]);
      for (const s of [-1,1]) p.box("steel",[x+s*.038,y-.021,-.019],[.017,.005,.009]);
    }
    p.eased("alloy",[x,.062,-.012],[.145,.100,.014]);
    p.box("ink",[x,.05,-.020],[.111,.065,.006]);
    p.box("ink",[x,.088,-.020],[.059,.023,.006]);
    p.box("charcoal",[x,.086,-.023],[.041,.014,.005]);
    for (const s of [-1,1]) {
      p.box("black",[x+s*.053,.091,-.02],[.027,.013,.006]);
      p.box(s>0 ? "green":"smoke",[x+s*.053,.091,-.024],[.019,.009,.003]);
      p.box("nickel",[x+s*.053,.065,-.022],[.011,.014,.007]);
    }
    for (let i=0;i<8;i++)
      p.box("gold",[x+.011*(i-3.5),.032,-.022],[.003,.022,.003],[-.54,0,0]);
  }
  for (const y of [.045,-.082]) {
    // Small oval connector and a separate keyed digital video opening.
    p.eased("nickel",[.321,y,-.014],[.059,.113,.008]);
    p.eased("ink",[.321,y,-.021],[.041,.089,.009]);
    p.eased("graphite",[.321,y,-.026],[.009,.069,.005]);
    for (const sign of [-1,1])
      p.post("ink",[.321,y+sign*.035,-.021],.019,.009,across);
    socket(.241,y,.058,.089,"black");
    p.box("graphite",[.252,y,-.019],[.009,.068,.006]);
    p.box("steel",[.215,y+.032,-.019],[.022,.004,.013],[0,0,.78]);
    for (let n=0;n<10;n++) p.box("gold",[.246,y+.0063*(n-4.5),-.022],[.003,.003,.003]);
  }

  // D-sub shell with rolled strips, tapered sides, 3 staggered rows of sockets
  // and two threaded hexagonal jackscrews.
  const x=-.08,y=.001;
  p.eased("nickel",[x,y,-.023],[.101,.167,.029]);
  p.eased("blue",[x,y,-.038],[.072,.133,.012]);
  for (const side of [-1,1]) {
    p.box("alloy",[x,y+side*.071,-.04],[.079,.009,.019],[0,0,side*.103]);
    p.box("silver",[x+side*.042,y,-.040],[.006,.141+side*.009,.018]);
    p.post("nickel",[x,y+side*.108,-.025],.027,.034,across,6);
    p.post("tin",[x,y+side*.108,-.044],.016,.009,across,20);
    p.post("darkSteel",[x,y+side*.108,-.049],.009,.004,across);
  }
  for (const column of [-1,0,1]) {
    for (let k=0;k<5;k++) {
      const v=y+(k-2)*.024+(column===0 ? -.006:.003);
      p.post("ink",[x+column*.019,v,-.045],.0055,.003,across,10);
    }
  }

  for (const y of [.082,-.015]) {
    p.post("ink",[-.618,y,-.017],.039,.014,across,24);
    p.post("gold",[-.618,y,-.025],.032,.008,across,24);
    p.post("ink",[-.618,y,-.031],.023,.006,across,24);
  }
  socket(.601,-.103,.065,.124);
  p.box("graphite",[.614,-.103,-.02],[.015,.107,.009]);
  for (const x of [-.62,.483]) {
    p.box("ink",[x,-.139,-.016],[.057,.036,.014]);
    p.eased("tin",[x,-.139,-.025],[.03,.022,.012]);
  }
  p.at();
}
