import * as T from "three";
import { alloy, attach, box, disc, glow, lamp, node, random, repeat, smooth, strokes, type Assembly } from "./kit";

function guides(parent: T.Group, x: number, z: number) {
  const points: number[] = [];
  for (const u of [-x, x]) {
    for (const v of [-z, z]) {
      for (let i = 0; i < 40; i++) {
        points.push(u, i * .1 - 2, v, u, i * .1 - 1.958, v);
      }
    }
  }
  return strokes(parent, points, 0xe8dcff, .3);
}

// Keep the pitch legible at a distance without modelling each opening.
function grille(parent: T.Group, width: number, height: number, pitch: number) {
  const material = new T.ShaderMaterial({
    uniforms: { count: { value: new T.Vector2(width / pitch, height / pitch) } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec2 count;
      void main() {
        vec2 p = vUv * count;
        vec2 h = vec2(1., 1.73205);
        vec2 a = mod(p, h) - .5 * h;
        vec2 b = mod(p - .5 * h, h) - .5 * h;
        vec2 q = dot(a,a) < dot(b,b) ? a : b;
        float aa = clamp(.42 * length(fwidth(p)), .015, .275);
        float surface = smoothstep(.407 - aa, .407 + aa, length(q));
        vec3 edge = vec3(.088,.081,.109) * (1. + q.y * 1.45 + .4 * vUv.x);
        gl_FragColor = vec4(mix(vec3(.0025,.002,.006), edge, surface), 1.);
      }`,
  });
  return attach(parent, new T.Mesh(new T.PlaneGeometry(width, height), material));
}

function boardDetails(parent: T.Group, w: number, d: number, count: number) {
  const rng = random(182 + count);
  const traces: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rng() - .5) * w * .78;
    const z = (rng() > .5 ? 1 : -1) * d * .48;
    const start = rng() * .72 * z;
    const turn = x + Math.sign(x) * .193;
    traces.push(x,.033,start, x,.033,.75*z, x,.033,.75*z, turn,.033,.88*z,
      turn,.033,.88*z, turn,.033,z);
  }
  strokes(parent, traces, 0xa88d65, .63);
  repeat(parent, new T.BoxGeometry(.064,.038,.028), alloy(0xb5afbe, .26), count, (obj) => {
    obj.position.set((rng() - .5) * (w - .23), .05, (rng() - .5) * (d - .21));
  });
}

// The on-premises Mini Box is a deep server. The removable commercial GPU
// modules here have their own geometry, separate from the GPU AC study.
export function createServer() {
  const root = new T.Group();
  const cover = node(root, 0, 0, 0);
  const chassis = node(root, 0, 0, 0);
  const tray = node(root, 0, 0, 0);
  const nickel = alloy(0xc9c7ce, .37, .74);
  const steel = alloy(0x76747f, .29);
  const metal = alloy(0x33323d, .43);
  const liner = alloy(0x11121b, .49, .36);
  const board = alloy(0x172930, .51, .28);
  const gold = alloy(0xe1b571, .28);
  const led = lamp(0xe2beff, 3.4);

  const lid = box(cover,nickel,[3.64,.114,5.35],[0,.661,0],.054);
  box(chassis,nickel,[3.63,.103,5.36],[0,-.665,0],.047);
  box(chassis,metal,[3.55,1.251,.072],[0,-.02,-2.616],.024);
  box(chassis,liner,[3.61,1.294,.16],[0,0,2.455],.043);
  box(chassis,nickel,[3.958,1.437,.146],[0,0,2.528],.072);
  for (const side of [-1,1]) {
    box(chassis,nickel,[.225,1.433,.165],[side * 1.863,0,2.621],.068);
    box(chassis,nickel,[3.671,.039,.171],[0,side * .698,2.618],.019);
  }

  // A real concave front surface, cut in alternating rows. The same
  // lattice in the fragment stage resolves the much smaller inlet lobes.
  const skin = new T.PlaneGeometry(3.51,1.364,180,80);
  const vertices = skin.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const x = skin.getAttribute("uv").getX(i) * 15;
    const y = (skin.getAttribute("uv").getY(i) - .5) * 5.52;
    let nearest = 1;
    for (let row = -3; row <= 3; row++) {
      const offset = Math.abs(row % 2);
      const centre = T.MathUtils.clamp(Math.floor(x - offset * .5),0,14-offset) + .5 + .5 * offset;
      nearest = Math.min(nearest, (x-centre)**2 + (y - .748 * row)**2);
    }
    vertices.setZ(i,-.094 * Math.max(0,1-nearest/.274));
  }
  skin.computeVertexNormals();
  const screen = new T.ShaderMaterial({
    vertexShader: `
      varying vec2 uv0;
      varying vec3 viewpoint;
      void main() {
        uv0 = uv;
        vec4 pos = modelViewMatrix * vec4(position,1.);
        viewpoint = -pos.xyz;
        gl_Position = projectionMatrix * pos;
      }`,
    fragmentShader: `
      varying vec2 uv0;
      varying vec3 viewpoint;
      uniform mat3 normalMatrix;
      vec2 cell(vec2 p,float row) {
        float offset = mod(row,2.);
        float x = clamp(floor(p.x - offset*.5),0.,14.-offset) + .5 + .5 * offset;
        return p - vec2(x,.748*row);
      }
      float inlet(vec2 q, vec2 axis) {
        return length(vec2(dot(q,axis)-.235,dot(q,vec2(axis.y,-axis.x))) / vec2(.106,.19));
      }
      void main() {
        vec2 p = vec2(uv0.x*15.,(uv0.y-.5)*5.52);
        float row = clamp(floor(p.y/.748),-3.,2.);
        vec2 a = cell(p,row), b = cell(p,row+1.);
        vec2 q = dot(a,a)<dot(b,b) ? a : b;
        float r = length(q);
        float scoop = 1. - smoothstep(.49,.532,r);
        float d = min(inlet(q,vec2(0.,1.)), min(inlet(q,vec2(.866025,-.5)),inlet(q,vec2(-.866025,-.5))));
        float aa = clamp(fwidth(d)*.46,.022,.69);
        float cut = 1. - smoothstep(1.-aa,1.+aa,d);
        vec3 V = normalize(viewpoint);
        vec3 N = normalize(normalMatrix * vec3(-2.37*q*scoop,1.));
        vec3 L = normalize(vec3(-.23,.76,.56));
        float key = max(0.,dot(N,L));
        float glint = pow(max(0.,dot(N,normalize(V+L))),22.);
        float edge = pow(1. - abs(dot(N,V)),3.);
        float brush = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        vec3 metal = vec3(.72,.705,.785) * (.138 + .77*key + .57*glint + .34*edge + brush*.026);
        metal *= .6 + .4 * smoothstep(.08,.51,r);
        gl_FragColor = vec4(mix(metal,vec3(.004,.004,.007),cut),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const intake = attach(chassis,new T.Mesh(skin,screen),[0,0,2.704]);
  const sides = [-1,1].map((side) => {
    const x = side * 1.86;
    const panel = box(chassis,nickel,[.077,1.209,5.34],[side * 1.78,-.006,0],.034);
    for (const y of [-.521,.521]) {
      disc(chassis,steel,.04,.02,[x,y,2.705],24).rotation.x = Math.PI / 2;
    }
    const grip = new T.CatmullRomCurve3([
      new T.Vector3(x,.521,2.602), new T.Vector3(x,.521,2.784),
      new T.Vector3(x,.488,2.833), new T.Vector3(x,.419,2.843),
      new T.Vector3(x,-.419,2.843), new T.Vector3(x,-.488,2.833),
      new T.Vector3(x,-.521,2.784), new T.Vector3(x,-.521,2.602),
    ]);
    attach(chassis,new T.Mesh(new T.TubeGeometry(grip,48,.034,12),alloy(0xd3d1de,.14,.91)));
    return panel;
  });
  disc(chassis,led,.014,.019,[1.791,.541,2.706],24).rotation.x = Math.PI / 2;
  const light = glow(chassis,[1.791,.541,2.728],.174,.174,0xaa51ff,.42);
  const mainboard = node(chassis, 0,-.52,-.193);
  box(mainboard,board,[3.24,.06,4.57],[0,0,0],.019);
  boardDetails(mainboard,3.24,4.57,173);
  repeat(mainboard,new T.BoxGeometry(.042,.243,.897),board,16,(obj,i) => {
    obj.position.set(.89 + (i % 8) * .079,.166,i < 8 ? -.972 : .368);
  });
  repeat(mainboard,new T.BoxGeometry(.043,.009,.889),gold,16,(obj,i) => {
    obj.position.set(.89 + (i % 8) * .079,.291,i < 8 ? -.972 : .368);
  });
  repeat(mainboard,new T.BoxGeometry(.018,.337,.574),steel,24,(obj,i) => {
    obj.position.set(.742 + i * .033,.205,1.215);
  });

  const cards: T.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const x = -1.234 + .518 * i;
    const card = node(tray, x,.084,-.091);
    cards.push(card);
    box(mainboard,liner,[.172,.159,2.831],[x,.099,.137],.032);
    box(card, steel, [.422,.91,3.44], [0,0,0], .037);
    box(card, liner, [.334,.029,3.26], [.028,.449,0], .014);
    box(card, metal, [.02,.783,3.186], [.21,0,0], .01);
    box(card, gold, [.073,.094,1.349], [0,-.482,.516], .01);
    grille(card,.331,.794,.047).position.set(0,0,1.722);
    repeat(card,new T.BoxGeometry(.091,.019,.019),steel,51,(obj,j) => {
      obj.position.set(-.136,.471,(j - 25) * .039);
    });
    const cable = new T.CatmullRomCurve3([
      new T.Vector3(0,.133,-1.703), new T.Vector3(0,.218,-1.989),
      new T.Vector3(.071,-.033,-2.144), new T.Vector3(.075,-.437,-2.19),
    ]);
    attach(card, new T.Mesh(new T.TubeGeometry(cable,20,.054,9), liner));
  }
  const guide = guides(root,1.485,1.856);
  return {
    root,
    surfaces: { intake, lid, sides },
    anchors: [node(cover,-.68,.734,1.32),node(cards[2],0,.49,.93),node(chassis,1.791,.541,2.719)],
    pose(spread: number, seconds: number, _local = 0) {
      cover.position.y = 1.28 * spread;
      chassis.position.y = -1.34 * spread;
      const offset = smooth(.08,1,spread);
      cards.forEach((card,i) => {
        card.position.x = -1.234 + .518 * i + (i - 1.5) * .305 * offset;
        card.position.y = .084 + .037 * offset * (i % 2 ? 1 : -1);
      });
      guide.visible = spread > .02;
      guide.scale.y = .78 * spread;
      guide.material.opacity = .34 * spread;
      light.value = .23 + .086 * Math.sin(seconds * 1.68);
    },
  };
}

// Local Y is normal to the board, so both the installed view and cutaway
// can use the same semiconductor stack without flattening any components.
function chipPackage(parent: T.Group) {
  const substrate = alloy(0x18312e, .435, .27);
  const nickel = alloy(0xbfbfc8, .19, .8);
  const gold = alloy(0xeabb6e, .27, .91);
  const silicon = new T.MeshPhysicalMaterial({
    color: 0x564671, roughness: .116, metalness: .63,
    iridescence: .84, iridescenceIOR: 1.71, iridescenceThicknessRange: [220,430],
  });
  box(parent,substrate,[1.026,.049,1.026],[0,0,0],.022);
  box(parent,nickel,[.988,.018,.988],[0,.027,0],.009);
  box(parent,substrate,[.939,.016,.939],[0,.039,0],.007);
  box(parent,silicon,[.624,.048,.638],[0,.073,0],.014);
  repeat(parent,new T.BoxGeometry(.041,.032,.029),nickel,64,(item,i) => {
    const axis = Math.floor(i / 16);
    const along = ((i % 16) - 7.5) * .044;
    const side = axis % 2 ? -.379 : .379;
    item.position.set(axis < 2 ? along : side,.059,axis < 2 ? side : along);
  });
  repeat(parent,new T.CylinderGeometry(.016,.016,.02,10),gold,4,(item,i) => {
    item.position.set(i % 2 ? .442 : -.442,.046,i < 2 ? -.442 : .442);
  });
  repeat(parent,new T.SphereGeometry(.013,6,4),gold,196,(item,i) => {
    item.position.set((i % 14 - 6.5) * .065,-.029,(Math.floor(i / 14) - 6.5) * .065);
  });
}

export function createAccelerator(): Assembly {
  const root = new T.Group();
  const cooler = node(root,0,0,0);
  const chip = node(root,0,0,0);
  const board = node(root,0,0,0);
  const silver = alloy(0xc7c8d1, .285, .79);
  const nickel = alloy(0x767986, .251, .76);
  const graphite = alloy(0x282735, .317, .66);
  const black = alloy(0x0f1016, .48, .2);
  const gold = alloy(0xebb753, .28, .91);
  const violet = alloy(0x992be6, .196, .56);
  violet.emissive.set(0x6d28d9);
  violet.emissiveIntensity = .62;

  box(cooler,silver,[5.624,.619,1.767],[0,0,0],.048);
  box(cooler,black,[5.532,.022,1.687],[0,.311,0],.01);
  // Long passive fins with open channels. The single inlay is anodised.
  repeat(cooler,new T.BoxGeometry(5.514,.109,.023),graphite,20,(item,i) => {
    item.position.set(0,.367,(i - 9.5) * .0821);
  });
  repeat(cooler,new T.BoxGeometry(5.511,.008,.007),nickel,20,(item,i) => {
    item.position.set(0,.421,(i - 9.5) * .0821 - .008);
  });
  box(cooler,violet,[5.504,.018,.025],[0,.427,-.289],.007);
  box(cooler,alloy(0xb28163, .26, .85),[1.064,.023,1.061],[0,-.31,0],.011);
  chipPackage(chip);
  box(board,alloy(0x132728,.412,.36),[5.512,.058,1.718],[0,0,0],.017);
  boardDetails(board,5.512,1.718,219);
  box(board,graphite,[1.102,.019,1.102],[0,.046,0],.009);
  repeat(board,new T.BoxGeometry(.302,.073,.233),black,24,(item,i) => {
    const x = (.808 + Math.floor((i % 12) / 3) * .376) * (i < 12 ? 1 : -1);
    item.position.set(x,.071,((i % 3) - 1) * .323);
  });
  repeat(board,new T.CylinderGeometry(.053,.053,.127,12),nickel,18,(item,i) => {
    item.position.set(2.298 + .154 * (i % 3), .083, (Math.floor(i / 3) - 2.5) * .232);
  });
  box(board,graphite,[1.203,.057,.243],[-1.443,0,.947],.021);
  repeat(board,new T.BoxGeometry(.017,.006,.13),gold,53,(item,i) => {
    item.position.set(-1.443 + (i - 26) * .0218,.029,.994);
  });
  // Perforated screw tab on the left edge of the PCIe board.
  box(board,silver,[.055,.874,2.187],[-2.843,.385,.192],.019);
  box(board,silver,[.305,.874,.043],[-2.968,.385,-.887],.016);
  repeat(board,new T.BoxGeometry(.007,.063,.133),black,48,(item,i) => {
    item.position.set(-2.872,.081 + (i % 6) * .127, (Math.floor(i / 6) - 3.5) * .187);
  });
  const guide = guides(root,1.978,.432);
  return {
    root,
    anchors: [node(cooler,.723,.439,-.278),node(chip,0,.119,0),node(board,-1.443,.035,.963)],
    pose(spread) {
      const lift = smooth(0,.96,spread);
      const a = 1.49 - .752 * lift;
      const sin = Math.sin(a), cos = Math.cos(a);
      cooler.rotation.x = chip.rotation.x = board.rotation.x = a;
      cooler.position.set(0, .126 * cos + 1.589 * spread, .126 * sin + .39 * spread);
      chip.position.set(0, -.308 * cos, -.308 * sin + .326 * spread);
      chip.scale.setScalar(1 + .39 * lift);
      board.position.set(0, -.402 * cos - 1.34 * spread, -.402 * sin - .43 * spread);
      guide.visible = spread > .018;
      guide.scale.y = .747 * spread;
      guide.material.opacity = .32 * spread;
    },
  };
}
