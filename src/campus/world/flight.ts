import * as T from "three";
import { alloy, attach, box, lerp, node, random, repeat, smooth, tau } from "../../world/kit";
import { type Shot } from "./camera";
import { sunVector } from "./glazing";

// A loft through rounded profiles gives the cabin lining, bezel, two
// gaskets and the inside edge of the glass actual thickness at grazing
// angles. All distances here are metres, including the passenger's dolly.
function shell(parent: T.Group, material: T.Material, steps: [number,number][]) {
  const position: number[] = [], indices: number[] = [];
  const sides = 160;
  const uv: number[] = [];
  const bend = (v: number) => Math.sign(v)*Math.pow(Math.abs(v),.718);
  for (let i=0;i<steps.length;i++) {
    const [out,z] = steps[i];
    for (let j=0;j<sides;j++) {
      const a = j*tau/sides;
      position.push((.156+out)*bend(Math.cos(a)),(.222+out)*bend(Math.sin(a)),z);
      uv.push(j/sides,i/Math.max(1,steps.length-1));
      if (i === 0) continue;
      const a0 = (i-1)*sides+j;
      const b0 = (i-1)*sides+(j+1)%sides;
      indices.push(a0,a0+sides,b0,b0,a0+sides,b0+sides);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(position,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  material.side = T.DoubleSide;
  attach(parent,new T.Mesh(geometry,material));
}

// The cabin is only centimetres away from the lens. Coordinates stay on
// the moulding as the camera pushes through its double acrylic window.
function lining(material:T.MeshStandardMaterial, woven=false, shade=false) {
  material.customProgramCacheKey = () => shade ? "airliner.shade" : woven ? "airliner.fabric" : "airliner.abs";
  material.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 panel;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\npanel=position;");
    shader.fragmentShader = `
      varying vec3 panel;
      float fiber(vec2 v) {
        vec3 s = fract(v.xyx * vec3(.1031,.103,.0973));
        s += dot(s,s.yzx+33.33);
        return fract((s.x+s.y)*s.z);
      }
    ` + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 cloth = panel.xy*1280.;
      float threads = sin(cloth.x*3.141593)*cos(cloth.y*3.141593);
      float grit = fiber(floor(cloth))-.5;
      float closeUp = 1.-smoothstep(.55,2.2,length(fwidth(cloth)));
      float textureGain = ${woven ? ".21*threads+.19*grit" : ".086*grit"};
      vec2 radial = abs(panel.xy)/vec2(.264,.331);
      float distFromSeal = pow(pow(radial.x,2.74)+pow(radial.y,2.74),.365);
      float contact = exp(-abs(distFromSeal-1.)*49.);
      float edge = exp(-abs(distFromSeal-.605)*51.);
      ${shade ? `diffuseColor.rgb *= (1.+closeUp*textureGain*.65)*(.91+.09*smoothstep(0.,.45,panel.y));` :
      `diffuseColor.rgb *= (1.+closeUp*textureGain)*(.86-.23*contact-.10*edge);
       diffuseColor.rgb += vec3(.042,.021,.010)*exp(-abs(distFromSeal-.686)*18.);` }
    `);
  };
  return material;
}

function cabin(scene: T.Scene) {
  const origin = node(scene,0,0,0);
  const wall = node(origin,0,0,0);
  const plastic = lining(alloy(0xc7bdb0,.41,.025));
  const chrome = alloy(0x98969a,.29,.80);
  const seal = alloy(0x252526,.57,.035);
  const fabric = lining(alloy(0xa09b97,.83,.015),true);
  shell(wall,seal,[[-.006,-.018],[-.005,-.014],[0,-.007],[.001,.004],[.007,.007]]);
  shell(wall,chrome,[[.005,.004],[.007,.011],[.011,.013],[.013,.018],[.015,.02]]);
  shell(wall,plastic,[[.014,.018],[.016,.022],[.019,.026],[.027,.04],[.041,.052],
    [.051,.059],[.059,.063],[.067,.066],[.074,.068],[.081,.070],[.088,.071],[.093,.0708],[.097,.07],[.102,.066]]);
  shell(wall,seal,[[.099,.062],[.111,.062],[.116,.065]]);
  shell(wall,fabric,[[.107,.061],[.112,.068],[.122,.07],[.172,.075],[.374,.078],
    [.529,.052],[1.32,-.037],[4,-.23]]);
  // Recessed outer gasket and drain slot between the pressure panes.
  shell(wall,chrome,[[-.004,-.03],[-.003,-.028],[-.003,-.024],[.006,-.021]]);
  shell(wall,seal,[[-.005,-.024],[-.006,-.021],[-.006,-.017]]);
  box(wall,seal,[.0028,.012,.005],[0,-.221,-.019],.0011);
  // The tiny repeated fasteners are actual instanced geometry, not painted dots.
  repeat(wall,new T.SphereGeometry(.0018,16,12),chrome,12,(part,i)=>{
    const a=i*tau/12, bend=(n:number)=>Math.sign(n)*Math.pow(Math.abs(n),.718);
    part.position.set(.263*bend(Math.cos(a)),.329*bend(Math.sin(a)),.0705);
    part.scale.z=.44;
  });
  const shade = node(wall,0,0,-.034);
  const blind = lining(alloy(0xc1b8aa,.48,.02),false,true);
  const lip = alloy(0xe4dacc,.37,.09);
  const handleSurface=alloy(0xc4b6a5,.42,.07);
  box(shade,blind,[.427,.533,.011],[0,.26,0],.004);
  box(shade,lip,[.405,.023,.019],[0,.004,.005],.008);
  const handle = new T.CatmullRomCurve3([
    new T.Vector3(-.064,.014,.014),new T.Vector3(-.048,.011,.024),
    new T.Vector3(0,.009,.033),new T.Vector3(.048,.011,.024),
    new T.Vector3(.064,.014,.014),
  ]);
  const grip = attach(shade,new T.Mesh(new T.TubeGeometry(handle,72,.0068,20),handleSurface));
  grip.scale.y=.72;
  const recess = attach(shade,new T.Mesh(new T.SphereGeometry(1,64,32),alloy(0x5f574e,.66,.02)),[0,.016,.013]);
  recess.scale.set(.047,.0058,.0028);
  for(let n=0;n<3;n++) {
    box(shade,lip,[.034-n*.004,.00093,.0017],[0,.033+.003*n,.006],.00044);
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
        float glint = exp(-pow(abs(length(p+vec2(.006,.025))-.978)*67.,2.));
        float ghostEdge = pow(edge,.21)*(1.-edge);
        float mist = .018+.158*edge+ghost+.107*step(.998,dust)+.12*ghostEdge;
        vec3 color = mix(vec3(.41,.56,.73),vec3(1.15,.63,.31),ghostEdge+glint);
        gl_FragColor = vec4(color,(mist+.044*glint)*opening);
      }`,
  });
  attach(wall,new T.Mesh(new T.PlaneGeometry(.322,.453),pane),[0,0,-.044]);

  // Eye adaptation: as the shutter moves the warm spill reaches both the
  // shade handle and the satin outer flange before the eye clears them.
  const fill = attach(scene,new T.PointLight(0xffcd9d,.061,.93,2));
  // Soft cabin bounce grazes the moulded edges instead of washing the
  // entire panel with a flat material colour.
  const cabinBounce=attach(scene,new T.PointLight(0xddeaff,.06,1.76,2));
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
    wall.localToWorld(fill.position.set(-.123,-.216+.339*progress,.186));
    fill.intensity = (.012 + .082*progress)*close;
    wall.localToWorld(cabinBounce.position.set(.36,.31,.39));
    cabinBounce.intensity=(.085+.034*progress)*close;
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
        float forwardScatter = pow(facing,24.);
        float backlit = smoothstep(.075,.45,sampleCloud.a)*(1.-smoothstep(.48,1.,sampleCloud.a));
        vec3 c = sampleCloud.rgb * mix(vec3(.64,.68,.88),vec3(1.24,1.04,.98),warm);
        c += vec3(.36,.178,.068)*warm*st.y + vec3(.074,.058,.078);
        c += vec3(.484,.218,.073)*backlit*forwardScatter;
        c *= .838+.211*st.y+.096*forwardScatter;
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
