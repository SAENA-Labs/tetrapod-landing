import * as T from "three";
import { lerp, smooth, tau } from "./kit";

// Four equal rays, all mutual angles arccos(-1/3). Their sum is zero.
export const axes = [
  new T.Vector3(0, 1, 0),
  new T.Vector3(-Math.sqrt(2 / 3), -1 / 3, Math.SQRT2 / 3),
  new T.Vector3(Math.sqrt(2 / 3), -1 / 3, Math.SQRT2 / 3),
  new T.Vector3(0, -1 / 3, -2 * Math.SQRT2 / 3),
];

// Rounds the four-way crotch without swelling the legs into spheres.
// Radius falls almost linearly from the shoulder to the bearing surface.
const cast = { radius: .554, taper: .252, length: 1.123, roll: .026, blend: 15 };
const hub = { radius: .846, taper: .19, length: .992, roll: .033, blend: 10 };
type Profile = typeof cast;
const soften = .016;

// Smooth union of four tapered radial profiles. The analytic gradient
// stays continuous where the four separate surface charts meet.
function shell(p: T.Vector3, gradient: T.Vector3, profile: Profile) {
  let mass = 0;
  const length2 = p.lengthSq();
  gradient.setScalar(0);
  for (const direction of axes) {
    const h = Math.max(0, direction.dot(p));
    const radial = Math.sqrt(Math.max(.000001, length2 - h * h));
    const axial = Math.sqrt(h * h + soften);
    const distance = radial - profile.radius + profile.taper * axial;
    const weight = Math.exp(-profile.blend * distance);
    mass += weight;
    gradient.addScaledVector(p, weight / radial);
    gradient.addScaledVector(direction, weight * h * (profile.taper / axial - 1 / radial));
  }
  return mass;
}

/**
 * Build a single reusable casting for the opening shot. Each meridian
 * starts on the bisector with the closest other arm, follows the implicit
 * surface and rounds over into a broad, solid, planar foot.
 */
export function castingGeometry(compact: boolean, centreOnly = false) {
  const profile = centreOnly ? hub : cast;
  const { radius, taper, length, roll } = profile;
  const end = Math.sqrt(length * length + soften);
  const lipAngle = Math.atan(taper * length / end);
  const outer = radius - taper * end - roll * Math.cos(lipAngle);
  const depth = length - roll * Math.sin(lipAngle);
  const radialSegments = compact ? 30 : 48;
  const rows = compact ? 8 : 12;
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
        let low = radius * .39, high = radius * 1.49;
        for (let k = 0; k < 14; k++) {
          const r = (low + high) / 2;
          const h = lerp(bisector * r, length, t);
          p.copy(direction).multiplyScalar(h).addScaledVector(radial, r);
          if (shell(p, grad, profile) < 1) high = r;
          else low = r;
        }
        vertex(.73 + .27 * smooth(.37, .81, p.length()));
      }

      for (let j = 1; j <= 4; j++) {
        const a = lerp(lipAngle, Math.PI / 2, j / 4);
        section(outer + roll * Math.cos(a), depth + roll * Math.sin(a), Math.cos(a), Math.sin(a));
      }
      section(0, depth + roll, 0, 1);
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
