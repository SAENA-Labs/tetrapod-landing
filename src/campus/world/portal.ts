import * as T from "three";
import { attach, type XYZ } from "../../world/kit";

// Project the destination in the current camera. A glass interface retains
// the exterior reflection until the eye clears the last pane. Silicon
// uses a very thin, dark passivation layer instead.
export function portal(
  parent: T.Object3D, at: XYZ, width: number, height: number,
  destination: T.Texture, sky?: T.Texture,
) {
  const uniforms = {
    inside: { value: destination }, reveal: { value: 0 }, coating: { value: 1 },
    panorama: { value: sky ?? null },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    defines: sky ? { WINDOW_PANE: 1 } : {},
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 local;
      varying vec4 pixel;
      varying vec3 eye;
      varying vec3 axis;
      void main(){
        local = uv;
        pixel = projectionMatrix * modelViewMatrix * vec4(position,1.);
        eye = cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        axis = normalize(mat3(modelMatrix)*normal);
        gl_Position = pixel;
      }`,
    fragmentShader: `
      uniform sampler2D inside, panorama;
      uniform float reveal, coating;
      varying vec2 local;
      varying vec4 pixel;
      varying vec3 eye;
      varying vec3 axis;
      void main() {
        vec2 uv = pixel.xy/pixel.w*.5+.5;
        vec3 view = normalize(eye);
        vec3 n = normalize(axis);
        vec2 q = abs(local-.5);
        float seal = smoothstep(.472,.5,max(q.x,q.y));
        float cosI = clamp(dot(n,view),0.,1.);
        vec3 image = texture2D(inside,uv).rgb;
        #ifdef WINDOW_PANE
          vec3 ray = reflect(-view,n);
          vec2 yz = mat2(.990216,-.139543,.139543,.990216)*ray.yz;
          vec2 env = vec2(.54377+atan(ray.x,-yz.y)*.159154943,
            .5+asin(clamp(yz.x,-1.,1.))*.318309886);
          float fresnel = .074+.926*pow(1.-cosI,5.);
          vec3 glass = mix(image*vec3(.92,.966,.964),texture2D(panorama,env).rgb,fresnel);
          image = mix(image,glass*(1.-.46*seal),coating);
        #else
          image *= 1.-coating*(.12+.32*seal+.11*(1.-cosI));
        #endif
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
