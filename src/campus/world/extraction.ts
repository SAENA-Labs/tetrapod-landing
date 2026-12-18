import * as T from "three";
import { createServer } from "../../world/hardware";
import { alloy, attach, box, lerp, node, random, repeat, smooth, strokes } from "../../world/kit";
import { curve, type Shot } from "./camera";
import { portal } from "./portal";

function silicon() {
  // A field of speculative logic blocks, not a reproduction of a mask.
  return new T.ShaderMaterial({
    vertexShader: `
      varying vec2 tex;
      varying vec3 looking;
      void main(){
        tex = uv;
        vec4 mv = modelViewMatrix*vec4(position,1.);
        looking = -mv.xyz;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec2 tex;
      varying vec3 looking;
      float line(float z,float stride) {
        float w = z*stride;
        float aa = min(.45,fwidth(w));
        return 1.-smoothstep(.02,.061+aa,abs(fract(w)-.5));
      }
      void main() {
        vec2 t = abs(tex-.5);
        float zone = step(.385,t.y) + step(.379,t.x);
        vec2 b = t * mix(vec2(10.,12.5),vec2(30.,8.),min(zone,1.));
        vec2 gap = min(fract(b),1.-fract(b));
        float n = fract(sin(dot(floor(b),vec2(89.51,71.1)))*738.56);
        float film = dot(normalize(looking),normalize(vec3(.41,.39,.8)));
        float beam = .73*tex.x + .51*tex.y;
        vec3 spectrum = .5+.5*cos(vec3(1.,1.08,1.16)*(film+beam*.27)*38.);
        float trace = line(t.y,170.)+.32*line(t.x,140.);
        float buses = line(t.x,31.)+.86*line(t.y,19.);
        float edge = 1.-smoothstep(.007,.031,min(gap.x,gap.y));
        float flare = pow(max(0.,1.-abs(beam+film*.57-1.03)),10.);
        vec3 c = vec3(.056,.033,.12) + spectrum * (.07+.14*n+.159*trace);
        c += vec3(.26,.27,.34)*edge + .082*buses + flare*vec3(.56,.48,.85);
        c *= .74+.33*step(.015,t.x);
        gl_FragColor = vec4(c,1.);
      }`,
  });
}

function electronics(board: T.Group) {
  const substrate = alloy(0x10302c,.49,.33);
  const black = alloy(0x17181f,.43,.31);
  const silver = alloy(0xd1d2dd,.21,.81);
  const pads = alloy(0xceb594,.32,.39);
  const gold = alloy(0xe3b663,.22,.91);
  const vapor = alloy(0xc68854,.27,.78);
  const rng = random(62472);
  box(board,substrate,[3.325,.813,.046],[0,0,-.074],.018);
  box(board,substrate,[1.461,.092,.046],[-.48,-.437,-.074],.009);
  repeat(board,new T.BoxGeometry(.018,.073,.01),gold,54,(part,i)=>{
    part.position.set(-1.19+i*.0267,-.441,-.045);
  });
  const routes: number[] = [];
  for (let i=0;i<98;i++) {
    const side = i%2 ? -1:1;
    const y = (i%49-24)*.0131;
    const x = (.31+rng()*.32)*side;
    const y2 = y*(.84+.26*rng());
    routes.push(.186*side,y,-.049,x,y,-.049,
      x,y,-.049,x+Math.abs(y2-y)*side,y2,-.049,
      x+Math.abs(y2-y)*side,y2,-.049,1.58*side,y2,-.049);
  }
  strokes(board,routes,0x9d784b,.65);
  repeat(board,new T.BoxGeometry(.212,.171,.073),black,24,(part,i) => {
    part.position.set((.478+Math.floor((i%12)/3)*.252)*(i<12 ? 1:-1),((i%3)-1)*.226,-.009);
  });
  repeat(board,new T.BoxGeometry(.023,.012,.016),silver,149,(part,i) => {
    part.position.set((rng()-.5)*3.18,(i%2 ? 1:-1)*(.343+rng()*.041),-.039);
  });
  repeat(board,new T.CylinderGeometry(.031,.031,.09,12),silver,40,(part,i) => {
    part.rotation.x = Math.PI/2;
    part.position.set((i<20 ? 1:-1)*(1.405+.12*(i%2)),(Math.floor(i%20/2)-4.5)*.077,-.002);
  });

  const packageRoot = node(board,0,0,0);
  box(packageRoot,black,[.655,.652,.074],[0,0,-.01],.016);
  box(packageRoot,silver,[.611,.608,.051],[0,0,.039],.014);
  box(packageRoot,substrate,[.575,.571,.023],[0,0,.071],.009);
  box(packageRoot,silver,[.307,.308,.017],[0,0,.091],.006);
  box(packageRoot,black,[.301,.301,.031],[0,0,.114],.007);
  attach(packageRoot,new T.Mesh(new T.PlaneGeometry(.293,.293),silicon()),[0,0,.13]);
  for (const [size,z,material] of [
    [[.019,.053,.015],.094,silver],
    [[.018,.031,.017],.095,pads],
  ] as const) {
    repeat(packageRoot,new T.BoxGeometry(size[0],size[1],size[2]),material,68,(part,i) => {
      const across = i<34;
      const d = ((i%17)-8)*.0235;
      const sign = Math.floor(i/17)%2 ? 1:-1;
      part.position.set(across ? d:sign*.221,across ? sign*.221:d,z);
      part.rotation.z = across ? 0:Math.PI/2;
    });
  }
  repeat(packageRoot,new T.CylinderGeometry(.011,.011,.004,12),gold,4,(part,i)=>{
    part.position.set(i%2 ? .253:-.253,i<2 ? .253:-.253,.084);
    part.rotation.x = Math.PI/2;
  });

  const thermal = node(board,0,0,0);
  box(thermal,vapor,[2.41,.691,.031],[0,0,.154],.014);
  box(thermal,alloy(0x4c494a),[.58,.583,.017],[0,0,.134],.007);
  repeat(thermal,new T.BoxGeometry(.018,.672,.044),vapor,71,(part,i) => {
    part.position.set((i-35)*.0336,0,.181);
  });
  return { packageRoot, thermal };
}

const magnification = curve([6.28,.61],[6.42,.55],[6.61,.394],[6.82,.209],[7,.101],
  [7.18,.048],[7.34,.018],[7.54,.0081],[7.64,.0068]);
const optical = curve([6.27,45],[6.57,38],[7,43],[7.57,51]);

// The rack, case, GPU and die share a single transform hierarchy. The
// exposed PCB belongs to the third installed card. This is independent of
// both the separate fanless accelerator and the research ASIC experience.
export function rackAssembly(scene: T.Scene, next: T.Texture) {
  const server = createServer();
  const root = server.root;
  root.scale.setScalar(.12);
  scene.add(root);
  const card = server.anchors[1].parent!;
  const slot = card.position.clone();
  const cover = new T.Group();
  for (const part of [...card.children]) if (part instanceof T.Mesh) cover.add(part);
  card.add(cover);
  const board = node(card,0,0,0);
  board.rotation.y = Math.PI/2;
  const { packageRoot, thermal } = electronics(board);
  const reveal = portal(packageRoot,[0,0,.1307],.293,.293,next);
  const point = new T.Vector3();
  const view = new T.Vector3();
  const frame = new T.PerspectiveCamera();
  const reflection = attach(scene,new T.PointLight(0xffefda,0,.78,2));

  return (camera: T.PerspectiveCamera, {p,t,x,y,aspect}: Shot) => {
    root.visible = p > 4.44;
    const rack = smooth(5.36,5.68,p);
    const open = smooth(5.66,6.04,p);
    const take = smooth(6.018,6.39,p);
    const slip = smooth(6.26,6.56,p);
    const peel = smooth(6.38,6.69,p);
    const expose = smooth(6.49,6.84,p);
    root.position.set(0,1.2,lerp(-.3245,.565,rack));
    server.pose(open,t);
    card.position.z = slot.z + 3.93*take;
    card.position.y += .06*take;
    board.visible = take > 0;
    cover.position.set(.031*slip,1.52*slip,-.61*slip);
    thermal.position.set(-.13*peel,.961*peel,.29*peel);
    packageRoot.position.z = .059*expose;
    reveal(smooth(7.06,7.375,p),1-smooth(7.1,7.39,p));
    reflection.position.set(.34,1.51,.97);
    reflection.intensity = .081*smooth(5.38,5.82,p)*(1-smooth(6.82,7.28,p));

    if (p < 6.25) return point;
    const portrait = 1-smooth(.52,1.64,aspect);
    const focus = smooth(6.25,6.59,p);
    const straight = smooth(6.48,7.52,p);
    const d = magnification(p) * (1+portrait*lerp(.21,.5,smooth(6.66,7,p)));
    packageRoot.localToWorld(point.set(0,0,.1307));
    view.set(d,d*(lerp(.235,.069,straight)-y*.057),d*(lerp(.364,.079,straight)+x*.089));
    frame.position.copy(point).add(view);
    frame.lookAt(point);
    camera.position.lerp(frame.position,focus);
    camera.quaternion.slerp(frame.quaternion,focus);
    camera.near = lerp(.011,.00025,smooth(6.67,7.13,p));
    camera.far = lerp(120,4.8,smooth(6.72,7.17,p));
    camera.fov = lerp(camera.fov,optical(p) + portrait*(27-22*straight),focus);
    camera.updateProjectionMatrix();
    return point;
  };
}
