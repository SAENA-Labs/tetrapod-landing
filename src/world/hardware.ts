import * as T from "three";
import { installBoard } from "./server/board";
import { keyX, keyY } from "./server/intakeProfile";
import { serverFront, supplyInputs } from "./server/panels";
import { installCards, slotX } from "./server/cards";
import { alloy, attach, box, disc, node, random, repeat, smooth, strokes, type Assembly } from "./kit";

function guides(parent: T.Group, x: number, z: number) {
  const points: number[] = [];
  for (const u of [-x, x]) {
    for (const v of [-z, z]) {
      for (let i = 0; i < 40; i++) {
        points.push(u, i * .1 - 2, v, u, i * .1 - 1.958, v);
      }
    }
  }
  return strokes(parent, points, 0xe8dcff, .3);
}

function boardDetails(parent: T.Group, w: number, d: number, count: number) {
  const rng = random(182 + count);
  const traces: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rng() - .5) * w * .78;
    const z = (rng() > .5 ? 1 : -1) * d * .48;
    const start = rng() * .72 * z;
    const turn = x + Math.sign(x) * .193;
    traces.push(x,.033,start, x,.033,.75*z, x,.033,.75*z, turn,.033,.88*z,
      turn,.033,.88*z, turn,.033,z);
  }
  strokes(parent, traces, 0xa88d65, .63);
  repeat(parent, new T.BoxGeometry(.064,.038,.028), alloy(0xb5afbe, .26), count, (obj) => {
    obj.position.set((rng() - .5) * (w - .23), .05, (rng() - .5) * (d - .21));
  });
}

// The rear wall is open at each bracket and at the board's I/O shield.
// The narrow vertical rails leave the cards free to lift out of the case.
function serverRear(chassis:T.Group,cover:T.Group,metal:T.Material) {
  const frame = new T.Shape();
  frame.moveTo(-1.773,-.631);
  frame.lineTo(1.773,-.631);
  frame.lineTo(1.773,.584);
  for(let i=3;i>=0;i--){
    const x=slotX(i);
    frame.lineTo(x+.206,.584);
    frame.lineTo(x+.206,-.492);
    frame.lineTo(x-.206,-.492);
    frame.lineTo(x-.206,.584);
  }
  frame.lineTo(-1.773,.584);
  frame.closePath();
  const io=new T.Path();
  io.moveTo(.23,-.385);
  io.lineTo(.23,.035);
  io.lineTo(1.68,.035);
  io.lineTo(1.68,-.385);
  io.closePath();
  frame.holes.push(io);
  for(const x of [.585,1.324]){
    const bay=new T.Path();
    bay.moveTo(x-.349,.111);
    bay.lineTo(x-.349,.517);
    bay.lineTo(x+.349,.517);
    bay.lineTo(x+.349,.111);
    bay.closePath();
    frame.holes.push(bay);
  }
  const rear=new T.ExtrudeGeometry(frame,{
    depth:.061,curveSegments:3,bevelSize:.003,bevelThickness:.003,bevelSegments:2,
  });
  attach(chassis,new T.Mesh(rear,metal),[0,0,-2.649]);
  supplyInputs(chassis);
  box(cover,metal,[3.492,.057,.068],[0,.576,-2.615],.01);
  const heads=alloy(0x86858b,.26,.73);
  repeat(chassis,new T.CylinderGeometry(.024,.024,.009,16),heads,10,(o,i)=>{
    o.position.set(i<6 ? -1.64+.341*i : i%2 ? 1.719:.178,
      i<6 ? -.555 : i<8 ? .518:-.555,-2.655);
    o.rotation.x=-Math.PI/2;
  });
}

// The on-premises Mini Box is a deep server. The removable commercial GPU
// modules here have their own geometry, separate from the GPU AC study.
export function createServer() {
  const root = new T.Group();
  const cover = node(root, 0, 0, 0);
  const chassis = node(root, 0, 0, 0);
  const nickel = alloy(0xc9c7ce, .37, .74);
  const steel = alloy(0x76747f, .29);
  const metal = alloy(0x33323d, .43);
  const liner = alloy(0x11121b, .49, .36);

  const lid = box(cover,nickel,[3.64,.114,5.35],[0,.661,0],.054);
  box(chassis,nickel,[3.63,.103,5.36],[0,-.665,0],.047);
  serverRear(chassis,cover,metal);
  box(chassis,liner,[3.61,1.294,.16],[0,0,2.455],.043);
  box(chassis,nickel,[3.958,1.437,.146],[0,0,2.528],.072);
  for (const side of [-1,1]) {
    box(chassis,nickel,[.225,1.433,.165],[side * 1.863,0,2.621],.068);
    box(chassis,nickel,[3.671,.039,.171],[0,side * .698,2.618],.019);
  }

  const {intake,light}=serverFront(chassis);
  const sides = [-1,1].map((side) => {
    const x = side * 1.86;
    const panel = box(chassis,nickel,[.077,1.209,5.34],[side * 1.78,-.006,0],.034);
    for (const y of [-.521,.521]) {
      disc(chassis,steel,.04,.02,[x,y,2.705],24).rotation.x = Math.PI / 2;
    }
    const grip = new T.CatmullRomCurve3([
      new T.Vector3(x,.521,2.602), new T.Vector3(x,.521,2.784),
      new T.Vector3(x,.488,2.833), new T.Vector3(x,.419,2.843),
      new T.Vector3(x,-.419,2.843), new T.Vector3(x,-.488,2.833),
      new T.Vector3(x,-.521,2.784), new T.Vector3(x,-.521,2.602),
    ]);
    attach(chassis,new T.Mesh(new T.TubeGeometry(grip,48,.034,12),alloy(0xd3d1de,.14,.91)));
    return panel;
  });
  const runFans=installBoard(chassis);
  const modules=installCards(root);
  const cards=modules.map(module=>module.root);
  const guide = guides(root,1.485,1.856);
  return {
    root,cover,chassis,cards,modules,
    surfaces: { intake, lid, sides },
    anchors: [node(cover,-.68,.734,1.32),node(cards[2],.089,.458,.802),node(chassis,keyX,keyY,2.712)],
    pose(spread: number, seconds: number, _local = 0) {
      cover.position.y = 1.28 * spread;
      chassis.position.y = -1.34 * spread;
      runFans(seconds);
      // Unseat the edge contacts before spreading laterally. This keeps
      // the processor and memory bank visible through the open tray.
      const offset=smooth(.45,1,spread);
      cards.forEach((card,i)=>{
        card.position.x=slotX(i)-(3-i)*.165*offset;
        card.position.y=.07+.078*offset*(i%2 ? 1:-1);
      });
      guide.visible = spread > .02;
      guide.scale.y = .78 * spread;
      guide.material.opacity = .34 * spread;
      light.value = .073 + .017 * Math.sin(seconds * 1.68);
    },
  };
}

// Local Y is normal to the board, so both the installed view and cutaway
// can use the same semiconductor stack without flattening any components.
function chipPackage(parent: T.Group) {
  const substrate = alloy(0x18312e, .435, .27);
  const nickel = alloy(0xbfbfc8, .19, .8);
  const gold = alloy(0xeabb6e, .27, .91);
  const silicon = new T.MeshPhysicalMaterial({
    color: 0x564671, roughness: .116, metalness: .63,
    iridescence: .84, iridescenceIOR: 1.71, iridescenceThicknessRange: [220,430],
  });
  box(parent,substrate,[1.026,.049,1.026],[0,0,0],.022);
  box(parent,nickel,[.988,.018,.988],[0,.027,0],.009);
  box(parent,substrate,[.939,.016,.939],[0,.039,0],.007);
  box(parent,silicon,[.624,.048,.638],[0,.073,0],.014);
  repeat(parent,new T.BoxGeometry(.041,.032,.029),nickel,64,(item,i) => {
    const axis = Math.floor(i / 16);
    const along = ((i % 16) - 7.5) * .044;
    const side = axis % 2 ? -.379 : .379;
    item.position.set(axis < 2 ? along : side,.059,axis < 2 ? side : along);
  });
  repeat(parent,new T.CylinderGeometry(.016,.016,.02,10),gold,4,(item,i) => {
    item.position.set(i % 2 ? .442 : -.442,.046,i < 2 ? -.442 : .442);
  });
  repeat(parent,new T.SphereGeometry(.013,6,4),gold,196,(item,i) => {
    item.position.set((i % 14 - 6.5) * .065,-.029,(Math.floor(i / 14) - 6.5) * .065);
  });
}

export function createAccelerator(): Assembly {
  const root = new T.Group();
  const cooler = node(root,0,0,0);
  const chip = node(root,0,0,0);
  const board = node(root,0,0,0);
  const silver = alloy(0xc7c8d1, .285, .79);
  const nickel = alloy(0x767986, .251, .76);
  const graphite = alloy(0x282735, .317, .66);
  const black = alloy(0x0f1016, .48, .2);
  const gold = alloy(0xebb753, .28, .91);
  const violet = alloy(0x992be6, .196, .56);
  violet.emissive.set(0x6d28d9);
  violet.emissiveIntensity = .62;

  box(cooler,silver,[5.624,.619,1.767],[0,0,0],.048);
  box(cooler,black,[5.532,.022,1.687],[0,.311,0],.01);
  // Long passive fins with open channels. The single inlay is anodised.
  repeat(cooler,new T.BoxGeometry(5.514,.109,.023),graphite,20,(item,i) => {
    item.position.set(0,.367,(i - 9.5) * .0821);
  });
  repeat(cooler,new T.BoxGeometry(5.511,.008,.007),nickel,20,(item,i) => {
    item.position.set(0,.421,(i - 9.5) * .0821 - .008);
  });
  box(cooler,violet,[5.504,.018,.025],[0,.427,-.289],.007);
  box(cooler,alloy(0xb28163, .26, .85),[1.064,.023,1.061],[0,-.31,0],.011);
  chipPackage(chip);
  box(board,alloy(0x132728,.412,.36),[5.512,.058,1.718],[0,0,0],.017);
  boardDetails(board,5.512,1.718,219);
  box(board,graphite,[1.102,.019,1.102],[0,.046,0],.009);
  repeat(board,new T.BoxGeometry(.302,.073,.233),black,24,(item,i) => {
    const x = (.808 + Math.floor((i % 12) / 3) * .376) * (i < 12 ? 1 : -1);
    item.position.set(x,.071,((i % 3) - 1) * .323);
  });
  repeat(board,new T.CylinderGeometry(.053,.053,.127,12),nickel,18,(item,i) => {
    item.position.set(2.298 + .154 * (i % 3), .083, (Math.floor(i / 3) - 2.5) * .232);
  });
  box(board,graphite,[1.203,.057,.243],[-1.443,0,.947],.021);
  repeat(board,new T.BoxGeometry(.017,.006,.13),gold,53,(item,i) => {
    item.position.set(-1.443 + (i - 26) * .0218,.029,.994);
  });
  // Perforated screw tab on the left edge of the PCIe board.
  box(board,silver,[.055,.874,2.187],[-2.843,.385,.192],.019);
  box(board,silver,[.305,.874,.043],[-2.968,.385,-.887],.016);
  repeat(board,new T.BoxGeometry(.007,.063,.133),black,48,(item,i) => {
    item.position.set(-2.872,.081 + (i % 6) * .127, (Math.floor(i / 6) - 3.5) * .187);
  });
  const guide = guides(root,1.978,.432);
  return {
    root,
    anchors: [node(cooler,.723,.439,-.278),node(chip,0,.119,0),node(board,-1.443,.035,.963)],
    pose(spread) {
      const lift = smooth(0,.96,spread);
      const a = 1.49 - .752 * lift;
      const sin = Math.sin(a), cos = Math.cos(a);
      cooler.rotation.x = chip.rotation.x = board.rotation.x = a;
      cooler.position.set(0, .126 * cos + 1.589 * spread, .126 * sin + .39 * spread);
      chip.position.set(0, -.308 * cos, -.308 * sin + .326 * spread);
      chip.scale.setScalar(1 + .39 * lift);
      board.position.set(0, -.402 * cos - 1.34 * spread, -.402 * sin - .43 * spread);
      guide.visible = spread > .018;
      guide.scale.y = .747 * spread;
      guide.material.opacity = .32 * spread;
    },
  };
}
