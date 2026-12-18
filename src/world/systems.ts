import * as T from "three";
import { alloy, attach, box, glow, hoop, lamp, lerp, node, random, repeat, smooth, strokes, tau, type Assembly } from "./kit";

function crystal(seed: number) {
  const rng = random(seed);
  const vertices: number[] = [];
  const faces: number[] = [];
  const rings = 9;
  const facets = 13;
  for (let row = 0; row <= rings; row++) {
    const t = row / rings;
    const r = Math.pow(Math.abs(Math.sin(t * Math.PI)), .36);
    for (let i = 0; i < facets; i++) {
      const theta = tau * (i / facets + .033 * rng());
      const width = (.79 + rng() * .22) * r;
      vertices.push(
        Math.cos(theta) * width * .82 + t * .28 - .14,
        (t - .5) * 3.63 + (rng() - .5) * .3 * r,
        Math.sin(theta) * width * .98,
      );
      if (row === 0) continue;
      const j = row * facets + i;
      const k = row * facets + (i + 1) % facets;
      faces.push(j - facets, j, k, k, k - facets, j - facets);
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(faces);
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  const cut = g.toNonIndexed();
  g.dispose();
  cut.computeVertexNormals();
  return cut;
}

function quartz(noise: T.Texture) {
  return new T.ShaderMaterial({
    uniforms: { noiseMap: { value: noise } },
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `
      varying vec3 n, p;
      void main() {
        vec4 v = modelViewMatrix * vec4(position, 1.);
        p = position;
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      varying vec3 n, p;
      uniform sampler2D noiseMap;
      void main() {
        vec2 uv = p.xy + p.z * .5;
        vec3 details = texture2D(noiseMap, uv * .125).rgb - .5;
        vec3 haze = texture2D(noiseMap, uv * .023).rgb - .5;
        vec3 N = normalize(n + details * .28 + haze * .22);
        float face = abs(N.z);
        float glint = pow(max(.0, dot(N, normalize(vec3(.55,.24,.55)))), 13.);
        float veins = 1. - smoothstep(.01,.038,abs(haze.y + details.y * .12));
        vec3 c = mix(vec3(.08,.045,.129), vec3(1.,.93,1.26), pow(1. - face,1.67));
        c += glint * .55 + veins * .15 + details.x * .075;
        float a = .19 + (1. - face) * .57 + glint * .24 + veins * .12;
        gl_FragColor = vec4(c, a * (gl_FrontFacing ? 1. : .59));
      }`,
  });
}

export function createConnector(noise: T.Texture): Assembly {
  const root = new T.Group();
  const pole = alloy(0xc2bfd0, .23);
  const black = alloy(0x211f2e);
  const ice = quartz(noise);
  const sockets = alloy(0x5a566b, .37);
  const violet = lamp(0xcca1ff, 2.75);
  const banks = [-1, 1].map((sign) => {
    const rock = node(root, 0, 0, 0);
    const lens = attach(rock, new T.Mesh(crystal(106 + sign), ice));
    const rng = random(940 + sign);
    const shards = repeat(rock, new T.OctahedronGeometry(1), sockets, 145, (obj) => {
      const a = rng() * tau;
      const h = rng() - .5;
      const radial = Math.pow(Math.sin((h + .5) * Math.PI), .41) * (.65 + rng() * .46);
      obj.position.set(.85 * Math.cos(a) * radial, h * 3.56, Math.sin(a) * radial);
      obj.rotation.set(rng() * 2, rng() * tau, rng() * tau);
      const scale = .006 + Math.pow(rng(), 4) * .067;
      obj.scale.set(scale, scale * 1.95, scale);
    });
    const terminal = node(rock, -.21 * sign, 0, 0);
    box(terminal, black, [.75, 1.42, 1.14], [0,0,0], .12);
    box(terminal, pole, [.63, 1.15, 1.22], [0,0,0], .045);
    box(terminal, black, [.56, 1.07, 1.25], [0,0,0], .043);
    box(terminal, sockets, [.098, 1.18, .94], [-sign * .39,0,0], .027);
    repeat(terminal, new T.BoxGeometry(.34, .048, .048), violet, 25, (obj, i) => {
      obj.position.set(-sign * .51, (Math.floor(i / 5) - 2) * .17, ((i % 5) - 2) * .16);
    });
    repeat(terminal, new T.BoxGeometry(.043, .49, .015), violet, 3, (obj, i) => {
      obj.position.set((i - 1) * .12, 0, .628);
      obj.rotation.z = -.24;
    });
    return { sign, rock, lens, shards, anchor: node(terminal, 0, .04, .63) };
  });

  const mapper = node(root, 0, 0, 0);
  const film = alloy(0x9573c7, .15, .42);
  film.transparent = true;
  film.opacity = .48;
  film.depthWrite = false;
  const leaves = [-1, 0, 1].map((sign) => {
    const plane = node(mapper, 0, 0, 0);
    box(plane, sign === 0 ? black : film, [.093, 1.6, 1.24], [0,0,0], .036);
    box(plane, sign === 0 ? violet : pole, [.057, 1.42, .016], [0,0,.62], .007);
    return plane;
  });
  const paths: number[] = [];
  for (let i = 0; i < 25; i++) {
    const y = (Math.floor(i / 5) - 2) * .17;
    const z = ((i % 5) - 2) * .16;
    paths.push(-1, y,z, 1, y,z);
  }
  const tracks = strokes(root, paths, 0xcbafff, .34);
  const packets = repeat(root, new T.BoxGeometry(.094, .018, .018), violet, 25, (obj, i) => {
    obj.position.set((i * .294) % 1.45 - .725, (Math.floor(i / 5) - 2) * .17, ((i % 5) - 2) * .16);
  });
  const flare = glow(root, [0, 0, .73], 3.6, 2.4, 0x9754ff, .26);
  return {
    root,
    anchors: [banks[0].anchor, node(mapper, 0, 0, .63), banks[1].anchor],
    pose(spread, time, local) {
      const rise = 1 - smooth(-.57, -.1, local);
      const leave = smooth(.2, .46, local);
      for (const { sign, rock, lens, shards } of banks) {
        const first = sign === 1;
        const y = (first ? 1.54 : -1.43) * rise + (first ? 1.19 : -.55) * leave;
        rock.position.set(sign * (1.09 + spread * .88), y, .18 * sign * rise);
        rock.rotation.z = sign * (.26 * rise - .09 * spread);
        lens.rotation.y = sign * (time * .077 + local * 2);
        shards.rotation.y = lens.rotation.y * .74;
        shards.scale.setScalar(1 + .16 * Math.sin(time * .72) + .28 * spread);
      }
      leaves.forEach((leaf, i) => { leaf.position.x = (i - 1) * (.14 + spread * .4); });
      const engage = smooth(-.39, -.12, local) * (1 - smooth(.22, .37, local));
      mapper.scale.setScalar(.001 + engage * .999);
      tracks.visible = packets.visible = engage > .17;
      tracks.scale.x = .48 + .86 * spread;
      tracks.material.opacity = engage * .41;
      packets.scale.x = (.57 + spread * .58) * engage;
      packets.position.x = Math.sin(time * 2.72) * .21;
      flare.value = engage * (.22 + .08 * Math.cos(time * 2.72));
    },
  };
}

// Chamfered annular sector spun around the Y axis, with radial end caps.
function segment(inner: number, outer: number, depth: number, arc: number) {
  const s = new T.Shape();
  s.absarc(0, 0, outer, -arc / 2, arc / 2, false);
  s.absarc(0, 0, inner, arc / 2, -arc / 2, true);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, {
    depth: depth - .036, bevelEnabled: true, bevelThickness: .018, bevelSize: .014,
    bevelSegments: 3, curveSegments: 24, steps: 1,
  });
  g.translate(0, 0, -.5 * (depth - .036));
  g.rotateX(-Math.PI / 2);
  return g;
}

export function createWorkflow(): Assembly {
  const root = new T.Group();
  const hub = node(root, 0, 0, 0);
  const nickel = alloy(0x9691a8, .28);
  const ceramic = alloy(0xe7e2fc, .19, .49);
  const oxide = alloy(0x2d2841, .32);
  const strip = lamp(0xece1ff, 2.96);
  const violet = lamp(0x9a5cff, 2.36);
  const levels = [
    { radius: 2.24, width: .375, pieces: 12, depth: .35, surface: nickel },
    { radius: 1.61, width: .283, pieces: 8, depth: .29, surface: ceramic },
    { radius: 1.08, width: .258, pieces: 6, depth: .27, surface: oxide },
  ].map(({ radius, width, pieces, depth, surface }, index) => {
    const ring = node(hub, 0, 0, 0);
    const arc = tau / pieces;
    const geometry = segment(radius - width, radius, depth, arc * .93);
    const grooves = segment(radius - width * .42, radius - width * .32, .052, arc * .64);
    const drums = repeat(ring, geometry, surface, pieces, (item, i) => { item.rotation.y = arc * i; });
    const tracers = repeat(ring, grooves, oxide, pieces, (item, i) => {
      item.rotation.y = arc * i;
      item.position.y = depth / 2 - .022;
    });
    hoop(ring, oxide, radius - width - .071, .088);
    hoop(ring, index === 2 ? violet : strip, radius - width - .13, .032, .07);
    hoop(ring, nickel, radius + .03, .013, -.05);
    repeat(ring, new T.BoxGeometry(.009, .021, .073), strip, pieces * 12, (obj, i) => {
      const a = i * arc / 12;
      obj.rotation.y = a;
      obj.position.set(Math.sin(a) * (radius - width + .075), depth * .5, Math.cos(a) * (radius - width + .075));
      obj.scale.z = i % 4 ? .46 : 1;
    });
    const anchor = node(ring, radius * .58, depth / 2, radius * .7);
    return { ring, drums, tracers, anchor };
  });
  const engine = attach(hub, new T.Mesh(new T.IcosahedronGeometry(.32, 2), strip));
  attach(hub, new T.Mesh(new T.IcosahedronGeometry(.49, 1), new T.MeshBasicMaterial({
    color: 0xdecaff, wireframe: true, transparent: true, opacity: .58,
  })));
  const aura = glow(hub, [0, .34, .21], 3.2, 3.2, 0xb388ff, .82);
  const rng = random(2112);
  const grains = new T.BufferGeometry();
  const positions: number[] = [];
  for (let i = 0; i < 1850; i++) {
    const t = rng() * tau;
    const r = .26 + Math.pow(rng(), 1.8) * .47;
    const h = rng() * 2 - 1;
    const a = r * Math.sqrt(1 - h * h);
    positions.push(Math.cos(t) * a, h * r, Math.sin(t) * a);
  }
  grains.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const cloud = attach(hub, new T.Points(grains, new T.PointsMaterial({
    size: .019, color: 0xe8d7ff, transparent: true, opacity: .78, depthWrite: false, blending: T.AdditiveBlending,
  })));
  return {
    root,
    anchors: levels.map((l) => l.anchor),
    pose(spread, time, local) {
      const flip = smooth(-.61, -.09, local);
      const passage = smooth(.28, .61, local);
      hub.rotation.x = lerp(-.48, .83, flip) * (1 - spread * .87) * (1 - passage);
      hub.rotation.z = .41 * (1 - flip);
      levels.forEach(({ ring, drums, tracers }, i) => {
        const arrive = smooth(-.58 + .055 * i, -.26 + .055 * i, local);
        const expand = smooth(.24 + .048 * i, .56 + .048 * i, local);
        ring.position.y = (1 - i) * (spread * 1.12 + .41 * (1 - flip));
        ring.rotation.y = (i % 2 === 0 ? -1 : 1) * (.14 * time + local * 2.93 + i * 1.1);
        ring.scale.setScalar((.34 + .66 * arrive) * (1 + 2.7 * expand));
        drums.rotation.x = tracers.rotation.x = (1 - arrive) * (i - 1) * .87;
      });
      cloud.rotation.set(time * .22, time * .305, time * .48);
      cloud.scale.setScalar(1 + passage * 1.15 + .083 * Math.cos(time * 1.49));
      engine.scale.setScalar(.85 + .12 * Math.sin(time * 2.71) + passage * .52);
      aura.value = .46 + .11 * Math.cos(time * 2.64) + passage * 1.12;
    },
  };
}
