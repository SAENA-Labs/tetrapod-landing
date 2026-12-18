import * as T from "three";
import { alloy, attach, glow, lamp, node, random, repeat, type XYZ } from "../../world/kit";

type Piece = { at: XYZ; scale: XYZ; color: number };

// A cut through the building, registered to the hall below. One material
// batch for architecture, one for lit workstations; no stacked GLB copies.
export function serviceCore(scene: T.Scene) {
  const group = node(scene,0,0,0);
  const structure: Piece[] = [];
  const lit: Piece[] = [];
  const cuboid = (at: XYZ, scale: XYZ, color: number) => structure.push({at,scale,color});
  const emitter = (at: XYZ, scale: XYZ, color: number) => lit.push({at,scale,color});
  const rng = random(4079);
  const steel = 0x505467;
  const enamel = 0x181c2c;
  const granite = 0x5c5a64;
  const brass = 0xcc9364;

  // Lift rails, concrete core and horizontal tray exits.
  cuboid([0,43,-11.34],[54,79,.21],0x0c111b);
  cuboid([0,40,-.82],[2.92,75,1.42],0x151520);
  for (const side of [-1,1]) {
    cuboid([side*1.55,40,-5.23],[.23,74,11.6],granite);
    cuboid([side*1.32,40,.5],[.17,74,.2],steel);
    cuboid([side*1.43,40,.51],[.044,74,.26],brass);
    cuboid([side*1.16,40,.34],[.09,74,.31],0x242337);
    for (let j=0;j<7;j++) {
      cuboid([side*(.43+.084*j),39,.1],[.061,72,.082],j%3 ? steel : brass);
    }
    for (let i=0;i<4;i++) {
      cuboid([side*(5.64+5.4*i),42,-.54],[.35,71,.64],granite);
    }
  }

  for (let floor=0;floor<=16;floor++) {
    const base = floor*4.1+10.8;
    cuboid([0,base+.16,.17],[2.84,.19,.31],steel);
    cuboid([0,base+2.3,.18],[2.84,.067,.32],enamel);
    emitter([-.99,base+.36,.356],[.21,.049,.061],0x9dbdff);
    for (const side of [-1,1]) {
      const mid = side*13.6;
      const shade = rng()>.53;
      const tone = shade ? 0xf7cba1 : 0xb7c8ff;
      cuboid([mid,base-.29,-4.53],[24,.58,10.16],granite);
      cuboid([mid,base-.19,.61],[24,.24,.17],enamel);
      cuboid([mid,base-.056,.549],[24,.084,.168],steel);
      cuboid([mid,base+1.72,-8.65],[24,3.55,.17],shade ? 0x9d7456 : 0x4a607a);
      emitter([mid,base+3.342,-1.79],[23.94,.049,.08],tone);
      emitter([mid,base+3.341,-6.19],[23.94,.056,.08],tone);
      for (let i=0;i<7;i++) {
        const x = side*(3.11+3.13*i);
        const table = shade ? 0xbc9c80 : 0x898da5;
        const z = -1.15-rng()*1.57;
        cuboid([x,base+.738,z],[2.89,.08,1.28],table);
        cuboid([x,base+.347,z-.08],[.27,.7,.82],steel);
        cuboid([x,base+1.023,z-.29],[.091,.46,.064],steel);
        cuboid([x,base+1.29,z-.19],[.844,.551,.084],enamel);
        if (rng()>.21) emitter([x,base+1.29,z-.145],[.78,.461,.018],rng()>.67 ? 0x7f9ad3:0x545b87);
        cuboid([x+.567,base+.681,z+.77],[.488,.854,.109],enamel);
        cuboid([x+.566,base+.459,z+.576],[.5,.091,.56],enamel);
        cuboid([x+.56,base+.24,z+.59],[.069,.48,.078],steel);
        cuboid([x+.29,base+1.83,-5.18],[.081,3.67,.161],brass);
        cuboid([x,base+1.27,-5.19],[2.41,.048,.22],steel);
        if (rng()>.34) emitter([x-.258,base+1.82,-8.521],[2.41,1.73,.064],
          shade ? 0x996348:0x556a88);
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

  function draw(batch: Piece[], material: T.Material) {
    const mesh = repeat(group,new T.BoxGeometry(),material,batch.length,(part,i) => {
      part.position.set(...batch[i].at);
      part.scale.set(...batch[i].scale);
    });
    const value = new T.Color();
    batch.forEach(({color},i) => mesh.setColorAt(i,value.set(color)));
  }
  draw(structure,alloy(0xffffff,.54,.21));
  draw(lit,lamp(0xffffff,1.27));

  // Multiple distances across a bend use the same arc length so the
  // descending light does not speed up at the transition to the hall.
  const path = new T.CatmullRomCurve3([
    new T.Vector3(-.24,76,.76),new T.Vector3(-.24,72.2,.76),
    new T.Vector3(0,70.81,.78),new T.Vector3(0,15,.78),
    new T.Vector3(0,6.42,.78),new T.Vector3(-.164,5.76,.89),
    new T.Vector3(-.77,4.39,1.96),new T.Vector3(-.78,4.05,2.77),
    new T.Vector3(-.78,4.05,9.77),
  ]);
  const sheath = alloy(0xc3cadf,.19,.8);
  const core = lamp(0xd3aeff,2.14);
  const conduit = new T.TubeGeometry(path,146,.028,9);
  for (let i=-3;i<=3;i++) {
    attach(group,new T.Mesh(conduit,Math.abs(i)>1 ? sheath:core),[i*.072,0,0]);
  }
  const flare = new T.Group();
  glow(flare,[0,0,0],1.96,3.29,0x8449ff,.91);
  glow(flare,[0,0,.015],.34,2.86,0xf5ebff,1.96);
  group.add(flare);
  const pulse = new T.Group();
  glow(pulse,[0,0,0],.72,1.04,0xaa85ff,.97);
  group.add(pulse);
  const runner = attach(scene,new T.PointLight(0x9371ff,2.6,4.17,2));
  return (p: number, time: number, height: number) => {
    group.visible = p < 4.92;
    runner.intensity = group.visible ? 2.6:0;
    const distance = T.MathUtils.clamp((76-height+2.78)/78.7,.021,.98);
    path.getPointAt(distance,flare.position);
    flare.position.z += .082;
    runner.position.copy(flare.position);
    path.getPointAt((distance + .072*time)%1,pulse.position);
    pulse.position.z += .072;
  };
}
