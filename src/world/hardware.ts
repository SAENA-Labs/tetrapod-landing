import * as T from "three";
import {
  alloy, attach, box, disc, glow, lamp, node, random, repeat, smooth, strokes, tau, type Assembly,
} from "./kit";

// A round-cornered milled panel with a narrow chamfer independent of its plan radius.
function milled(parent: T.Group, surface: T.Material, span: number, depth: number, radius: number, y: number) {
  const shape = new T.Shape();
  const v = span * .5 - radius;
  shape.moveTo(-v, -span * .5);
  shape.absarc(v, -v, radius, -Math.PI / 2, 0);
  shape.absarc(v, v, radius, 0, Math.PI / 2);
  shape.absarc(-v, v, radius, Math.PI / 2, Math.PI);
  shape.absarc(-v, -v, radius, Math.PI, 3 * Math.PI / 2);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: depth - .032, bevelThickness: .016, bevelSize: .016, bevelSegments: 4, curveSegments: 12,
  });
  geometry.translate(0, 0, -.5 * (depth - .032));
  geometry.rotateX(-Math.PI / 2);
  return attach(parent, new T.Mesh(geometry, surface), [0, y, 0]);
}

function electronics(parent: T.Group, w: number, d: number, gpu: boolean) {
  const graphite = alloy(0x161621, .51, .24);
  const nickel = alloy(0x9692a4);
  const copper = alloy(0xd9a47d, .28, .87);
  const board = alloy(0x162630, .52, .26);
  const rng = random(104);
  box(parent, board, [w, .047, d], [0, 0, 0], .019);
  const paths: number[] = [];
  for (let i = 0; i < 155; i++) {
    const k = i % 2 ? 1 : -1;
    const a = rng() * .72;
    const x = (rng() - .5) * w * .61;
    const z = k * (d * .46);
    const to = x + (x < 0 ? -.21 : .21);
    paths.push(
      x, .026, a * z, x, .026, .79 * z,
      x, .026, .79 * z, to, .026, .9 * z,
      to, .026, .9 * z, to, .026, z,
    );
  }
  strokes(parent, paths, 0x978377, .67);
  repeat(parent, new T.BoxGeometry(.021,.012,.13), copper, 68, (obj, i) => {
    obj.position.set((i / 67 - .5) * w * .79, .027, d / 2 - .08);
  });
  repeat(parent, new T.BoxGeometry(.077,.044,.038), nickel, 185, (obj) => {
    obj.position.set((rng() - .5) * (w - .21), .047, (rng() - .5) * (d - .21));
  });
  repeat(parent, new T.BoxGeometry(.19,.08,.12), graphite, 36, (obj, i) => {
    const j = i % 9;
    const side = Math.floor(i / 9);
    obj.position.set((j - 4) * w * .09, .066, (side % 2 ? -1 : 1) * (d * .39 - Math.floor(side / 2) * .16));
  });
  const count = gpu ? 4 : 1;
  for (let i = 0; i < count; i++) {
    const x = gpu ? (i % 2 ? 1 : -1) * .81 : 0;
    const z = gpu ? (i > 1 ? 1 : -1) * .68 : 0;
    box(parent, graphite, [1.11, .105, .99], [x, .098, z], .059);
    box(parent, nickel, [.86, .036, .83], [x, .159, z], .021);
    box(parent, board, [.74, .026, .73], [x, .187, z], .012);
    box(parent, alloy(0xaf98de, .19, .84), [.5, .029, .48], [x, .209, z], .015);
  }
  repeat(parent, new T.BoxGeometry(.096,.13,.51), graphite, 12, (obj, i) => {
    obj.position.set((i % 2 ? 1 : -1) * (w * .44 - (Math.floor(i / 2) % 3) * .131),
      .092, (i < 6 ? 1 : -1) * .331);
  });
}

// These traces appear only while the three main layers are separated.
function guides(parent: T.Group, x: number, z: number) {
  const points: number[] = [];
  for (const u of [-x, x]) {
    for (const v of [-z, z]) {
      for (let i = 0; i < 40; i++) {
        points.push(u, i * .1 - 2, v, u, i * .1 - 1.958, v);
      }
    }
  }
  return strokes(parent, points, 0xe8dcff, .3);
}

function miniVents(base: T.Group, graphite: T.Material) {
  const fins: {x: number; z: number; theta: number}[] = [];
  for (let side = 0; side < 4; side++) {
    const angle = side * Math.PI / 2;
    for (let i = 0; i < 42; i++) {
      const x = (i / 42 - .5) * 2.72;
      if (side === 0 && x >= .01) continue;
      fins.push({
        x: x * Math.cos(angle) + 1.652 * Math.sin(angle),
        z: 1.652 * Math.cos(angle) - x * Math.sin(angle),
        theta: angle,
      });
    }
    for (let i = 0; i < 10; i++) {
      const a = angle + Math.PI / 4;
      const b = angle + i * Math.PI / 20;
      fins.push({
        x: 1.36 * Math.SQRT2 * Math.sin(a) + .292 * Math.sin(b),
        z: 1.36 * Math.SQRT2 * Math.cos(a) + .292 * Math.cos(b),
        theta: b,
      });
    }
  }
  repeat(base, new T.BoxGeometry(.018, .489, .194), graphite, fins.length, (item, i) => {
    item.position.set(fins[i].x, 0, fins[i].z);
    item.rotation.y = fins[i].theta;
  });
}

export function createMini(): Assembly {
  const root = new T.Group();
  const cap = node(root, 0, 0, 0);
  const base = node(root, 0, 0, 0);
  const logic = node(root, 0, 0, 0);
  const silver = alloy(0xcccbd2, .38, .69);
  const edge = alloy(0xb4b1bf, .17, .78);
  const graphite = alloy(0x302e37, .28, .63);
  const gasket = alloy(0x101015, .67, .14);
  const status = lamp(0xc8a2ff, 2.48);
  milled(cap, silver, 3.5, .137, .4, .31);
  milled(base, silver, 3.5, .137, .4, -.31);
  milled(base, gasket, 3.111, .123, .231, -.183);
  repeat(cap, new T.BoxGeometry(.017, .006, .17), graphite, 3, (obj, i) => {
    const a = Math.PI + i * tau / 3;
    obj.rotation.y = a;
    obj.position.set(.083 * Math.sin(a), .379, .083 * Math.cos(a));
  });
  miniVents(base, graphite);
  box(base, graphite, [1.34,.49,.121], [.666,0,1.686], .026);
  box(base, status, [.482,.018,.019], [.35,0,1.748], .009);
  const light = glow(base, [.35,0,1.77], .96, .145, 0x9a5cff, .35);
  for (const x of [.84, 1.127]) {
    box(base, edge, [.177,.076,.022], [x,0,1.741], .011);
    box(base, gasket, [.165,.066,.026], [x,0,1.742], .012);
    box(base, graphite, [.115,.013,.021], [x,0,1.751], .006);
  }
  for (const v of [-1, 1]) {
    for (const u of [-1, 1]) {
      disc(base, gasket, .177, .064, [v * 1.29,-.4,u * 1.29], 24);
      disc(base, edge, .059, .285, [v * 1.381,.015,u * 1.381], 12);
      disc(base, gasket, .024, .015, [v * 1.381,.163,u * 1.381], 6);
    }
  }
  electronics(logic, 2.85, 2.85, false);
  const guide = guides(root, 1.381, 1.381);
  return {
    root,
    anchors: [node(cap, -.64, .39, 1.3), node(logic, 1.17, .12, .62), node(base, .35, 0, 1.77)],
    pose(spread, seconds) {
      cap.position.y = 1.19 * spread;
      base.position.y = -1.19 * spread;
      logic.position.y = -.087 + .11 * spread;
      guide.visible = spread > .02;
      guide.scale.y = .7 * spread;
      guide.material.opacity = .32 * spread;
      light.value = .26 + .095 * Math.sin(seconds * 2.24);
    },
  };
}

function perforations() {
  return new T.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * vec2(49., 17.);
        vec2 h = vec2(1., 1.73205);
        vec2 a = mod(p, h) - .5 * h;
        vec2 b = mod(p - .5 * h, h) - .5 * h;
        vec2 q = dot(a,a) < dot(b,b) ? a : b;
        vec2 m = abs(q);
        float d = max(dot(m, vec2(.5, .866025)), m.x);
        float af = clamp(.36 * fwidth(p.x), .018, .24);
        float grille = smoothstep(.394 - af, .394 + af, d);
        vec3 c = mix(vec3(.004,.004,.007), vec3(.068,.061,.085) * (1. + q.y * 1.2), grille);
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}

function rackEars(chassis: T.Group, graphite: T.Material, silver: T.Material) {
  for (const side of [-1,1]) {
    const x = side * 2.073;
    box(chassis, graphite, [.278,.753,.083], [x,0,2.412], .034);
    const handle = new T.CatmullRomCurve3([
      new T.Vector3(x, .271, 2.421), new T.Vector3(x, .265, 2.62),
      new T.Vector3(x, .202, 2.682), new T.Vector3(x, -.202, 2.682),
      new T.Vector3(x, -.265, 2.62), new T.Vector3(x, -.271, 2.421),
    ]);
    attach(chassis, new T.Mesh(new T.TubeGeometry(handle, 40, .043, 12), silver));
    for (const y of [-.305,.305]) {
      disc(chassis, silver, .032, .013, [side * 2.152,y,2.459], 12).rotation.x = Math.PI / 2;
    }
  }
}

export function createRack(): Assembly {
  const root = new T.Group();
  const lid = node(root, 0, 0, 0);
  const chassis = node(root, 0, 0, 0);
  const logic = node(root, 0, 0, 0);
  const thermal = node(root, 0, 0, 0);
  const nickel = alloy(0xc4bfce, .39, .72);
  const graphite = alloy(0x37333f, .37);
  const heatsink = alloy(0x777586, .27, .8);
  const black = alloy(0x101017, .56, .19);
  const grille = perforations();
  const led = lamp(0xecd9ff, 3.6);
  box(lid, nickel, [3.93,.062,4.81], [0,.363,0], .027);
  repeat(lid, new T.BoxGeometry(.028,.007,.27), black, 156, (item, i) => {
    item.position.set((i % 52 - 25.5) * .066, .395, -2.04 + Math.floor(i / 52) * .336);
  });
  repeat(lid, new T.CylinderGeometry(.03,.03,.009,12), graphite, 22, (item, i) => {
    if (i < 14) item.position.set(i % 2 ? -1.887 : 1.887, .395, (Math.floor(i / 2) - 3) * .755);
    else item.position.set((i % 4 - 1.5) * .88,.395,i < 18 ? 2.285 : -2.285);
  });
  box(chassis, graphite, [3.91,.067,4.8], [0,-.355,0], .026);
  box(chassis, graphite, [3.91,.719,.077], [0,-.019,2.378], .024);
  box(chassis, graphite, [3.91,.719,.077], [0,-.019,-2.36], .024);
  for (const side of [-1,1]) {
    box(chassis, graphite, [.073,.71,4.76], [1.923 * side,-.012,0], .021);
    attach(chassis, new T.Mesh(new T.PlaneGeometry(1.791, .635), grille), [.983 * side, -.019, 2.421]);
    repeat(chassis, new T.CylinderGeometry(.026,.026,.014,12), heatsink, 16, (item, i) => {
      item.position.set(side * 1.96, i % 2 ? .232 : -.247, (Math.floor(i / 2) - 3.5) * .637);
      item.rotation.z = Math.PI / 2;
    });
  }
  box(chassis, led, [.012,.206,.018], [0,-.015,2.42], .005);
  const light = glow(chassis, [0,0,2.446], .21, .49, 0xb076ff, .32);
  rackEars(chassis, graphite, nickel);
  electronics(logic, 3.612, 3.51, true);
  // Four banks of cooling vanes share a single draw call.
  repeat(thermal, new T.BoxGeometry(.021,.229,1.049), heatsink, 136, (item, i) => {
    const bank = Math.floor(i / 34);
    item.position.set((bank % 2 ? 1 : -1) * .81 + (i % 34 - 16.5) * .031,
      .124, (bank > 1 ? 1 : -1) * .68);
  });
  repeat(thermal, new T.BoxGeometry(1.11,.039,1.089), alloy(0xbb8f77, .29, .91), 4, (item, i) => {
    item.position.set((i % 2 ? 1 : -1) * .81,.017,(i > 1 ? 1 : -1) * .68);
  });
  // Recessed fan cartridges sit behind the two perforated inlets.
  repeat(chassis, new T.BoxGeometry(.52,.52,.38), black, 6, (item, i) => {
    item.position.set((i - 2.5) * .575,0,2.044);
  });
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * .575;
    disc(chassis, graphite, .23, .039, [x,0,1.851], 24).rotation.x = Math.PI / 2;
    disc(chassis, heatsink, .075, .043, [x,0,1.84], 24).rotation.x = Math.PI / 2;
  }
  const guide = guides(root, 1.812, 1.669);
  return {
    root,
    anchors: [node(lid, -.9, .395, 1.1), node(logic, 1.512, .12, 1.09), node(chassis, 0, 0, 2.446)],
    pose(spread, seconds) {
      const stagger = smooth(.08, 1, spread);
      lid.position.y = 1.54 * spread;
      chassis.position.y = -1.53 * spread;
      thermal.position.y = .029 + stagger * .635;
      logic.position.y = -.207 - stagger * .139;
      guide.visible = spread > .01;
      guide.scale.y = spread * .83;
      guide.material.opacity = .37 * spread;
      light.value = .26 + .08 * Math.cos(seconds * 1.67);
    },
  };
}
