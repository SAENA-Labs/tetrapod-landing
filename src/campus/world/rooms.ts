import * as T from "three";
import { attach, glow, lamp, lerp, random, smooth } from "../../world/kit";
import { makeAxScreen } from "../screen";
import type { CampusFrame, Shot } from "./camera";
import { sunVector } from "./district";

export function facade(scene: T.Scene, tower: T.Group, visitor: T.Group) {
  scene.add(tower,visitor);
  scene.fog = new T.FogExp2(0xc6b6bb,.00104);
  scene.environmentIntensity = 1.51;
  attach(scene,new T.HemisphereLight(0xe3ecff,0xa393ad,1.38));
  const solar = attach(scene,new T.DirectionalLight(0xffc188,3.46));
  solar.position.copy(sunVector);
  attach(scene,new T.DirectionalLight(0xebe8ff,.56),[.72,.53,.68]);
  attach(scene,new T.PointLight(0xffc589,72,15,2),[0,3.62,16]);
  glow(scene,[0,6.61,13.4],20,10.1,0xffaa55,.161);
  glow(scene,[0,65.59,9.77],4.21,3.59,0xffb069,.17);
  const light = attach(scene,new T.PointLight(0xffbc7d,6.4,7.9,2),[-4.14,2.94,19.73]);
  const shadow = attach(scene,new T.Mesh(new T.PlaneGeometry(1.07,2.61),new T.ShaderMaterial({
    transparent: true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main() {
        st=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      void main(){gl_FragColor=vec4(.019,.014,.027,.66*exp(-3.7*dot(st,st)));}
    `,
  })));
  shadow.rotation.x = -Math.PI/2;
  shadow.rotation.z = .239;
  const pivots: { part: T.Object3D; side: number; arm:boolean }[] = [];
  visitor.traverse(part => {
    const label = /^Visitor(Leg|Arm)(L|R)/.exec(part.name);
    if (label) pivots.push({part,side:label[2]==="L" ? 1:-1,arm:label[1]==="Arm"});
  });
  return ({p,t}: Shot) => {
    // The ground-relative stride is reversible with the camera path.
    const step = smooth(-1.263,-.742,p);
    const wave = Math.sin(step*17.42);
    const gait = wave * Math.sin(step*Math.PI);
    visitor.visible = shadow.visible = p > -1.54 && p < .62;
    visitor.position.set(-4.172+.716*step,.095+.021*gait*gait,19.81-2.32*step);
    visitor.rotation.y = -.296+.017*gait;
    shadow.position.copy(visitor.position);
    shadow.position.y=.088;
    shadow.position.z+=.24;
    for (const {part,side,arm} of pivots) {
      part.rotation.x = side*gait*(arm ? (side>0 ? -.156:-.12):.249);
    }
    light.intensity=6.4+.052*Math.sin(1.58*t);
  };
}

function workstation(scene: T.Scene) {
  const surface = lamp(0xffffff,1.21);
  const display = attach(scene,new T.Mesh(new T.PlaneGeometry(.68,.3825),surface),[0,1.29,0]);
  const maps = new Map<CampusFrame["language"], T.CanvasTexture>();
  const light = attach(scene,new T.PointLight(0xd7dfff,.096,1.52,2),[-.071,1.27,.141]);
  const show = (language: CampusFrame["language"]) => {
    let texture = maps.get(language);
    if (!texture) {
      texture = new T.CanvasTexture(makeAxScreen(language));
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      maps.set(language,texture);
    }
    const first = !surface.map;
    surface.map = texture;
    if (first) surface.needsUpdate=true;
  };
  show("en");
  return {
    update(p: number, language: CampusFrame["language"]) {
      show(language);
      const intensity = smooth(1.85,2.91,p);
      display.material.color.setScalar(lerp(1.69,1.03,intensity));
      light.intensity=.109+.015*intensity;
    },
    dispose() {
      for (const texture of maps.values()) texture.dispose();
      maps.clear();
    },
  };
}

export function studioOffice(scene: T.Scene, office: T.Group) {
  scene.add(office);
  scene.environmentIntensity = 1.1;
  attach(scene,new T.HemisphereLight(0xe3e7ff,0x9b7d69,1.59));
  attach(scene,new T.DirectionalLight(0xffc892,1.86),[-.938,.209,-.276]);
  attach(scene,new T.DirectionalLight(0xc7d3fd,.61),[2,3,4]);
  attach(scene,new T.PointLight(0xffdcaf,6.39,7.2,2),[2.41,2.82,1.39]);
  attach(scene,new T.PointLight(0xffe1c7,6.71,8.4,2),[-2.44,2.76,2.25]);
  gloss(scene);
  const screen = workstation(scene);
  const staff: { part:T.Object3D; id:number; role:string; base:T.Euler }[] = [];
  office.traverse(part => {
    // Blender may suffix a pivot name when several materials share it.
    const match = /^Staff(\d+)_(Head|ForearmL|ForearmR)/.exec(part.name);
    if (match) staff.push({part,id:Number(match[1]),role:match[2],base:part.rotation.clone()});
  });

  const rng = random(5961);
  const dots = new Float32Array(3*182);
  for (let i=0;i<dots.length;i+=3) {
    dots[i] = -8+rng()*11;
    dots[i+1] = .74+rng()*2.33;
    dots[i+2] = -3+rng()*11;
  }
  const dust = new T.BufferGeometry();
  dust.setAttribute("position",new T.BufferAttribute(dots,3));
  const air = attach(scene,new T.Points(dust,new T.PointsMaterial({
    color:0xffcfaa,transparent:true,opacity:.31,size:.0082,blending:T.AdditiveBlending,depthWrite:false,
  })));
  return {
    update({p,t}: Shot, language: CampusFrame["language"]) {
      air.position.set(.113*Math.sin(.23*t),.107*Math.sin(.174*t),0);
      for (const {part,role,id,base} of staff) {
        const phase = id*3.21;
        const work = .5+.5*Math.sin(.98*t+phase);
        if (role === "Head") {
          const look = Math.sin(.973*t+phase)+.53*Math.cos(1.74*t-phase);
          part.rotation.y = base.y + look*(id===1 ? .034:.077);
          part.rotation.x = base.x + Math.sin(.79*t+phase)*.045 + (work-.5)*.023;
          part.rotation.z = base.z + .011*Math.sin(1.36*t-phase);
        } else {
          const sign = role==="ForearmR" ? -1:1;
          const stroke = Math.sin((14+id*.231)*t+sign*2.37+phase);
          part.rotation.x = base.x + (stroke*.014+.008)*work;
          part.rotation.y = base.y + .017*Math.sin(t*1.68+sign+phase);
        }
      }
      screen.update(p,language);
    },
    dispose:screen.dispose,
  };
}

// Local sunlight catches a floating canopy of dust over the work tables.
function gloss(scene: T.Scene) {
  glow(scene,[-7.98,2.26,-4.68],5.39,4.72,0xffb46b,.225);
  glow(scene,[-5.98,2.36,-7.87],5.1,3.14,0xffba75,.14);
}

export function dataHall(scene: T.Scene,room: T.Group) {
  scene.add(room);
  scene.background = new T.Color(0x090c18);
  scene.environmentIntensity = .84;
  scene.fog = new T.FogExp2(0x16233e,.023);
  attach(scene,new T.HemisphereLight(0xd9e6ff,0x6e6582,1.48));
  attach(scene,new T.DirectionalLight(0xebeeff,1.47),[-1,4,2]);
  attach(scene,new T.DirectionalLight(0xbfd6ff,.83),[1.5,.67,-1]);
  attach(scene,new T.PointLight(0xc2d6ff,5.33,7.96,2),[.48,2.59,1.44]);
  attach(scene,new T.PointLight(0xa3c3ff,5.04,6.87,2),[-.61,2.64,5.09]);
  const marker = attach(scene,new T.PointLight(0x935eff,.41,1.97,2),[-.46,1.43,.47]);
  const indicators = new Set<T.MeshStandardMaterial>();
  room.traverse(part=>{
    if (!(part instanceof T.Mesh)) return;
    for (const material of [part.material].flat()) {
      if (material instanceof T.MeshStandardMaterial && /^Pulse/.test(material.name)) indicators.add(material);
    }
  });
  const leds = Array.from(indicators,m=>({m,power:m.emissiveIntensity}));
  for (const side of [-1,1]) {
    for (let i=0;i<4;i++) glow(scene,[side*.891,2.946,.93+2.053*i],.69,.189,0xb6d5ff,.28);
  }
  return ({p,t}: Shot) => {
    room.visible = p > 4.267;
    const pulse = .83+.17*Math.cos(t*1.891);
    marker.intensity = .51*pulse;
    for (const {m,power} of leds) m.emissiveIntensity = power*pulse;
  };
}
