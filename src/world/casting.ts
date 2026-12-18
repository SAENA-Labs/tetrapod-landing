import * as T from "three";
import { lerp, smooth, tau } from "./kit";

// Four equal rays, all mutual angles arccos(-1/3). Their sum is zero.
export const axes = [
  new T.Vector3(0, 1, 0),
  new T.Vector3(-Math.sqrt(2 / 3), -1 / 3, Math.SQRT2 / 3),
  new T.Vector3(Math.sqrt(2 / 3), -1 / 3, Math.SQRT2 / 3),
  new T.Vector3(0, -1 / 3, -2 * Math.SQRT2 / 3),
];

const castingRadius = .431;
const taper = .077;
const hardness = 18;

// Smooth union of four tapered radial profiles. The analytic gradient
// stays continuous where the four separate surface charts meet.
function shell(p: T.Vector3, gradient: T.Vector3) {
  let mass = 0;
  const length2 = p.lengthSq();
  gradient.setScalar(0);
  for (const direction of axes) {
    const h = Math.max(0, direction.dot(p));
    const radial = Math.sqrt(Math.max(.000001, length2 - h * h));
    const distance = radial - castingRadius + taper * h * h;
    const weight = Math.exp(-hardness * distance);
    mass += weight;
    gradient.addScaledVector(p, weight / radial);
    gradient.addScaledVector(direction, weight * h * (2 * taper - 1 / radial));
  }
  return -Math.log(mass) / hardness;
}

/**
 * Build a single reusable casting for the opening shot. Each meridian
 * starts on the bisector with the closest other arm, follows the implicit
 * surface and turns through a small radiused lip into a blind socket.
 */
export function castingGeometry(compact: boolean) {
  const radialSegments = compact ? 36 : 60;
  const rows = compact ? 9 : 13;
  const xyz: number[] = [], normals: number[] = [], colours: number[] = [], triangles: number[] = [];
  const p = new T.Vector3();
  const grad = new T.Vector3();
  const radial = new T.Vector3();

  for (let arm = 0; arm < 4; arm++) {
    const direction = axes[arm];
    const u = axes[(arm + 1) % 4].clone().addScaledVector(direction, 1 / 3).normalize();
    const v = new T.Vector3().crossVectors(direction, u);
    const start = xyz.length / 3;
    for (let i = 0; i < radialSegments; i++) {
      const angle = tau * i / radialSegments;
      radial.copy(u).multiplyScalar(Math.cos(angle)).addScaledVector(v, Math.sin(angle));
      const bisector = Math.max(...axes.map((other) => .75 * radial.dot(other)));

      function vertex(shade: number) {
        xyz.push(p.x, p.y, p.z);
        grad.normalize();
        normals.push(grad.x, grad.y, grad.z);
        colours.push(shade, shade, shade);
      }

      function section(r: number, h: number, radialN: number, axialN: number, shade = 1) {
        p.copy(direction).multiplyScalar(h).addScaledVector(radial, r);
        grad.copy(direction).multiplyScalar(axialN).addScaledVector(radial, radialN);
        vertex(shade);
      }

      for (let j = 0; j <= rows; j++) {
        const t = (j / rows) ** 1.32;
        let low = .24, high = .67;
        for (let k = 0; k < 17; k++) {
          const r = (low + high) / 2;
          const h = lerp(bisector * r, 1, t);
          p.copy(direction).multiplyScalar(h).addScaledVector(radial, r);
          if (shell(p, grad) > 0) high = r;
          else low = r;
        }
        vertex(.73 + .27 * smooth(.37, .81, p.length()));
      }

      const bevel = .027;
      const first = Math.atan(2 * taper);
      const outer = castingRadius - taper - bevel * Math.cos(first);
      const depth = 1 - bevel * Math.sin(first);
      const top = depth + bevel;
      for (let j = 1; j <= 5; j++) {
        const a = lerp(first, Math.PI / 2, j / 5);
        section(outer + bevel * Math.cos(a), depth + bevel * Math.sin(a), Math.cos(a), Math.sin(a));
      }
      section(.245, top, 0, 1);
      section(.131, top, 0, 1);
      for (let j = 1; j <= 4; j++) {
        const a = j * Math.PI / 8;
        section(.131 - .013 * Math.sin(a), top - .013 * (1 - Math.cos(a)),
          -Math.sin(a), Math.cos(a), 1 - j * .067);
      }
      section(.118, .952, -1, 0, .36);
      section(.118, .86, -1, 0, .115);
      section(.111, .851, -.4, .9, .065);
      section(0, .851, 0, 1, .04);
    }
    const stride = (xyz.length / 3 - start) / radialSegments;
    for (let i = 0; i < radialSegments; i++) {
      for (let j = 0; j < stride - 1; j++) {
        const a = start + i * stride + j;
        const b = start + ((i + 1) % radialSegments) * stride + j;
        triangles.push(a, b, a + 1);
        if (j !== stride - 2) triangles.push(b, b + 1, a + 1);
      }
    }
  }

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  geometry.setIndex(triangles);
  return geometry;
}
