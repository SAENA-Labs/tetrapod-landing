import * as T from "three";
import { alloy, attach, box, lerp, node, random, repeat, smooth, tau } from "../../world/kit";
import { type Shot } from "./camera";
import { sunVector } from "./district";

// A loft through rounded profiles gives the cabin lining, bezel, two
// gaskets and the inside edge of the glass actual thickness at grazing
// angles. All distances here are metres, including the passenger's dolly.
function shell(parent: T.Group, material: T.Material, steps: [number,number][]) {
  const position: number[] = [], indices: number[] = [];
  const sides = 96;
  const bend = (v: number) => Math.sign(v)*Math.pow(Math.abs(v),.718);
  for (let i=0;i<steps.length;i++) {
    const [out,z] = steps[i];
    for (let j=0;j<sides;j++) {
      const a = j*tau/sides;
      position.push((.156+out)*bend(Math.cos(a)),(.222+out)*bend(Math.sin(a)),z);
      if (i === 0) continue;
      const a0 = (i-1)*sides+j;
      const b0 = (i-1)*sides+(j+1)%sides;
      indices.push(a0,a0+sides,b0,b0,a0+sides,b0+sides);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(position,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  material.side = T.DoubleSide;
  attach(parent,new T.Mesh(geometry,material));
}

function cabin(scene: T.Scene) {
  const origin = node(scene,0,0,0);
  const wall = node(origin,0,0,0);
  const plastic = alloy(0xcbc5bd,.52,.035);
  const chrome = alloy(0x938f93,.27,.71);
  const seal = alloy(0x161728,.36,.13);
  const fabric = alloy(0x9e9892,.69,.035);
  shell(wall,seal,[[-.006,-.018],[-.005,-.014],[0,-.007],[.001,.004],[.007,.007]]);
  shell(wall,chrome,[[.005,.004],[.007,.011],[.011,.013],[.013,.018],[.015,.02]]);
  shell(wall,plastic,[[.014,.018],[.016,.022],[.019,.026],[.027,.04],[.041,.052],
    [.059,.063],[.074,.068],[.088,.071],[.097,.07],[.102,.066]]);
  shell(wall,seal,[[.099,.062],[.111,.062],[.116,.065]]);
  shell(wall,fabric,[[.107,.061],[.112,.068],[.122,.07],[.172,.075],[.374,.078],
    [.529,.052],[1.32,-.037],[4,-.23]]);
  const shade = node(wall,0,0,-.03);
  const blind = alloy(0xa69d94,.57,.015);
  const lip = alloy(0xf2e8db,.39,.11);
  box(shade,blind,[.427,.533,.011],[0,.26,0],.004);
  box(shade,lip,[.405,.023,.019],[0,.004,.005],.008);
  box(shade,plastic,[.124,.029,.017],[0,.019,.011],.008);
  box(shade,seal,[.099,.009,.008],[0,.022,.019],.004);
  box(shade,lip,[.117,.013,.016],[0,.013,.021],.005);
  for (let n=0;n<3;n++) {
    box(shade,lip,[.081-n*.016,.0015,.003],[0,.056+n*.004,.006],.00063);
  }

  // Thin acrylic catches a soft interior reflection and a little dust.
  const pane = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { opening:{value:0} },
    vertexShader:`
      varying vec2 st;
      void main() {
        st = uv;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float opening;
      void main() {
        vec2 p = st*2.-1.;
        float edge = pow(min(1.,pow(abs(p.x),2.72)+pow(abs(p.y),2.72)),5.);
        float ghost = .024*pow(max(0.,1.-abs(dot(p,vec2(1.,.49))-.63)),9.);
        float dust = fract(52.982*fract(dot(floor(st*586.),vec2(.06711,.00584))));
        gl_FragColor = vec4(.64,.73,.91,(.042+.21*edge+ghost+.046*step(.996,dust))*opening);
      }`,
  });
  attach(wall,new T.Mesh(new T.PlaneGeometry(.322,.453),pane),[0,0,-.044]);

  // Eye adaptation: as the shutter moves the warm spill reaches both the
  // shade handle and the satin outer flange before the eye clears them.
  const fill = attach(scene,new T.PointLight(0xffcd9d,.061,.93,2));
  return (camera: T.PerspectiveCamera,{p,x,y,aspect}: Shot) => {
    const progress = smooth(-3.97,-3.49,p);
    const dolly = smooth(-3.66,-3.14,p);
    const close = 1-smooth(-3.34,-3.16,p);
    const portrait = 1-smooth(.44,.92,aspect);
    origin.visible = p < -3.14;
    origin.position.copy(camera.position);
    origin.quaternion.copy(camera.quaternion);
    wall.position.set((.014*x+.013)*(1-dolly),.013*y*(1-dolly),
      -lerp(.619,.719,portrait)*(1-dolly)+.131*dolly);
    wall.rotation.set(-.015*close,(-.084+.018*x)*close,-.035*close);
    shade.position.y = lerp(-.177,.257,progress);
    pane.uniforms.opening.value = close;
    wall.localToWorld(fill.position.set(-.098,-.199+.32*progress,.236));
    fill.intensity = (.012 + .082*progress)*close;
  };
}

function cloudField(scene: T.Scene, texture: T.Texture) {
  const rng = random(8438);
  const shader = new T.ShaderMaterial({
    uniforms: { mask: { value: texture }, light: { value: sunVector }, time: { value: 0 }, presence:{value:1} },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      varying vec2 st;
      varying vec3 dir;
      varying float fade;
      void main(){
        vec3 p = instanceMatrix[3].xyz;
        float shift = fract(p.x*.317);
        p.x += sin(time*.052+shift*8.)*2.5;
        vec4 view = viewMatrix*vec4(p,1.);
        float width = instanceMatrix[0].x;
        float h = instanceMatrix[1].y;
        dir = normalize(p-cameraPosition);
        fade = smoothstep(1.,max(width*.34,2.),-view.z)*(.64+.32*shift);
        view.xy += position.xy*vec2(width,h);
        gl_Position = projectionMatrix*view;
        st = vec2(shift>.52 ? 1.-uv.x : uv.x,uv.y);
      }`,
    fragmentShader: `
      uniform sampler2D mask;
      uniform vec3 light;
      uniform float presence;
      varying vec2 st;
      varying vec3 dir;
      varying float fade;
      void main(){
        vec4 sampleCloud = texture2D(mask,st);
        float edge = 1.-smoothstep(.405,.5,max(abs(st.x-.5),abs(st.y-.5)));
        float facing = clamp(dot(dir,light),0.,1.);
        float warm = pow(facing,4.);
        vec3 c = sampleCloud.rgb * mix(vec3(.64,.68,.88),vec3(1.24,1.04,.98),warm);
        c += vec3(.36,.178,.068)*warm*st.y + vec3(.074,.058,.078);
        gl_FragColor = vec4(c,sampleCloud.a*edge*fade*presence);
      }`,
  });
  // Far, middle and close sheets remain in world space. Only the normal
  // faces the lens, so the bank and the roof pull past at different speeds.
  const clouds = repeat(scene,new T.PlaneGeometry(),shader,45,(obj,i) => {
    if (i < 16) obj.position.set((rng()-.5)*530,78+51*rng(),-168+rng()*202);
    else if (i < 29) obj.position.set((i%2?1:-1)*(47+138*rng()),113+32*rng(),52+101*rng());
    else if (i < 42) obj.position.set(33+(rng()-.5)*328,146+76*rng(),161+123*rng());
    else obj.position.set(59+(i-43)*66,219+12*rng(),291+23*rng());
    const width = 81+112*rng();
    obj.scale.set(width,width*(.43+.16*rng()),1);
  });
  clouds.frustumCulled = false;
  clouds.renderOrder = 5;
  return ({p,t}: Shot) => {
    shader.uniforms.presence.value = 1-smooth(-2.42,-1.58,p);
    shader.uniforms.time.value = t;
    clouds.visible = p < -1.58;
  };
}

export function flight(scene: T.Scene,texture: T.Texture) {
  const window = cabin(scene);
  const clouds = cloudField(scene,texture);
  return (camera: T.PerspectiveCamera, frame: Shot) => {
    clouds(frame);
    window(camera,frame);
  };
}
