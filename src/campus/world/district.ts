import * as T from "three";
import { attach, lamp, lerp, node, random, repeat, type XYZ } from "../../world/kit";

// The same horizon, sun direction and physical city blocks are visible in
// the tower's glass and through both window walls of the fifteenth floor.
const skyFns = `
  uniform sampler2D panorama;
  uniform vec3 sunVector;
  vec3 sky(vec3 dir) {
    vec2 yz = mat2(.990216,-.139543,.139543,.990216)*dir.yz;
    vec2 uv = vec2(.54377 + atan(dir.x,-yz.y) * .159154943,
                   .5 + asin(clamp(yz.x,-1.,1.)) * .318309886);
    vec3 color = texture2D(panorama,uv).rgb;
    float sun = clamp(dot(dir,sunVector),0.,1.);
    return color * (1.14 + .8 * max(color.r-.47,0.))
      + vec3(1.,.58,.27) * (.29*pow(sun,27.) + .48*pow(sun,422.) + 7.*pow(sun,12000.));
  }
`;

export const sunVector = new T.Vector3(-.201,.146,-.969).normalize();

export function horizon(scene: T.Scene, panorama: T.Texture) {
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { panorama: { value: panorama }, sunVector: { value: sunVector } },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position,1.);
        gl_Position = clip.xyww;
      }`,
    fragmentShader: skyFns + `
      varying vec3 direction;
      void main() {
        gl_FragColor = vec4(sky(normalize(direction)),1.);
      }`,
  });
  const dome = attach(scene, new T.Mesh(new T.SphereGeometry(1,42,22),sky));
  dome.renderOrder = 40;
  dome.frustumCulled = false;
  scene.environment = panorama;
  scene.environmentRotation.set(.14,Math.PI/2+.275,0,"YXZ");
}

// A floor mask follows real dimensions. All four elevations sample the
// reflected skyline independently. The derivative filters fine muntins as
// the camera rises, particularly on narrow screens.
function curtainWall(panorama: T.Texture) {
  return new T.ShaderMaterial({
    uniforms: { panorama: { value: panorama }, sunVector: { value: sunVector } },
    vertexShader: `
      varying vec3 world;
      varying vec3 elevation;
      varying vec3 local;
      varying vec3 dimensions;
      varying float seed;
      void main() {
        vec4 w = modelMatrix * instanceMatrix * vec4(position,1.);
        world = w.xyz;
        elevation = normal;
        local = position + .5;
        dimensions = vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
        seed = dot(instanceMatrix[3].xz,vec2(1.31,17.1));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: skyFns + `
      varying vec3 world;
      varying vec3 elevation;
      varying vec3 local;
      varying vec3 dimensions;
      varying float seed;
      float noise2(vec2 p) {
        vec3 v = fract(vec3(p.xyx) * vec3(.1031,.103,.0973));
        v += dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      void main() {
        vec3 ray = normalize(world-cameraPosition);
        float dist = length(world-cameraPosition);
        float variant = noise2(vec2(seed,18.));
        float horizontal = abs(elevation.z) > .5 ? local.x * dimensions.x : local.z * dimensions.z;
        vec2 levels = vec2(horizontal/(1.52+.78*variant),local.y*dimensions.y/3.72);
        vec2 fw = clamp(fwidth(levels),.012,.72);
        vec2 cell = floor(levels);
        vec2 uv = fract(levels);
        float row = noise2(vec2(seed,cell.y));
        float suite = noise2(vec2(seed+floor((cell.x+row*9.)*.24),cell.y));
        float glass = noise2(cell+vec2(seed,131.));
        float warms = step(.68,row+suite*.39);
        float occupied = smoothstep(.60,.74,.43*row+.43*suite+.14*glass);
        vec3 light = mix(vec3(.52,.69,.88),vec3(1.,.614,.292),warms);
        float line = 1.-smoothstep(.025,.057+fw.y,abs(uv.y-.79));
        float blind = mix(.28,1.,smoothstep(suite*.46-fw.y,suite*.46+fw.y,uv.y));
        vec2 borders = min(uv,1.-uv);
        vec2 bars = smoothstep(vec2(.035,.085)-fw*.5,vec2(.035,.085)+fw*.5,borders);
        float grid = bars.x*bars.y;
        vec3 n = normalize(elevation + vec3((glass-.5)*.016,(row-.5)*.025,0.));
        vec3 reflectance = sky(reflect(ray,n));
        float atStreet = mix(.20,1.,smoothstep(0.,64.,local.y*dimensions.y));
        vec3 lit = light * occupied * (.22+suite*.42+line*.8)*blind;
        vec3 stone = mix(vec3(.029,.038,.056),vec3(.17,.15,.16),step(.74,variant));
        vec3 tint = mix(vec3(.20,.30,.42),vec3(.35,.38,.43),variant);
        float sun = max(0.,dot(elevation,sunVector));
        vec3 trim = stone * (.5+sun*1.1);
        float belt = step(.75,variant) * (1.-smoothstep(.14,.24,abs(uv.y-.12)));
        vec3 window = reflectance * tint * (.66+.25*glass) + lit;
        vec3 color = mix(trim,window,grid*(1.-belt));
        color *= atStreet * (.71+.29*smoothstep(.002,.06,local.y));
        if (elevation.y>.5) color=stone*1.16;
        float haze = 1.-exp(-max(0.,dist-50.)*.00167);
        vec3 air = mix(vec3(.22,.26,.36),vec3(.71,.45,.35),pow(max(dot(ray,sunVector),0.),6.));
        gl_FragColor = vec4(mix(color,air,haze),1.);
      }`,
  });
}

type Block = { at: XYZ; size: XYZ };

function blocks(parent: T.Group, material: T.Material, items: Block[]) {
  return repeat(parent,new T.BoxGeometry(),material,items.length,(obj,i) => {
    obj.position.set(...items[i].at);
    obj.scale.set(...items[i].size);
  });
}

function road(parent: T.Group) {
  const surface = new T.ShaderMaterial({
    vertexShader: `
      varying vec2 xz;
      void main() {
        vec4 w = modelMatrix * vec4(position,1.);
        xz = w.xz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      varying vec2 xz;
      void main() {
        vec2 p = abs(mod(xz+vec2(40.,30.),vec2(80.,60.))-vec2(40.,30.));
        vec2 lane = vec2(40.,30.)-p;
        float d = min(lane.x,lane.y);
        float a = max(lane.x,lane.y);
        float along = lane.x < lane.y ? xz.y : xz.x;
        float aa = clamp(fwidth(d)*.48,.012,.38);
        float curb = smoothstep(8.2-aa,8.2+aa,d);
        float divider = 1.-smoothstep(.065-aa,.065+aa,abs(d-.15));
        float dash = (1.-smoothstep(.08-aa,.08+aa,abs(d-3.94)))*step(3.2,mod(along,7.));
        float crossing = smoothstep(8.8,9.,a)*(1.-smoothstep(11.2,11.4,a))*step(.5,fract(d));
        float joints = step(.036,min(fract(xz.x),fract(xz.y)));
        float lights = pow(.5+.5*cos(along*.52),3.)*exp(-abs(d-7.)*.64);
        vec3 road = vec3(.027,.035,.058)+vec3(.25,.15,.07)*lights;
        road += (vec3(.6,.29,.068)*divider+vec3(.31)*dash)*step(11.6,a)+.36*crossing;
        vec3 walk = vec3(.157,.153,.174)*(.64+.36*joints);
        vec3 street = mix(road,walk,curb);
        street *= .35 + .65*smoothstep(0.,3.1,10.-d);
        float haze = 1.-exp(-length(xz-cameraPosition.xz)*.00175);
        gl_FragColor = vec4(mix(street,vec3(.20,.24,.31),haze),1.);
      }`,
  });
  attach(parent,new T.Mesh(new T.PlaneGeometry(1480,1480),surface),[0,-.04,0]).rotation.x = -Math.PI/2;
}

function traffic(parent: T.Group) {
  const rng = random(36);
  const roads: { side: boolean; cross: number; along: number; direction: number; speed: number }[] = [];
  const poles: Block[] = [];
  const lights: Block[] = [];
  for (const side of [false,true]) {
    for (let line = -2; line < 4; line++) {
      const center = (line+.5)*(side ? 80 : 60);
      const xyz = (x: number,y: number,z: number): XYZ => side ? [z,y,x] : [x,y,z];
      for (let j = -13; j <= 14; j++) {
        const along = j*12;
        if (Math.abs(Math.abs(along)%(side ? 60 : 80)-(side ? 30 : 40)) < 12) continue;
        const cross = center + (j%2 ? 1 : -1)*8.82;
        poles.push({ at: xyz(along,2.15,cross),size:[.086,4.3,.086] });
        lights.push({ at: xyz(along,4.3,cross),size:[.4,.32,.4] });
      }
      for (let j = 0; j < 21; j++) {
        const direction = j % 2 ? -1 : 1;
        const cross = center + direction*(rng()>.5 ? 5.86 : 2.03);
        roads.push({ side, cross, direction, speed: 6.4 + (line+2)*.34,
          along: (j-10)*16 + rng()*5 });
      }
    }
  }
  blocks(parent,lamp(0x343547),poles);
  blocks(parent,lamp(0xffce83,4.6),lights);
  // The second and third boxes are inset from the bumper.
  const vehicle = (geometry: T.BoxGeometry, color: number, intensity = 1) =>
    new T.InstancedMesh(geometry,lamp(color,intensity),roads.length);
  const body = vehicle(new T.BoxGeometry(4.32,.78,1.85).translate(0,.56,0),0xffffff);
  const roof = vehicle(new T.BoxGeometry(2.42,.57,1.66).translate(-.29,1.17,0),0x212737);
  const head = vehicle(new T.BoxGeometry(.11,.15,1.58).translate(2.16,.62,0),0xffdfaf,6);
  const rear = vehicle(new T.BoxGeometry(.11,.12,1.58).translate(-2.16,.74,0),0xfc3d25,4);
  const meshes = [body,roof,head,rear];
  for (const mesh of meshes) {
    parent.add(mesh);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  const pose = new T.Object3D();
  const paint = [0x9fa9ba,0x3e3f56,0x424761,0xddd9dc,0x292932,0xaf7446];
  roads.forEach((_,i) => body.setColorAt(i,new T.Color(paint[i % paint.length])));
  return (time: number) => {
    for (let i = 0; i < roads.length; i++) {
      const { side,cross,direction,along,speed } = roads[i];
      const distance = direction*(T.MathUtils.euclideanModulo(along + time*speed + 168,336)-168);
      pose.position.set(side ? cross : distance,0,side ? distance : cross);
      pose.rotation.y = (side ? -Math.PI/2 : 0) + (direction < 0 ? Math.PI : 0);
      pose.updateMatrix();
      for (const mesh of meshes) mesh.setMatrixAt(i,pose.matrix);
    }
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
  };
}

export function district(exterior: T.Scene, interior: T.Scene, panorama: T.Texture) {
  const rng = random(4233);
  const city = node(exterior,0,0,0);
  const buildings: Block[] = [];
  const mechanical: Block[] = [];
  const beacons: Block[] = [];
  for (let street = -8; street <= 5; street++) {
    for (let avenue = -7; avenue <= 7; avenue++) {
      if (!avenue && street >= 0) continue;
      if (avenue*avenue + street*street > 67) continue;
      // The avenue opening between the two rows of towers frames the
      // approach. Surrounding towers stay below the signature crown.
      const x = avenue * 80;
      const z = street * 60;
      const split = rng() < .63;
      for (let part = 0; part < (split ? 2 : 1); part++) {
        const px = x + (split ? 1-2*part : 0)*14 + rng()*2-1;
        const pz = z + rng()*4-2;
        const w = split ? 18+6*rng() : 32+18*rng();
        const d = 19+15*rng();
        const districtHeight = street > 0 ? 51 : 87;
        const floors = Math.floor(5 + Math.pow(rng(),1.43)*districtHeight/3.72);
        // The diagonal boulevard leaves a low silhouette at sunset.
        const nearBoulevard = Math.abs(px+(.208*(226-pz))) < w*.5+18;
        const h = 3.72 * (nearBoulevard ? Math.min(7,floors) : floors);
        const crown = rng() > .55 ? 3.72 * (1+Math.floor(3*rng())) : 0;
        buildings.push({ size:[w,h,d],at:[px,h/2,pz] });
        if (crown) buildings.push({ size:[w*.76,crown,d*.8],at:[px,h+crown/2,pz] });
        for (let i = 0; i < 3; i++) {
          mechanical.push({ size:[w*(.12+.08*rng()),1.2+1.34*rng(),d*.16],
            at:[px+(i-1)*w*.21,h+crown+.69,pz+d*(rng()-.5)*.47] });
        }
        if (h > 47) {
          mechanical.push({ size:[.26,6,.26],at:[px,h+crown+3,pz] });
          beacons.push({ size:[.46,.54,.46],at:[px,h+crown+6,pz] });
        }
      }
    }
  }
  blocks(city,curtainWall(panorama),buildings);
  blocks(city,lamp(0x505468),mechanical);
  blocks(city,lamp(0xff7250,1.84),beacons);
  road(city);
  const throughGlass = city.clone();
  throughGlass.position.y = -64.5;
  interior.add(throughGlass);
  const drive = traffic(city);
  const walk = commuters(city);
  return (time: number) => {
    drive(time);
    walk(time);
  };
}

// At street scale each person covers only a few pixels. Articulated
// silhouettes and staggered walking phases keep the sidewalk alive.
function commuters(parent: T.Group) {
  const rng = random(491);
  const people = Array.from({length:78},(_,i) => ({
    across: i < 44, lane: (i < 22 ? 19.8 : i < 44 ? 40 : i%2 ? -30 : 30) + (rng()-.5)*1.6,
    offset: rng()*52, phase:rng()*6.28, height:.89+rng()*.17,
    velocity: i%4 === 0 ? 0 : (.84+rng()*.5)*(i%2 ? -1:1),
  }));
  const body = (radius: number, height: number, color: number) => {
    const mesh = new T.InstancedMesh(new T.CapsuleGeometry(radius,height,2,6),lamp(color),people.length);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(mesh);
    return mesh;
  };
  const coat = body(.194,.42,0xffffff);
  const head = body(.133,.086,0x775348);
  const legs = [body(.074,.64,0x292735),body(.074,.64,0x262430)];
  const arms = [body(.063,.48,0x2b2b38),body(.063,.48,0x272330)];
  const outfit = [0x242633,0x45465e,0xb69c79,0x192137,0x372f32,0xb4abb0];
  const clip = new T.Object3D();
  const origin = new T.Object3D();
  people.forEach((_,i) => coat.setColorAt(i,new T.Color(outfit[i%outfit.length])));
  origin.add(clip);
  return (time: number) => {
    people.forEach(({across,lane,offset,velocity,phase,height},i) => {
      const dist = T.MathUtils.euclideanModulo(offset+time*velocity,52)-26;
      const stride = Math.sin(time*5.5+phase)*velocity;
      origin.position.set(across ? dist : lane,.032*stride*stride,across ? lane : dist+6);
      origin.rotation.y = across ? 0 : -Math.PI/2;
      origin.scale.setScalar(height);
      origin.updateMatrixWorld();
      const set = (mesh: T.InstancedMesh, x: number, y: number, z = 0, angle = 0) => {
        clip.position.set(x,y,z);
        clip.rotation.z = angle;
        clip.updateMatrixWorld();
        mesh.setMatrixAt(i,clip.matrixWorld);
      };
      set(coat,0,1.089);
      set(head,.038*velocity,1.581);
      for (let j=0;j<2;j++) {
        const side = j ? 1 : -1;
        set(legs[j],side*.12*stride,.393,side*.077,side*.32*stride);
        set(arms[j],-side*.08*stride,1.067,side*.20,-side*.27*stride);
      }
    });
    for (const part of [head,coat,...arms,...legs]) part.instanceMatrix.needsUpdate = true;
  };
}
