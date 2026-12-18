import * as T from "three";
import { createServer } from "@/world/hardware";
import { release, smooth } from "@/world/kit";
import { makePlinth } from "./floor";
import { anodize, softboxes } from "./finish";
import { arc, inspection, type Shot, views } from "./views";

const { clamp, degToRad, lerp } = T.MathUtils;

type Config = {
  canvas: HTMLCanvasElement;
  shot: Shot;
  reduced: MediaQueryList;
  onPose: (frame: number | null) => void;
  onUnavailable: () => void;
};

export function mountOrbit({canvas,shot,reduced,onPose,onUnavailable}: Config) {
  const renderer = new T.WebGLRenderer({
    canvas, antialias:true, alpha:false, powerPreference:"low-power",
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.AgXToneMapping;
  renderer.toneMappingExposure = 1.34;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0x101016);
  const reflective = renderer.extensions.has("EXT_color_buffer_float")
    || renderer.extensions.has("EXT_color_buffer_half_float");
  const environment = reflective ? softboxes() : null;
  scene.environment = environment;
  scene.environmentIntensity = .94;
  const server = createServer();
  scene.add(server.root);
  const memory = server.root.getObjectByName("ShowroomDimm");
  const memorySeat = memory?.position.y ?? 0;
  const card = server.cards[3];
  const cardSeat = card.position.y;
  const lid = server.cover;
  server.root.traverse(child=>{
    if (!(child instanceof T.Mesh) || !(child.material instanceof T.MeshStandardMaterial)) return;
    child.receiveShadow = true;
    child.castShadow = !child.material.transparent && (!(child instanceof T.InstancedMesh) || child.count<192);
  });

  const light = (position: [number,number,number],color:number,intensity:number) => {
    const lamp = new T.DirectionalLight(color,intensity);
    lamp.position.set(...position);
    scene.add(lamp);
    return lamp;
  };
  const key = light([3.8,8.4,4.3],0xfff5e5,2.14);
  light([-3,2.2,-5],0xe1edff,1.62);
  light([.2,2.5,6],0xf0f2ff,.76);
  scene.add(new T.HemisphereLight(0xe3ebf6,0x7e716a,reflective ? .16:.97));
  key.castShadow = true;
  const size = canvas.clientWidth<660 ? 1024:1536;
  key.shadow.mapSize.set(size,size);
  Object.assign(key.shadow.camera,{left:-3.55,right:3.55,bottom:-3.6,top:3.6,near:4.5,far:16});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .004;
  key.shadow.bias = -.00018;
  key.shadow.radius = 1.85;
  key.shadow.autoUpdate = false;
  key.shadow.needsUpdate = true;

  const floor = reflective ? makePlinth(canvas.clientWidth>640):null;
  if (floor) {
    scene.add(floor);
    floor.position.y = -.733;
  }
  const camera = new T.PerspectiveCamera(21,1,.035,110);
  const view = new T.Vector3();
  const side = new T.Vector3();
  const vertical = new T.Vector3();
  const corner = new T.Vector3();
  const up = new T.Vector3(0,1,0);
  const center = new T.Vector3();
  const extent = new T.Vector3();
  const live = { yaw:shot.yaw, pitch:shot.pitch, cover:0, card:0, dimm:0 };
  const amounts = views.map(()=>0);
  let width = 0;
  let height = 0;
  let disposed = false;
  let visible = false;
  let previous = 0;
  let seconds = 0;
  let frame = 0;
  let direction = -1;
  let shown: number | null | undefined;
  let near = false;
  const finish = anodize(server.surfaces);

  // Fit the corners of the selected part to the unobstructed area between
  // the tools. The viewpoint can rotate about that part without panning
  // back to the centre of a five-unit-deep chassis.
  function compose() {
    const a = degToRad(live.yaw);
    const e = degToRad(live.pitch);
    view.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
    side.crossVectors(up,view).normalize();
    vertical.crossVectors(view,side);
    const inspect = amounts.reduce((sum,value)=>sum+value,0);
    center.set(0,0,0);
    extent.set(1.99,.74,2.87).multiplyScalar(Math.max(0,1-inspect));
    views.forEach(({center:at,half,key},i)=>{
      const f = amounts[i];
      if (!f) return;
      const amount = key==="memory" ? (live.dimm-1)*1.30 : key==="gpu" ? (live.card-1)*1.05 : 0;
      center.x+=at[0]*f;
      center.y+=(at[1]+amount)*f;
      center.z+=at[2]*f;
      extent.x+=half[0]*f;
      extent.y+=half[1]*f;
      extent.z+=half[2]*f;
    });
    // A wider macro angle lets the board fill a tall display. Keep enough
    // distance while moving between targets to clear the case walls.
    camera.fov = lerp(20,28,inspect);
    camera.updateProjectionMatrix();
    const sy = Math.tan(degToRad(camera.fov)/2);
    const sx = sy*camera.aspect;
    const fitY = clamp(1-(width<550 ? 138:170)/height,.48,.85);
    const fitX = width<600 ? .914 : lerp(.82,.89,inspect);
    let radius = 0;
    for (let x=-1;x<=1;x+=2) for (let y=-1;y<=1;y+=2) for (let z=-1;z<=1;z+=2) {
      corner.set(extent.x*x,extent.y*y,extent.z*z);
      radius = Math.max(radius,corner.dot(view)+Math.max(
        Math.abs(corner.dot(side))/(sx*fitX),
        Math.abs(corner.dot(vertical))/(sy*fitY),
      ));
    }
    const turning = smooth(4,79,Math.abs(arc(shot.yaw-live.yaw)));
    const crossing = amounts.reduce((sum,value)=>sum+value*(1-value),0);
    radius += 2.3*turning*inspect + 3.8*crossing;
    camera.position.copy(view).multiplyScalar(radius).add(center);
    camera.lookAt(center);
    if (floor) floor.visible = inspect<.25;
  }

  function update(now:number) {
    const dt = previous ? Math.min(.05,(now-previous)/1000) : 1/60;
    previous = now;
    const automatic = shot.turning && !reduced.matches;
    const target = inspection(shot.inspect);
    if (automatic) {
      if (target) {
        const angle = arc(shot.yaw-target.yaw);
        if (Math.abs(angle)>=target.orbit) direction = angle>0 ? -1:1;
        shot.yaw = target.yaw+clamp(angle+direction*dt*8,-target.orbit,target.orbit);
      } else {
        // Both sides of the chassis and the connector panel are modelled.
        shot.yaw = arc(shot.yaw-direction*dt*7.4);
        shot.pitch = 10+12*Math.sin(degToRad(shot.yaw))**2;
      }
    }
    if (!reduced.matches) seconds += dt;
    let moving = false;
    const damp = (v:number,goal:number,duration:number) => {
      if (reduced.matches || Math.abs(v-goal)<.0008) return goal;
      moving = true;
      return lerp(v,goal,1-Math.exp(-dt/duration));
    };
    live.yaw = damp(shot.yaw+arc(live.yaw-shot.yaw),shot.yaw,shot.dragging ? .039:.18);
    live.pitch = damp(live.pitch,shot.pitch,shot.dragging ? .045:.19);

    // Keep the tray seated. Only the cover moves when opening. A dedicated
    // inspection raises one item after the lid has travelled clear.
    const previousCover = live.cover, previousCard = live.card, previousDimm = live.dimm;
    live.card = damp(live.card,shot.inspect==="gpu" && (reduced.matches || live.cover>.62) ? 1:0,.157);
    live.dimm = damp(live.dimm,shot.inspect==="memory" && (reduced.matches || live.cover>.62) ? 1:0,.157);
    const clearing = target || Math.max(live.card,live.dimm)>.16;
    live.cover = damp(live.cover,clearing ? 1:0,.137);
    views.forEach((preset,i)=>{
      amounts[i] = damp(amounts[i],target===preset ? 1:0,.198);
    });
    server.pose(0,seconds,0);
    lid.visible = live.cover<.78;
    lid.position.set(-6.4*smooth(.11,.78,live.cover),.31*smooth(0,.22,live.cover),0);
    card.position.y = cardSeat+1.05*live.card;
    if (memory) memory.position.y = memorySeat+1.30*live.dimm;
    if (previousCover!==live.cover || previousCard!==live.card || previousDimm!==live.dimm) {
      key.shadow.needsUpdate = true;
    }
    compose();
    renderer.render(scene,camera);
    const aligned = Math.abs(arc(live.yaw-shot.yaw))<1.25
      && Math.abs(live.pitch-shot.pitch)<1.25
      && Math.abs(live.cover-Number(Boolean(target)))<.04
      && amounts.every((amount,i)=>Math.abs(amount-Number(views[i]===target))<.045);
    const photograph = aligned ? shot.frame:null;
    if (shown!==photograph) {
      shown = photograph;
      onPose(photograph);
    }
    if (automatic || moving) request();
    else previous = 0;
  }

  function tick(now:number) {
    frame = 0;
    if (!visible || disposed || document.hidden || !width || !height) return;
    try {
      update(now);
    } catch {
      onUnavailable();
    }
  }
  function request() {
    if (!disposed && visible && !frame && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const w = Math.round(canvas.clientWidth);
    const h = Math.round(canvas.clientHeight);
    if (w===width && h===height) return;
    width = w;
    height = h;
    if (!w || !h) return;
    const budget = Math.sqrt(2_450_000/(w*h));
    renderer.setPixelRatio(Math.min(2.4,window.devicePixelRatio || 1,budget));
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    request();
  }
  function visibility() {
    const activeModal = document.querySelector("dialog[open]");
    const active = near && !document.hidden && (!activeModal || activeModal.contains(canvas));
    if (active===visible) return;
    visible = active;
    previous = 0;
    if (visible) { resize(); request(); }
    else { cancelAnimationFrame(frame); frame = 0; }
  }
  const viewport = new IntersectionObserver(entries=>{
    near = entries[entries.length-1].isIntersecting;
    visibility();
  });
  viewport.observe(canvas);
  const monitor = new ResizeObserver(resize);
  monitor.observe(canvas);
  const modal = new MutationObserver(visibility);
  modal.observe(document.body,{subtree:true,childList:true,attributeFilter:["open"]});
  document.addEventListener("visibilitychange",visibility);
  canvas.addEventListener("webglcontextlost",onUnavailable);

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    viewport.disconnect();
    monitor.disconnect();
    modal.disconnect();
    document.removeEventListener("visibilitychange",visibility);
    canvas.removeEventListener("webglcontextlost",onUnavailable);
    finish.dispose();
    if (floor) {
      scene.remove(floor);
      floor.geometry.dispose();
      floor.dispose();
    }
    key.dispose();
    release(scene);
    environment?.dispose();
    renderer.dispose();
  }
  return {request,dispose};
}

