import * as T from "three";
import { alloy, attach, lamp, random, repeat, tau, type XYZ } from "../../world/kit";
import { Form } from "./street";

type Plant = { at:XYZ; height:number; spread:number };

// The branch topology and the leaf positions share a seed. Thin leaves
// catch light from both sides and retain irregular gaps against the sky.
function tree(parent:T.Group,positions: Plant[], detail:boolean) {
  const wood = new Form();
  const rng = random(detail ? 723:614);
  const xyz:number[] = [], tint:number[] = [];
  const point = (v:T.Vector3,c:T.Color)=>{
    xyz.push(v.x,v.y,v.z);
    tint.push(c.r,c.g,c.b);
  };
  wood.tube(0x46362b,[0,0,0],[.016,.53,.01],.026,.012);
  for(let i=0;i<13;i++) {
    const a = i*2.397;
    const radius = i<9 ? .123+.118*rng():.105;
    const x = radius*Math.cos(a), z = radius*Math.sin(a);
    const y = .583+i*.025+.056*rng();
    const fork:XYZ = [x*.74,y-.144,z*.74];
    wood.tube(0x594532,[.011,.32+.017*i,0],fork,.012,.006,5);
    wood.tube(0x5b4732,fork,[x,y,z],.007,.002,5);
    for(let j=0;j<(detail ? 111:24);j++){
      const phi = rng()*tau;
      const h = rng()*2-1;
      const d = (detail ? .15:.178)*Math.pow(rng(),.31);
      const r = d*Math.sqrt(1-h*h);
      const center = new T.Vector3(x+r*Math.cos(phi),y+d*h*.82,z+r*Math.sin(phi));
      const half = detail ? .019+rng()*.016:.038+rng()*.034;
      const azimuth = rng()*tau;
      const axis = new T.Vector3(Math.cos(azimuth),rng()-.64,Math.sin(azimuth)).multiplyScalar(half);
      const edge = new T.Vector3(-axis.z,half*(rng()-.49),axis.x).multiplyScalar(.59);
      const hue = new T.Color().setHSL(.185+rng()*.113,.29+rng()*.39,.051+.093*rng()+.047*h);
      const left = center.clone().add(edge), right = center.clone().sub(edge);
      point(center.clone().sub(axis),hue); point(left,hue); point(right,hue);
      point(right,hue); point(left,hue); point(center.add(axis),hue.multiplyScalar(1.19));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  g.setAttribute("color",new T.Float32BufferAttribute(tint,3));
  g.computeVertexNormals();
  const bark = alloy(0xffffff,.82,.01);
  bark.vertexColors = true;
  const leaves = new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide});
  const place = (o:T.Object3D,i:number)=>{
    const {at,height,spread} = positions[i];
    o.position.set(...at);
    o.rotation.y = i*2.83;
    o.scale.set(spread,height,spread);
  };
  repeat(parent,wood.geometry(),bark,positions.length,place);
  repeat(parent,g,leaves,positions.length,place);
}

export function avenue(group:T.Group) {
  const rng = random(872);
  const near:Plant[] = [], far:Plant[] = [];
  const shade:XYZ[] = [];
  const lights:XYZ[] = [];
  const poles = new Form();
  for (const side of [-1,1]) {
    for (let j=0;j<3;j++){
      const h = 4.71+j*.45;
      near.push({at:[25.19*side,.88,5.77+j*4.34],height:h,spread:h});
    }
    for (let j=0;j<13;j++){
      far.push({at:[25.19*side,.46,4+j*.96],height:1.12,spread:1.91});
    }
    for(const level of [1,7,13,19,24]) {
      const y = 11.2+level*4.1+.73;
      const h = level===24 ? 3.72:2.51;
      near.push({at:[7.32*side,y,11.85],height:h,spread:h*1.09});
      for (let j=0;j<5;j++) far.push({at:[7.12*side-1.06+.53*j,y-.18,12.34],height:.61,spread:1.09});
      shade.push([7.12*side,y-.721,11.77]);
    }
    for (const z of [4.5,8.25,11.51]) {
      near.push({at:[18.8*side,.37,z],height:3.81,spread:3.7});
      shade.push([18.8*side,.374,z]);
    }
  }
  // A tree-lined forecourt preserves the open view back to the tower.
  for(let row=-2;row<4;row++) {
    for(let lane=-2;lane<=2;lane++){
      for(const side of [-1,1]){
        for(const column of [-2,-1,0,1,2]){
          const x = 80*lane + column*11.9;
          const z = 60*row + side*19.32;
          if(!lane && (!row || Math.abs(column)<1)) continue;
          const h=4.37+rng()*2.18;
          if (Math.abs(x)<111 && Math.abs(z)<140) {
            far.push({at:[x,-.04,z],height:h,spread:h*.93});
            shade.push([x,-.025,z]);
          }
          if (column%2) continue;
          const pole = x+3.74;
          const head = z+side*2.74;
          poles.tube(0x262936,[pole,-.04,z+side*1.68],[pole,4.52,z+side*1.68],.079,.044);
          poles.tube(0x252c35,[pole,4.51,z+side*1.68],[pole,4.84,head],.051,.039);
          poles.tube(0x2c343f,[pole,4.85,head-.36],[pole,4.85,head+.36],.108,.108);
          lights.push([pole,4.761,head]);
        }
      }
    }
  }
  tree(group,near,true);
  tree(group,far,false);
  const steel = alloy(0xffffff,.29,.54);
  steel.vertexColors=true;
  attach(group,new T.Mesh(poles.geometry(),steel));
  repeat(group,new T.SphereGeometry(.12,8,4),lamp(0xffca85,7.8),lights.length,(o,i)=>{
    o.position.set(...lights[i]);
    o.scale.set(.97,.42,2.79);
  });
  const occlusion = new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      void main(){gl_FragColor=vec4(.006,.008,.012,.71*exp(-4.55*dot(v,v)));}
    `,
  });
  repeat(group,new T.PlaneGeometry(6.08,3.71),occlusion,shade.length,(o,i)=>{
    o.position.set(...shade[i]);
    o.rotation.x=-Math.PI/2;
  });
}

// Desks, monitor stands and pendants sit in front of the back wall.
// Leave the centre clear on level fifteen for the live office portal.
export function fitOut(group:T.Group) {
  const desks = new Form(), screens = new Form(), lights = new Form();
  const rng = random(517);
  for(let floor=0;floor<27;floor++) {
    for(let j=-3;j<=3;j++){
      if((floor===13 && Math.abs(j)<2) || rng()<.2) continue;
      const x = j*2.49+(rng()-.5)*.35;
      const y = 11.2+floor*4.1;
      const z = 6.48+1.52*rng();
      const leg = 0x312b2b;
      desks.profile(0x976f4e,[[y+.734,1.02,.368,x,z],[y+.779,1.02,.368,x,z]],8,.17);
      for(const side of [-1,1]){
        desks.tube(leg,[x+side*.91,y,z],[x+side*.91,y+.74,z],.036,.036,5);
      }
      desks.tube(leg,[x,y+.775,z],[x,y+1.038,z],.035);
      desks.profile(0x161923,[[y+.935,.391,.032,x,z],[y+1.345,.391,.032,x,z]],6,.057);
      if(rng()>.51) screens.profile(0xc9d7df,[[y+.96,.37,.018,x,z+.033],[y+1.325,.37,.018,x,z+.033]],6,.057);
      desks.tube(leg,[x+.74,y+.776,z],[x+.74,y+1.136,z],.019,.018,6);
      lights.profile(0xffc483,[[y+1.118,.142,.142,x+.74,z],[y+1.291,.1,.1,x+.74,z]],8);
    }
  }
  const mat = alloy(0xffffff,.53,.12);
  mat.vertexColors=true;
  const led = lamp(0xffffff,2.74);
  led.vertexColors=true;
  attach(group,new T.Mesh(desks.geometry(),mat));
  attach(group,new T.Mesh(screens.geometry(),led));
  attach(group,new T.Mesh(lights.geometry(),led));
}
