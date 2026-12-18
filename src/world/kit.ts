import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const tau = Math.PI * 2;
export const lerp = T.MathUtils.lerp;
export const smooth = (a: number, b: number, value: number) => {
  const t = T.MathUtils.clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// Every camera take, including a random-access Remotion render, uses the same seeds.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export type XYZ = [number, number, number];
export interface Assembly {
  root: T.Group;
  anchors: T.Object3D[];
  pose: (spread: number, seconds: number, local: number) => void;
}

export function attach<O extends T.Object3D>(parent: T.Object3D, object: O, at: XYZ = [0, 0, 0]) {
  object.position.set(...at);
  parent.add(object);
  return object;
}

export function node(parent: T.Object3D, ...at: XYZ) {
  return attach(parent, new T.Group(), at);
}

export const alloy = (color: T.ColorRepresentation, roughness = 0.31, metalness = 0.7) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });

export const lamp = (color: T.ColorRepresentation, power = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) });

export function box(parent: T.Object3D, surface: T.Material, size: XYZ, at: XYZ, radius = 0) {
  const geometry = radius > 0
    ? new RoundedBoxGeometry(...size, 3, radius)
    : new T.BoxGeometry(...size);
  return attach(parent, new T.Mesh(geometry, surface), at);
}

export function disc(parent: T.Object3D, surface: T.Material, r: number, h: number, at: XYZ, sides = 64) {
  return attach(parent, new T.Mesh(new T.CylinderGeometry(r, r, h, sides), surface), at);
}

export function hoop(parent: T.Object3D, surface: T.Material, radius: number, gauge: number, y = 0) {
  const rim = attach(parent, new T.Mesh(new T.TorusGeometry(radius, gauge, 8, 128), surface), [0, y, 0]);
  rim.rotation.x = -Math.PI / 2;
  return rim;
}

// Share one draw call across a collection of vents, ticks or fragments.
export function repeat(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  count: number,
  place: (item: T.Object3D, i: number) => void,
) {
  const batch = new T.InstancedMesh(geometry, material, count);
  const dummy = new T.Object3D();
  for (let i = 0; i < count; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    place(dummy, i);
    dummy.updateMatrix();
    batch.setMatrixAt(i, dummy.matrix);
  }
  parent.add(batch);
  return batch;
}

export function strokes(parent: T.Object3D, segments: number[], color: number, opacity: number) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(segments, 3));
  const m = new T.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  return attach(parent, new T.LineSegments(g, m));
}

// A soft, additive pool of light. The camera's perspective determines its size.
export function glow(parent: T.Object3D, at: XYZ, width: number, height: number, color: number, strength: number) {
  const material = new T.ShaderMaterial({
    uniforms: { hue: { value: new T.Color(color) }, gain: { value: strength } },
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.);
        p.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 hue;
      uniform float gain;
      varying vec2 vUv;
      void main() {
        float f = max(0., 1. - dot(vUv, vUv));
        gl_FragColor = vec4(hue * gain * f*f*f, 1.);
      }`,
  });
  const light = attach(parent, new T.Mesh(new T.PlaneGeometry(), material), at);
  light.scale.set(width, height, 1);
  return material.uniforms.gain;
}

// Tiled value noise, shared by the camera, sky, stone and machined metal.
export function grain() {
  const rng = random(486);
  const pixels = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < pixels.length; i++) pixels[i] = rng() * 256;
  const texture = new T.DataTexture(pixels, 256, 256);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// A high-contrast reflection field without a downloaded HDR map.
export function studio() {
  const w = 256;
  const h = 128;
  const data = new Uint16Array(w * h * 4);
  for (let j = 0; j < h; j++) {
    const y = Math.sin((j / h - 0.5) * Math.PI);
    for (let i = 0; i < w; i++) {
      const u = i / w;
      const strip = Number(y > 0.62 && y < 0.83 && u < 0.7) * 3.8;
      const fill = Number(u > 0.03 && u < 0.23 && y > -0.15 && y < 0.49) * 1.8;
      const rim = Number(u > 0.48 && u < 0.52 && y > -0.54 && y < 0.65) * 7;
      const purple = Number(u > 0.69 && u < 0.74 && y > -0.32 && y < 0.65) * 2;
      const power = 0.035 + 0.31 * Math.max(0, y) + strip + rim + fill;
      const k = (j * w + i) * 4;
      data[k] = T.DataUtils.toHalfFloat(0.93 * power + purple * 0.4);
      data[k + 1] = T.DataUtils.toHalfFloat(0.92 * power + purple * 0.23);
      data[k + 2] = T.DataUtils.toHalfFloat(1.1 * power + purple);
      data[k + 3] = T.DataUtils.toHalfFloat(1);
    }
  }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.magFilter = env.minFilter = T.LinearFilter;
  env.needsUpdate = true;
  return env;
}

export function release(scene: T.Object3D) {
  const resources = new Set<T.BufferGeometry | T.Material | T.InstancedMesh>();
  scene.traverse((item) => {
    if (item instanceof T.InstancedMesh) resources.add(item);
    if (item instanceof T.Mesh || item instanceof T.Line || item instanceof T.Points) {
      resources.add(item.geometry);
      for (const m of [item.material].flat()) resources.add(m);
    }
  });
  resources.forEach((item) => item.dispose());
  scene.clear();
}

