import * as T from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { grain, release, smooth } from "../../world/kit";
import { descend, enter, type CampusFrame, type Shot } from "./camera";
import { district, horizon } from "./district";
import { flight } from "./flight";
import { portal } from "./portal";
import { dataHall, facade, studioOffice } from "./rooms";
import { serviceCore } from "./shaft";
import { rackAssembly } from "./extraction";
import { siliconPaths } from "./circuits";
import { crystal } from "./crystal";
import { optics } from "./lens";
import { reflectionFields } from "./lighting";
import { enhanceMaterials, floorReflection, nightEnvironment } from "./quality";

export type { CampusFrame } from "./camera";

function disposeTexture(texture: T.Texture) {
  texture.dispose();
  if (typeof ImageBitmap !== "undefined" && texture.image instanceof ImageBitmap) texture.image.close();
}

function importedTextures(group: T.Group) {
  const maps = new Set<T.Texture>();
  group.traverse(part => {
    if (!(part instanceof T.Mesh)) return;
    for (const material of [part.material].flat()) {
      for (const entry of Object.values(material)) {
        if (entry instanceof T.Texture) maps.add(entry);
      }
    }
  });
  return maps;
}

function stage(far: number) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(50,1,.014,far);
  return { scene,camera };
}

// The parent controls visibility, native scrolling, reduced motion and RAF.
// No hidden render loop. This module is loaded only as the visit approaches.
export function createCampus(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,alpha:false,antialias:false,stencil:false,powerPreference:"high-performance",
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  // Scene targets stay linear. The final lens pass applies the display transform once.
  renderer.toneMapping = T.AgXToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const lens = optics(renderer);
  const tower = stage(1320), office = stage(1320), hall = stage(120);
  const chip = stage(270), lattice = stage(63);
  const sets = [tower,office,hall,chip,lattice];
  const textures = new Set<T.Texture>();
  const detached = new Set<T.Group>();
  const loading = new AbortController();
  const decoder = new DRACOLoader().setDecoderPath("/campus/draco/").setDecoderConfig({type:"js"}).setWorkerLimit(2);
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  let closed = false;
  let first: Promise<void> | undefined;
  let releaseFields: (() => void) | undefined;
  let aspect = 1;
  let draw: ((frame: Shot,language: CampusFrame["language"]) => void) | undefined;
  let screen: ReturnType<typeof studioOffice> | undefined;
  let plane: ReturnType<typeof floorReflection> | undefined;
  let night: T.WebGLRenderTarget | undefined;
  let originalHall: T.Texture | null = null;
  let previousP: number | undefined;
  let previousTime = 0;
  const hdr = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");

  async function model(name: string) {
    const path = "/campus/";
    const response = await fetch(path+name+".glb",{signal:loading.signal});
    if (!response.ok) throw new Error("Campus asset unavailable: "+name);
    const { scene } = await loader.parseAsync(await response.arrayBuffer(),path);
    const maps = importedTextures(scene);
    if (closed) {
      maps.forEach(disposeTexture);
      release(scene);
      throw new DOMException("Visit ended","AbortError");
    }
    detached.add(scene);
    maps.forEach(texture=>{
      textures.add(texture);
      texture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
    });
    return scene;
  }
  async function image(name: string) {
    const texture = await new T.TextureLoader().loadAsync("/campus/"+name+".webp");
    if (closed) {
      disposeTexture(texture);
      throw new DOMException("Visit ended","AbortError");
    }
    texture.colorSpace = T.SRGBColorSpace;
    textures.add(texture);
    return texture;
  }
  const render = (set: ReturnType<typeof stage>, secondary = false) => {
    renderer.setRenderTarget(secondary ? lens.secondary : lens.primary);
    renderer.render(set.scene,set.camera);
  };

  async function hydrate() {
    const [sky,cloud,building,visitor,room,aisle] = await Promise.all([
      image("sky"),image("cumulus"),model("tower"),model("visitor"),model("office"),model("hall"),
    ]);
    if (closed) return;
    sky.mapping = T.EquirectangularReflectionMapping;
    sky.wrapS = T.RepeatWrapping;
    enhanceMaterials([building,visitor,room,aisle],Math.min(8,renderer.capabilities.getMaxAnisotropy()),textures);
    const field = grain();
    field.repeat.set(2,8);
    textures.add(field);
    horizon(tower.scene,sky);
    horizon(office.scene,sky);
    releaseFields = reflectionFields(renderer,hall.scene,chip.scene,office.scene);
    originalHall=hall.scene.environment;
    if(hdr) {
      night=nightEnvironment(renderer);
      plane=floorReflection(hall.scene);
    }
    const traffic = district(tower.scene,office.scene,sky,building);
    const clouds = flight(tower.scene,cloud);
    const outdoors = facade(tower.scene,building,visitor);
    const glazing = portal(tower.scene,[0,66.62,9.41],4.72,2.76,lens.secondary.texture,sky);
    screen = studioOffice(office.scene,room);
    const inside = screen;
    const core = serviceCore(hall.scene);
    const underground = dataHall(hall.scene,aisle);
    const extract = rackAssembly(hall.scene,lens.secondary.texture,field,textures);
    const traces = siliconPaths(chip.scene,field);
    const atoms = crystal(lattice.scene,field);
    detached.clear();

    // Compile against the actual scene target before exposing the first frame.
    for (const part of sets) {
      if (closed) return;
      renderer.setRenderTarget(lens.primary);
      await renderer.compileAsync(part.scene,part.camera);
    }
    if (closed) return;
    await lens.warm();
    renderer.setRenderTarget(null);

    draw = (frame,language) => {
      const { p,t } = frame;
      let current = tower;
      let blend = 0;
      if (p <= 3.418) {
        enter(tower.camera,office.camera,frame);
        if (p > .78) inside.update(frame,language);
      }
      if (p < 1.462) {
        clouds(tower.camera,frame);
        traffic(t);
        outdoors(frame);
        glazing(smooth(.78,1.18,p),1-smooth(1.208,1.444,p));
        if (p > .78) render(office,true);
        render(tower);
      } else if (p < 3.267) {
        current=office;
        render(office);
      } else if (p < 8.756) {
        descend(hall.camera,frame);
        const die = extract(hall.camera,frame);
        if (p > 7.06) traces(chip.camera,hall.camera,die,frame);
        if (p < 7.518) {
          hall.scene.environment = night && p<4.37 ? night.texture : originalHall;
          plane?.update(frame,hdr);
          core(p,t,hall.camera.position.y);
          underground(frame);
          if (p > 7.06) render(chip,true);
          if (p < 3.418) {
            current=office;
            blend = smooth(3.267,3.418,p);
            render(office);
            render(hall,true);
          } else {
            current=hall;
            render(hall);
          }
        } else {
          current=chip;
          render(chip);
          if (p>8.548) {
            blend = smooth(8.548,8.756,p);
            atoms(lattice.camera,frame);
            render(lattice,true);
          }
        }
      } else {
        current=lattice;
        atoms(lattice.camera,frame);
        render(lattice);
      }
      lens.paint(frame,current.camera,blend);
    };
  }

  function releaseAll() {
    draw=undefined;
    screen?.dispose();
    plane?.dispose();
    night?.dispose();
    for (const {scene} of sets) {
      scene.traverse(object => {
        if (object instanceof T.Light) object.dispose();
      });
      release(scene);
    }
    releaseFields?.();
    detached.forEach(release);
    detached.clear();
    textures.forEach(disposeTexture);
    textures.clear();
    lens.dispose();
    decoder.dispose();
    renderer.dispose();
  }

  return {
    prepare() {
      first ??= hydrate();
      return first;
    },
    resize(width: number,height: number,dpr=1) {
      if (closed || width<=0 || height<=0) return;
      aspect = width/height;
      // One primary buffer, a second only for projected apertures and
      // handoffs, plus a single-channel, half-resolution contact pass.
      const limit = width<820 ? 1_024_000:2_080_000;
      const scale = Math.min(Math.max(.5,dpr),1.83,Math.sqrt(limit/(width*height)));
      const w = Math.max(1,Math.round(width*scale));
      const h = Math.max(1,Math.round(height*scale));
      renderer.setSize(w,h,false);
      lens.resize(w,h);
    },
    render(frame: CampusFrame) {
      if (closed || !draw) return;
      const frozen = frame.reducedMotion;
      const p=T.MathUtils.clamp(frame.progress,-4,10);
      const dt=frame.time-previousTime, delta=previousP===undefined?0:p-previousP;
      // Limit blur to real continuous travel. A jump, first frame, pause or
      // reduced-motion mode never gets a smear from stale history.
      const motion=!frozen && dt>0 && dt<.10 && Math.abs(delta)<.18 ?
        T.MathUtils.clamp(delta/dt/2.3,-1,1):0;
      previousP=p; previousTime=frame.time;
      draw({
        p, motion,
        t:frozen ? 0:frame.time,
        x:frozen ? 0:T.MathUtils.clamp(frame.pointerX ?? 0,-1,1),
        y:frozen ? 0:T.MathUtils.clamp(frame.pointerY ?? 0,-1,1),
        aspect,
      },frame.language);
    },
    dispose() {
      if (closed) return;
      closed = true;
      loading.abort();
      // compileAsync polls live programs; only release them once it settles.
      if (first) void first.then(releaseAll,releaseAll);
      else releaseAll();
    },
  };
}
