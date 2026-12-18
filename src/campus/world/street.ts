import * as T from "three";
import { alloy, lamp, random, tau, type XYZ } from "../../world/kit";

// Build a prototype once, retaining indexed faces, normals and the local
// colours of small details. Moving furniture and trim share its transform.
type Section = [y: number, width: number, depth: number, x?: number, z?: number];

export class Form {
  private points: number[] = [];
  private colors: number[] = [];
  private triangles: number[] = [];

  private vertex(x: number, y: number, z: number, tint: T.Color) {
    this.points.push(x,y,z);
    this.colors.push(tint.r,tint.g,tint.b);
  }

  // Stacked cross sections can taper, lean and change aspect independently.
  profile(color: number, rings: Section[], sides=9, round=1) {
    const base = this.points.length/3;
    const pigment = new T.Color(color);
    const curve = (v:number) => Math.sign(v)*Math.pow(Math.abs(v),round);
    rings.forEach(([y,w,d,x=0,z=0],i)=>{
      for (let j=0;j<sides;j++) {
        const a = (j+.5)*tau/sides;
        this.vertex(x+w*curve(Math.cos(a)),y,z+d*curve(Math.sin(a)),pigment);
        const u = base+sides*i+j;
        const v = base+sides*i+(j+1)%sides;
        if (i>0) this.triangles.push(u-sides,u,v,v,v-sides,u-sides);
      }
    });
    const top = base+(rings.length-1)*sides;
    for (let j=1;j<sides-1;j++) {
      this.triangles.push(base,base+j,base+j+1,top,top+j+1,top+j);
    }
    return this;
  }

  // A multi-section tube works for both straight rods and tapered limbs.
  tube(color: number, from: XYZ, to: XYZ, a: number, b=a, sides=8) {
    const start = new T.Vector3(...from);
    const axis = new T.Vector3(...to).sub(start);
    const spin = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
    const base = this.points.length;
    this.profile(color,[[0,a,a],[axis.length(),b,b]],sides);
    const v = new T.Vector3();
    for (let k=base;k<this.points.length;k+=3) {
      v.fromArray(this.points,k).applyQuaternion(spin).add(start).toArray(this.points,k);
    }
    return this;
  }

  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(this.points,3));
    g.setAttribute("color",new T.Float32BufferAttribute(this.colors,3));
    g.setIndex(this.triangles);
    g.computeVertexNormals();
    return g;
  }
}

function instances(parent: T.Group, shape: T.BufferGeometry, material: T.Material, count: number) {
  const mesh = new T.InstancedMesh(shape,material,count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  parent.add(mesh);
  return mesh;
}

function contact(parent: T.Group,count: number,car=false) {
  const shape = new T.PlaneGeometry(car ? 12 : 1.44,car ? 3.52 : 2.76).rotateX(-Math.PI/2);
  shape.translate(car ? .95 : 0,.012,0);
  const mat = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 offset;
      void main(){
        offset = position.xz;
        gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: car ? `
      varying vec2 offset;
      void main() {
        vec2 p = offset;
        float shadow = 1.-smoothstep(.0,.68,
          length(max(abs(p)-vec2(1.97,.79),vec2(0.))));
        float beam = smoothstep(1.6,2.34,p.x)*(1.-smoothstep(2.2,6.8,p.x));
        beam *= exp(-pow(1.55*abs(abs(p.y)-.64),2.));
        float brake = exp(-length(vec2(p.x+2.25,abs(p.y)-.66))*2.54);
        gl_FragColor = vec4(vec3(.004,.005,.009)+vec3(.73,.55,.32)*beam+
          vec3(.62,.039,.006)*brake,max(.83*shadow,.45*beam+.52*brake));
      }` : `
      varying vec2 offset;
      void main() {
        vec2 p = vec2(offset.x*1.95,offset.y-.23);
        gl_FragColor = vec4(.013,.007,.015,.73*exp(-3.52*dot(p,p)));
      }`,
  });
  return instances(parent,shape,mat,count);
}

function carPrototype(parent: T.Group,count: number,wagon: boolean) {
  const base = new Form(), body = new Form(), trim = new Form(), light = new Form();
  const lacquer = 0xffffff, glass = 0x26303a, rubber = 0x13151b;
  const chrome = 0xccccd1;
  // A rising belt line, chamfered shoulders and tapering boot give a
  // continuous silhouette. The glass meets the roof inside the pillars.
  body.profile(lacquer,[
    [.19,1.97,.79], [.24,2.19,.87], [.39,2.31,.929], [.598,2.33,.95],
    [.774,2.25,.95,-.052], [.853,2.21,.918,-.071], [.93,1.78,.89,-.295],
    [.965,1.48,.85,-.32],
  ],24,.36);
  const rack = wagon ? 1.563 : 1.109;
  const top = wagon ? 1.578 : 1.391;
  const mid = wagon ? -.617 : -.391;
  trim.profile(glass,[
    [.869,1.792,.91,-.281],[1.061,1.538,.856,-.352],
    [top-.087,rack,.747,mid],[top-.039,rack-.091,.711,mid],
  ],20,.49);
  body.profile(lacquer,[[top-.088,rack+.006,.754,mid],[top-.049,rack,.742,mid],
    [top,rack-.13,.643,mid-.03],[top+.021,rack-.32,.436,mid-.02]],20,.46);
  for (const hand of [-1,1]) {
    const z = .92*hand;
    body.tube(lacquer,[1.265,.932,z*.86],[rack+mid-.051,top-.082,z*.634],.042,.038);
    body.tube(lacquer,[-1.945,.931,z*.787],[mid-rack+.063,top-.084,z*.621],.119,.063);
    trim.tube(chrome,[-1.62,.92,z*.921],[1.18,.907,z*.942],.013);
    trim.tube(rubber,[-.29,.943,z*.973],[-.44,top-.05,z*.813],.049);
    base.tube(rubber,[-1.43,.23,z*.971],[1.42,.23,z*.971],.064);
    body.tube(lacquer,[.87,1.005,z*.884],[.835,1.053,hand*1.078],.042,.069);
    for (const d of [-1,1]) {
      const axle = d*1.465;
      base.tube(rubber,[axle,.342,hand*.72],[axle,.342,hand*.983],.351,.334,16);
      trim.tube(0x62616a,[axle,.342,hand*.975],[axle,.342,hand*.989],.219,.221,14);
      trim.tube(chrome,[axle,.342,hand*.987],[axle,.342,hand*.996],.092,.082);
      trim.tube(chrome,[d*.581-.35,.79,z],[d*.581-.16,.79,z],.016);
    }
    light.tube(0xffedc8,[2.285,.611,hand*.409],[2.157,.689,hand*.808],.041,.059);
    light.tube(0xff1e10,[-2.329,.73,hand*.31],[-2.19,.797,hand*.797],.038,.065);
    trim.tube(chrome,[2.315,.44,hand*.23],[2.272,.44,hand*.563],.022);
  }
  base.tube(0x171820,[2.267,.414,-.437],[2.267,.414,.437],.114);
  trim.tube(chrome,[-2.328,.518,-.216],[-2.328,.518,.216],.059);
  const paint = new T.MeshPhysicalMaterial({metalness:.53,roughness:.246,clearcoat:.83,clearcoatRoughness:.162});
  const coat = (form:Form,m:T.Material)=>{
    m.vertexColors = true;
    return instances(parent,form.geometry(),m,count);
  };
  const panels = coat(body,paint);
  const parts = [panels,coat(trim,alloy(0xffffff,.139,.69)),coat(base,alloy(0xffffff,.637,.028)),
    coat(light,lamp(0xffffff,5.8)),contact(parent,count,true)];
  return {panels,parts};
}

export function traffic(parent: T.Group) {
  const rng = random(36);
  const palette = [0xb8bdca,0x373943,0x4a5061,0xb3aeae,0x151721,0x887a68,0x344b65,0x621e27,0xede6da];
  // Each stream repeats every 40 m. Stagger the two directions at all
  // 80 x 60 intersections so that crossing traffic passes in the gaps.
  const roads: { side:boolean; cross:number; offset:number; dir:number; model:number; id:number }[] = [];
  const counts = [0,0];
  for (const side of [false,true]) {
    for (let row=-2;row<=2;row++) {
      const center = (row+.5)*(side ? 80:60);
      for (const lane of [-5.86,-2.03,2.03,5.86]) {
        const dir = Math.sign(lane)*(side ? -1:1);
        const phase = side ? dir*30-20 : row*20;
        for (let i=0;i<9;i++) {
          const model = rng()<.33 ? 1:0;
          roads.push({side,dir,cross:center+lane,offset:40*i+phase+rng()-.5,model,id:counts[model]++});
        }
      }
    }
  }
  const fleet = counts.map((n,i)=>carPrototype(parent,n,i===1));
  for (const {id,model} of roads) {
    fleet[model].panels.setColorAt(id,new T.Color(palette[Math.floor(rng()*palette.length)]));
  }
  const pose = new T.Object3D();
  return (time:number) => {
    for (const {side,dir,cross,offset,model,id} of roads) {
      // Keep nine slots on the 360 m cycle and wrap behind the camera.
      const distance = dir*(T.MathUtils.euclideanModulo(offset+time*8.3+160,360)-160);
      pose.position.set(side ? cross:distance,-.038,side ? distance:cross);
      pose.rotation.y = (side ? -Math.PI/2:0)+(dir<0 ? Math.PI:0);
      pose.updateMatrix();
      for (const mesh of fleet[model].parts) mesh.setMatrixAt(id,pose.matrix);
    }
    for (const car of fleet) for (const mesh of car.parts) mesh.instanceMatrix.needsUpdate = true;
  };
}

export function commuters(parent: T.Group) {
  const rng = random(491);
  const people = Array.from({length:102},(_,i)=>{
    const lobby = i<22, front = i>=22 && i<44, side = i>=44 && i<78;
    const span = lobby ? 33 : front ? 16.2 : side ? 34 : 52;
    const lane = lobby ? 9.6 : front ? 18.96 : side ? 29.87*(i%2?1:-1) : 40.9;
    return {side,lane:lane+(rng()-.5)*(lobby?4:1.12),span,offset:rng()*span,center:front ? (i%2?16:-16) : 0,
      floor:lobby ? .37 : front ? .0825 : -.04,
      direction:i%3 ? 1 : -1, speed:i%4===0 ? 0 : .81+rng()*.57,
      phase:tau*rng(), scale:.88+rng()*.178,shoulder:.85+rng()*.29};
  });
  const moving = (form: Form) => {
    const mat = alloy(0xffffff,.74,.028);
    mat.vertexColors = true;
    return instances(parent,form.geometry(),mat,people.length);
  };
  const coat = moving(new Form().profile(0xffffff,[
    [.729,.133,.192], [.79,.136,.196], [1.02,.105,.153], [1.284,.125,.19,.021],
    [1.382,.106,.212,.018], [1.431,.095,.128,.015],[1.462,.084,.084,.009],
  ],10,.78));
  const face = moving(new Form().profile(0xf3c7aa,[
    [1.378,.056,.064], [1.49,.061,.064,.015], [1.507,.081,.069,.041],
    [1.562,.116,.086,.032], [1.639,.102,.088,.024], [1.7,.059,.067,.027],
  ]).profile(0x27252c,[
    [1.517,.062,.076,-.017],[1.605,.103,.092,-.005],[1.649,.123,.096,.021],
    [1.701,.099,.087,.021],[1.729,.048,.048,.011],
  ]).tube(0xe2ae95,[.143,1.593,0],[.146,1.565,0],.009,.016));
  const thigh = moving(new Form().profile(0x30313b,[
    [-.431,.064,.072],[-.316,.077,.076],[.012,.101,.088],[.083,.092,.081],
  ]));
  const calf = moving(new Form().profile(0x272932,[
    [-.38,.069,.057],[-.313,.053,.055],[-.164,.069,.06,-.014],[.033,.062,.068],
  ]).profile(0x1b191d,[
    [-.43,.131,.058,.043],[-.397,.133,.063,.044],[-.337,.078,.054,.014],
  ],8,.69));
  const sleeve = moving(new Form().profile(0xffffff,[
    [-.572,.044,.041,.084],[-.303,.056,.054,-.039],[-.026,.069,.071],[.048,.039,.037],
  ],7));
  const hand = moving(new Form().tube(0xd39e88,[.084,-.567,0],[.097,-.656,0],.036,.023));
  const bag = moving(new Form().profile(0x452b21,[
    [.522,.178,.046,0,.271],[.741,.158,.06,0,.27],
  ],8,.45).tube(0x523231,[.128,.721,.265],[0,1.368,.222],.018)
    .tube(0x523231,[-.118,.721,.265],[0,1.368,.222],.018));
  // Both sides of a limb use the same underlying mesh.
  const pair = (mesh: ReturnType<typeof moving>) => {
    const other = instances(parent,mesh.geometry,mesh.material,people.length);
    return [mesh,other];
  };
  const legs = pair(thigh), shins = pair(calf), arms = pair(sleeve), hands = pair(hand);
  const shade = contact(parent,people.length);
  const parts = [coat,face,bag,shade,...legs,...shins,...arms,...hands];
  const outfits = [0x292831,0x47485d,0xc6a384,0x192137,0x392c2e,0x8e8981,0x273243];
  people.forEach((_,i)=>{
    const tint = new T.Color(outfits[Math.floor(rng()*outfits.length)]);
    for (const part of [coat,...arms]) part.setColorAt(i,tint);
    face.setColorAt(i,new T.Color().setScalar(.32+.64*rng()));
  });
  const origin = new T.Object3D(), pose = new T.Object3D();
  origin.add(pose);
  return (time:number)=>{
    people.forEach(({side,lane,span,offset,center,floor,direction,speed,phase,scale,shoulder},i)=>{
      const dist = center+T.MathUtils.euclideanModulo(offset+time*speed*direction,span)-span/2;
      const cycle = time*(3.68+speed*1.71)+phase;
      const swing = Math.sin(cycle)*speed;
      origin.position.set(side ? lane:dist,floor,side ? dist:lane);
      origin.rotation.y = (side ? -Math.PI/2:0)+(direction<0 ? Math.PI:0);
      origin.scale.set(scale,scale,scale*shoulder);
      origin.updateMatrixWorld();
      const set = (part:T.InstancedMesh,x=0,y=0,z=0,angle=0)=>{
        pose.position.set(x,y,z);
        pose.rotation.z=angle;
        pose.updateMatrixWorld();
        part.setMatrixAt(i,pose.matrixWorld);
      };
      const lift = -.033*swing*swing;
      set(coat,0,lift,0,-.019*speed);
      set(face,.023*speed,lift);
      set(shade);
      set(bag,0,i%3 ? -3:lift);
      for(let j=0;j<2;j++){
        const sign = j ? 1:-1;
        const bent = Math.max(0,Math.cos(cycle)*sign)*.51*speed;
        const angle = sign*.276*swing+bent*.54;
        set(legs[j],0,.836+lift,sign*.084,angle);
        set(shins[j],.404*Math.sin(angle),.836+lift-.404*Math.cos(angle),sign*.084,angle-bent);
        set(arms[j],.026,1.339+lift,sign*.212,-sign*.226*swing);
        set(hands[j],.026,1.339+lift,sign*.212,-sign*.226*swing);
      }
    });
    for(const part of parts) part.instanceMatrix.needsUpdate=true;
  };
}
