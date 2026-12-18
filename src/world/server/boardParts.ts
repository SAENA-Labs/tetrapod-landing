// Static parts share one draw per shape and finish. Instance colors retain
// the different pigments of housings, solder, copper and board materials.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { XYZ } from "../kit";

const pigments = {
  ink: [0x090a0d, "mold"], charcoal:[0x1a1c20,"mold"], black:[0x26282d,"mold"],
  rubber:[0x131416,"mold"], graphite:[0x3c4148,"mold"], smoke:[0x55585a,"mold"],
  cap:[0x73604d,"mold"], epoxy:[0x265a34,"mold"], mask:[0x366835,"mold"],
  enamel:[0x304335,"mold"], jade:[0x0aabb2,"mold"], blue:[0x1265bf,"mold"],
  green:[0x7da083,"mold"], ivory:[0xd5d8cb,"mold"], orange:[0xd68c31,"mold"],
  steel:[0x737882,"satin"], darkSteel:[0x3e4147,"satin"], tin:[0xb8b9b7,"satin"],
  aluminum:[0xe3e4e6,"satin"], alloy:[0x9b9da1,"satin"], nickel:[0xc5c2bb,"bright"],
  copper:[0xf39d6c,"bright"], gold:[0xe7bb67,"bright"], silver:[0xf8f7f4,"bright"],
} as const;
export type Paint = keyof typeof pigments;
type Finish = (typeof pigments)[Paint][1];
type Stamp = { matrix:T.Matrix4; pigment: Paint };

const zero: XYZ=[0,0,0];
const unit: XYZ=[1,1,1];
export const across: XYZ=[Math.PI/2,0,0];

export class Parts {
  private shapes = new Map<string, T.BufferGeometry>();
  private stamps = new Map<T.BufferGeometry, Map<Finish, Stamp[]>>();
  private item = new T.Object3D();
  private origin = new T.Vector3();

  constructor(public parent: T.Group) {}

  // Coordinates can be local to a DIMM, socket, I/O block or cooling unit.
  at(x=0,y=0,z=0) {
    this.origin.set(x,y,z);
  }

  private shape(name:string, create:()=>T.BufferGeometry) {
    let geometry=this.shapes.get(name);
    if (!geometry) {
      geometry=create();
      this.shapes.set(name,geometry);
    }
    return geometry;
  }

  add(geometry:T.BufferGeometry, paint:Paint, center:XYZ=zero, size:XYZ=unit, rotation:XYZ=zero) {
    const finish=pigments[paint][1];
    let surface=this.stamps.get(geometry);
    if (!surface) {
      surface=new Map();
      this.stamps.set(geometry,surface);
    }
    let batch=surface.get(finish);
    if (!batch) {
      batch=[];
      surface.set(finish,batch);
    }
    const obj=this.item;
    obj.position.set(...center).add(this.origin);
    obj.rotation.set(...rotation);
    obj.scale.set(...size);
    obj.updateMatrix();
    batch.push({matrix:obj.matrix.clone(),pigment:paint});
  }

  box(paint:Paint, center:XYZ, size:XYZ, rotation:XYZ=zero) {
    this.add(this.shape("block",()=>new T.BoxGeometry()),paint,center,size,rotation);
  }

  eased(paint:Paint, center:XYZ, size:XYZ, rotation:XYZ=zero) {
    this.add(this.shape("edge",()=>new RoundedBoxGeometry(1,1,1,1,.048)),paint,center,size,rotation);
  }

  post(paint:Paint, center:XYZ, radius:number, height:number, rotation:XYZ=zero, sides=16) {
    this.add(this.shape("post"+sides,()=>new T.CylinderGeometry(1,1,1,sides)),
      paint,center,[radius,height,radius],rotation);
  }

  screw(x:number,y:number,z:number,r=.024) {
    this.post("steel",[x,y,z],r*1.21,r*.26);
    this.post("nickel",[x,y+r*.28,z],r,r*.49);
    for (const t of [.18,Math.PI/2+.18]) {
      this.box("ink",[x,y+r*.534,z],[r*1.38,r*.045,r*.23],[0,t,0]);
    }
  }

  emit() {
    const materials = new Map<Finish,T.MeshStandardMaterial>();
    const color=new T.Color();
    for (const [geometry,finishes] of this.stamps) {
      for (const [name,items] of finishes) {
        let material=materials.get(name);
        if (!material) {
          const [roughness,metalness] = name==="mold" ? [.51,.12]
            : name==="satin" ? [.36,.71] : [.226,.86];
          material=new T.MeshStandardMaterial({roughness,metalness});
          materials.set(name,material);
        }
        const batch=new T.InstancedMesh(geometry,material,items.length);
        items.forEach(({matrix,pigment},i)=>{
          batch.setMatrixAt(i,matrix);
          batch.setColorAt(i,color.setHex(pigments[pigment][0]));
        });
        batch.receiveShadow=true;
        this.parent.add(batch);
      }
    }
    this.stamps.clear();
  }
}
