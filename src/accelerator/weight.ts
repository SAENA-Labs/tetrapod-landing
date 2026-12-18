import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { alloy, attach, box, node, repeat, type XYZ } from "../world/kit";

type Signal = (input:number)=>number;

// Five columns of a three-bit shift-and-add circuit. Stage zero is a
// wire, stages one and three have two operands, stage two also receives
// the preceding carry. Stage four is the final carry out.
function columns(x:number) {
  let carry=0;
  return Array.from({length:5},(_,bit)=>{
    const a=(x>>bit)&1;
    const b=((x<<1)>>bit)&1;
    const incoming=carry;
    const sum=a+b+incoming;
    carry=sum>>1;
    return {a,b,incoming,sum:sum&1,carry};
  });
}

const truthTable = Array.from({length:8},(_,x)=>columns(x));

function conductor(points:XYZ[],read:Signal,delay:number,hue:number,width=.038) {
  const curve = new T.CurvePath<T.Vector3>();
  const knots = points.map(p=>new T.Vector3(...p));
  let previous = knots[0];
  for(let i=1;i<knots.length-1;i++){
    const p=knots[i];
    const d=Math.min(.083,p.distanceTo(knots[i-1])*.37,p.distanceTo(knots[i+1])*.37);
    const a=knots[i-1].clone().sub(p).setLength(d).add(p);
    const b=knots[i+1].clone().sub(p).setLength(d).add(p);
    curve.add(new T.LineCurve3(previous,a));
    curve.add(new T.QuadraticBezierCurve3(a,p,b));
    previous=b;
  }
  curve.add(new T.LineCurve3(previous,knots[knots.length-1]));
  let shape:T.BufferGeometry = new T.TubeGeometry(curve,Math.max(9,points.length*9),width,10,false);
  if(width>.1) {
    const head=new T.CircleGeometry(width,10).rotateX(-Math.PI/2).translate(...points[points.length-1]);
    const terminal=mergeGeometries([shape,head]);
    shape.dispose();
    head.dispose();
    shape=terminal;
  }
  // A bit in this attribute corresponds to the level on this particular
  // conductor for one of the eight possible inputs. No geometry changes.
  let mask=0;
  for(let x=0;x<8;x++) mask|=read(x)<<x;
  const count=shape.getAttribute("position").count;
  const values=new Float32Array(count*3);
  for(let i=0;i<count;i++) values.set([mask,delay,hue],i*3);
  shape.setAttribute("circuit",new T.BufferAttribute(values,3));
  return shape;
}

export function weight(parent:T.Group) {
  const root=node(parent,0,0,0);
  const graphite=alloy(0x22242d,.38,.48);
  const platinum=alloy(0xc8c9d1,.25,.78);
  const oxide=alloy(0x4a4958,.31,.52);
  const copper=alloy(0xca8852,.287,.84);
  const substrate=alloy(0x10151d,.31,.48);
  const band=alloy(0x536775,.25,.62);
  box(root,graphite,[6.34,.072,3.91],[0,.034,0],.032);
  box(root,substrate,[6.22,.021,3.79],[0,.079,0],.01);

  const paths:T.BufferGeometry[]=[];
  const gates: XYZ[]=[], contacts:XYZ[]=[], ridges:XYZ[]=[], terminals:XYZ[]=[];
  const z=(i:number)=>(i-2)*.671;
  for(let i=0;i<3;i++){
    const start=(i-1)*.95;
    const tap=-2.236+.154*i;
    const raised=.48+.047*i;
    const direct=z(i)-.108, shifted=z(i+1)+.108;
    const high:Signal=x=>truthTable[x][i].a;
    const twice:Signal=x=>truthTable[x][i+1].b;
    // The fork is the physical coefficient. The second conductor goes
    // to the next more significant column without a programmable weight.
    paths.push(
      conductor([[-2.89,.387,start],[tap,.387,start],[-1.507,.387,start],
        [-1.066,.387,direct],[-.534,.387,direct]],high,0,0),
      conductor([[tap,.387,start],[tap,raised,start],[-1.756+.143*i,raised,start],
        [-1.756+.143*i,raised,shifted],[-.534,raised,shifted],[-.534,.387,shifted]],twice,.109,0),
      conductor([[-2.89,.214,start],[-2.89,.42,start]],high,0,0,.117),
    );
    terminals.push([-2.89,.232,start]);
  }
  for(let i=0;i<5;i++){
    const row=z(i);
    const read:Signal=x=>truthTable[x][i].sum;
    if(i===0) {
      paths.push(conductor([[-.534,.387,row-.108],[-.236,.387,row-.108],
        [.036,.387,row],[.54,.387,row]],read,.24,.485));
    } else if(i<4){
      for(const x of [-.41,0,.41]) {
        for(const sign of [-1,1]) {
          gates.push([x,.203,row+sign*.119]);
          for(const dx of [-.129,.129]){
            contacts.push([x+dx,.282,row+sign*.119]);
          }
          for(const k of [-1,0,1]) ridges.push([x,.249,row+sign*.119+k*.041]);
        }
      }
      const carry:Signal=x=>truthTable[x][i].carry;
      paths.push(
        conductor([[.401,.37,row+.116],[.401,.536,row+.116],[.869,.536,row+.116],
          [.869,.536,z(i+1)-.138],[.41,.536,z(i+1)-.138],[.41,.387,z(i+1)-.138]],carry,.21+i*.133,.453,.033),
        conductor([[-.539,.365,row-.108],[-.276,.365,row-.108],[-.234,.365,row+.108],
          [.098,.365,row+.108]],x=>truthTable[x][i].a^truthTable[x][i].b,.21,.29,.026),
        conductor([[.098,.365,row+.108],[.221,.365,row+.108],[.337,.365,row],[.54,.387,row]],read,.369,.72,.027),
      );
    } else {
      paths.push(conductor([[.41,.387,row-.138],[.41,.387,row],[.54,.387,row]],read,.668,.65));
    }
    const out=row*1.076;
    paths.push(
      conductor([[.54,.387,row],[1.45,.387,row],[1.621,.387,out],[2.89,.387,out]],read,.431+i*.086,1),
      conductor([[2.89,.214,out],[2.89,.42,out]],read,.61+i*.083,1,.109),
    );
    terminals.push([2.89,.232,out]);
  }

  const parts = (g:T.BufferGeometry,m:T.Material,sites:XYZ[]) =>
    repeat(root,g,m,sites.length,(o,i)=>o.position.set(...sites[i]));
  parts(new RoundedBoxGeometry(.347,.182,.2,1,.024),band,gates);
  parts(new T.BoxGeometry(.252,.041,.021),platinum,ridges);
  parts(new RoundedBoxGeometry(.079,.176,.193,1,.017).translate(0,.058,0),copper,gates);
  parts(new T.CylinderGeometry(.037,.047,.164,12),platinum,contacts);
  parts(new T.CylinderGeometry(.167,.192,.262,32),oxide,terminals);
  parts(new T.TorusGeometry(.145,.019,8,32).rotateX(Math.PI/2).translate(0,.141,0),platinum,terminals);

  // The surrounding interconnect stays dark. It provides a physical base
  // and a reference height below the three active routing levels.
  repeat(root,new T.BoxGeometry(.019,.014,3.56),oxide,87,(o,i)=>{
    o.position.set((i-43)*.069,.102,0);
    o.scale.z=.88+.12*Math.cos(i*.536);
  });
  repeat(root,new T.BoxGeometry(.101,.043,.064),copper,140,(o,i)=>{
    o.position.set(((i%20)-9.5)*.31,.129,(Math.floor(i/20)-3)*.538);
  });
  for(const sign of [-1,1]){
    box(root,platinum,[6.047,.032,.051],[0,.128,sign*1.779],.014);
    box(root,oxide,[.072,.047,3.491],[sign*3.042,.132,0],.016);
  }
  const net=mergeGeometries(paths);
  for(const path of paths) path.dispose();
  const state={activation:{value:0},seconds:{value:0}};
  const vertex = `
    attribute vec3 circuit;
    uniform float activation;
    varying float energy, phase, warmth;
    void signalLevel() {
      energy = mod(floor(circuit.x/exp2(activation)),2.);
      phase = uv.x*.302+circuit.y;
      warmth = circuit.z;
    }
  `;
  const fragment = `
    uniform float seconds;
    varying float energy, phase, warmth;
    vec3 signalLight() {
      float front = fract(phase-seconds*.493+.5)-.5;
      float pulse = exp(-front*front*261.);
      return mix(vec3(.44,.146,1.2),vec3(1.,.687,.209),warmth)*energy*(1.16+pulse*3.25);
    }
  `;
  const conductorMetal = alloy(0x867868,.241,.8);
  conductorMetal.onBeforeCompile = shader=>{
    Object.assign(shader.uniforms,state);
    shader.vertexShader=vertex+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nsignalLevel();");
    shader.fragmentShader=fragment+shader.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\ntotalEmissiveRadiance += signalLight();");
  };
  const metal=attach(root,new T.Mesh(net,conductorMetal));
  metal.frustumCulled=false;
  const spill = new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:state,
    vertexShader:vertex+`
      void main(){
        signalLevel();
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.071,1.);
      }`,
    fragmentShader:fragment+`
      void main(){gl_FragColor=vec4(signalLight()*.048,1.);}
    `,
  });
  attach(root,new T.Mesh(net,spill));
  return {
    root,
    update(input:number,t:number){
      state.activation.value=input;
      state.seconds.value=t;
    },
  };
}
