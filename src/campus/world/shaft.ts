import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, lamp, node, random, repeat, smooth, type XYZ } from "../../world/kit";

type Piece = { at: XYZ; scale: XYZ; color: number; yaw?: number };

// A cut through the building, registered to the hall below. One material
// batch for architecture, one for lit workstations; no stacked GLB copies.
export function serviceCore(scene: T.Scene) {
  const group = node(scene,0,0,0);
  const structure: Piece[] = [];
  const lit: Piece[] = [];
  const curved: Piece[] = [];
  const cuboid = (at: XYZ, scale: XYZ, color: number) => structure.push({at,scale,color});
  const detail = (at: XYZ, scale: XYZ, color: number, yaw=0) => curved.push({at,scale,color,yaw});
  const emitter = (at: XYZ, scale: XYZ, color: number) => lit.push({at,scale,color});
  const rng = random(4079);
  const steel = 0x666969;
  const enamel = 0x1e2124;
  const granite = 0x666461;
  const brass = 0x957557;

  // Lift rails, concrete core and horizontal tray exits.
  cuboid([0,43,-11.34],[54,79,.21],0x0c111b);
  cuboid([0,40,-.82],[2.92,75,1.42],0x151520);
  for (const side of [-1,1]) {
    cuboid([side*1.55,40,-5.23],[.23,74,11.6],granite);
    cuboid([side*1.32,40,.5],[.17,74,.2],steel);
    cuboid([side*1.43,40,.51],[.044,74,.26],brass);
    cuboid([side*1.16,40,.34],[.09,74,.31],0x242337);
    for (let i=0;i<4;i++) {
      cuboid([side*(5.64+5.4*i),42,-.54],[.35,71,.64],granite);
    }
  }

  // Galvanized risers, compression sleeves, anchor brackets and wall ties.
  const zinc = alloy(0xb6b7b2,.43,.78);
  const pipe = (part:T.Object3D,i:number) => {
    part.position.set((i<7 ? 1:-1)*(.43+.097*(i%7)),39,.16);
    const radius = i%7<2 ? 1.21:.79;
    part.scale.set(radius,1,radius);
  };
  repeat(group,new T.CylinderGeometry(.032,.032,72,12),zinc,14,pipe);
  repeat(group,new T.CylinderGeometry(.041,.041,.147,10),alloy(0x555650,.38,.79),14*34,(part,i)=>{
    pipe(part,i%14);
    part.position.y=6.09+Math.floor(i/14)*2.05;
  });
  repeat(group,new T.CylinderGeometry(.024,.027,.056,6),zinc,8*33,(part,i)=>{
    part.rotation.x = Math.PI/2;
    part.position.set((i%8<4 ? 1:-1)*(.439+.269*(i%4)),6.86+Math.floor(i/8)*2.05,.355);
  });
  for (let floor=0;floor<=16;floor++) {
    const base = floor*4.1+10.8;
    cuboid([0,base+.16,.17],[2.84,.19,.31],steel);
    cuboid([0,base+2.3,.18],[2.84,.067,.32],enamel);
    emitter([-.99,base+.36,.356],[.21,.049,.061],0xdec495);
    for (const side of [-1,1]) {
      const mid = side*13.6;
      const shade = rng()>.53;
      const tone = shade ? 0xffe1b6 : 0xdce6ef;
      cuboid([mid,base-.29,-4.53],[24,.58,10.16],granite);
      cuboid([mid,base-.19,.61],[24,.24,.17],enamel);
      cuboid([mid,base-.056,.549],[24,.084,.168],steel);
      cuboid([mid,base+1.72,-8.65],[24,3.55,.17],shade ? 0x886e57 : 0x64727b);
      cuboid([mid,base+.042,-4.6],[24,.084,10.01],shade ? 0x655b50:0x525656);
      cuboid([mid,base+3.347,-4.61],[24,.055,9.98],0xaaa79f);
      for (let run=0;run<4;run++) {
        cuboid([mid,base+3.293,-.36-2.3*run],[24,.035,.046],0x504d48);
      }
      emitter([mid,base+3.342,-1.79],[23.94,.049,.08],tone);
      emitter([mid,base+3.341,-6.19],[23.94,.056,.08],tone);
      for (let i=0;i<7;i++) {
        const x = side*(3.11+3.13*i);
        const table = shade ? 0xbc9c80 : 0x898da5;
        const z = -1.42-rng()*1.55;
        // Narrow joint covers break up the continuous cut edge. Alternate
        // a few work bays with filing fronts and recessed doors.
        cuboid([x-1.48,base+1.712,-5.14],[.035,3.28,.067],steel);
        cuboid([x,base+2.62,-5.14],[3.13,.046,.083],steel);
        cuboid([x,base+.085,-5.14],[3.13,.162,.096],enamel);
        if (rng()<.24) {
          // Frame, inset slab and latch remain distinct in the close cutaway.
          cuboid([x-.626,base+1.28,-5.05],[.093,2.56,.18],steel);
          cuboid([x+.626,base+1.28,-5.05],[.093,2.56,.18],steel);
          cuboid([x,base+2.532,-5.05],[1.33,.08,.18],steel);
          detail([x,base+1.273,-5.02],[1.16,2.46,.115],shade ? 0x806553:0x505859);
          detail([x,base+1.23,-4.955],[.87,1.83,.015],shade ? 0x8c755c:0x5d6768);
          cuboid([x+.42,base+1.174,-4.91],[.039,.372,.051],brass);
          detail([x+.42,base+1.174,-4.883],[.15,.023,.044],brass);
          for (let door=0;door<3;door++) {
            detail([x+.51*(door-1),base+.571,-2.48],[.494,.976,.624],0x676763);
            cuboid([x+.51*(door-1),base+.859,-2.151],[.214,.023,.034],steel);
          }
          continue;
        }
        detail([x,base+.738,z],[2.89,.08,1.28],table);
        for (const leg of [-1,1]) {
          cuboid([x+leg*1.16,base+.39,z-.08],[.052,.608,.075],steel);
          cuboid([x+leg*1.16,base+.112,z-.08],[.068,.044,.892],steel);
        }
        cuboid([x-.108,base+.809,z+.282],[.584,.029,.22],enamel);
        cuboid([x+.496,base+.812,z+.282],[.091,.037,.128],enamel);
        cuboid([x,base+1.023,z-.29],[.091,.46,.064],steel);
        detail([x,base+1.29,z-.19],[.844,.551,.084],0x26292f);
        detail([x,base+.773,z-.21],[.323,.028,.251],steel);
        if (rng()>.21) {
          emitter([x,base+1.29,z-.145],[.78,.461,.018],rng()>.67 ? 0xb4c9d3:0x687d91);
          cuboid([x-.302,base+1.29,z-.133],[.129,.444,.004],0x35455d);
          for(let row=0;row<5;row++) {
            cuboid([x+.051,base+1.43-.054*row,z-.131],[.42-.035*(row%3),.013,.003],row===1?0x7058a7:0x8d9aab);
          }
          cuboid([x+.278,base+1.12,z-.131],[.124,.037,.004],0x7569a1);
        }
        const chairX=x+.56, chairZ=z+.62;
        detail([chairX,base+.759,chairZ+.184],[.458,.52,.105],0x31363e);
        detail([chairX,base+.475,chairZ],[.488,.104,.48],0x3b424a);
        detail([chairX,base+.428,chairZ+.142],[.081,.11,.146],steel);
        cuboid([chairX,base+.235,chairZ],[.069,.39,.078],steel);
        for(let arm=-1;arm<=1;arm+=2){
          detail([chairX+arm*.251,base+.606,chairZ],[.054,.035,.25],0x373b41);
          cuboid([chairX+arm*.238,base+.52,chairZ+.067],[.035,.15,.04],steel);
        }
        for(let leg=0;leg<4;leg++){
          const a=Math.PI*.5*leg+.31;
          detail([chairX+.129*Math.sin(a),base+.06,chairZ+.129*Math.cos(a)],[.038,.04,.274],steel,a);
          detail([chairX+.254*Math.sin(a),base+.037,chairZ+.254*Math.cos(a)],[.048,.064,.053],0x282b32,a);
        }
        cuboid([x+.29,base+1.83,-5.18],[.081,3.67,.161],brass);
        cuboid([x,base+1.27,-5.19],[2.41,.048,.22],steel);
        if (rng()>.34) {
          emitter([x-.258,base+1.82,-8.521],[2.41,1.73,.064],shade ? 0xb48364:0x6f8cad);
          for(const m of [-.258-1.21,-.258,-.258+1.21]) cuboid([x+m,base+1.82,-8.48],[.045,1.82,.045],steel);
          for(const m of [base+.943,base+2.697]) cuboid([x-.258,m,-8.48],[2.46,.05,.045],steel);
        }
        cuboid([x,base+3.26,-4.62],[2.42,.148,.279],steel);
        emitter([x,base+3.194,-4.583],[2.23,.031,.345],tone);
      }
    }
  }

  // Basement service deck opens into the actual rack aisle ceiling.
  cuboid([0,5.79,-4.18],[58,4.48,8.91],enamel);
  cuboid([0,6.75,.295],[55,.171,.24],steel);
  for (const side of [-1,1]) {
    cuboid([side*12.68,3.68,6.08],[24,.244,12.45],enamel);
    cuboid([side*.739,3.84,5.56],[.096,.21,10.26],steel);
    emitter([side*.743,3.941,5.5],[.038,.029,10.08],0xcbd4ff);
    for (let i=0;i<10;i++) {
      cuboid([side*6.42,3.87,i+1],[10.69,.23,.118],steel);
    }
  }

  function draw(batch: Piece[], material: T.Material, rounded=false) {
    const mesh = repeat(group,rounded ? new RoundedBoxGeometry(1,1,1,4,.064) : new T.BoxGeometry(),material,batch.length,(part,i) => {
      part.position.set(...batch[i].at);
      part.scale.set(...batch[i].scale);
      part.rotation.y=batch[i].yaw??0;
    });
    const value = new T.Color();
    batch.forEach(({color},i) => mesh.setColorAt(i,value.set(color)));
  }
  // Place the ceiling's indirect light in room coordinates so it stays
  // attached to each bay as the camera descends by several floors.
  const material = alloy(0xffffff,.61,.148);
  material.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 building;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n building=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;",
    );
    shader.fragmentShader = "varying vec3 building;\n"+shader.fragmentShader.replace(
      "#include <opaque_fragment>", `
      float storey = mod(building.y-10.8,4.1);
      float floorId = floor((building.y-10.8)/4.1);
      float suite = step(1.62,abs(building.x))*step(10.8,building.y);
      float room = suite*(1.-smoothstep(-.3,.07,building.z));
      float bay = cos((abs(building.x)-3.11)*2.0074);
      float ceiling = exp(-.42*abs(storey-3.12));
      float tint = .5+.5*cos(floorId*5.78+sign(building.x)*2.14);
      vec3 lampTone = mix(vec3(.64,.76,.89),vec3(1.,.77,.53),tint);
      float bounce = (.34+.34*ceiling)*(.91+.13*bay);
      float trim = 1.-smoothstep(.03,.54,abs(storey-.09));
      float noise = fract(52.982*fract(dot(floor(building.xy*116.),vec2(.06711,.00584))));
      outgoingLight *= mix(.74,.31,room)*(.97+.06*noise);
      outgoingLight += diffuseColor.rgb*room*lampTone*bounce*(1.-.59*trim);
      #include <opaque_fragment>`,
    );
  };
  draw(structure,material);
  draw(curved,material,true);
  draw(lit,lamp(0xffffff,1.84));

  // Multiple distances across a bend use the same arc length so the
  // descending light does not speed up at the transition to the hall.
  const path = new T.CatmullRomCurve3([
    new T.Vector3(-.24,76,.76),new T.Vector3(-.24,72.2,.76),
    new T.Vector3(0,70.81,.78),new T.Vector3(0,15,.78),
    new T.Vector3(0,6.42,.78),new T.Vector3(-.164,5.76,.89),
    new T.Vector3(-.77,4.39,1.96),new T.Vector3(-.78,4.05,2.77),
    new T.Vector3(-.78,4.05,9.77),
  ]);
  const sheath = alloy(0xb3b7b9,.29,.83);
  const core = new T.ShaderMaterial({
    uniforms:{positionOnCable:{value:0}},
    vertexShader:`
      varying float along, edge;
      void main() {
        vec4 p = modelViewMatrix*vec4(position,1.);
        edge = dot(normalize(normalMatrix*normal),normalize(-p.xyz));
        along = uv.x;
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      varying float along, edge;
      uniform float positionOnCable;
      void main() {
        float d = along-positionOnCable;
        float pulse = exp(-d*d*1350.)+.61*exp(-d*d*12360.);
        vec3 cable = mix(vec3(.052,.061,.067),vec3(.196,.246,.25),abs(edge));
        gl_FragColor = vec4(cable+pulse*vec3(2.12,1.76,.96),1.);
      }`,
  });
  const conduit = new T.TubeGeometry(path,146,.028,9);
  for (let i=-3;i<=3;i++) {
    attach(group,new T.Mesh(conduit,Math.abs(i)>1 ? sheath:core),[i*.072,0,0]);
  }
  const runner = attach(scene,new T.PointLight(0xffdeb5,1.16,3.56,2));
  return (p: number, time: number, height: number) => {
    group.visible = p < 4.92;
    const distance = T.MathUtils.clamp((76-height+2.78)/78.7,.021,.98);
    core.uniforms.positionOnCable.value = distance;
    path.getPointAt(distance,runner.position);
    runner.position.z+=.193;
    runner.intensity = (1.13+.03*Math.cos(time*2.1))*(1-smooth(4.5,4.87,p));
  };
}
