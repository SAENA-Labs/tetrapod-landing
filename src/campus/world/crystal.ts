import * as T from "three";
import { attach, lerp, node, random, repeat, smooth, tau } from "../../world/kit";
import { aim, curve, type Shot } from "./camera";

type Site = T.Vector3;
type Bond = [Site,Site];
const four = [
  new T.Vector3(1,1,1),new T.Vector3(-1,-1,1),
  new T.Vector3(1,-1,-1),new T.Vector3(-1,1,-1),
];
const up = new T.Vector3(0,1,0);

// Cubic diamond: two interpenetrating FCC sublattices separated by a
// quarter-cell diagonal. Generate each covalent link only from sublattice A.
function lattice() {
  const sites: Site[] = [];
  const bonds: Bond[] = [];
  const basis = [[0,0,0],[0,2,2],[2,0,2],[2,2,0]];
  for (let i=-3;i<=3;i++) for (let j=-3;j<=3;j++) for (let k=-3;k<=3;k++) {
    for (const [u,v,w] of basis) {
      const a = new T.Vector3(i*4+u,j*4+v,k*4+w);
      const b = a.clone().addScalar(1);
      if (b.lengthSq()>3 && b.lengthSq()<107) sites.push(b);
      if (a.lengthSq() === 0 || a.lengthSq() >= 107) continue;
      sites.push(a);
      for (const diagonal of four) {
        const next = a.clone().add(diagonal);
        if (next.lengthSq()<107) bonds.push([a,next]);
      }
    }
  }
  return { sites,bonds };
}

function densityShell(wire: boolean, background: boolean) {
  return new T.ShaderMaterial({
    uniforms: {
      reveal: { value:1 }, bond: { value:wire ? 1:0 },
      distant:{value:background ? 1:0}, shift:{value:0},
    },
    vertexShader: `
      uniform float reveal, distant;
      varying vec3 surface, axis;
      varying float strength;
      void main(){
        mat4 pose = modelMatrix * instanceMatrix;
        vec3 middle = pose[3].xyz;
        vec3 line = normalize(cameraPosition);
        float front = dot(line,middle);
        float radius = length(middle - line*front);
        float cutaway = smoothstep(1.04,2.41,radius);
        cutaway = mix(1.,cutaway,smoothstep(-.16,1.,front)*distant);
        float attenuation = smoothstep(.67,2.1,length(middle-cameraPosition));
        float opacity = reveal * cutaway * mix(1.,attenuation,distant);
        strength = opacity*mix(1.,.54,distant);
        vec4 world = pose * vec4(position*opacity,1.);
        surface=world.xyz;
        mat3 basis = mat3(pose);
        axis = normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      varying vec3 surface, axis;
      varying float strength;
      uniform float shift,bond;
      float softbox(vec3 r,vec3 l,float hard){
        return pow(max(dot(r,normalize(l)),0.),hard);
      }
      void main() {
        vec3 n = normalize(axis);
        vec3 v = normalize(cameraPosition-surface);
        vec3 r = reflect(-v,n);
        // A neutral density surface with a thin specular rim. The small
        // warmer source gives the central tetrahedron a readable profile.
        float facing = clamp(dot(n,v),0.,1.);
        float edge = pow(1.-facing,3.2);
        float diffuse = .5+.5*dot(n,normalize(vec3(-.54,.82,.37)));
        float indirect = .5+.5*n.y;
        vec3 c = mix(vec3(.019,.024,.026),vec3(.131,.171,.207),indirect);
        c += vec3(.184,.192,.198)*diffuse*diffuse;
        c *= 1.-.58*bond;
        float primary = softbox(r,vec3(-.74,.96,.39+shift),8.);
        float rim = softbox(r,vec3(.36,-.41,-.81),5.);
        float reflection = softbox(r,vec3(-.37,.78,.53+shift),72.);
        c += vec3(.56,.62,.68)*primary + vec3(.86,.55,.28)*rim;
        c += vec3(.93,.97,1.)*.62*reflection;
        c += (.32+.42*bond)*edge*vec3(.78,.87,.89);
        float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        float haze = exp(-.017*dot(surface,surface));
        c *= (.966+.062*grain)*strength*haze;
        vec3 depth = vec3(.006,.009,.013)*(1.-haze);
        gl_FragColor=vec4(c+depth,1.);
      }`,
  });
}

function network(parent: T.Group, sites: Site[], bonds: Bond[], outer: boolean) {
  const atoms = densityShell(false,outer);
  const links = densityShell(true,outer);
  const radius = outer ? .246:.312;
  const spheres = repeat(parent,new T.SphereGeometry(radius,outer ? 15:42,outer ? 10:27),
    atoms,sites.length,(part,i) => part.position.copy(sites[i]));
  // A bond narrows between the atoms and merges into both density
  // surfaces symmetrically. The lattice coordinates remain unchanged.
  const profile = outer ? new T.CylinderGeometry(.042,.042,1,7)
    : new T.LatheGeometry(Array.from({length:25},(_,i)=>{
      const y=i/24-.5;
      return new T.Vector2(.076+.141*Math.pow(Math.min(1,Math.abs(y)/.38),4),y);
    }),32);
  const struts = repeat(parent,profile,
    links,bonds.length,(part,i)=>{
      const [a,b] = bonds[i];
      const dir = b.clone().sub(a);
      part.position.copy(a).lerp(b,.5);
      part.scale.y = dir.length();
      part.quaternion.setFromUnitVectors(up,dir.normalize());
    });
  return (opacity: number, shift: number) => {
    spheres.visible = struts.visible = opacity > .002;
    atoms.uniforms.reveal.value = links.uniforms.reveal.value = opacity;
    atoms.uniforms.shift.value = links.uniforms.shift.value = shift;
  };
}

// A visual probability density, not electron trajectories or a wavefunction
// simulation. Integrate through the volume and then add sparse samples of
// its diffuse outer envelope; the view can move around the field.
function probability(scene: T.Scene,noise: T.Texture,orientation:T.Quaternion) {
  const cloud = node(scene,0,0,0);
  const inverse = new T.Matrix4().makeRotationFromQuaternion(orientation).transpose();
  const uniforms = { field:{value:noise}, clock:{value:0}, amount:{value:0},
    localAxes:{value:new T.Matrix3().setFromMatrix4(inverse)} };
  const material = new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader: `
      varying vec3 pos;
      void main(){
        pos = position;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 pos;
      uniform sampler2D field;
      uniform float clock, amount;
      uniform mat3 localAxes;
      float gauss(float p,float scale) {
        return exp(-p*p*scale);
      }
      float valueNoise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f*f*(3.-2.*f);
        vec2 uv = i.xy + vec2(37.,17.)*i.z + f.xy;
        vec2 rg = textureLod(field,(uv+.5)/256.,0.).rg;
        return mix(rg.r,rg.g,f.z);
      }
      void main(){
        vec3 dir = normalize(.42*pos-cameraPosition);
        vec3 foot = pos-dir*dot(pos,dir);
        float b = length(foot);
        float extent = sqrt(max(0.,1.-b*b));
        float scatter = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        vec3 sum = vec3(0.);
        vec3 drift = .113*vec3(sin(.11*clock),cos(.117*clock),sin(.173*clock));
        float through = 1.;
        for (int i=0;i<18;i++) {
          float z = (2.*(float(i)+scatter)/18.-1.)*extent;
          vec3 q = foot + z*dir;
          float r = length(q);
          float grain = .61*valueNoise(q*6.+drift) + .39*valueNoise(q*23.-drift);
          float shell = r+.047*(grain-.5);
          vec3 axis = localAxes*q/max(.0001,r);
          float tetra = clamp(.5+2.598*axis.x*axis.y*axis.z,0.,1.);
          // Preserve the four bond directions as the shell is isolated,
          // then soften them into a radial cloud in the final frame.
          float direction = mix(.48+.94*tetra,1.,amount);
          float inner = gauss(shell-.158,115.);
          float middle = gauss(shell-.416,61.);
          float outer = gauss(shell-.717,49.)*direction;
          float density = (.31+1.38*grain)*extent/9.;
          vec3 scatterColor = vec3(.36,.46,.61)*middle + vec3(.53,.63,.74)*inner
                            + vec3(.33,.27,.176)*outer;
          sum += scatterColor*through*density;
          through *= exp(-.86*density*(inner+middle+.73*outer));
        }
        sum *= 1.25*(.82+.36*scatter);
        vec3 nucleus = vec3(.93,.63,.29)*(.54*gauss(b,99.)+.81*gauss(b,1230.));
        nucleus += vec3(1.,.91,.77)*4.4*gauss(b,14572.);
        float edge = 1.-smoothstep(.8,1.,b);
        gl_FragColor = vec4(amount*(sum*edge+nucleus),1.);
      }`,
  });
  attach(cloud,new T.Mesh(new T.SphereGeometry(1,42,27),material))
    .scale.setScalar(.42);
  const rng = random(214931);
  const samples = new Float32Array(11600*3);
  for (let i=0;i<samples.length;i+=3) {
    const angle = rng()*tau;
    const u = rng()*2-1;
    const e = Math.sqrt(1-u*u);
    const shell = rng();
    const radius = .42*((shell<.14 ? .158 : shell<.55 ? .416:.717)+.153*(rng()+rng()-1));
    samples[i] = radius*Math.sin(angle)*e;
    samples[i+1] = radius*Math.cos(angle)*e;
    samples[i+2] = radius*u;
  }
  const latticeDust = new T.BufferGeometry();
  latticeDust.setAttribute("position",new T.BufferAttribute(samples,3));
  const shade = new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader: `
      varying float hue;
      void main(){
        hue=length(position)*2.6;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=1.32;
      }`,
    fragmentShader:`
      uniform float amount;
      varying float hue;
      void main(){
        float d=distance(gl_PointCoord,vec2(.5));
        vec3 c=mix(vec3(.48,.66,.81),vec3(.89,.71,.51),smoothstep(.52,.92,hue));
        gl_FragColor=vec4(c*(1.-smoothstep(.06,.54,d)),.287*amount);
      }`,
  });
  attach(cloud,new T.Points(latticeDust,shade));
  return (amount: number,t: number) => {
    cloud.visible = amount>.001;
    uniforms.amount.value = amount;
    uniforms.clock.value = t;
  };
}

const distance = curve([8.5,16],[8.87,10.4],[9,8.7],[9.36,6.13],[9.5,5.82],
  [9.706,3.32],[9.896,1.794],[10,1.442]);
const orbit = curve([8.5,1.2],[8.92,.64],[9.37,.034],[9.55,-.034],[10,-.264]);
const elevation = curve([8.5,.102],[8.87,.256],[9.43,.239],[9.74,.102],[10,-.098]);

export function crystal(scene: T.Scene,noise: T.Texture) {
  scene.background = new T.Color(0x070a0f);
  const hub = node(scene,0,0,0);
  const root = new T.Vector3();
  const { sites,bonds } = lattice();
  const rest = network(hub,sites,bonds,true);
  const nearest = network(hub,four,four.map(v=>[root,v]),false);
  const center = network(hub,[root],[],false);

  // The last four bonds around silicon form the same regular tetrahedron
  // as the four legs on the homepage. Keep them geometrically accurate,
  // then reframe to see one apex and the other three separated in depth.
  const align = new T.Quaternion().setFromUnitVectors(four[0].clone().normalize(),up);
  const front = four[1].clone().applyQuaternion(align);
  hub.quaternion.setFromAxisAngle(up,-Math.atan2(front.x,front.z)+.167).multiply(align);
  const density = probability(scene,noise,hub.quaternion);
  return (camera: T.PerspectiveCamera, {p,x,y,t,aspect}: Shot) => {
    const close = smooth(9.53,9.879,p);
    const portrait = 1-smooth(.51,1.31,aspect);
    const d = distance(p)*lerp(1,Math.max(1,.874/aspect),smooth(8.75,9.343,p));
    const a = orbit(p) + x*.127 + Math.sin(t*.19)*.034;
    const e = elevation(p) - .095*y;
    const r = Math.cos(e)*d;
    aim(camera,aspect,[r*Math.sin(a),d*Math.sin(e),r*Math.cos(a)],[0,0,0],
      lerp(49+9*portrait,41,close),-.044*close);
    const shift = Math.sin(.26*t)*.182;
    rest(1-smooth(9.048,9.397,p),shift);
    nearest(1-smooth(9.522,9.78,p),shift);
    center(1-smooth(9.581,9.83,p),shift);
    density(smooth(9.551,9.934,p),t);
  };
}
