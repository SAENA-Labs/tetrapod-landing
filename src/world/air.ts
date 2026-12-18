import * as T from "three";
import { attach, random } from "./kit";

const sky = `
  uniform float time, pan, horizon, night;
  uniform vec3 fogColor;
  uniform sampler2D grit;
  varying vec2 vUv;

  float clouds(vec2 p) {
    mat2 wind = mat2(1.55, 1.13, -1.13, 1.55);
    float a = .5;
    float value = 0.;
    for(int i = 0; i < 4; i++) {
      vec2 loc = floor(p);
      vec2 f = smoothstep(0., 1., fract(p));
      value += a * texture2D(grit, (loc + f + .5) / 256.).r;
      p = wind * p;
      a *= .51;
    }
    return value;
  }
  void main() {
    vec2 d = vUv - vec2(.65, horizon);
    vec2 p = vec2(d.x * 2.3 + 38. + pan, d.y * 4.5 + 14.);
    p.x += time * .017;
    float drift = texture2D(grit,p * .0031).g;
    float vapour = clouds(p + drift * .67);
    float sun = exp(-10. * dot(d - vec2(.18,.18), d - vec2(.18,.18)));
    float fog = exp(-abs(d.y) * 2.9);
    vec3 col = fogColor * (.23 + fog * .66 + vapour * .34);
    col += (vapour -.5) * vec3(.076, .065, .12);
    col += sun * mix(vec3(.38,.32,.47), vec3(.064,.012,.159), night);
    col += night * exp(-8. * dot(d, d)) * vec3(.056, .026, .112);
    gl_FragColor = vec4(max(vec3(.003),col), 1.);
  }`;

export function createAir(noise: T.Texture, fog: T.Color, mobile: boolean) {
  const root = new T.Group();
  const time = { value: 0 };
  const atmosphere = new T.ShaderMaterial({
    uniforms: {
      grit: { value: noise }, fogColor: { value: fog }, time,
      pan: { value: 0 }, horizon: { value: .55 }, night: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 1., 1.);
      }`,
    fragmentShader: sky, depthWrite: false, depthTest: false,
  });
  const background = attach(root, new T.Mesh(new T.PlaneGeometry(2, 2), atmosphere));
  background.frustumCulled = false;
  background.renderOrder = -100;
  const rng = random(322);
  const count = mobile ? 1150 : 2600;
  const vertices = Float32Array.from({ length: count * 3 }, () => rng() - .5);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(vertices, 3));
  const flurry = new T.ShaderMaterial({
    uniforms: { time, magnitude: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time, magnitude;
      varying float alpha;
      void main() {
        float seed = fract(position.x * 341.4);
        vec3 p = position * vec3(26., 17., 26.);
        p.y = mod(p.y - time * (.1 + seed * .16) + 8.5, 17.) - 8.5;
        p.x += sin(time * .33 + p.z) * .56;
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * eye;
        gl_PointSize = clamp((.5 + seed) * 14. / max(.01, -eye.z), 1., 8.);
        alpha = magnitude * (.1 + .65 * seed) * smoothstep(.1, 1.8, -eye.z) *
          (1. - smoothstep(8., 20., -eye.z));
      }`,
    fragmentShader: `
      varying float alpha;
      void main() {
        vec2 d = gl_PointCoord - .5;
        float m = max(0., 1. - 4. * dot(d,d));
        gl_FragColor = vec4(.85, .82, 1., m * m * alpha);
      }`,
  });
  const ash = attach(root, new T.Points(geometry, flurry));
  ash.frustumCulled = false;
  return {
    root,
    pose(seconds: number, azimuth: number, elevation: number, night: number, flares: number) {
      time.value = seconds;
      atmosphere.uniforms.pan.value = azimuth * 1.8;
      atmosphere.uniforms.horizon.value = .47 + Math.min(.2, elevation * .63);
      atmosphere.uniforms.night.value = night;
      flurry.uniforms.magnitude.value = .36 + flares * .67;
    },
  };
}
