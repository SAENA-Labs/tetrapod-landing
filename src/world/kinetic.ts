import * as T from "three";
import { castingGeometry } from "./casting";
import { attach, node, release, studio } from "./kit";
import { tumbler } from "./tumble";

interface KineticFrame {
  time: number;
  progress: number;
  pointerX: number;
  pointerY: number;
  reducedMotion: boolean;
  pointerStrength?: number;
}

// Base colour, microfacet roughness and metalness.
const finishes = {
  ink:   [0x101019, .125, .27],
  iris:  [0x7451db, .457, .08],
  china: [0xf2f0fa, .384, .06],
  arc:   [0x601cf0, .152, .159],
  satin: [0xefebfc, .216, .41],
} as const;

function lacquer(finish: keyof typeof finishes) {
  const [color, roughness, metalness] = finishes[finish];
  const material = new T.MeshStandardMaterial({ color, roughness, metalness, vertexColors: true });
  const neighbours = Array.from({ length: 5 }, () => new T.Vector4());
  // Approximate solid-angle occlusion from nearby castings. Unlike a
  // screen-space pass, neighbouring pieces just outside the crop still shade
  // the visible ones. A directional shadow map resolves the contact edges.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.neighbours = { value: neighbours };
    shader.vertexShader = `
      uniform vec4 neighbours[5];
      varying float shade;
    ` + shader.vertexShader.replace("#include <worldpos_vertex>", `
      #include <worldpos_vertex>
      vec3 pointW = (modelMatrix * vec4(position, 1.)).xyz;
      vec3 facing = normalize(mat3(modelMatrix) * normal);
      float coverage = 0.;
      for (int i = 0; i < 5; i++) {
        vec3 toBody = neighbours[i].xyz - pointW;
        float distance2 = max(.001, dot(toBody, toBody));
        float alignment = dot(facing, toBody * inversesqrt(distance2));
        coverage += smoothstep(-.15, .91, alignment) * min(1., neighbours[i].w / distance2);
      }
      shade = 1. / (1. + 1.24 * coverage);
    `);
    shader.fragmentShader = "varying float shade;\n" + shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      "outgoingLight *= shade;\n#include <opaque_fragment>",
    ).replace("#include <dithering_fragment>", `
      #include <dithering_fragment>
      float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      gl_FragColor.rgb += (grain - .5) * (.009 + .022 * roughness);
    `);
  };
  return { material, neighbours };
}

export function createKinetic(canvas: HTMLCanvasElement) {
  const compact = canvas.clientWidth < 740;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0x16161f);
  const sky = studio();
  scene.environment = sky;
  scene.environmentIntensity = .68;
  const camera = new T.PerspectiveCamera(32, 1, .1, 36);
  camera.position.z = 11.7;
  const world = node(scene, 0, 0, 0);
  const geometry = castingGeometry(compact);
  const simulation = tumbler();
  const pieces = simulation.bodies.map((body) => {
    const { material, neighbours } = lacquer(body.finish);
    const mesh = attach(world, new T.Mesh(geometry, material));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.scale.setScalar(body.size);
    return { body, mesh, neighbours, center: new T.Vector3() };
  });
  const key = attach(scene, new T.DirectionalLight(0xfffaff, 2.28), [3.1, 7.8, 5.9]);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(compact ? 640 : 1024);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 18 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -.00034;
  key.shadow.normalBias = .023;
  attach(scene, new T.DirectionalLight(0xbfb6ff, 1.37), [-4.8,.67,-3.7]);
  attach(scene, new T.HemisphereLight(0xf4eeff, 0x373147, .36));
  let tall = false, spanX = 1, spanY = 1, previous = -1, remainder = 0;
  let disposed = false;
  const pointer = new T.Vector3();
  const inverse = new T.Quaternion();
  const sorted = pieces.slice();

  function resize(width: number, height: number, dpr = 1) {
    if (disposed || width < 1 || height < 1) return;
    tall = width < height;
    const aspect = width / height;
    const length = T.MathUtils.clamp((tall ? 1 / aspect : aspect) * 3.84, 5.83, 8.72);
    spanX = tall ? length * aspect : length;
    spanY = spanX / aspect;
    camera.aspect = aspect;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(spanY / (2 * camera.position.z)));
    camera.updateProjectionMatrix();
    const ratio = Math.min(dpr, 1.55, Math.sqrt((compact ? 740_000 : 1_450_000) / (width * height)));
    const w = Math.max(1, Math.round(width * ratio));
    const h = Math.max(1, Math.round(height * ratio));
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w,h,false);
  }

  function render(frame: KineticFrame) {
    if (disposed) return;
    const { pointerX: x, pointerY: y, reducedMotion } = frame;
    const time = reducedMotion ? 0 : frame.time;
    const progress = reducedMotion ? 0 : T.MathUtils.clamp(frame.progress, 0, 1);
    const strength = reducedMotion ? 0 : frame.pointerStrength ?? 0;
    world.rotation.set(y * .066 * strength, x * .089 * strength,
      (tall ? Math.PI / 2 : 0) - progress * .154 + Math.sin(time * .17) * .033);
    inverse.copy(world.quaternion).invert();
    pointer.set(.45 * spanX * x, -.45 * spanY * y, 1.61).applyQuaternion(inverse);

    // Fixed small substeps prevent a background tab or a slow frame from
    // injecting a large collision impulse on return.
    if (previous >= 0) remainder += T.MathUtils.clamp(time - previous, 0, .067);
    previous = time;
    const step = 1 / 60;
    while (remainder >= step) {
      simulation.move(step, time - remainder + step, progress, pointer, strength);
      remainder -= step;
    }
    pieces.forEach(({ body, mesh, center }) => {
      const phase = remainder / step;
      mesh.position.lerpVectors(body.lastPosition, body.position, phase);
      mesh.quaternion.slerpQuaternions(body.lastOrientation, body.orientation, phase);
      center.copy(mesh.position).applyQuaternion(world.quaternion);
    });
    for (const piece of pieces) {
      sorted.sort((a,b) => piece.center.distanceToSquared(a.center) - piece.center.distanceToSquared(b.center));
      piece.neighbours.forEach((value, i) => {
        const other = sorted[i + 1];
        const { x, y, z } = other.center;
        value.set(x, y, z, (.71 * other.body.size) ** 2);
      });
    }
    renderer.render(scene, camera);
  }

  let preparing: Promise<unknown> | undefined;
  function prepare() {
    return preparing ??= renderer.compileAsync(scene, camera);
  }
  function releaseResources() {
    key.shadow.dispose();
    release(scene);
    sky.dispose();
    renderer.dispose();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    if (preparing) void preparing.then(releaseResources, releaseResources);
    else releaseResources();
  }
  return { resize, render, prepare, dispose };
}
