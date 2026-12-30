import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { random, smooth } from "../../world/kit";
import type { Shot } from "./camera";

// Small repeatable micro-surface maps: linear data, not sRGB colour maps.
// The GLBs retain their authored pigment, atlas and baked contact shadows.
type Surface = "fabric" | "metal" | "stone" | "polymer" | "leather";
const surfaces: Record<Surface, { amplitude:number; repeats:number; roughness:number }> = {
  fabric:{ amplitude:.31,repeats:2,roughness:.95 },
  metal:{ amplitude:.10,repeats:2,roughness:.94 },
  stone:{ amplitude:.16,repeats:2,roughness:.96 },
  polymer:{ amplitude:.10,repeats:2,roughness:.96 },
  leather:{ amplitude:.22,repeats:2,roughness:.95 },
};
function surfaceKind(name:string): Surface | undefined {
  if (/^(Linen|Broadloom|Shirting|Textile|Carpet|Acoustic)/.test(name)) return "fabric";
  if (/^(Silver|Chrome|AnodisedSteel|SatinChampagne|Blackened|Rack|Gasket)/.test(name)) return "metal";
  if (/^(Terrazzo|Panel|Bluestone|LobbyMarble|RoofPavers|SilverTravertine)/.test(name)) return "stone";
  if (/^Leather/.test(name)) return "leather";
  if (/^(Paint|Polymer|Ceramic|Walnut|AshSoffit)/.test(name)) return "polymer";
}
function microMaps(kind:Surface) {
  const n=128, rng=random(761+kind.length*79), spec=surfaces[kind];
  const values=new Float32Array(n*n), normal=new Uint8Array(n*n*4), rough=new Uint8Array(n*n*4);
  const wave=(x:number)=>Math.sin(x*2*Math.PI/n);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const weave=kind==="fabric" ? .24*wave(x*24)*wave(y*24):kind==="metal" ? .18*wave(y*37):
      kind==="leather" ? .16*wave(x*9+4*wave(y*6)):.09*wave(x*9+y*15);
    values[y*n+x]=weave+(rng()-.5)*(kind==="metal"?.12:.26);
  }
  const at=(x:number,y:number)=>values[((y+n)%n)*n+(x+n)%n];
  const v=new T.Vector3();
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=(y*n+x)*4;
    v.set((at(x-1,y)-at(x+1,y))*spec.amplitude,(at(x,y-1)-at(x,y+1))*spec.amplitude,1).normalize();
    normal.set([Math.round((v.x*.5+.5)*255),Math.round((v.y*.5+.5)*255),Math.round((v.z*.5+.5)*255),255],i);
    const r=Math.round(T.MathUtils.clamp(spec.roughness+values[y*n+x]*.09,.82,1)*255);
    rough.set([255,r,255,255],i);
  }
  const texture=(pixels:Uint8Array)=>{
    const map=new T.DataTexture(pixels,n,n,T.RGBAFormat);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.magFilter=T.LinearFilter; map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true; map.repeat.setScalar(spec.repeats); map.needsUpdate=true;
    return map;
  };
  return { normal:texture(normal), roughness:texture(rough) };
}
export function enhanceMaterials(groups:T.Group[],anisotropy:number,owned:Set<T.Texture>) {
  const maps=new Map<Surface,ReturnType<typeof microMaps>>();
  const seen=new Set<T.Material>();
  const diffuserPixels=new Uint8Array(64*64*4);
  const rng=random(3221);
  for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
    const i=(y*64+x)*4;
    const v=Math.round(237+9*Math.sin(x*Math.PI/8)**2+6*rng());
    diffuserPixels.set([v,v,v,255],i);
  }
  const diffuser=new T.DataTexture(diffuserPixels,64,64,T.RGBAFormat);
  diffuser.wrapS=diffuser.wrapT=T.RepeatWrapping;diffuser.colorSpace=T.SRGBColorSpace;
  diffuser.magFilter=T.LinearFilter;diffuser.minFilter=T.LinearMipmapLinearFilter;
  diffuser.generateMipmaps=true;diffuser.needsUpdate=true;owned.add(diffuser);
  // Fixtures without an authored atlas receive a local planar UV from their
  // own normal. Never remap the monitor, signage, transparent glass or skin.
  function fixtureUV(geometry:T.BufferGeometry) {
    if(geometry.hasAttribute("uv")) return;
    const pos=geometry.getAttribute("position"),normal=geometry.getAttribute("normal");
    if(!normal)return;
    const uv=new Float32Array(pos.count*2);
    for(let i=0;i<pos.count;i++) {
      const x=Math.abs(normal.getX(i)),y=Math.abs(normal.getY(i)),z=Math.abs(normal.getZ(i));
      uv[i*2]=(x>y&&x>z?pos.getZ(i):pos.getX(i))*2;
      uv[i*2+1]=(y>=x&&y>=z?pos.getZ(i):pos.getY(i))*2;
    }
    geometry.setAttribute("uv",new T.BufferAttribute(uv,2));
  }
  for(const group of groups) group.traverse(part=>{
    if(!(part instanceof T.Mesh)) return;
    for(const material of [part.material].flat()) {
      if(!(material instanceof T.MeshStandardMaterial)) continue;
      const fixture=/^(Warm|Daylight|Signal|Pulse|Arctic|Amber|OpalCove|OfficeGlow|AccentWash|AccentRibbon)/.test(material.name);
      if(fixture) fixtureUV(part.geometry);
      if(seen.has(material) || !part.geometry.hasAttribute("uv")) continue;
      seen.add(material);
      if(fixture && !material.emissiveMap) material.emissiveMap=diffuser;
      const kind=surfaceKind(material.name);
      if(kind) {
        let pair=maps.get(kind);
        if(!pair) {
          pair=microMaps(kind); maps.set(kind,pair);
          for(const map of [pair.normal,pair.roughness]) { map.anisotropy=anisotropy; owned.add(map); }
        }
        if(!material.normalMap) { material.normalMap=pair.normal; material.normalScale.setScalar(.64); }
        if(!material.roughnessMap) material.roughnessMap=pair.roughness;
      }
      // The display atlas already contains its luminous pixels. Only use it on displays,
      // never turn the rest of the room's colour textures into light sources.
      if(/^LCD|^Code/.test(material.name) && material.map && !material.emissiveMap) {
        material.emissiveMap=material.map;
        material.emissive.setRGB(.56,.62,.74);
        material.emissiveIntensity=.7;
      }
      material.needsUpdate=true;
    }
  });
}

// A bounded, procedurally generated HDR night reflection field. Only the
// service-core cutaway uses it; the sunset sky and office are unchanged.
export function nightEnvironment(renderer:T.WebGLRenderer) {
  const w=256,h=128, data=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const u=x/w,v=y/h, horizon=Math.exp(-Math.pow((v-.47)*19,2));
    const city=Math.pow(.5+.5*Math.sin(u*56*Math.PI),18)*horizon;
    const moon=Math.exp(-((u-.72)**2+(v-.26)**2)*1900);
    const strip=Math.exp(-((u-.12)**2)*1050)*Math.exp(-((v-.43)**2)*45);
    const i=(y*w+x)*4;
    const c=[.018+.08*horizon+2.8*city+3.1*moon+.75*strip,
      .028+.095*horizon+1.7*city+3.8*moon+1.08*strip,
      .055+.15*horizon+.83*city+5.1*moon+2.1*strip];
    data.set([...c.map(T.DataUtils.toHalfFloat),T.DataUtils.toHalfFloat(1)],i);
  }
  const source=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  source.mapping=T.EquirectangularReflectionMapping; source.minFilter=source.magFilter=T.LinearFilter; source.needsUpdate=true;
  const generator=new T.PMREMGenerator(renderer);
  try { return generator.fromEquirectangular(source); }
  finally { source.dispose(); generator.dispose(); }
}

// A single low-resolution real planar reflection, not a second full-screen
// effect. The floor remains visible through the reflected radiance.
export function floorReflection(scene:T.Scene) {
  const floor=new Reflector(new T.PlaneGeometry(1.30,8.6),{
    textureWidth:384,textureHeight:512,multisample:0,clipBias:.0008,
    shader:{name:"CampusAisleReflection",uniforms:{color:{value:null},tDiffuse:{value:null},
      textureMatrix:{value:null},amount:{value:0},texel:{value:new T.Vector2(1/384,1/512)}},
      vertexShader:`uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 world;
        varying vec2 localUV;void main(){localUV=uv;world=(modelMatrix*vec4(position,1.)).xyz;
        vUv=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D tDiffuse;uniform float amount;uniform vec2 texel;
        varying vec4 vUv;varying vec3 world;varying vec2 localUV;
        void main(){vec2 p=vUv.xy/vUv.w;vec3 c=texture2D(tDiffuse,p).rgb*.36;
        c+=.16*(texture2D(tDiffuse,p+vec2(texel.x,0.)).rgb+texture2D(tDiffuse,p-vec2(texel.x,0.)).rgb+
        texture2D(tDiffuse,p+vec2(0.,texel.y)).rgb+texture2D(tDiffuse,p-vec2(0.,texel.y)).rgb);
        float fresnel=pow(1.-clamp(normalize(cameraPosition-world).y,0.,1.),3.);
        vec2 e=min(localUV,1.-localUV);float edge=smoothstep(0.,.046,min(e.x,e.y));
        gl_FragColor=vec4(c*vec3(.88,.94,1.),amount*edge*(.045+.16*fresnel));}`},
  });
  floor.rotation.x=-Math.PI/2; floor.position.set(0,.0018,4.95);
  const material=floor.material as T.ShaderMaterial;
  material.transparent=true; material.depthWrite=false;
  material.toneMapped=false; floor.visible=false; floor.renderOrder=12;
  scene.add(floor);
  return {
    update({p,aspect}:Shot,enabled:boolean) {
      const amount=smooth(4.86,5.1,p)*(1-smooth(6.16,6.55,p));
      floor.visible=enabled && aspect>=.85 && amount>.005;
      material.uniforms.amount.value=amount;
    },
    dispose(){scene.remove(floor);floor.geometry.dispose();floor.dispose();},
  };
}
