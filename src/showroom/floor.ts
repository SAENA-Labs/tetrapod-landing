import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// A true mirrored camera follows both the orbit and the moving chassis.
// Distance from the feet softens the reflection across the smoked surface.
export function makePlinth(detailed: boolean) {
  const floor = new Reflector(new T.PlaneGeometry(140, 140), {
    color: 0x101018, textureWidth: detailed ? 640 : 320, textureHeight: detailed ? 384 : 224,
    clipBias: .002, multisample: 0,
    shader: {
      name: "Smoked titanium stage",
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 coord;
        varying vec2 plane;
        void main(){
          plane = position.xy;
          coord = textureMatrix * vec4(position, 1.);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec3 color;
        varying vec4 coord;
        varying vec2 plane;
        void main(){
          vec2 margin = abs(plane) - vec2(1.78,2.68);
          float edge = length(max(margin,0.)) + min(max(margin.x,margin.y),0.);
          float d = max(0., edge);
          vec2 st = coord.xy / coord.w;
          vec2 r = vec2(.0008,.0022) * (1.0 + min(4.,d));
          vec3 mirror = texture2D(tDiffuse,st).rgb * .4;
          mirror += .15 * (texture2D(tDiffuse,st+r).rgb + texture2D(tDiffuse,st-r).rgb
                          +texture2D(tDiffuse,st+vec2(-r.x,r.y)).rgb
                          +texture2D(tDiffuse,st+vec2(r.x,-r.y)).rgb);
          float wash = exp(-.085 * dot(plane-vec2(-3.,1.),plane-vec2(-3.,1.)));
          float occlusion = smoothstep(-.14,.8,edge);
          vec3 stage = color * .36 + vec3(.064,.066,.090) * wash;
          gl_FragColor = vec4(stage * (.12+.88*occlusion) + mirror * .26 * exp(-.52*d), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    },
  });
  floor.rotation.x = -Math.PI/2;
  return floor;
}
