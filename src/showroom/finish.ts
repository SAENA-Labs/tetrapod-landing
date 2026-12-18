import * as T from "three";
import type { createServer } from "@/world/hardware";
import { photo } from "./views";

// Corners of the satin aluminum regions in the two 1536×1024 stills.
// Sample only brushed metal. All edges, controls, ventilation cells, GPU
// cards and seams are the geometry and materials of the shared model.
const projection = `
  uniform sampler2D rightExposure;
  uniform sampler2D leftExposure;
  uniform float fromLeft;
  varying vec3 panelCoord;

  vec2 samplePosition(vec2 lo, vec2 hi, vec2 farLo, vec2 farHi, vec2 uv) {
    vec2 p = mix(mix(lo,hi,uv.x),mix(farLo,farHi,uv.x),uv.y);
    return vec2(p.x/1536.,1.-p.y/1024.);
  }

  vec3 aluminum() {
    vec2 uv;
    vec3 sampleColor;
    #if PANEL == 0
      uv = clamp(vec2(.5+panelCoord.x / 3.64,.5-panelCoord.z / 5.35),0.,1.);
      vec2 rightUV = samplePosition(vec2(184.,354.),vec2(1197.,386.),
                                    vec2(723.,239.),vec2(1417.,246.),uv);
      vec2 leftUV = samplePosition(vec2(470.,455.),vec2(1342.,385.),
                                   vec2(151.,176.),vec2(738.,108.),uv);
      sampleColor = mix(texture2D(rightExposure,rightUV).rgb,texture2D(leftExposure,leftUV).rgb,fromLeft);
    #else
      uv = clamp(vec2(.5-panelCoord.z/5.34,.5+panelCoord.y/1.209),0.,1.);
      #if PANEL == 1
        sampleColor = texture2D(leftExposure,
          samplePosition(vec2(419.,747.),vec2(127.,393.),vec2(419.,523.),vec2(127.,242.),uv)).rgb;
      #else
        sampleColor = texture2D(rightExposure,
          samplePosition(vec2(1256.,722.),vec2(1436.,481.),vec2(1256.,449.),vec2(1436.,315.),uv)).rgb;
      #endif
    #endif
    return clamp(.61 + .88*sampleColor,vec3(.64),vec3(1.48));
  }
`;

export function applyPhotography(
  panels: ReturnType<typeof createServer>["surfaces"],
  renderer: T.WebGLRenderer,
  redraw: () => void,
) {
  let closing = false;
  const loader = new T.TextureLoader();
  const images: T.Texture[] = [];
  const mix = { value: .5 };
  async function load(i: number) {
    const map = await loader.loadAsync(photo(i));
    if (closing) { map.dispose(); return; }
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    images.push(map);
    return map;
  }

  Promise.all([load(0),load(2)]).then(([right, left]) => {
    if (closing || !right || !left) return;
    [panels.lid, ...panels.sides].forEach((mesh, i) => {
      const material = new T.MeshStandardMaterial({
        color: 0xc4c3cd, metalness: .65, roughness: .35,
      });
      material.customProgramCacheKey = () => "showroom-panel-" + i;
      material.onBeforeCompile = shader => {
        shader.uniforms.rightExposure = { value: right };
        shader.uniforms.leftExposure = { value: left };
        shader.uniforms.fromLeft = mix;
        shader.vertexShader = "varying vec3 panelCoord;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\npanelCoord = position;",
        );
        shader.fragmentShader = "#define PANEL " + i + "\n" + projection + shader.fragmentShader.replace(
          "#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb *= aluminum();",
        );
      };
      mesh.material = material;
    });
    redraw();
  }).catch(() => {
    // Keep the original physical materials if a reference image is offline.
  });

  return {
    angle(yaw: number) { mix.value = 1 - T.MathUtils.smoothstep(yaw, -39, 26); },
    dispose() { closing = true; images.forEach(texture => texture.dispose()); },
  };
}
