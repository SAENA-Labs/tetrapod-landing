// Run with node tools/campus/verify-assets.mjs [baseline-sha]. The comparison
// protects model IDs/pivots used by the camera, animation and display overlays.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const baseline=process.argv[2]??"c3c9c63";
const parse=(b)=>{
  assert.equal(b.toString("ascii",0,4),"glTF");assert.equal(b.readUInt32LE(4),2);
  assert.equal(b.readUInt32LE(8),b.length);assert.equal(b.readUInt32LE(16),0x4e4f534a);
  return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
};
const count=g=>g.meshes.reduce((sum,m)=>sum+m.primitives.reduce((n,p)=>n+g.accessors[p.indices].count/3,0),0);
const pivots=g=>Object.fromEntries(g.nodes.map(n=>[n.name,{translation:n.translation??[0,0,0],rotation:n.rotation??[0,0,0,1],scale:n.scale??[1,1,1]}]));
let beforeTriangles=0,afterTriangles=0,beforeBytes=0,afterBytes=0;
for(const name of ["tower","office","hall","visitor"]){
  const path=`public/campus/${name}.glb`;
  const old=execFileSync("git",["show",`${baseline}:${path}`],{maxBuffer:64*1024*1024});
  const current=readFileSync(path),a=parse(old),b=parse(current);
  const aa=pivots(a),bb=pivots(b);assert.deepEqual(Object.keys(aa).sort(),Object.keys(bb).sort(),`${name} node names`);
  for(const key of Object.keys(aa)) for(const field of ["translation","rotation","scale"]){
    aa[key][field].forEach((v,i)=>assert.ok(Math.abs(v-bb[key][field][i])<1e-5,`${name}:${key}:${field}`));
  }
  assert.ok(b.extensionsRequired.includes("KHR_draco_mesh_compression"),`${name} Draco required`);
  for(const m of b.meshes) for(const p of m.primitives){
    assert.ok(p.extensions.KHR_draco_mesh_compression);assert.ok(p.attributes.POSITION!==undefined&&p.attributes.NORMAL!==undefined);
  }
  const t1=count(a),t2=count(b);assert.ok(t2>t1,`${name} higher detail`);assert.ok(current.length<old.length,`${name} smaller transfer`);
  beforeTriangles+=t1;afterTriangles+=t2;beforeBytes+=old.length;afterBytes+=current.length;
  console.log(`${name}: ${t1} -> ${t2} triangles; ${old.length} -> ${current.length} bytes; ${Object.keys(aa).length} unchanged IDs/pivots`);
}
assert.ok(readFileSync("public/campus/draco/draco_decoder.js").length>100000);
console.log(JSON.stringify({beforeTriangles,afterTriangles,beforeBytes,afterBytes}));
