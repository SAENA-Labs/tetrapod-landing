import * as T from "three";
import { attach, glow, lamp, lerp, random, smooth } from "../../world/kit";
import { makeAxScreen } from "../screen";
import type { CampusFrame, Shot } from "./camera";
import { sunVector } from "./district";

// The exported leg is one continuous trouser surface. Bind each vertex to
// the thigh, shin and shoe by its rest height below the hip. The same moved
// positions drive the depth pass and the color pass.
function bindLeg(mesh: T.Mesh) {
  const position = mesh.geometry.getAttribute("position");
  const normal = mesh.geometry.getAttribute("normal");
  const rest = position.clone();
  const normals = normal.clone();
  const upper = .44, lower = .416;
  const weights = Array.from({length:position.count},(_,i)=>{
    const y = -position.getY(i);
    const knee = smooth(upper-.071,upper+.074,y);
    const foot = smooth(.766,.865,y);
    return [1-knee,knee-foot,foot];
  });
  mesh.frustumCulled = false;
  return (travel:number, lift:number, pitch:number, drop:number) => {
    const down = upper+lower-drop-lift;
    const distance = Math.hypot(travel,down);
    const a = Math.atan2(travel,down) + Math.acos(T.MathUtils.clamp(
      (upper*upper+distance*distance-lower*lower)/(2*upper*distance),-1,1));
    const b = Math.atan2(travel-upper*Math.sin(a),down-upper*Math.cos(a));
    const ca = Math.cos(a), cb = Math.cos(b), cf = Math.cos(pitch);
    const sa = Math.sin(a), sb = Math.sin(b), sf = Math.sin(pitch);
    for (let i=0;i<position.count;i++) {
      const [thigh,shin,shoe] = weights[i];
      const c = thigh*ca+shin*cb+shoe*cf;
      const s = thigh*sa+shin*sb+shoe*sf;
      const y = rest.getY(i), z = rest.getZ(i);
      const ny = normals.getY(i), nz = normals.getZ(i);
      position.setXYZ(i,rest.getX(i),c*y-s*z+shin*upper*(cb-ca)+shoe*((upper+lower)*cf-down),
        s*y+c*z+shin*upper*(sb-sa)+shoe*((upper+lower)*sf-travel));
      normal.setXYZ(i,normals.getX(i),c*ny-s*nz,s*ny+c*nz);
    }
    position.needsUpdate = normal.needsUpdate = true;
  };
}

// Contact locations are fixed in street coordinates through each stance.
// The first and last swings are half steps so both feet meet at rest.
function footfall(left:boolean, phase:number) {
  const start = (left ? -1:0)+2*Math.floor((phase+(left ? 1.5:.5))/2);
  const from = Math.max(0,start), to = Math.min(4,start+2);
  const f = from===to ? 1:T.MathUtils.clamp((phase-Math.max(0,start+.5)) /
    (Math.min(4,start+1.5)-Math.max(0,start+.5)),0,1);
  const lift = Math.sin(f*Math.PI)**2;
  return {
    travel:(lerp(from,to,smooth(0,1,f))-phase)*Math.hypot(.716,2.32)/4,
    lift:.092*lift,
    pitch:-.234*lift*Math.cos(Math.PI*f),
  };
}

function pedestrian(visitor:T.Group) {
  const legs: { left:boolean; move:ReturnType<typeof bindLeg> }[] = [];
  const arms: { part:T.Object3D; left:boolean }[] = [];
  const head:T.Object3D[] = [], bag:T.Object3D[] = [];
  visitor.traverse(part=>{
    if (!(part instanceof T.Mesh)) return;
    part.castShadow = part.receiveShadow = true;
    if (part.name.startsWith("VisitorLeg")) {
      legs.push({left:part.name.startsWith("VisitorLegL"),move:bindLeg(part)});
    } else if (part.name.startsWith("VisitorArm")) {
      arms.push({part,left:part.name.startsWith("VisitorArmL")});
    } else if (part.name.startsWith("VisitorCase")) bag.push(part);
    else if (part.name.startsWith("VisitorHead")) head.push(part);
  });
  const shoulder = arms.find(arm=>!arm.left)?.part.position;
  const handle = bag[0]?.position.clone();
  const axis = new T.Vector3(1,0,0);
  let last = -1;
  return (step:number) => {
    if (last===step) return;
    last=step;
    const phase = 4*step;
    const l = footfall(true,phase), r = footfall(false,phase);
    const drop = .006+.057*Math.sin(phase*Math.PI)**2;
    const swing = (l.travel-r.travel)/.607;
    visitor.position.set(-4.172+.716*step,.083-drop,19.81-2.32*step);
    visitor.rotation.y = -Math.atan2(.716,2.32);
    for (const leg of legs) {
      const {travel,lift,pitch} = leg.left ? l:r;
      leg.move(travel,lift,pitch,drop);
    }
    const carry = .132*swing;
    for (const {part,left} of arms) part.rotation.x = left ? -.257*swing:carry;
    for (const part of head) {
      part.rotation.y = .038*swing-.102*smooth(.63,1,step);
      part.rotation.x = drop*.25;
    }
    if (handle && shoulder) {
      for (const part of bag) {
        part.position.copy(handle).sub(shoulder).applyAxisAngle(axis,carry).add(shoulder);
        part.rotation.x = .31*carry-.045*(l.lift-r.lift)/.092;
      }
    }
  };
}

function keyShadow(light:T.DirectionalLight | T.SpotLight, size:number, far:number) {
  light.castShadow = true;
  light.shadow.mapSize.set(size,size);
  light.shadow.camera.near = .25;
  light.shadow.camera.far = far;
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.bias = -.00018;
  light.shadow.normalBias = .005;
  light.shadow.radius = 2.8;
}

function roomShadows(room:T.Group) {
  room.traverse(part=>{
    if (!(part instanceof T.Mesh) || /Glass|Aqua|Frost|Warm|Daylight|Pulse|Signal|Arctic|LCD/.test(part.name)) return;
    part.castShadow = part.receiveShadow = true;
  });
}

export function facade(scene: T.Scene, tower: T.Group, visitor: T.Group) {
  scene.add(tower,visitor);
  scene.fog = new T.FogExp2(0xc6b6bb,.00104);
  scene.environmentIntensity = 1.51;
  attach(scene,new T.HemisphereLight(0xe3ecff,0xa393ad,1.38));
  const solar = attach(scene,new T.DirectionalLight(0xffc188,3.46));
  solar.position.copy(sunVector);
  attach(scene,new T.DirectionalLight(0xebe8ff,.56),[.72,.53,.68]);
  tower.traverse(part=>{ if (part instanceof T.Mesh) part.receiveShadow=true; });
  const lobby = attach(scene,new T.SpotLight(0xffcc9a,84,14,1.05,.64,2),[-.34,4.21,15.6]);
  attach(scene,lobby.target,[-3.8,.61,18.5]);
  keyShadow(lobby,1024,16);
  const walk = pedestrian(visitor);
  glow(scene,[0,6.61,13.4],20,10.1,0xffaa55,.161);
  glow(scene,[0,65.59,9.77],4.21,3.59,0xffb069,.17);
  const light = attach(scene,new T.PointLight(0xffbc7d,6.4,7.9,2),[-4.14,2.94,19.73]);
  const shadow = attach(scene,new T.Mesh(new T.PlaneGeometry(.87,1.33),new T.ShaderMaterial({
    transparent: true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main() {
        st=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      void main(){gl_FragColor=vec4(.019,.014,.027,.54*exp(-3.7*dot(st,st)));}
    `,
  })));
  shadow.rotation.x = -Math.PI/2;
  shadow.rotation.z = .239;
  return ({p,t}: Shot) => {
    visitor.visible = shadow.visible = p > -1.54 && p < .62;
    if (!visitor.visible) return;
    walk(smooth(-1.263,-.742,p));
    shadow.position.copy(visitor.position);
    shadow.position.y=.086;
    shadow.position.z+=.021;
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
  roomShadows(office);
  // Clear and frosted panels are distinct Blender batches. Draw the
  // frosted band last so it cannot hide the glazing and furniture behind it.
  office.traverse(part=>{
    if (!(part instanceof T.Mesh)) return;
    for (const material of [part.material].flat()) {
      if (!(material instanceof T.MeshStandardMaterial)) continue;
      const aqua = /^Aqua/.test(material.name);
      const frost = /^Frost/.test(material.name);
      if (!aqua && !frost && !/^Glass/.test(material.name)) continue;
      part.castShadow = part.receiveShadow = false;
      part.renderOrder = frost ? 3 : aqua ? 2 : 1;
      material.transparent = true;
      material.depthWrite = false;
      material.forceSinglePass = true;
      material.side = T.DoubleSide;
      if (aqua || frost) {
        material.opacity = frost ? .50 : .18;
        material.roughness = frost ? .46 : .095;
        material.metalness = .025;
      }
    }
  });
  scene.environmentIntensity = .49;
  attach(scene,new T.HemisphereLight(0xe7efff,0xb6a998,.84));
  // The same west-facing daylight reaches both levels, with a shadow
  // volume covering the mezzanine, the round room and the buyer's desk.
  const west = attach(scene,new T.DirectionalLight(0xffe6c6,2.31),[-14.9,8.24,-3.65]);
  attach(scene,west.target,[-.7,2.54,.18]);
  const camera = west.shadow.camera;
  camera.left=-10.05;
  camera.right=10.05;
  camera.top=6.31;
  camera.bottom=-6.31;
  keyShadow(west,2048,31);
  west.shadow.normalBias=.008;
  west.shadow.radius=3.1;
  attach(scene,new T.DirectionalLight(0xd5eaff,.40),[.34,2.65,-4.1]);
  attach(scene,new T.PointLight(0xffe4bf,5.83,5.93,2),[-4.48,2.91,-2.17]);
  attach(scene,new T.PointLight(0xe4f6ff,4.82,5.87,2),[4.89,2.67,-1.56]);
  attach(scene,new T.PointLight(0xfffbef,6.9,10.1,2),[-.34,5.53,1.96]);
  const task = attach(scene,new T.SpotLight(0xffebcf,.33,1.24,1.04,.87,2),[.66,1.092,.105]);
  attach(scene,task.target,[.45,.744,.27]);
  const screen = workstation(scene);
  const staff: { part:T.Object3D; id:number; role:string; base:T.Euler }[] = [];
  office.traverse(part => {
    // Blender may suffix a pivot name when several materials share it.
    const match = /^Staff(\d+)_(Head|ForearmL|ForearmR)/.exec(part.name);
    if (match) staff.push({part,id:Number(match[1]),role:match[2],base:part.rotation.clone()});
  });

  // GPU-side particle motion, varying size and a soft circular profile;
  // static deterministic positions, no per-particle CPU updates.
  const rng = random(5961), dust = new T.BufferGeometry();
  const dots = new Float32Array(3*144), seeds=new Float32Array(144);
  for(let i=0;i<seeds.length;i++){
    dots[i*3]=-8+rng()*11; dots[i*3+1]=1.04+rng()*4.12; dots[i*3+2]=-3+rng()*11;
    seeds[i]=rng();
  }
  dust.setAttribute("position",new T.BufferAttribute(dots,3));
  dust.setAttribute("seed",new T.BufferAttribute(seeds,1));
  const mist=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:{value:0},amount:{value:0}},
    vertexShader:`uniform float time;attribute float seed;varying float alpha;
      void main(){vec3 p=position+vec3(.09*sin(time*.23+seed*14.),.07*cos(time*.19+seed*19.),.04*sin(time*.16+seed*9.));
        vec4 view=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((1.6+seed*3.)/max(-view.z*.34,1.),1.,3.2);
        alpha=(.4+.6*seed)*smoothstep(.45,1.6,-view.z)*(1.-smoothstep(7.,13.,-view.z));}`,
    fragmentShader:`uniform float amount;varying float alpha;
      void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.96,.83,.65,amount*alpha*.22*(1.-smoothstep(.1,1.,r)));}`});
  const air=attach(scene,new T.Points(dust,mist));
  return {
    update({p,t}: Shot, language: CampusFrame["language"]) {
      mist.uniforms.time.value=t;
      mist.uniforms.amount.value=smooth(1.42,1.78,p)*(1-smooth(2.3,2.65,p));
      air.visible=mist.uniforms.amount.value>.002;
      for (const {part,role,id,base} of staff) {
        const phase = id*3.21;
        const work = smooth(-.46,.23,Math.sin((.72+id*.035)*t+phase));
        const consulting = id===5 || id===10 || (id===2 && role==="ForearmR");
        if (role === "Head") {
          const look = Math.sin((.37+id*.034)*t+phase)+.41*Math.cos(.96*t-phase);
          part.rotation.y = base.y + look*(id===1 ? .034:.077);
          part.rotation.x = base.x + Math.sin(.63*t+phase)*.016 - (1-work)*(consulting ? .051:.066);
          part.rotation.z = base.z + .011*Math.sin(1.36*t-phase);
        } else {
          const sign = role==="ForearmR" ? -1:1;
          const mouse = sign===-1 && [3,6,8,11,12].includes(id);
          const stroke = Math.max(0,Math.sin((14+id*.32)*t+sign*2.37+phase))**3;
          part.rotation.x = base.x + (consulting ? .006*Math.sin(.824*t+phase)
            : mouse ? .003 : (.013-.012*stroke)*work);
          part.rotation.y = base.y + (mouse ? .039:.009)*Math.sin(t*1.38+sign+phase)*work;
        }
      }
      screen.update(p,language);
    },
    dispose:screen.dispose,
  };
}

export function dataHall(scene: T.Scene,room: T.Group) {
  scene.add(room);
  scene.background = new T.Color(0x090c18);
  roomShadows(room);
  scene.environmentIntensity = .81;
  scene.fog = new T.FogExp2(0x15243a,.031);
  attach(scene,new T.HemisphereLight(0xd9e6ff,0x636b87,1.1));
  attach(scene,new T.DirectionalLight(0xd6e3ff,.91),[1.5,.97,-1]);
  const aisle = attach(scene,new T.SpotLight(0xe4efff,12.8,6.9,1.11,.68,2),[-.53,2.81,1.65]);
  attach(scene,aisle.target,[.14,.94,.17]);
  keyShadow(aisle,1024,7);
  attach(scene,new T.PointLight(0xc8dcff,4.1,6.2,2),[.83,2.68,2.89]);
  attach(scene,new T.PointLight(0xc3d0ff,5.1,6.7,2),[-.84,2.69,5.23]);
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
