import * as T from "three";
import { release } from "./kit";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }`;

const bloom = `
  varying vec2 vUv;
  uniform sampler2D image;
  uniform vec2 radius;
  uniform float threshold;
  vec3 tap(vec2 uv) {
    return max(vec3(0.), texture2D(image, uv).rgb - threshold);
  }
  void main() {
    vec2 p = radius;
    vec3 sum = tap(vUv) * 4.;
    sum += tap(vUv + p) + tap(vUv - p) + tap(vUv + vec2(-p.x, p.y)) + tap(vUv + vec2(p.x, -p.y));
    sum += tap(vUv + vec2(p.x * 2., 0.)) + tap(vUv - vec2(p.x * 2., 0.));
    sum += tap(vUv + vec2(0., p.y * 2.)) + tap(vUv - vec2(0., p.y * 2.));
    gl_FragColor = vec4(sum / 12., 1.);
  }`;

const finish = `
  varying vec2 vUv;
  uniform sampler2D negative, halation, veil;
  uniform float time, flash, chapter, portrait;

  void main() {
    vec2 d = vUv - .5;
    float edge = dot(d, d);
    vec2 dispersion = d * edge * (.003 + flash * .046);
    vec3 image = texture2D(negative, vUv).rgb;
    image.r = texture2D(negative, vUv + dispersion).r;
    image.b = texture2D(negative, vUv - dispersion).b;
    vec3 haze = texture2D(veil, vUv).rgb;
    image += .28 * texture2D(halation, vUv).rgb + .62 * haze;
    image += vec3(.005, .004, .011) + flash * vec3(.28, .22, .39);
    image = image / (image + .64);
    image = pow(image, vec3(1.12));
    float vignette = 1. - smoothstep(.05, .55, edge) * .63;
    float fade = mix(1. - smoothstep(.15, .56, vUv.x), 1. - smoothstep(.15, .56, vUv.y), portrait);
    image *= vignette * (1. - chapter * .76 * fade);
    gl_FragColor = vec4(image, 1.);
    #include <colorspace_fragment>
    float speckle = fract(52.982 * fract(dot(gl_FragCoord.xy + mod(floor(time * 24.), 2048.), vec2(.06711056,.00583715))));
    gl_FragColor.rgb += (speckle - .5) * .018;
  }`;

export function createLens(renderer: T.WebGLRenderer) {
  const type = renderer.extensions.has("EXT_color_buffer_float") ? T.HalfFloatType : T.UnsignedByteType;
  const full = new T.WebGLRenderTarget(1, 1, { type });
  const near = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, type });
  const far = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, type });
  const overlay = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blur = new T.ShaderMaterial({
    vertexShader, fragmentShader: bloom,
    uniforms: {
      image: { value: full.texture }, radius: { value: new T.Vector2() },
      threshold: { value: 0.42 },
    },
  });
  const grade = new T.ShaderMaterial({
    vertexShader, fragmentShader: finish,
    uniforms: {
      negative: { value: full.texture }, halation: { value: near.texture }, veil: { value: far.texture },
      time: { value: 0 }, flash: { value: 0 }, chapter: { value: 0 }, portrait: { value: 0 },
    },
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), grade);
  quad.frustumCulled = false;
  overlay.add(quad);
  return {
    prepare(scene: T.Scene, view: T.Camera) {
      // Program keys include the target colour space. Compile each pass
      // against its real destination, while the viewport is still off-screen.
      const previous = renderer.getRenderTarget();
      try {
        renderer.setRenderTarget(full);
        const subjects = renderer.compileAsync(scene,view);
        renderer.setRenderTarget(near);
        quad.material = blur;
        const glow = renderer.compileAsync(overlay,camera);
        renderer.setRenderTarget(null);
        quad.material = grade;
        return Promise.all([subjects,glow,renderer.compileAsync(overlay,camera)]);
      } finally {
        quad.material = grade;
        renderer.setRenderTarget(previous);
      }
    },
    resize(w: number, h: number) {
      full.setSize(w, h);
      near.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      far.setSize(Math.ceil(w / 10), Math.ceil(h / 10));
    },
    expose(scene: T.Scene, view: T.Camera, time: number, flash: number, chapter: number, portrait: number) {
      renderer.setRenderTarget(full);
      renderer.render(scene, view);
      quad.material = blur;
      blur.uniforms.image.value = full.texture;
      blur.uniforms.radius.value.set(1.6 / full.width, 1.6 / full.height);
      blur.uniforms.threshold.value = 0.42;
      renderer.setRenderTarget(near);
      renderer.render(overlay, camera);
      blur.uniforms.image.value = near.texture;
      blur.uniforms.radius.value.set(2.8 / near.width, 2.8 / near.height);
      blur.uniforms.threshold.value = 0;
      renderer.setRenderTarget(far);
      renderer.render(overlay, camera);
      grade.uniforms.time.value = time;
      grade.uniforms.flash.value = flash;
      grade.uniforms.chapter.value = chapter;
      grade.uniforms.portrait.value = portrait;
      quad.material = grade;
      renderer.setRenderTarget(null);
      renderer.render(overlay, camera);
    },
    dispose() {
      full.dispose();
      near.dispose();
      far.dispose();
      blur.dispose();
      grade.dispose();
      release(overlay);
    },
  };
}
