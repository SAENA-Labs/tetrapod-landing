import { Quaternion, Vector3 } from "three";
import { axes } from "./casting";
import { random, smooth, tau } from "./kit";

const xAxis = new Vector3(1, 0, 0);
const zones = [new Vector3(), ...axes];
const radius = [.491, .356, .356, .356, .356];

type Finish = "ink" | "iris" | "china" | "arc" | "satin";

// Stagger the depth planes. The physical solver may exchange neighbours
// while the off-centre centre of each orbit keeps the composition legible.
const arrangement: [number, number, number, number, Finish][] = [
  [-3.03,  .38,  .82, 1.10, "china"],
  [-1.12,  .84, 1.16, 1.08, "iris"],
  [  .87,  .73, 1.31, 1.08, "ink"],
  [ 2.37, -.35, 1.03, 1.02, "arc"],
  [-1.73, -.94, 1.18, 1.11, "satin"],
  [  .19,-1.04, 1.24, 1.13, "arc"],
  [ 2.36, 1.43,  .05, 1.03, "china"],
  [-2.80,-1.19,  .07,  .94, "ink"],
  [ 1.61,-1.43, -.08, 1.03, "satin"],
  [ -.39, 1.47, -.14, 1.15, "satin"],
  [  .06,  .07, -.17,  .98, "ink"],
  [ 3.13,  .13, -.39,  .94, "ink"],
  [-1.94,  .12, -.53, 1.03, "arc"],
  [ 1.59,  .16, -.57, 1.09, "iris"],
  [ -.63,-1.44, -.51, 1.17, "ink"],
  [-3.06, 1.18,-1.16, 1.04, "ink"],
  [-2.33, -.91,-1.47, 1.09, "china"],
  [-1.02,  .74,-1.64,  .95, "iris"],
  [  .84,  .97,-1.61, 1.14, "china"],
  [ 2.90,  .79,-1.44,  .99, "arc"],
  [ 2.37,-1.13,-1.52, 1.12, "ink"],
  [  .15, -.64,-1.66, 1.11, "arc"],
];

function spawn(rng: () => number, entry: (typeof arrangement)[number]) {
  const [x,y,z,size,finish] = entry;
  const home = new Vector3(x,y,z);
  const spin = new Vector3(rng() - .5, rng() - .5, rng() - .5).normalize();
  const orientation = new Quaternion().setFromAxisAngle(spin, rng() * tau);
  spin.multiplyScalar(.145 + .234 * rng());
  const mass = size ** 3;
  return {
    finish, size, home, spin, orientation, phase: rng() * tau,
    position: home.clone(), velocity: new Vector3(), omega: spin.clone(),
    invMass: 1 / mass, invInertia: 1 / (.36 * mass * size * size),
    lobes: zones.map((axis) => axis.clone().multiplyScalar(size * .74)),
  };
}

type Body = ReturnType<typeof spawn>;
const n = new Vector3(), armA = new Vector3(), armB = new Vector3();
const centerA = new Vector3(), centerB = new Vector3(), delta = new Vector3();

// Resolve hub-to-tip and tip-to-tip contacts. An off-axis impulse spins
// both pieces around the contact, rather than reversing an entire cluster.
function separate(a: Body, b: Body) {
  if (a.position.distanceToSquared(b.position) > (1.1 * (a.size + b.size)) ** 2) return;
  for (let i = 0; i < a.lobes.length; i++) {
    for (let j = 0; j < b.lobes.length; j++) {
      centerA.addVectors(a.position, a.lobes[i]);
      centerB.addVectors(b.position, b.lobes[j]);
      n.subVectors(centerB, centerA);
      const limit = radius[i] * a.size + radius[j] * b.size;
      if (n.lengthSq() >= limit * limit) continue;
      const distance = Math.max(.0001, n.length());
      n.divideScalar(distance);
      const inverse = a.invMass + b.invMass;
      const correction = (limit - distance) * .82 / inverse;
      a.position.addScaledVector(n, -correction * a.invMass);
      b.position.addScaledVector(n, correction * b.invMass);
      armA.crossVectors(a.lobes[i], n);
      armB.crossVectors(b.lobes[j], n);
      const speed = delta.subVectors(b.velocity, a.velocity).dot(n)
        + b.omega.dot(armB) - a.omega.dot(armA);
      if (speed >= 0) continue;
      const resistance = inverse + a.invInertia * armA.lengthSq() + b.invInertia * armB.lengthSq();
      const impulse = -1.29 * speed / resistance;
      a.velocity.addScaledVector(n, -a.invMass * impulse);
      b.velocity.addScaledVector(n, b.invMass * impulse);
      a.omega.addScaledVector(armA, -a.invInertia * impulse);
      b.omega.addScaledVector(armB, b.invInertia * impulse);
    }
  }
}

export function tumbler() {
  const rng = random(2601);
  const bodies = arrangement.map((entry) => spawn(rng, entry));
  const target = new Vector3();
  const angle = new Quaternion();
  const axis = new Vector3();
  function contacts() {
    for (const body of bodies) {
      body.lobes.forEach((p, i) => p.copy(zones[i]).multiplyScalar(body.size * .74).applyQuaternion(body.orientation));
    }
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) separate(bodies[i], bodies[j]);
    }
  }
  for (let i = 0; i < 12; i++) contacts();

  const move = (dt: number, time: number, scroll: number, pointer: Vector3 | null) => {
    for (const body of bodies) {
      const { home, position, velocity, omega, phase } = body;
      const wave = time * .43 + phase;
      target.copy(home).applyAxisAngle(xAxis, time * .134 + scroll * 1.45);
      target.x += .228 * Math.sin(wave) + scroll * .32 * Math.cos(phase);
      target.y += .124 * Math.cos(wave * .88);
      target.multiplyScalar(1 + scroll * .17);
      velocity.addScaledVector(delta.subVectors(target, position), dt * 5.36);
      omega.lerp(body.spin, dt * 1.75);
      if (pointer) {
        delta.subVectors(position, pointer);
        const influence = 1 - smooth(.28, 2.16, delta.length());
        delta.normalize();
        velocity.addScaledVector(delta, dt * 6.5 * influence);
        omega.x -= dt * 1.68 * delta.y * influence;
        omega.y += dt * 1.68 * delta.x * influence;
      }
      velocity.multiplyScalar(Math.exp(-dt * 2.27));
      position.addScaledVector(velocity, dt);
      const speed = omega.length();
      if (speed > .0001) {
        axis.copy(omega).divideScalar(speed);
        angle.setFromAxisAngle(axis, speed * dt);
        body.orientation.premultiply(angle).normalize();
      }
    }
    contacts();
    contacts();
  };
  return { bodies, move };
}
