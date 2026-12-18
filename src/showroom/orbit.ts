import * as T from "three";
import { createServer } from "@/world/hardware";
import { release, studio } from "@/world/kit";
import { makePlinth } from "./floor";
import { applyPhotography } from "./finish";
import type { Shot } from "./views";

const { clamp, degToRad, lerp } = T.MathUtils;

type Config = {
  canvas: HTMLCanvasElement;
  shot: Shot;
  reduced: MediaQueryList;
  onPose: (frame: number | null) => void;
  onUnavailable: () => void;
};

export function mountOrbit({ canvas, shot, reduced, onPose, onUnavailable }: Config) {
  const renderer = new T.WebGLRenderer({
    canvas, antialias: true, alpha: false, powerPreference: "low-power",
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T.Scene();
  scene.background = new T.Color(0x101016);
  const environment = studio();
  scene.environment = environment;
  scene.environmentIntensity = .7;
  const server = createServer();
  scene.add(server.root);

  const light = (position: [number,number,number], color: number, intensity: number) => {
    const lamp = new T.DirectionalLight(color, intensity);
    lamp.position.set(...position);
    scene.add(lamp);
    return lamp;
  };
  const key = light([-4, 6, 3], 0xfff8f3, 1.68);
  light([3, 1.3, -6], 0xc6d2ff, 2.45);
  light([1, 2, 6], 0xefe8ff, .68);
  const reflective = renderer.extensions.has("EXT_color_buffer_float")
    || renderer.extensions.has("EXT_color_buffer_half_float");
  const floor = reflective ? makePlinth(canvas.clientWidth > 640) : null;
  if (floor) scene.add(floor);

  const camera = new T.PerspectiveCamera(19, 1, .15, 100);
  const view = new T.Vector3();
  const side = new T.Vector3();
  const vertical = new T.Vector3();
  const corner = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  const live = { yaw: shot.yaw, pitch: shot.pitch, lift: shot.lift };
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
  const finish = applyPhotography(server.surfaces, renderer, request);

  // Fit each actual projected corner, even when the lid lifts. Extra
  // headroom accommodates the tools without cropping either rack ear.
  function compose() {
    const a = degToRad(live.yaw);
    const e = degToRad(live.pitch);
    const h = .735 + 1.34 * live.lift;
    view.set(Math.sin(a)*Math.cos(e), Math.sin(e), Math.cos(a)*Math.cos(e));
    side.crossVectors(up, view).normalize();
    vertical.crossVectors(view, side);
    const sy = Math.tan(degToRad(camera.fov) / 2);
    const sx = sy * camera.aspect;
    let radius = 0;
    const fitY = clamp(1 - 118/height, .5, .81);
    const fitX = width < 600 ? .9 : .82;
    for (let x = -1; x <= 1; x+=2) {
      for (let y = -1; y <= 1; y+=2) {
        for (let z = -1; z <= 1; z+=2) {
          corner.set(1.99*x, h*y, 2.87*z);
          radius = Math.max(radius, corner.dot(view) + Math.max(
            Math.abs(corner.dot(side))/(sx*fitX),
            Math.abs(corner.dot(vertical))/(sy*fitY),
          ));
        }
      }
    }
    camera.position.copy(view).multiplyScalar(Math.max(8.4, radius));
    camera.lookAt(0, 0, 0);
    if (floor) floor.position.y = -.733 - 1.34*live.lift;
    key.position.x = -4 + Math.sin(a)*1.2;
    finish.angle(live.yaw);
  }

  function tick(now: number) {
    frame = 0;
    if (!visible || disposed || document.hidden || !width || !height) return;
    const dt = previous ? Math.min(.05, (now-previous)/1000) : 1/60;
    previous = now;
    const automatic = shot.turning && !reduced.matches;
    if (automatic) {
      const limit = 58;
      // An eased arc keeps the intake facing the reader. The rear panel
      // is intentionally left out of this tour of the product concept.
      const speed = 5 + 5*Math.cos(degToRad(shot.yaw)*1.4);
      shot.yaw += direction*speed*dt;
      if (Math.abs(shot.yaw) > limit) {
        direction = shot.yaw > 0 ? -1 : 1;
        shot.yaw = clamp(shot.yaw, -limit, limit);
      }
      shot.pitch = 9 + 14*Math.sin(degToRad(shot.yaw)*1.35)**2 + shot.lift*6;
    }
    if (!reduced.matches) seconds += dt;
    const damp = (v: number, target: number, duration: number) => {
      if (reduced.matches || Math.abs(v-target) < .0008) return target;
      return lerp(v, target, 1 - Math.exp(-dt / duration));
    };
    live.yaw = damp(live.yaw, shot.yaw, shot.dragging ? .042 : .19);
    live.pitch = damp(live.pitch, shot.pitch, shot.dragging ? .05 : .22);
    live.lift = damp(live.lift, shot.lift, .225);
    server.pose(live.lift, seconds, 0);
    compose();
    renderer.render(scene, camera);
    const aligned = Math.abs(live.yaw - shot.yaw) < 1.5
      && Math.abs(live.pitch - shot.pitch) < 1.5 && Math.abs(live.lift - shot.lift) < .04;
    const photograph = aligned ? shot.frame : null;
    if (shown !== photograph) {
      shown = photograph;
      onPose(photograph);
    }
    if (automatic || live.yaw !== shot.yaw || live.pitch !== shot.pitch || live.lift !== shot.lift) request();
    else previous = 0;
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
    const budget = Math.sqrt(2_100_000 / (w*h));
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1, budget));
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    request();
  }

  function visibility() {
    const activeModal = document.querySelector("dialog[open]");
    const active = near && !document.hidden && (!activeModal || activeModal.contains(canvas));
    if (active === visible) return;
    visible = active;
    previous = 0;
    if (visible) { resize(); request(); }
    else { cancelAnimationFrame(frame); frame = 0; }
  }

  const viewport = new IntersectionObserver(entries => {
    near = entries[entries.length - 1].isIntersecting;
    visibility();
  });
  viewport.observe(canvas);
  const monitor = new ResizeObserver(resize);
  monitor.observe(canvas);
  // The gallery may open on top of the same product on the page.
  // Pause the occluded renderer as well as offscreen canvases.
  const modal = new MutationObserver(visibility);
  modal.observe(document.body, { subtree: true, childList: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", onUnavailable);

  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    viewport.disconnect();
    monitor.disconnect();
    modal.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    canvas.removeEventListener("webglcontextlost", onUnavailable);
    finish.dispose();
    if (floor) {
      scene.remove(floor);
      floor.geometry.dispose();
      floor.dispose();
    }
    release(scene);
    environment.dispose();
    renderer.dispose();
  }
  return { request, dispose };
}
