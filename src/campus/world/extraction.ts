import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createServer } from "../../world/hardware";
import { alloy, attach, box, lerp, node, random, repeat, smooth } from "../../world/kit";
import { boardMask, brushedFinish, silicon } from "./board";
import { curve, type Shot } from "./camera";
import { portal } from "./portal";

function electronics(board: T.Group, grain: T.Texture, brush: T.Texture, mask: T.Texture) {
  const substrate = alloy(0x10312b,.56,.21);
  const black = alloy(0x1b1e20,.69,.11);
  const silver = alloy(0xc3c6c8,.29,.88);
  const pads = alloy(0xbaa482,.38,.39);
  const gold = alloy(0xd2aa57,.28,.91);
  const vapor = alloy(0xc28256,.31,.87);
  silver.roughnessMap = vapor.roughnessMap = brush;
  black.roughnessMap = grain;
  const rng = random(62472);
  const lacquer = new T.MeshStandardMaterial({ map:mask,roughness:.48,metalness:.27 });
  attach(board,new T.Mesh(new T.PlaneGeometry(3.31,.802),lacquer),[0,0,-.0506]);
  // Registers, terminations and fine-pitch ceramic bypass capacitors.
  const memory = (part: T.Object3D,i:number) => {
    part.position.set((.476+Math.floor((i%12)/3)*.251)*(i<12 ? 1:-1),((i%3)-1)*.224,-.029);
  };
  repeat(board,new RoundedBoxGeometry(.209,.17,.039,3,.004),black,24,memory);
  repeat(board,new T.CylinderGeometry(.006,.006,.001,10),alloy(0x696961,.62,.13),24,(part,i)=>{
    memory(part,i);
    part.rotation.x = Math.PI/2;
    part.position.x -= .086;
    part.position.y += .068;
    part.position.z = -.009;
  });
  const ceramics = (part: T.Object3D,i:number) => {
    const channel = Math.floor(i/6);
    part.position.set((channel%16-7.5)*.197+((i%6)-2.5)*.026,
      (i<96 ? 1:-1)*.36,-.043);
  };
  repeat(board,new T.BoxGeometry(.018,.035,.014),silver,192,ceramics);
  repeat(board,new T.BoxGeometry(.0185,.021,.015),pads,192,ceramics);
  const choke = (part:T.Object3D,i:number) => {
    part.position.set((i<20 ? 1:-1)*(1.389+.104*(i%2)),(Math.floor(i%20/2)-4.5)*.069,.001);
    part.rotation.x = Math.PI/2;
  };
  repeat(board,new T.CylinderGeometry(.029,.029,.093,24),silver,40,choke);
  repeat(board,new T.CylinderGeometry(.027,.027,.011,24),black,40,(part,i)=>{
    choke(part,i);
    part.position.z+=.037;
  });
  repeat(board,new T.BoxGeometry(.035,.002,.002),alloy(0x4d5251),40,(part,i)=>{
    choke(part,i);
    part.rotation.set(0,0,rng()*Math.PI);
    part.position.z+=.047;
  });

  const packageRoot = node(board,0,0,0);
  box(packageRoot,black,[.657,.653,.074],[0,0,-.01],.007);
  box(packageRoot,silver,[.619,.614,.045],[0,0,.038],.007);
  box(packageRoot,substrate,[.575,.571,.023],[0,0,.071],.004);
  box(packageRoot,silver,[.311,.309,.017],[0,0,.091],.003);
  box(packageRoot,black,[.299,.299,.031],[0,0,.114],.002);
  attach(packageRoot,new T.Mesh(new T.PlaneGeometry(.293,.293),silicon()),[0,0,.13]);
  const bridge = (part:T.Object3D,i:number) => {
    const row = Math.floor(i/21), sign = row%2 ? 1:-1;
    const d = (i%21-10)*.0187;
    part.position.set(row<2 ? d:sign*.221,row<2 ? sign*.221:d,.091);
    part.rotation.z = row<2 ? 0:Math.PI/2;
  };
  repeat(packageRoot,new T.BoxGeometry(.014,.048,.016),silver,84,bridge);
  repeat(packageRoot,new T.BoxGeometry(.0142,.027,.017),pads,84,bridge);
  repeat(packageRoot,new T.SphereGeometry(.0067,12,8),silver,20*20,(part,i)=>{
    part.position.set((i%20-9.5)*.029,(Math.floor(i/20)-9.5)*.029,-.052);
  });
  repeat(packageRoot,new T.CylinderGeometry(.011,.011,.004,12),gold,4,(part,i)=>{
    part.position.set(i%2 ? .253:-.253,i<2 ? .253:-.253,.084);
    part.rotation.x = Math.PI/2;
  });

  const thermal = node(board,0,0,0);
  const sink = node(thermal,0,0,0);
  box(thermal,vapor,[2.51,.693,.026],[0,0,.155],.009);
  box(thermal,alloy(0x635f5b,.68,.09),[.38,.38,.013],[0,0,.136],.006);
  box(sink,silver,[2.56,.71,.009],[0,0,.174],.004);
  repeat(sink,new T.BoxGeometry(.008,.696,.067),silver,109,(part,i) => {
    part.position.set((i-54)*.0234,0,.211);
  });
  repeat(thermal,new T.CylinderGeometry(.015,.015,2.47,12),vapor,4,(part,i) => {
    part.rotation.z = Math.PI/2;
    part.position.set(0,(i-1.5)*.149,.166);
  });
  return { packageRoot,thermal,sink };
}

function chassisDetails(server: ReturnType<typeof createServer>,brush:T.Texture) {
  const rail = alloy(0x808589,.37,.88);
  const shell = alloy(0x484c52,.44,.71);
  const dark = alloy(0x151719,.59,.32);
  shell.roughnessMap = rail.roughnessMap = brush;
  const { lid,sides } = server.surfaces;
  const tray = lid.parent!;
  const slide = node(server.root,0,-.41,-2.54);
  // The lid and sides use the same brushed finish. Retain shared materials
  // on the server itself, including the visible nickel mounting ears.
  lid.material = shell;
  for (const side of sides) side.material = shell;
  for (const side of [-1,1]) {
    box(slide,rail,[.051,.184,4.91],[1.824*side,0,0],.014);
    box(slide,dark,[.053,.059,4.83],[1.83*side,.012,-.019],.011);
    box(slide,rail,[.041,.023,4.8],[1.86*side,.028,-.021],.006);
    box(tray,dark,[.017,.002,5.04],[side*1.649,.719,0]);
  }
  const fastening = (part:T.Object3D,i:number) => {
    part.position.set(i%2 ? 1.724:-1.724,.719,Math.floor(i/2)*1.219-2.438);
  };
  repeat(tray,new T.CylinderGeometry(.029,.039,.008,14),rail,10,fastening);
  repeat(tray,new T.BoxGeometry(.036,.002,.008),dark,20,(part,i)=>{
    fastening(part,i%10);
    part.rotation.y = (i>9 ? Math.PI/2 : 0)+i*.096;
    part.position.y+=.0045;
  });
  // Service sticker and a machine-readable strip under the lid catches.
  box(tray,alloy(0xb0b1ad,.75,.04),[.74,.003,.378],[-.971,.72,.732]);
  repeat(tray,new T.BoxGeometry(.006,.001,.111),dark,38,(part,i)=>{
    part.scale.x=1+.45*Math.sin(i*3.73);
    part.position.set(-1.273+i*.016,.722,.814);
  });
  repeat(tray,new T.BoxGeometry(.57,.001,.008),dark,4,(part,i)=>{
    part.scale.x = 1-.117*i;
    part.position.set(-.988-.033*i,.722,.593+i*.035);
  });
  return slide;
}

const magnification = curve([6.28,.61],[6.42,.55],[6.61,.394],[6.82,.209],[7,.101],
  [7.18,.048],[7.34,.018],[7.54,.0081],[7.64,.0068]);
const optical = curve([6.27,45],[6.57,38],[7,43],[7.57,51]);

// The third installed commercial card stays in the chassis hierarchy as it
// clears the rack, rolls open, and separates into the thermal and logic layers.
export function rackAssembly(scene:T.Scene,next:T.Texture,grain:T.Texture,textures:Set<T.Texture>) {
  const server = createServer();
  const root = server.root;
  root.scale.setScalar(.12);
  scene.add(root);
  const brush = brushedFinish();
  const mask = boardMask();
  textures.add(brush);
  textures.add(mask);
  const slide = chassisDetails(server,brush);
  const {root:card,board:pcb,shell,backplate} = server.modules[2];
  const slot = card.position.clone();
  // The card keeps its original bracket, edge contacts and solder mask.
  // The close view adds components on the PCB's +X face, independent
  // of the casing, so its edge connector never moves with the heatsink.
  const board = node(pcb,.0436,0,0);
  board.rotation.y = Math.PI/2;
  board.scale.set(.724,1,.59);
  const { packageRoot,thermal,sink } = electronics(board,grain,brush,mask);
  packageRoot.scale.y=.724;
  const reveal = portal(packageRoot,[0,0,.1307],.293,.293,next);
  const point = new T.Vector3();
  const view = new T.Vector3();
  const frame = new T.PerspectiveCamera();
  const reflection = attach(scene,new T.PointLight(0xffefda,0,.78,2));
  root.traverse(item => {
    if (item instanceof T.Mesh && item.material instanceof T.MeshStandardMaterial) {
      item.receiveShadow = true;
      item.castShadow = !(item instanceof T.InstancedMesh);
    }
  });
  const guide = root.children.find(child => child instanceof T.LineSegments);

  return (camera: T.PerspectiveCamera, {p,t,x,y,aspect}: Shot) => {
    root.visible = p > 4.44;
    const rack = smooth(5.36,5.68,p);
    const open = smooth(5.72,6.04,p);
    const take = smooth(6.018,6.39,p);
    const slip = smooth(6.26,6.56,p);
    const peel = smooth(6.36,6.52,p);
    const clear = smooth(6.39,6.68,p);
    const expose = smooth(6.49,6.84,p);
    const roll = smooth(6.29,6.59,p)*(1-smooth(6.74,7.06,p));
    root.position.set(0,1.2,lerp(-.3245,.565,rack));
    server.pose(open,t);
    if (guide) guide.visible=false;
    slide.visible = rack>.04;
    slide.position.z = lerp(-1.57,-3.2,rack);
    slide.position.y = -.41-1.34*open;
    card.position.z = lerp(slot.z,3.839,take);
    card.position.y += .06*take;
    card.position.x = lerp(card.position.x,-.067,smooth(6.23,6.47,p));
    card.rotation.z = roll*1.09;
    board.visible = take > 0;
    shell.position.set(.697*slip,-1.328*slip,-.817*slip);
    backplate.position.set(-.849*slip,-.11*slip,-.298*slip);
    // Lift the plate, paste and fins together, then clear the short edge before the card levels.
    thermal.position.set(-.084*clear,1.39*clear,.31*peel);
    sink.position.z = .115*smooth(6.31,6.56,p);
    packageRoot.position.z = .059*expose;
    reveal(smooth(7.06,7.375,p),1-smooth(7.1,7.39,p));
    reflection.position.set(.34,1.51,.97);
    reflection.intensity = .081*smooth(5.38,5.82,p)*(1-smooth(6.82,7.28,p));

    if (p < 6.25) return point;
    const portrait = 1-smooth(.52,1.64,aspect);
    const focus = smooth(6.25,6.59,p);
    const straight = smooth(6.92,7.52,p);
    const d = magnification(p) * lerp(.91,.724,smooth(6.47,6.98,p))
      * (1+portrait*lerp(.21,.5,smooth(6.66,7,p)));
    packageRoot.localToWorld(point.set(0,0,.1307));
    // Approach from the opposite edge in card space, then face the die squarely for the portal.
    const level = smooth(6.74,7.365,p);
    const distance = d*Math.hypot(1,lerp(.627,.069,straight),lerp(.492,.079,straight));
    view.set(1,-.54*roll-y*.057,.492*(1-level)+x*.089)
      .applyQuaternion(card.quaternion)
      .setLength(distance);
    frame.position.copy(point).add(view);
    frame.lookAt(point);
    camera.position.lerp(frame.position,focus);
    camera.quaternion.slerp(frame.quaternion,focus);
    camera.focus = lerp(camera.focus,view.length(),focus);
    camera.near = lerp(.011,.00025,smooth(6.67,7.13,p));
    camera.far = lerp(120,4.8,smooth(6.72,7.17,p));
    camera.fov = lerp(camera.fov,optical(p) + portrait*(27-22*straight),focus);
    camera.updateProjectionMatrix();
    return point;
  };
}
