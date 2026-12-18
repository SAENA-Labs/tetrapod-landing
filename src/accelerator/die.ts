import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, box, node, repeat, smooth, type XYZ } from "../world/kit";
import { dieScale, dieSurface } from "./board";
import { weight } from "./weight";

export const cellCenter = 3.43;

// The nested level of detail uses the die as the local reference frame.
// The diagram illustrates a possible partition, with no process-node scale.
export function pattern(scene:T.Scene) {
  const die=node(scene,0,dieSurface,0);
  die.scale.setScalar(dieScale);
  const banks=node(die,0,0,0);
  const selected=node(die,cellCenter,0,0);
  const lid=node(selected,0,0,0);
  const wires=weight(selected);
  wires.root.scale.setScalar(.829);
  wires.root.position.y=.069;
  const dark=alloy(0x1b202c,.284,.62);
  const edge=alloy(0x696979,.247,.72);
  const gold=alloy(0xe2b563,.304,.8);
  const silver=alloy(0xc0c1cd,.256,.89);
  const etched = new T.MeshPhysicalMaterial({
    color:0xc2b8b2,roughness:.318,metalness:.57,iridescence:.41,
    iridescenceIOR:1.48,iridescenceThicknessRange:[270,382],clearcoat:.2,clearcoatRoughness:.29,
  });
  const trackTime={value:0};
  // Each raised block uses a different region of the wafer texture. A
  // second scale of metal lines resolves as the camera levels off over it.
  etched.onBeforeCompile = shader=>{
    shader.uniforms.trackTime=trackTime;
    shader.vertexShader=`
      varying vec2 waferUV;
      varying vec2 blockUV;
    `+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      blockUV=uv;
      waferUV=(instanceMatrix*vec4(position,1.)).xz*.01+.5;
    `);
    shader.fragmentShader=`
      varying vec2 waferUV;
      varying vec2 blockUV;
      uniform float trackTime;
    `+shader.fragmentShader.replace("#include <map_fragment>",`
      vec2 macrocell=floor(waferUV*vec2(16.,27.));
      float groupTone=fract(dot(macrocell,vec2(.388,.631)));
      vec2 table=waferUV*2.97;
      vec3 detail=vec3(.49,.38,.26);
      #ifdef USE_MAP
        detail=texture2D(map,table).rgb;
      #endif
      float bank=step(.067,abs(waferUV.x-.5));
      vec3 tone=mix(vec3(.64,.72,.81),vec3(.49,.55,.47),bank);
      vec2 repeatUV=blockUV*vec2(46.,21.);
      vec2 line=abs(fract(repeatUV)-.5);
      vec2 aa=clamp(fwidth(repeatUV),.001,.34);
      vec2 marks=1.-smoothstep(vec2(.023)-.5*aa,vec2(.053)+.5*aa,line);
      vec2 frame=.5-abs(blockUV-.5);
      float seal=1.-smoothstep(.008,.016,min(frame.x,frame.y));
      float bus=step(.86,blockUV.y);
      float rails=.62*marks.x+.84*marks.y;
      diffuseColor.rgb = (.076+.84*detail)*tone*(1.03-.3*groupTone);
      diffuseColor.rgb += vec3(.076,.079,.068)*rails;
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.44,.298,.13)*(.63+.76*detail),bus);
      diffuseColor.rgb *= 1.-.74*seal;
    `).replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      float window=fract(blockUV.x*.52-trackTime*.33+groupTone*4.);
      float flash=exp(-pow(abs(window-.57)*24.,2.))*bus;
      totalEmissiveRadiance+=vec3(.185,.081,.016)*flash;
    `);
  };
  const panels:XYZ[]=[], pad:XYZ[]=[], spines:XYZ[]=[], buses:XYZ[]=[];
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=side*(6.46+i*12.09);
      for(let k=-4;k<=4;k++){
        const z=k*10.705;
        pad.push([x,.036,z]);
        spines.push([x,.249,z]);
        for(const dx of [-3.03,3.03]){
          for(const j of [-1,0,1]){
            const px=x+dx,pz=z+j*3.457;
            if(side===1 && i===0 && k===0 && dx<0 && j===0) continue;
            panels.push([px,.333,pz]);
            buses.push([px,.601,pz-1.496]);
          }
        }
      }
    }
  }
  const site = (group:T.Group,shape:T.BufferGeometry,m:T.Material,sites:XYZ[])=>{
    return repeat(group,shape,m,sites.length,(o,i)=>o.position.set(...sites[i]));
  };
  box(banks,dark,[99.6,.217,99.6],[0,-.1085,0],.095);
  site(banks,new T.BoxGeometry(11.814,.066,10.489),edge,pad);
  site(banks,new T.BoxGeometry(.14,.372,10.26),gold,spines);
  site(banks,new RoundedBoxGeometry(5.697,.526,3.234,1,.077),dark,panels);
  site(banks,new T.BoxGeometry(5.507,.029,.055),gold,buses);
  const face=new T.PlaneGeometry(5.55,3.081).rotateX(-Math.PI/2).translate(0,.264,0);
  site(banks,face,etched,panels);
  // Matching upper passivation film peels away above a single cell.
  box(lid,dark,[5.697,.092,3.234],[0,.553,0],.04);
  site(lid,face,etched,[[0,.336,0]]);
  box(lid,gold,[5.507,.029,.055],[0,.605,-1.496]);
  const guides:XYZ[]=[], route:XYZ[]=[];
  for (const [x,,z] of panels) {
    for(let i=-2;i<3;i++) guides.push([x+i*1.086,.61,z-.159]);
    for(const sign of [-1,1]) route.push([x,.604,z+sign*1.322]);
  }
  site(banks,new T.BoxGeometry(.035,.026,2.154),edge,guides);
  site(banks,new T.BoxGeometry(5.16,.023,.031),silver,route);
  // The two long central channels remain in view during the low flyover.
  repeat(banks,new T.BoxGeometry(.057,.116,96.17),silver,8,(o,i)=>{
    o.position.set((i-3.5)*.127,.08,0);
  });
  repeat(banks,new T.BoxGeometry(.073,.058,.304),gold,392,(o,i)=>{
    const side=i<196?-1:1;
    const j=i%196;
    if(j<98) o.position.set(side*49.57,.086,(j-48.5)*.98);
    else {
      o.rotation.y=Math.PI/2;
      o.position.set((j-146.5)*.98,.086,side*49.55);
    }
  });
  return {
    artwork(map:T.Texture) {
      etched.map=map;
      etched.needsUpdate=true;
    },
    update(p:number,t:number,input:number) {
      die.visible=p>.47;
      wires.root.visible=p>.823;
      trackTime.value=t;
      const lift=smooth(.842,.938,p);
      lid.position.set(4.39*lift,2.56*lift,-5.01*lift);
      lid.rotation.z=.125*lift;
      lid.visible=p<.961;
      wires.update(input,t);
    },
  };
}
