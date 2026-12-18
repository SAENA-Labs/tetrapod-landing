import * as T from "three";
import { attach, glow, hoop, lamp, lerp, node, random, repeat, smooth, tau, type Assembly } from "./kit";

function routes(parent: T.Group, paths: T.Vector3[][], opacity: number) {
  const positions: number[] = [];
  const offsets: number[] = [];
  paths.forEach((points, i) => {
    const curve = new T.CatmullRomCurve3(points);
    const path = curve.getPoints(36);
    for (let j = 0; j < path.length - 1; j++) {
      positions.push(...path[j].toArray(),...path[j+1].toArray());
      offsets.push(j/36,i * .231,(j+1)/36,i * .231);
    }
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("travel",new T.Float32BufferAttribute(offsets,2));
  const material = new T.ShaderMaterial({
    uniforms: { time: {value: 0}, intensity: {value: opacity} },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec2 travel;
      varying vec2 vT;
      void main() {
        vT = travel;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 vT;
      uniform float time,intensity;
      void main() {
        float d = fract(vT.x - time * .39 + vT.y);
        float wave = pow(max(0.,1.-min(d,1.-d)*7.),2.);
        gl_FragColor = vec4(mix(vec3(.49,.25,1.),vec3(2.,1.74,2.5),wave), intensity*(.43+wave));
      }`,
  });
  const lines = attach(parent,new T.LineSegments(geometry,material));
  return (time: number, power: number) => {
    lines.visible = power > .002;
    material.uniforms.time.value = time;
    material.uniforms.intensity.value = opacity * power;
  };
}

// A soft field of data, with a denser seam where the streams meet.
function constellation(parent: T.Group, seed: number, tall: boolean) {
  const rng = random(seed);
  const geometry = new T.BufferGeometry();
  const positions: number[] = [], colors: number[] = [];
  for (let i=0;i<3400;i++) {
    const h = rng() * 2 - 1;
    const theta = rng() * tau + h * 3.8;
    const contour = 1 + .13 * Math.cos(4 * theta + 5 * h);
    const r = Math.sqrt(1-h*h) * (.77 + .25 * rng()) * contour;
    const a = (.21 + .79 * rng()) * (.56 + .44 * Math.cos(h * 16 + theta));
    positions.push(Math.cos(theta)*r*.69,h * (tall ? 1.724 : .69),Math.sin(theta)*r*.69);
    colors.push(.45 + .34*a, .21 + .61*a, .96 + a);
  }
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  return attach(parent,new T.Points(geometry,new T.PointsMaterial({
    size: .018,vertexColors:true,transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending,
  })));
}

const v = (x:number, y:number, z:number) => new T.Vector3(x,y,z);

export function createConnector(): Assembly {
  const root = new T.Group();
  const seam = node(root,0,0,0);
  const pearl = lamp(0xece8ff,2.26);
  const signal = lamp(0xaf77ff,2.23);
  const ends = [-1,1].map((side) => {
    const cluster = node(root,0,0,0);
    const field = constellation(cluster,475 + side,true);
    const leaves: T.Vector3[][] = [];
    const rng = random(803 + side);
    repeat(cluster,new T.SphereGeometry(.052,12,8),pearl,15,(obj,i) => {
      const height = (i - 7) * .197;
      const theta = i * 1.36;
      const r = .53 * Math.sqrt(1 - height * height / 3);
      obj.position.set(Math.sin(theta) * r,height,Math.cos(theta) * r);
      obj.scale.setScalar(.53 + rng() * .85);
      leaves.push([obj.position.clone(),v(.16*side,height*.45,.09),v(0,0,0)]);
    });
    const wires = routes(cluster,leaves,.69);
    const center = attach(cluster,new T.Mesh(new T.SphereGeometry(.19,32,20),signal));
    glow(cluster,[0,0,.19],2.5,3.84,0x9254ff,.47);
    glow(cluster,[0,0,.21],1.06,1.06,0xe6ceff,.91);
    return { cluster,field,wires,side,center };
  });
  const paths: T.Vector3[][] = [];
  for (let i=0;i<34;i++) {
    const phi = tau * i / 34;
    const y = Math.cos(phi), z = Math.sin(phi);
    paths.push([v(-1,0,0),v(-.56,y*.62,z*.57),v(0,y*.168,z*.18),
      v(.56,z*.62,-y*.57),v(1,0,0)]);
  }
  const signalFlow = routes(seam,paths,.75);
  const flare = glow(seam,[0,0,.21],1.76,1.25,0xb982ff,.48);
  const relay = attach(seam,new T.Mesh(new T.SphereGeometry(.146,32,20),pearl));
  return {
    root, anchors: [ends[0].center,relay,ends[1].center],
    pose(spread,time,local) {
      const dx = 1.199 + spread * .793;
      const tilt = .49 * (1 - smooth(-.63,-.054,local)) + .21 * smooth(.23,.647,local);
      const engage = smooth(-.662,-.137,local) * (1 - smooth(.32,.68,local));
      for (const { cluster,field,wires,side,center } of ends) {
        cluster.position.set(side*dx,side*dx*Math.tan(tilt),0);
        cluster.rotation.z = side * (.15 + .079 * Math.cos(time*.54+side));
        field.rotation.y = side * (.185*time + .89*local);
        field.scale.x = field.scale.z = 1 + .069 * Math.sin(time*1.21+side);
        center.scale.setScalar(1 + .093 * Math.cos(time*2.18+side));
        wires(time * side,1);
      }
      seam.rotation.z = tilt;
      seam.scale.x = dx / Math.cos(tilt);
      seam.rotation.x = time * .21;
      signalFlow(time,engage);
      relay.scale.setScalar(Math.max(.001,engage));
      relay.scale.x /= seam.scale.x;
      flare.value = engage * (.42 + .095 * Math.sin(time*2.46));
    },
  };
}

export function createWorkflow(): Assembly {
  const root = new T.Group();
  const hub = node(root,0,0,0);
  const white = lamp(0xefe8fd,2.68);
  const violet = lamp(0xb688ff,2.14);
  const layers = [2.04,1.434,.914].map((radius,i) => {
    const ring = node(hub,0,0,0);
    const orbit = node(ring,0,0,0);
    const count = [10,7,5][i];
    const paths: T.Vector3[][] = [];
    const anchor = node(ring,radius * .52,0,radius * .806);
    const halo = new T.MeshBasicMaterial({
      color:0xba8fff,transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending,
    });
    hoop(orbit,halo,radius,.013);
    hoop(orbit,halo,radius+.062,.004);
    const dots = (i===1 ? violet : white).clone();
    dots.transparent = true;
    dots.depthWrite = false;
    repeat(orbit,new T.SphereGeometry(.114,20,14),dots,count,(item,k) => {
      const a = tau * k / count;
      item.position.set(Math.cos(a)*radius,0,Math.sin(a)*radius);
      item.scale.setScalar(k % 3 ? .657 : 1.15);
      const bend = a + .44;
      paths.push([item.position.clone(),v(Math.cos(bend)*radius*.58,.16*Math.sin(a),Math.sin(bend)*radius*.58),v(0,0,0)]);
      paths.push([item.position.clone(),v(Math.cos(a+tau/count)*radius,0,Math.sin(a+tau/count)*radius)]);
    });
    const signals = routes(orbit,paths,.67);
    repeat(orbit,new T.SphereGeometry(.016,6,4),dots,count*13,(item,k) => {
      const a = tau*k/(count*13);
      item.position.set(Math.cos(a)*(radius+.138),0,Math.sin(a)*(radius+.138));
    });
    return { ring,orbit,signals,dots,anchor,halo };
  });
  const cloud = constellation(hub,107,false);
  const center = attach(hub,new T.Mesh(new T.SphereGeometry(.248,32,24),white));
  const aura = glow(hub,[0,.252,.089],3.22,3.22,0xc398ff,.69);
  const bridges = routes(hub,[
    [v(0,-1.042,0),v(.35,-.34,0),v(0,0,0),v(-.35,.34,0),v(0,1.042,0)],
    [v(0,-1.042,0),v(-.35,-.34,0),v(0,0,0),v(.35,.34,0),v(0,1.042,0)],
  ],1.51);
  return {
    root,anchors: layers.map((layer) => layer.anchor),
    pose(spread,time,local) {
      const arrive = smooth(-.67,-.04,local);
      const passage = smooth(.216,.617,local);
      const dissolve = 1 - smooth(.435,.684,local);
      hub.rotation.x = lerp(.047,.94,arrive) * (1-.91*spread) * (1-passage);
      hub.rotation.z = .26*(1-arrive);
      layers.forEach(({ring,orbit,signals,dots,halo},i) => {
        const expand = smooth(.219+.031*i,.619+.026*i,local);
        ring.position.y = (1-i) * (spread*1.04 + .236*(1-arrive)) * (1-passage);
        orbit.rotation.y = (i%2 ? 1 : -1) * (time*.123+local*1.54+i*3.47);
        ring.scale.setScalar((.47+.53*arrive) * (1+expand*1.85));
        halo.opacity = .64 * dissolve;
        dots.opacity = dissolve;
        signals(time*(i%2 ? 1 : -1),dissolve);
      });
      bridges(time,spread * (1-passage));
      cloud.rotation.set(time*.15,time*.24,time*.12);
      cloud.scale.setScalar(.89 + passage*.33 + .079*Math.cos(time*1.31));
      cloud.material.opacity = .76*dissolve;
      center.scale.setScalar(Math.max(.001,dissolve) * (1+.071*Math.sin(time*1.7)));
      aura.value = (.46 + .14*Math.cos(time*1.53) + passage*.77)*dissolve;
    },
  };
}
