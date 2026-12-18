import * as T from "three";
import { lamp, release, repeat, type XYZ } from "../../world/kit";

// Capture just the large emitters and reflectors. There is no recursive
// rendering of the hall, no downloaded HDRI and no work per scroll frame.
function capture(generator: T.PMREMGenerator, aisle: boolean) {
  const scene = new T.Scene();
  scene.background = new T.Color(aisle ? 0x202631 : 0x191812);
  const surfaces: { at: XYZ; size: XYZ; color: T.Color }[] = [];
  const panel = (at: XYZ, size: XYZ, color: number, power = 1) => {
    surfaces.push({ at, size, color: new T.Color(color).multiplyScalar(power) });
  };
  if (aisle) {
    panel([0,-1.32,0],[3,.04,19],0x899099,.65);
    panel([0,1.92,0],[3,.04,19],0xa5afb5,.5);
    for (const side of [-1,1]) {
      for (let i=-5;i<=5;i++) {
        const z = i*.94;
        panel([side*1.24,0,z],[.12,2.88,.91],0x343841);
        panel([side*1.16,0,z+.42],[.02,2.84,.037],0x89919c,.75);
        panel([side*1.15,1.19,z],[.018,.044,.83],0xe6efff,1.9);
        panel([side*1.15,-.51,z-.31],[.018,.14,.014],0xa7f1db,3);
      }
      for (let i=-3;i<=3;i++) {
        panel([side*.67,1.54,1.6*i],[.135,.021,1.38],0xe2eeff,9.4);
      }
    }
    panel([0,.18,-5.94],[1.51,2.75,.1],0x9fb2c1,.54);
    panel([0,.52,3.75],[1.22,2.6,.04],0xfff5e8,.91);
  } else {
    // The cut surface reflects the microscope's large diffuser, a narrow
    // strip along its rim and the darker copper/oxide layers opposite.
    panel([-1.83,2.16,-.15],[2.1,.05,8],0xfff4e5,4.8);
    panel([1.91,.91,.22],[.04,.29,8],0xe4eeff,6.9);
    panel([.5,1.4,-3.5],[3,1,.07],0xf1f6ff,2.3);
    panel([.31,.13,2.9],[.44,2.71,.09],0xffe5cb,2.24);
    for (let j=0;j<12;j++) {
      panel([j*.48-2.7,-1.72,0],[.32,.16,8],j%3 ? 0x92705d : 0x63676b,.81);
      panel([-2.3,-1.43+.21*j,0],[.23,.12,8],0xdeb995,.62);
    }
  }
  const rig = repeat(scene,new T.BoxGeometry(),lamp(0xffffff),surfaces.length,(part,i) => {
    part.position.set(...surfaces[i].at);
    part.scale.set(...surfaces[i].size);
  });
  surfaces.forEach(({color},i) => rig.setColorAt(i,color));
  try {
    return generator.fromScene(scene,0,.03,17,{ size:128 });
  } finally {
    release(scene);
  }
}

export function reflectionFields(renderer: T.WebGLRenderer, hall: T.Scene, chip: T.Scene) {
  const fields: T.WebGLRenderTarget[] = [];
  const dispose = () => fields.forEach(target => target.dispose());
  if (!renderer.extensions.has("EXT_color_buffer_float") &&
      !renderer.extensions.has("EXT_color_buffer_half_float")) return dispose;
  const generator = new T.PMREMGenerator(renderer);
  try {
    for (const scene of [hall,chip]) {
      const field = capture(generator,scene===hall);
      fields.push(field);
      scene.environment = field.texture;
    }
  } catch (error) {
    dispose();
    throw error;
  } finally {
    generator.dispose();
  }
  return dispose;
}
