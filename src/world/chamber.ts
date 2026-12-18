import * as T from "three";
import { alloy, attach, disc, glow, hoop, lamp, node, random, repeat, tau } from "./kit";

function field(noise: T.Texture) {
  const surface = new T.ShaderMaterial({
    uniforms: {
      grit: { value: noise }, depth: { value: 0 }, energy: { value: 0 },
    },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform sampler2D grit;
      uniform float depth, energy;
      void main() {
        float r = length(p);
        float f = texture2D(grit, p * .63).r;
        float rings = pow(max(0.,cos(r * 18.)),16.);
        float stripe = exp(-abs(r - 3.12) * 4.67) + exp(-abs(r - 4.11) * 3.05);
        float highlight = pow(max(0., dot(normalize(p + .001), vec2(.39,-.92))), 6.);
        float darkness = 1. - .82 * exp(-.27 * dot(p,p));
        vec3 metal = mix(vec3(.12,.111,.158), vec3(.033,.019,.06), depth);
        vec3 base = metal * (darkness + f * .16 + .08 * rings + .71 * highlight);
        base += vec3(.24,.115,.38) * stripe * (.24 + energy * .18);
        gl_FragColor = vec4(base,1.);
      }`,
  });
  return surface;
}

export function createChamber(noise: T.Texture) {
  const root = new T.Group();
  const dais = node(root, 0, -2.27, 0);
  const titanium = alloy(0x756e83, .39);
  const charcoal = alloy(0x302841, .48);
  const rail = lamp(0xe1d1ff, 1.96);
  const laser = lamp(0x9862fc, 1.83);
  const surface = field(noise);
  disc(dais, charcoal, 10.18, .48, [0,-.39,0], 128);
  disc(dais, titanium, 5.06, .17, [0,-.123,0], 128);
  disc(dais, surface, 4.96, .069, [0,-.034,0], 128);
  for (const radius of [2.65,3.19,3.73,4.16,4.96]) {
    hoop(dais, charcoal, radius, .033, -.007);
  }
  hoop(dais, rail, 3.12, .023, .01);
  hoop(dais, laser, 4.11, .011, .01);
  hoop(dais, titanium, 2.67, .021, .013);
  const dial = repeat(dais, new T.BoxGeometry(.011,.011,.124), titanium, 256, (item, i) => {
    const a = tau * i / 256;
    item.rotation.y = a;
    item.position.set(Math.sin(a) * 3.61,.009,Math.cos(a) * 3.61);
    item.scale.z = i % 8 ? .49 : 1;
  });
  const overhead = node(root, 0, 2.56, 0);
  hoop(overhead, titanium, 3.33, .093);
  hoop(overhead, rail, 3.32, .057, -.074);
  hoop(overhead, titanium, 3.54, .027, .038);
  const shafts = node(root, 0, 0, 0);
  repeat(shafts, new T.BoxGeometry(.29,12,.83), charcoal, 68, (item, i) => {
    const a = tau * .56 * (i / 68 - .5) + Math.PI;
    item.position.set(Math.sin(a) * 10.45, 1, Math.cos(a) * 10.45);
    item.rotation.y = a;
  });
  repeat(shafts, new T.BoxGeometry(.027,8,.104), laser, 17, (item, i) => {
    const a = tau * .56 * (i / 17 - .5) + Math.PI;
    item.position.set(Math.sin(a) * 9.998, 1.23, Math.cos(a) * 9.998);
    item.rotation.y = a;
    item.scale.y = i % 2 ? .35 : .9;
  });
  const bounce = glow(root, [0,-2.21,0], 8.1, .92, 0xb397ff, .24);
  const haze = glow(root, [0,0,-3.9], 13, 7, 0xaa7aff, .11);
  return {
    root,
    pose(time: number, depth: number, spread: number, arrival: number) {
      surface.uniforms.depth.value = depth;
      surface.uniforms.energy.value = arrival;
      dial.rotation.y = -time * .066;
      overhead.position.y = 2.91 + spread * 1.45 + 8 * arrival;
      overhead.visible = arrival < .032;
      shafts.visible = depth > .005;
      shafts.position.y = (depth - 1) * 11;
      shafts.rotation.y = .085 * Math.sin(time * .14);
      bounce.value = .16 + .17 * depth + .19 * spread;
      haze.value = .095 + .12 * depth;
    },
  };
}

// A seeded point shell forms on the way down into the platform, then peels
// off the hardware at the end of the orbit. It never needs a simulation cache.
export function imprint(width: number, height: number, length: number, seed: number) {
  const rng = random(seed);
  const geometry = new T.BufferGeometry();
  const vertices: number[] = [];
  const seeds: number[] = [];
  for (let i = 0; i < 12800; i++) {
    const coordinates = [rng() - .5, rng() - .5, rng() - .5];
    const axis = i % 5 < 3 ? 1 : (i % 2) * 2;
    coordinates[axis] = rng() > .5 ? .5 : -.5;
    vertices.push(coordinates[0] * width, coordinates[1] * height, coordinates[2] * length);
    seeds.push(rng(), rng(), rng());
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("seed", new T.Float32BufferAttribute(seeds, 3));
  const material = new T.ShaderMaterial({
    uniforms: { amount: { value: 0 }, time: { value: 0 } },
    blending: T.AdditiveBlending, depthWrite: false, transparent: true,
    vertexShader: `
      uniform float amount, time;
      attribute vec3 seed;
      varying float density;
      void main() {
        float f = amount * amount * seed.y;
        vec3 p = position * (1.013 + f) + (seed - .5) * f * 1.56;
        p.y += f * cos(p.x + time * .8) + f * sin(p.z * 1.51 + time);
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * eye;
        gl_PointSize = 1. + 1.63 * seed.z;
        density = amount * (.15 + seed.x * .76);
      }`,
    fragmentShader: `
      varying float density;
      void main() {
        float r = length(gl_PointCoord - .5);
        gl_FragColor = vec4(.76,.64,1.,density * (1. - smoothstep(.26, .5, r)));
      }`,
  });
  const points = new T.Points(geometry, material);
  return {
    points,
    pose(amount: number, time: number) {
      points.visible = amount > .005;
      material.uniforms.amount.value = amount;
      material.uniforms.time.value = time;
    },
  };
}
