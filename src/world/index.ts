import * as T from "three";
import { createAir } from "./air";
import { createChamber, imprint } from "./chamber";
import { flight, type WorldFrame } from "./flight";
import { createServer, createAccelerator } from "./hardware";
import { attach, grain, lerp, node, release, smooth, studio } from "./kit";
import { createLens } from "./lens";
import { createConnector, createWorkflow } from "./systems";
import { createTerrain } from "./terrain";
import { createTetrapod } from "./tetrapod";

export type { WorldFrame } from "./flight";

export interface Anchor {
  x: number;
  y: number;
}

/**
 * No RAF, browser events, remote models or global clock here. Both the site
 * and the export composition seek this renderer using the same frame data.
 */
export function createWorld(canvas: HTMLCanvasElement, capture = false) {
  const renderer = new T.WebGLRenderer({
    canvas, antialias: false, alpha: false, preserveDrawingBuffer: capture,
    powerPreference: "high-performance",
  });
  const lens = createLens(renderer);
  const scene = new T.Scene();
  const view = new T.PerspectiveCamera(34, 1, .075, 145);
  const fog = new T.FogExp2(0x827c99, .008);
  const mountainFog = new T.Color(0x8a859e);
  const cloudFog = new T.Color(0x5e5776);
  const nightFog = new T.Color(0x312747);
  const darkFog = new T.Color(0x161221);
  const noise = grain();
  const environment = studio();
  scene.environment = environment;
  scene.environmentIntensity = .91;
  scene.fog = fog;
  const compact = !capture && canvas.clientWidth < 760;
  const air = createAir(noise, fog.color, compact);
  scene.add(air.root);
  const mountain = node(scene, 0, 0, 0);
  const terrain = createTerrain(noise, fog.color, compact);
  const pod = createTetrapod(noise);
  mountain.add(terrain.root, pod.root);
  const connector = createConnector();
  const workflow = createWorkflow();
  const chamber = createChamber(noise);
  const server = createServer();
  const card = createAccelerator();
  const serverCloud = imprint(3.68, 1.44, 5.39, 71);
  const cardCloud = imprint(5.72,1.83,.875, 19);
  server.root.add(serverCloud.points);
  card.root.add(cardCloud.points);
  const products = [connector, workflow, server, card];
  scene.add(chamber.root, ...products.map((part) => part.root));
  const subjects = [pod, ...products];
  const fill = attach(scene, new T.HemisphereLight(0xf4edff, 0x665681, .82));
  const key = attach(scene, new T.DirectionalLight(0xf8f6ff, 2.15), [-4, 6, 3]);
  const rim = attach(scene, new T.DirectionalLight(0xb492ff, 3.35), [4, 3, -5]);
  const up = new T.Vector3();
  const point = new T.Vector3();
  let aspect = 1;
  let portrait = false;
  let closed = false;
  let preparing: Promise<unknown> | undefined;

  function prepare() {
    return preparing ??= lens.prepare(scene,view);
  }

  function resize(width: number, height: number, dpr = 1) {
    if (closed || width <= 0 || height <= 0) return;
    aspect = width / height;
    portrait = width <= height || (width <= 740 && height >= 580);
    const maxPixels = width < 760 ? 730_000 : 1_580_000;
    const ratio = capture ? dpr : Math.min(dpr,1.5,Math.sqrt(maxPixels / (width * height)));
    const w = Math.max(1, Math.round(width * ratio));
    const h = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w,h,false);
    lens.resize(w, h);
  }

  function render(frame: WorldFrame): Anchor[] {
    if (closed) return [];
    const take = flight(frame, aspect, portrait);
    const { p, local, seconds, distance, elevation, bearing, target, h } = take;
    const radius = distance * Math.cos(elevation);
    view.position.set(radius * Math.sin(bearing), target + distance * Math.sin(elevation), radius * Math.cos(bearing));
    view.lookAt(0, target, 0);
    view.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (2 * distance)));
    view.setViewOffset(aspect, 1, (.5 - take.x) * aspect, .5 - take.y, aspect, 1);
    view.updateMatrixWorld();
    up.set(0, 1, 0).applyQuaternion(view.quaternion).multiplyScalar(h);

    const night = take.devices;
    const cold = take.transfer;
    fog.color.copy(mountainFog).lerp(cloudFog, smooth(.15,.55,p) * (1 - smooth(4.35,4.74,p)));
    fog.color.lerp(nightFog, night).lerp(darkFog, night * cold);
    fog.density = lerp(.008, .019, night);
    fill.intensity = .79 + .16 * night;
    key.intensity = 2.08 + .46 * night;
    rim.intensity = 2.67 + cold * night;
    air.pose(seconds, bearing, elevation, night, take.flare);

    mountain.visible = p < .551 || p > 4.302;
    if (mountain.visible) {
      const leaving = p < 1;
      const vertical = leaving ? take.ascent : take.returning - 1;
      mountain.position.copy(up).multiplyScalar(vertical * 1.036);
      const visibility = leaving ? 1 - smooth(.065,.387,p) : smooth(4.46,4.821,p);
      terrain.root.position.copy(mountain.position).multiplyScalar(-.78);
      terrain.root.visible = visibility > .0001;
      terrain.pose(smooth(.21,.56,take.intro), take.drawing, take.open, seconds, visibility);
      pod.root.position.y = .83 * take.open;
      pod.root.rotation.y = -.304 * take.open + .053 * Math.sin(seconds * .286);
      pod.pose(take.open, seconds, take.drawing);
    }

    // The two banks crest at different times. The next assembly comes
    // through the same fog before the final crystal has left the frame.
    connector.root.visible = p > .232 && p < 1.704;
    if (connector.root.visible) {
      const lift = (take.entry - 1) * 1.12 + 1.08 * take.handoff;
      connector.root.position.copy(up).multiplyScalar(lift);
      connector.root.rotation.y = -.081 * Math.cos(seconds * .31);
      connector.root.scale.setScalar(.72 + .28 * take.entry - .23 * take.handoff);
      connector.pose(take.spread(1), seconds, p - 1);
    }

    workflow.root.visible = p > 1.263 && p < 2.697;
    if (workflow.root.visible) {
      workflow.root.position.copy(up).multiplyScalar(-.98 * (1 - smooth(1.265,1.831,p)));
      const drift = .86 + .14 * smooth(1.28,1.89,p) + 2.31 * smooth(2.246,2.68,p);
      workflow.root.scale.setScalar(drift);
      workflow.pose(take.spread(2), seconds, p - 2);
    }

    const reveal = smooth(2.446,2.803,p);
    const retreat = smooth(4.265,4.737,p);
    chamber.root.visible = reveal > .001 && retreat < .999;
    if (chamber.root.visible) {
      // Grow the stage through the aperture, then let the architecture
      // recede into depth before the terrain rises through the mist.
      const scale = reveal * (1 - retreat);
      chamber.root.scale.setScalar(scale);
      chamber.root.position.copy(up).multiplyScalar(.96 * retreat);
      chamber.root.position.y -= 2.15 * (1 - reveal);
      chamber.pose(seconds, cold, Math.max(take.spread(3), take.spread(4)), 1 - take.descent);
    }
    server.root.visible = p > 2.517 && p < 3.85;
    if (server.root.visible) {
      const birth = smooth(2.515,2.962,p);
      server.root.scale.setScalar(Math.max(.001,birth) * (1 - .24 * take.transfer));
      server.root.position.copy(up).multiplyScalar(1.108 * take.transfer);
      server.root.position.y += .057 * Math.sin(seconds * .77);
      server.root.rotation.y = .092 * Math.sin(seconds * .372) - .74 * (1 - birth);
      server.pose(take.spread(3), seconds, p - 3);
      serverCloud.pose(1 - smooth(2.705,2.985,p) + .67 * take.transfer, seconds);
    }
    card.root.visible = p > 3.216 && p < 4.741;
    if (card.root.visible) {
      card.root.position.copy(up).multiplyScalar(1.082 * (take.transfer - 1) + 1.087 * retreat);
      card.root.position.y += .073 * Math.cos(seconds * .71);
      card.root.rotation.y = -.046 + .071 * Math.cos(seconds * .38) + .087 * take.spread(4);
      card.root.scale.setScalar(.86 + .14 * take.transfer - retreat * .41);
      card.pose(take.spread(4), seconds, p - 4);
      cardCloud.pose(.76 * (1 - take.transfer) + retreat, seconds);
    }

    lens.expose(scene, view, seconds, take.flare, take.caption, Number(portrait));
    const subject = subjects[Math.round(p) % 5];
    if (!subject.root.visible || (subject === pod && Math.abs(local) > .42)) return [];
    return subject.anchors.map((anchor) => {
      anchor.getWorldPosition(point).project(view);
      return { x: .5 + point.x * .5, y: .5 - point.y * .5 };
    });
  }

  function releaseResources() {
    lens.dispose();
    release(scene);
    environment.dispose();
    noise.dispose();
    renderer.dispose();
  }
  function dispose() {
    if (closed) return;
    closed = true;
    if (preparing) void preparing.then(releaseResources,releaseResources);
    else releaseResources();
  }
  return { resize,render,prepare,dispose };
}
