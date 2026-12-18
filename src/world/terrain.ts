import * as T from "three";
import { attach, lerp, random, smooth, strokes } from "./kit";

const patch = 5.25;
const floor = -1.1;

function elevationField() {
  const rng = random(7339);
  const samples = Float32Array.from({ length: 256 * 256 }, () => 2 * rng() - 1);
  const at = (i: number, j: number) => samples[(i & 255) + (j & 255) * 256];
  const noise = (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y);
    const u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
    return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
  return (x: number, z: number) => {
    const r = Math.sqrt(x * x + z * z);
    const shoulder = smooth(1.92, 3.9, r);
    const distance = smooth(5, 17, r);
    const far = smooth(17, 48, r);
    let u = x * .3 + 21 + noise(z * .32, x * .38) * .16;
    let v = z * .32 + 48 + noise(x * .3, z * .33) * .21;
    let ridges = 0;
    let gain = 1;
    for (let i = 0; i < 6; i++) {
      ridges += (.36 - Math.abs(noise(u, v))) * gain;
      [u, v] = [1.58 * u - 1.25 * v, 1.25 * u + 1.58 * v];
      gain *= .54;
    }
    const near = .235 * shoulder + (.085 + shoulder * .73) * ridges;
    const valley = -smooth(4, 8, r) * 1.95;
    const hills = 3.5 + noise(x * .13, z * .16) * 3 + 2.2 * ridges;
    const ridge = Math.exp(-Math.pow((x + 8) * .16, 2) - Math.pow((z + 18) * .18, 2)) * 4;
    const peaks = far * (3.35 + noise(x * .058, z * .047) * 7 + ridges * 1.8);
    return floor + near + valley + distance * hills + ridge + peaks;
  };
}

// Reuse the edge vertices of the survey tile so it can become a continuous
// mountain range. Quadratic spacing gives the foreground the highest density.
function landscape(height: ReturnType<typeof elevationField>, centre: boolean, grid: number) {
  const margin = centre ? 0 : Math.ceil(grid * .4375);
  const n = grid + 2 * margin;
  const position: number[] = [];
  const faces: number[] = [];
  const coord = (i: number) => {
    const t = (i - margin) / grid * 2 - 1;
    if (Math.abs(t) <= 1) return t * patch;
    const k = Math.max(0, Math.abs(t) - 1);
    return Math.sign(t) * (patch + k * patch + k * k * 74);
  };
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      const x = coord(i), z = coord(j);
      // The central tile already owns these samples.
      const hole = !centre && i > margin && i < n-margin && j > margin && j < n-margin;
      position.push(x,hole ? 0 : height(x,z),z);
      if (j === n || i === n) continue;
      if (!centre && i >= margin && i < n - margin && j >= margin && j < n - margin) continue;
      const k = i + j * (n + 1);
      faces.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(faces);
  geometry.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function surveyEdges(height: ReturnType<typeof elevationField>, grid: number) {
  const rng = random(73);
  const points: number[] = [];
  const faces: number[] = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i <= grid; i++) {
      const u = (2 * i / grid - 1) * patch;
      const x = [u, patch, -u, -patch][side];
      const z = [-patch, u, patch, -u][side];
      const index = points.length / 3;
      points.push(x, height(x, z), z, x, floor - 1.65 + rng() * .23, z);
      if (i < grid) faces.push(index, index + 1, index + 2, index + 1, index + 2, index + 3);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(faces);
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const vertex = `
  varying vec3 rock, normalW;
  void main() {
    rock = position;
    normalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(rock, 1.);
  }`;

const fragment = `
  varying vec3 rock, normalW;
  uniform sampler2D grit;
  uniform float time, scan, lift, reveal;
  uniform vec3 fogColor;
  float mask(vec2 uv) {
    vec2 d = abs(fract(uv - .5) - .5) / max(vec2(.0001), fwidth(uv));
    return 1. - min(min(d.x, d.y), 1.);
  }
  void main() {
    vec2 uv = rock.xz + rock.y * vec2(.33, .43);
    vec3 grains = texture2D(grit, uv * .77).rgb - .5;
    vec3 chunks = texture2D(grit, uv * .127).rgb - .5;
    vec3 gravel = texture2D(grit, uv * .036).rgb - .5;
    float quarry = grains.x * .3 + chunks.y * .36 + gravel.z * .33;
    vec3 N = normalize(normalW + .25 * grains + .34 * chunks + .24 * gravel);
    vec3 view = normalize(cameraPosition - rock);
    vec3 sun = normalize(vec3(.84, .65, -.6));
    float lit = max(0., dot(N, sun));
    float frost = smoothstep(.47, 1.1, N.y + quarry * .59 + rock.y * .043);
    float glint = pow(max(0., dot(N, normalize(view + sun))), 25.);
    vec3 base = mix(vec3(.033,.026,.05), vec3(.255,.232,.31), frost);
    vec3 light = base * (.33 + 1.28 * lit + quarry * .57) + glint * .165;
    vec2 shadow = rock.xz - vec2(-.62, .46);
    float occlusion = exp(-dot(shadow,shadow) * .37);
    occlusion += exp(-dot(rock.xz,rock.xz) * .61);
    light *= 1. - min(.81, occlusion) * (1. - lift);
    light += vec3(.65,.45,1.) * exp(-dot(rock.xz,rock.xz) * .42) * (.14 + lift * .4);
    float distanceToCamera = length(cameraPosition - rock);
    float bank = texture2D(grit, rock.xz * vec2(.00093, .0015) + time * .00028).r;
    float fog = 1. - exp(-max(0., distanceToCamera - 11.) * (.044 + bank * .023));
    fog += smoothstep(4., 10., length(rock.xz)) * (.23 * bank + .15) * (1. - smoothstep(-1., 2., rock.y));
    vec3 mist = fogColor * (.72 + max(0., -view.x) * .4 + bank * .31);
    light = mix(light, mist, min(.98, fog));
    vec3 wire = vec3(.6,.56,.97) * (mask(uv * 1.75) * .42 + mask(uv * 9.) * .18);
    float edge = smoothstep(4.98,5.25,max(abs(rock.x),abs(rock.z)));
    light += scan * (wire + edge * vec3(.52,.45,.78));
    gl_FragColor = vec4(mix(mist,light,.57+.43*reveal),reveal);
  }`;

export function createTerrain(noise: T.Texture, fog: T.Color, compact: boolean) {
  const grid = compact ? 88 : 128;
  const root = new T.Group();
  const height = elevationField();
  const uniforms = {
    grit: { value: noise }, time: { value: 0 }, scan: { value: 0 },
    lift: { value: 0 }, reveal: { value: 1 }, fogColor: { value: fog },
  };
  const land = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, side: T.DoubleSide, forceSinglePass: true });
  const backdrop = new T.ShaderMaterial({
    uniforms: { ...uniforms, reveal: { value: 0 } }, transparent: true,
    vertexShader: vertex, fragmentShader: fragment,
  });
  const tile = landscape(height, true,grid);
  attach(root, new T.Mesh(tile, land));
  const side = new T.ShaderMaterial({ vertexShader:vertex, fragmentShader:fragment, transparent:true, side:T.DoubleSide, forceSinglePass:true });
  side.uniforms = { ...uniforms, reveal: {value: 1} };
  const edge = attach(root, new T.Mesh(surveyEdges(height,grid), side));
  const range = attach(root, new T.Mesh(landscape(height, false,grid), backdrop));
  // The terrain is indexed. Render each survey point once, independently
  // of how many adjacent triangles refer to it.
  const sites = new T.BufferGeometry();
  sites.setAttribute("position",tile.getAttribute("position"));
  const dots = attach(root, new T.Points(sites, new T.PointsMaterial({
    size: .031, color: 0xf7f3ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false,
  })));
  const rng = random(1582);
  const paths: number[] = [];
  for (let i = 0; i < 220; i++) {
    const x = Math.floor(rng() * 30 - 15) * .47;
    const z = Math.floor(rng() * 30 - 15) * .47;
    const y = rng() * 4.6 - 1.35;
    const j = Math.floor(rng() * 4 + 1) * .47;
    paths.push(x, y, z, x + j, y, z, x, y, z, x, y, z - j * .5);
    if (i % 4 === 0) paths.push(x, y, z, x, y - .19, z);
  }
  const traces = strokes(root, paths, 0xe2dcff, .35);
  return {
    root,
    pose(reveal: number, scan: number, lift: number, time: number, visibility: number) {
      uniforms.time.value = time;
      uniforms.scan.value = scan;
      uniforms.lift.value = lift;
      range.visible = reveal > 0;
      uniforms.reveal.value = visibility;
      backdrop.uniforms.reveal.value = reveal * visibility;
      side.uniforms.reveal.value = (1 - reveal) * visibility;
      edge.visible = reveal < 1;
      dots.visible = traces.visible = scan > .001;
      dots.position.y = .025 + scan * .068;
      dots.material.opacity = .74 * scan;
      traces.position.y = .18 * Math.sin(time * .55) + .5 * scan;
      traces.material.opacity = .36 * scan;
    },
  };
}
