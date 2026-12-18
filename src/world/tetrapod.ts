import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { alloy, attach, disc, glow, hoop, lamp, node, repeat, tau } from "./kit";

// The four rays meet at the tetrahedral angle. Three feet share the same plane.
const directions = [
  new T.Vector3(0, 1, 0),
  new T.Vector3(-Math.sqrt(2 / 3), -1 / 3, Math.SQRT2 / 3),
  new T.Vector3(Math.sqrt(2 / 3), -1 / 3, Math.SQRT2 / 3),
  new T.Vector3(0, -1 / 3, -2 * Math.SQRT2 / 3),
];

// Bake a smooth junction once, leaving flat sockets for separate moving sleeves.
function junction(surface: T.Material) {
  const n = 56;
  const extent = 1.42;
  const cells = new MarchingCubes(n, surface, false, false, 32000);
  cells.isolation = 0;
  for (let i = 0; i < cells.field.length; i++) {
    const x = ((i % n) * 2 / n - 1) * extent;
    const y = ((Math.floor(i / n) % n) * 2 / n - 1) * extent;
    const z = (Math.floor(i / (n * n)) * 2 / n - 1) * extent;
    const r2 = x * x + y * y + z * z;
    let d = 4;
    for (const axis of directions) {
      const h = axis.x * x + axis.y * y + axis.z * z;
      const radial = Math.sqrt(Math.max(0, r2 - h * h));
      const a = radial - 0.846 + h * 0.19;
      const b = h - 1.02;
      const round = Math.max(0, 0.09 - Math.abs(a - b));
      const arm = Math.max(-h, a, b) + round * round / 0.36;
      const blend = Math.max(0, 0.25 - Math.abs(d - arm));
      d = Math.min(d, arm) - blend * blend;
    }
    cells.field[i] = -d;
  }
  cells.update();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(cells.positionArray.slice(0, cells.count * 3), 3));
  geometry.setAttribute("normal", new T.BufferAttribute(cells.normalArray.slice(0, cells.count * 3), 3));
  geometry.normalizeNormals();
  geometry.scale(extent, extent, extent);
  cells.geometry.dispose();
  return geometry;
}

function stone(noise: T.Texture) {
  return new T.ShaderMaterial({
    uniforms: {
      grit: { value: noise },
      energy: { value: 0 },
      scan: { value: 0 },
    },
    vertexShader: `
      varying vec3 vP, vN;
      void main() {
        vP = (modelMatrix * vec4(position, 1.)).xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D grit;
      uniform float energy, scan;
      varying vec3 vP, vN;
      void main() {
        vec2 uv = vP.xy + vP.z * vec2(.52, -.77);
        vec3 fleck = texture2D(grit, uv * .86).rgb - .5;
        vec3 sand = texture2D(grit, uv * .106).rgb - .5;
        vec3 smoke = texture2D(grit, uv * .021).rgb - .5;
        float vein = abs(sand.x * .23 + fleck.y * .035 + smoke.x + smoke.z * .5);
        float seam = 1. - smoothstep(.0, .017, vein);
        vec3 N = normalize(vN + .153 * fleck + .105 * sand + .033 * smoke);
        vec3 V = normalize(cameraPosition - vP);
        vec3 L = normalize(vec3(.92, .84, -.57));
        float diffuse = max(0., dot(N, L));
        float rim = pow(1. - max(0., dot(V, N)), 3.2);
        float spec = pow(max(0., dot(N, normalize(V + L))), 29.);
        float sky = smoothstep(-.12, .8, reflect(-V,N).y);
        vec3 base = mix(vec3(.031,.026,.054), vec3(.35,.34,.48), max(0., .56 + smoke.y*.5 + sand.z*.28 + fleck.x*.38));
        vec3 col = base * (.26 + diffuse * 1.8 + max(0., N.y) * .35 + sky * .34);
        col *= .57 + .43 * smoothstep(.55, 1.72, length(vP));
        col += vec3(.77,.69,1.) * (rim * (.37 + diffuse * .85) + spec * .85 + seam * (.038 + energy * .27));
        col += vec3(.74,.56,1.) * energy * .52;
        vec2 g = abs(fract(uv * 8.) - .5) / max(vec2(.001), fwidth(uv * 8.));
        col += vec3(.57,.6,1.) * scan * (1. - min(1., min(g.x,g.y)));
        gl_FragColor = vec4(col, 1.);
      }`,
  });
}

function sleeve(from: number, to: number) {
  const r = (h: number) => .846 - h * .19;
  const profile = [
    [0, from], [r(from) - .047, from], [r(from) - .012, from + .011],
    [r(from + .03), from + .033], [r(to - .04), to - .04],
    [r(to) - .01, to - .016], [r(to) - .046, to], [0, to],
  ];
  return new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), 72);
}

export function createTetrapod(noise: T.Texture) {
  const root = new T.Group();
  const body = stone(noise);
  const platinum = alloy(0xaaa8c4, .21);
  const recess = alloy(0x171522);
  const pulse = lamp(0xeee6ff, 2.3);
  const iris = lamp(0xa974ff, 2.2);
  const core = attach(root, new T.Mesh(junction(body), body));
  const aura = glow(root, [0, .3, .2], 6, 5, 0xb399ff, .08);
  const first = sleeve(1.045, 1.71);
  const last = sleeve(1.738, 2.14);
  const limbs = directions.map((direction) => {
    const frame = node(root, 0, 0, 0);
    frame.quaternion.setFromUnitVectors(directions[0], direction);
    const inner = node(frame, 0, 0, 0);
    const outer = node(frame, 0, 0, 0);
    attach(inner, new T.Mesh(first, body));
    attach(outer, new T.Mesh(last, body));
    disc(frame, pulse, .604, .068, [0, 1.03, 0]);
    disc(inner, pulse, .477, .074, [0, 1.72, 0]);
    disc(outer, recess, .369, .021, [0, 2.143, 0]);
    hoop(outer, platinum, .386, .013, 2.14);
    hoop(outer, iris, .297, .007, 2.156);
    disc(outer, platinum, .255, .017, [0, 2.156, 0]);
    repeat(outer, new T.BoxGeometry(.009, .009, .041), platinum, 56, (obj, i) => {
      const angle = i * tau / 56;
      obj.rotation.y = angle;
      obj.position.set(Math.sin(angle) * .335, 2.155, Math.cos(angle) * .335);
    });
    repeat(outer, new T.BoxGeometry(.017, .007, .151), recess, 3, (obj, i) => {
      const angle = i * tau / 3;
      obj.rotation.y = angle;
      obj.position.set(Math.sin(angle) * .073, 2.167, Math.cos(angle) * .073);
    });
    const anchor = node(outer, 0, 2.165, 0);
    return { inner, outer, anchor };
  });
  return {
    root,
    anchors: limbs.map((part) => part.anchor),
    pose(spread: number, time: number, scan: number) {
      const breath = .5 + Math.sin(time * 1.07) * .5;
      body.uniforms.energy.value = spread;
      body.uniforms.scan.value = scan;
      core.scale.setScalar(1 - spread * .1);
      pulse.color.set(0xeee6ff).multiplyScalar(1.93 + .55 * breath + spread * 4);
      aura.value = .054 + .056 * breath + spread * .9;
      limbs.forEach(({ inner, outer }, i) => {
        const gap = spread * (1 + .084 * Math.sin(time * 1.36 + i));
        inner.position.y = .34 * gap;
        outer.position.y = .92 * gap;
        inner.rotation.z = .078 * Math.sin(i + time) * gap;
        outer.rotation.x = .094 * Math.sin(i * 2.4 - time) * gap;
        outer.rotation.y = gap * 1.63;
      });
    },
  };
}
