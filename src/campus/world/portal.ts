import * as T from "three";
import { attach, type XYZ } from "../../world/kit";

// A live render, sampled in projected coordinates, not an image pasted to
// a moving quad. Camera parallax survives both changes of scene units.
export function portal(
  parent: T.Object3D, at: XYZ, width: number, height: number, destination: T.Texture,
) {
  const uniforms = {
    inside: { value: destination }, reveal: { value: 0 }, coating: { value: 1 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 local;
      varying vec4 pixel;
      void main(){
        local = uv;
        pixel = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_Position = pixel;
      }`,
    fragmentShader: `
      uniform sampler2D inside;
      uniform float reveal, coating;
      varying vec2 local;
      varying vec4 pixel;
      void main() {
        vec2 uv = pixel.xy / pixel.w*.5 + .5;
        float bevel = 1.-smoothstep(.46,.5,max(abs(local.x-.5),abs(local.y-.5)));
        float rim = pow(1.-bevel,2.)*.17;
        float reflection = .074*pow(1.-abs(local.y-.6),5.)+.016;
        vec3 interior = texture2D(inside,uv).rgb;
        vec3 image = interior * (1.-.24*coating)
                   + vec3(.45,.67,.92)*(rim+reflection)*coating;
        gl_FragColor = vec4(image,reveal);
      }`,
  });
  const plane = attach(parent,new T.Mesh(new T.PlaneGeometry(width,height),material),at);
  plane.visible = false;
  plane.renderOrder = 75;
  return (reveal: number, coating: number) => {
    uniforms.reveal.value = reveal;
    uniforms.coating.value = coating;
    plane.visible = reveal > 0;
  };
}
