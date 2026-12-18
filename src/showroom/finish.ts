import * as T from "three";
import type { createServer } from "@/world/hardware";
import { random } from "@/world/kit";

// Broad neutral diffusers and dark flags around the product. Three filters
// this linear environment by roughness, so fins retain a narrow specular
// line while the anodized lid has a soft falloff.
export function softboxes() {
  const w = 512, h = 256;
  const data = new Uint16Array(w*h*4);
  const half = T.DataUtils.toHalfFloat;
  for (let j=0;j<h;j++) {
    const lat = Math.PI*((j+.5)/h-.5);
    const y = Math.sin(lat), c = Math.cos(lat);
    for (let i=0;i<w;i++) {
      const lon = 2*Math.PI*((i+.5)/w-.5);
      const x = c*Math.cos(lon), z = c*Math.sin(lon);
      const top = 4.9*Math.exp(-5*(x-.18)**2-38*(z+.27)**2)*Math.max(0,y);
      const strip = 5.4*Math.exp(-224*(x+.46)**2-3*(y-.31)**2)*Math.max(0,-z);
      const window = 2.45*Math.exp(-5*(z-.32)**2-16*(y+.14)**2)*Math.max(x,0);
      const bounce = 1.26*Math.exp(-2.4*(x+.3)**2-21*(y-.15)**2)*Math.max(0,z);
      const rim = 3.9*Math.exp(-100*(z-.17)**2-2*(y-.36)**2)*Math.max(0,-x);
      const base = .049+.16*Math.max(y,0)+bounce;
      const n = (j*w+i)*4;
      data[n] = half(base+top+.85*strip+.96*window+.89*rim);
      data[n+1] = half(base+.976*top+.94*strip+window+.95*rim);
      data[n+2] = half(1.04*base+.95*top+strip+1.06*window+rim);
      data[n+3] = half(1);
    }
  }
  const env = new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.magFilter = env.minFilter = T.LinearFilter;
  env.needsUpdate = true;
  return env;
}

// Resolve machining marks in panel space. The same pitch runs along the
// chassis length on each wall, independent of the camera and exterior art.
export function anodize(panels: ReturnType<typeof createServer>["surfaces"]) {
  const seed = random(3027);
  const data = new Uint8Array(128*512);
  for (let y=0;y<512;y++) {
    const streak = 95+64*seed();
    for (let x=0;x<128;x++) data[y*128+x]=streak+68*(seed()-.5);
  }
  const grain = new T.DataTexture(data,128,512,T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.magFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const metal = (top:boolean) => {
    const surface = new T.MeshStandardMaterial({
      color:0xc6c7c9,metalness:.77,roughness:.374,
    });
    surface.customProgramCacheKey = ()=>top ? "brushed-top" : "brushed-side";
    surface.onBeforeCompile = shader=>{
      shader.uniforms.machining = {value:grain};
      shader.vertexShader = "varying vec2 brushed;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nbrushed = vec2(position.z*.61,position."+(top?"x":"y")+"*.96);",
      );
      shader.fragmentShader = "varying vec2 brushed;\nuniform sampler2D machining;\n"+
        shader.fragmentShader.replace("#include <map_fragment>",`
          #include <map_fragment>
          float scratch = texture2D(machining,brushed).r-.5;
          float fleck = texture2D(machining,brushed.yx*vec2(5.6,.46)).r-.5;
          diffuseColor.rgb *= 1.+.18*scratch+.048*fleck;
        `).replace("#include <roughnessmap_fragment>",`
          #include <roughnessmap_fragment>
          roughnessFactor = clamp(roughnessFactor+.31*scratch+.12*fleck,.24,.55);
        `);
    };
    return surface;
  };
  panels.lid.material = metal(true);
  const side = metal(false);
  for (const panel of panels.sides) panel.material = side;
  return grain;
}

