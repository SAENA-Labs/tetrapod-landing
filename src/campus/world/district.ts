import * as T from "three";
import { alloy, attach, lamp, node, random, repeat, type XYZ } from "../../world/kit";
import { avenue, fitOut } from "./avenue";
import { skyFns, sunVector, towerMaterials } from "./glazing";
import { commuters, traffic } from "./street";

export { sunVector };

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
      void main() {
        vec3 ray = normalize(world-cameraPosition);
        float dist = length(world-cameraPosition);
        float variant = hashCell(vec2(seed,18.));
        float horizontal = abs(elevation.z) > .5 ? local.x * dimensions.x : local.z * dimensions.z;
        vec2 levels = vec2(horizontal/(1.52+.78*variant),local.y*dimensions.y/3.72);
        vec2 fw = clamp(fwidth(levels),.012,.72);
        vec2 cell = floor(levels);
        vec2 uv = fract(levels);
        float row = hashCell(vec2(seed,cell.y));
        float suite = hashCell(vec2(seed+floor((cell.x+row*9.)*.24),cell.y));
        float glass = hashCell(cell+vec2(seed,131.));
        float warms = step(.68,row+suite*.39);
        float occupied = smoothstep(.60,.74,.43*row+.43*suite+.14*glass);
        vec3 light = mix(vec3(.52,.69,.88),vec3(1.,.614,.292),warms);
        float line = 1.-smoothstep(.025,.057+fw.y,abs(uv.y-.79));
        float blind = mix(.28,1.,smoothstep(suite*.46-fw.y,suite*.46+fw.y,uv.y));
        vec3 axis = vec3(elevation.z,0.,-elevation.x);
        vec2 projected = levels + vec2(dot(ray,axis),ray.y*.54)*1.28;
        float detail = hashCell(floor(projected*vec2(4.,1.))+seed);
        float column = smoothstep(.035,.063+fw.x,abs(fract(projected.x*.38)-.5));
        float desk = (1.-smoothstep(.19,.4+fw.y,uv.y)) * step(.55,detail);
        float ceiling = 1.-smoothstep(.019,.041+fw.y,abs(fract(projected.y)-.79));
        float stoneFront = smoothstep(.57,.61,variant);
        float pier = step(.71,variant)*step(.76,fract(cell.x*.25+.081));
        vec2 borders = min(uv,1.-uv);
        vec2 bars = smoothstep(vec2(.035,.085)-fw*.5,vec2(.035,.085)+fw*.5,borders);
        float grid = bars.x*bars.y*(1.-pier);
        vec2 reveal = smoothstep(vec2(.115,.186)-fw*.45,vec2(.128,.227)+fw*.45,borders);
        grid = mix(grid,reveal.x*reveal.y,stoneFront*.73);
        vec3 n = normalize(elevation + vec3((glass-.5)*.016,(row-.5)*.025,0.));
        vec3 reflectance = sky(reflect(ray,n));
        float atStreet = mix(.20,1.,smoothstep(0.,64.,local.y*dimensions.y));
        vec3 lit = light*occupied*(.13+suite*.34+line*.52+ceiling*.84)*blind;
        lit *= (.5+.5*column)*(1.-.82*desk)*(.67+.42*detail);
        vec3 stone = mix(vec3(.029,.038,.056),vec3(.17,.15,.16),step(.74,variant));
        vec3 tint = mix(vec3(.20,.30,.42),vec3(.35,.38,.43),variant);
        float sun = max(0.,dot(elevation,sunVector));
        vec3 trim = stone * (.43+sun*1.3) * (.87+.23*glass);
        trim *= .69+.31*smoothstep(.11,.19,uv.y);
        float belt = step(.75,variant) * (1.-smoothstep(.14,.24,abs(uv.y-.12)));
        vec3 window = reflectance*tint*(.53+.27*glass+.34*pow(1.-abs(dot(ray,n)),3.)) + lit;
        vec3 color = mix(trim,window,grid*(1.-belt));
        color *= atStreet * (.71+.29*smoothstep(.002,.06,local.y));
        if (elevation.y>.5) {
          vec2 parapet = min(local.xz,1.-local.xz)*dimensions.xz;
          float edge = min(parapet.x,parapet.y);
          float tile = hashCell(floor(world.xz*1.1)+seed);
          color = vec3(.117,.124,.151)*(.63+.25*tile+.31*variant);
          color *= .42+.58*smoothstep(.0,1.34,edge);
          color += vec3(.099,.09,.089)*(1.-smoothstep(.18,.32,edge));
        }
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

function road(parent: T.Group, panorama:T.Texture) {
  const surface = new T.ShaderMaterial({
    uniforms:{panorama:{value:panorama},sunVector:{value:sunVector}},
    vertexShader: `
      varying vec2 xz;
      void main() {
        vec4 w = modelMatrix * vec4(position,1.);
        xz = w.xz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: skyFns + `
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
        vec2 cut = abs(fract(xz*.79)-.5);
        float joints = smoothstep(.003-aa,.011+aa,min(cut.x,cut.y));
        float stone = hashCell(floor(xz*.79+.5));
        float noise = hashCell(floor(xz*81.));
        float aggregate = hashCell(floor(xz*3.));
        float finishNoise = (noise-.5)*.49+(aggregate-.5)*.055;
        float track = abs(abs(mod(d,3.94)-1.97)-.71);
        float tire = 1.-smoothstep(.07,.34,track);
        float gutter = 1.-smoothstep(.0,.28,abs(d-7.93));
        float curbLight = 1.-smoothstep(.025,.094+aa,abs(d-8.19));
        float stopLine = 1.-smoothstep(.14-aa,.15+aa,abs(a-12.57));
        vec3 ray = normalize(vec3(xz.x,0.,xz.y)-cameraPosition);
        float shine = pow(clamp(1.+ray.y,0.,1.),4.);
        vec3 spec = sky(normalize(reflect(ray,vec3(0.,1.,0.))+vec3(.027,.071,.037)*finishNoise));
        float film = (.069+shine*.212)*(.97+.39*finishNoise-.44*tire);
        float lights = pow(.5+.5*cos(along*.52),3.)*exp(-abs(d-7.)*.64);
        vec3 road = vec3(.027,.035,.058)+vec3(.25,.15,.07)*lights;
        road += (vec3(.6,.29,.068)*divider+vec3(.31)*dash)*step(11.6,a)+.36*crossing;
        road *= .96+finishNoise-.14*tire-.47*gutter;
        road += spec*film+vec3(.21,.19,.18)*(curbLight+stopLine);
        vec3 walk = vec3(.151,.144,.158)*(.67+.33*joints)*(.78+.34*stone+.28*finishNoise);
        walk += spec*.092;
        float promenade = (1.-smoothstep(27.,27.2,abs(xz.x)))*smoothstep(41.,41.12,xz.y);
        vec2 bed = abs(vec2(abs(xz.x)-23.8,p.y-18.36));
        float garden = 1.-smoothstep(1.15,1.23,length(max(bed-vec2(1.17,.34),vec2(0.))));
        walk = mix(walk,vec3(.038,.056,.039)*(1.+finishNoise),garden*promenade);
        vec3 street = mix(road,walk,curb);
        street *= .41 + .59*smoothstep(0.,3.1,11.-d);
        street += vec3(.33,.163,.059)*exp(-abs(xz.y-16.)*.17)*exp(-abs(xz.x)*.08);
        float haze = 1.-exp(-length(xz-cameraPosition.xz)*.00175);
        gl_FragColor = vec4(mix(street,vec3(.20,.24,.31),haze),1.);
      }`,
  });
  attach(parent,new T.Mesh(new T.PlaneGeometry(1480,1480),surface),[0,-.04,0]).rotation.x = -Math.PI/2;
}

export function district(exterior: T.Scene, interior: T.Scene, panorama: T.Texture, building?: T.Group) {
  if (building) towerMaterials(building,panorama);
  const rng = random(4233);
  const city = node(exterior,0,0,0);
  const buildings: Block[] = [];
  const mechanical: Block[] = [];
  const beacons: Block[] = [];
  const fins: Block[] = [];
  const crowns: Block[] = [];
  const details = random(1776);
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
        if (Math.abs(px)<205 && Math.abs(pz)<264) {
          const top=h+crown, width=crown ? w*.76 : w, depth=crown ? d*.8 : d;
          const trims = details()>.4;
          for (const side of [-1,1]) {
            crowns.push({size:[width,.47,.29],at:[px,top+.21,pz+side*depth*.5]},
              {size:[.29,.47,depth],at:[px+side*width*.5,top+.21,pz]});
            if (trims) for (let k=-2;k<3;k++) {
              fins.push({size:[.37,h,.43],at:[px+k*w*.238,h*.5,pz+side*d*.5]},
                {size:[.43,h,.41],at:[px+side*w*.5,h*.5,pz+k*d*.239]});
            }
            for (let k=2;k<floors;k+=trims ? 7:4) {
              fins.push({size:[w+.37,.26,.51],at:[px,k*3.72,pz+side*d*.5]},
                {size:[.51,.26,d+.37],at:[px+side*w*.5,k*3.72,pz]});
            }
          }
          if (details()>.43) {
            const pad = Math.max(.7,(w-5)*.47);
            buildings.push({size:[pad,3.72,d*.38],at:[px+width*.1,top+1.86,pz-d*.05]});
          }
        }
        if (h > 47) {
          mechanical.push({ size:[.26,6,.26],at:[px,h+crown+3,pz] });
          beacons.push({ size:[.46,.54,.46],at:[px,h+crown+6,pz] });
        }
      }
    }
  }
  blocks(city,curtainWall(panorama),buildings);
  blocks(city,alloy(0x51535f,.57,.33),mechanical);
  blocks(city,alloy(0x646575,.37,.55),crowns);
  blocks(city,alloy(0x343841,.33,.61),fins);
  blocks(city,lamp(0xff7250,1.84),beacons);
  road(city,panorama);
  const throughGlass = city.clone();
  throughGlass.position.y = -64.5;
  interior.add(throughGlass);
  fitOut(city);
  avenue(city);
  const drive = traffic(city);
  const walk = commuters(city);
  return (time: number) => {
    drive(time);
    walk(time);
  };
}
