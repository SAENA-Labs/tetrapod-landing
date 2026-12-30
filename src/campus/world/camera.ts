import * as T from "three";
import { lerp, smooth, type XYZ } from "../../world/kit";

export type CampusFrame = {
  progress: number;
  time: number;
  pointerX?: number;
  pointerY?: number;
  reducedMotion?: boolean;
  language: "en" | "ko";
};

export type Shot = {
  p: number;
  t: number;
  x: number;
  y: number;
  aspect: number;
  motion?: number;
};

// Shape-preserving cubic interpolation. Adjacent shots share velocity at
// every key, including on reverse wheel and touch. Stationary extrema never
// overshoot into the window sill, desk, ceiling, or rack on either side.
type Key = [progress: number, value: number];
export function curve(...keys: Key[]) {
  const slopes = keys.slice(1).map(([p,v],i) => (v-keys[i][1])/(p-keys[i][0]));
  const tangents = keys.map((_,i) => {
    const a = slopes[i-1], b = slopes[i];
    if (!i) return b;
    if (i === keys.length-1) return a;
    return a*b > 0 ? 2*a*b/(a+b) : 0;
  });
  return (p: number) => {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length-1; i++) {
      const [start,a] = keys[i];
      const [end,b] = keys[i+1];
      if (p > end) continue;
      const span = end-start;
      const t = (p-start)/span;
      return lerp(a,b,t*t*(3-2*t)) + span*t*(1-t)*((1-t)*tangents[i]-t*tangents[i+1]);
    }
    return keys[keys.length-1][1];
  };
}

export function aim(
  camera: T.PerspectiveCamera, aspect: number, eye: XYZ, target: XYZ,
  fov: number, lift = 0, roll = 0,
) {
  camera.aspect = aspect;
  camera.fov = fov;
  camera.position.set(...eye);
  camera.lookAt(...target);
  camera.focus = Math.hypot(target[0]-eye[0],target[1]-eye[1],target[2]-eye[2]);
  if (roll) camera.rotateZ(roll);
  // Optical rise instead of pitching a wide-angle camera up a tower.
  if (lift) camera.setViewOffset(aspect,1,0,-lift,aspect,1);
  else {
    if (camera.view) camera.view.enabled = false;
    camera.updateProjectionMatrix();
  }
}

const approach = curve([-4,462],[-3.53,371],[-3,247],[-2.61,141],[-2.22,39],
  [-2,12.2],[-1.81,18.81],[-1.51,22.33],[-1.26,22.76],[-1,22.03],
  [-.88,27],[-.65,69],[-.4,128],[-.19,194],[0,222],[.28,160],[.59,84],[.86,43],[1,30.2],[1.22,16.4],
  [1.42,10.64],[1.55,9.11],[1.6,8.95],[1.68,8.76],[1.8,8.02],[2,5.38],[2.42,2.48],[2.69,1.29],[2.92,.762],
  [3,.694],[3.15,.92],[3.27,1.33],[3.54,1.86]);
const sway = curve([-4,112],[-3.5,95],[-3,73],[-2.33,21],[-2,3.1],
  [-1.79,-2.25],[-1.32,-6.32],[-1,-5.24],[-.63,-39],[-.31,-23.72],
  [0,-2.5],[.42,-8.6],[.85,-1.18],[1.18,.45],
  [1.44,-.39],[1.59,-1.35],[1.67,-1.34],[1.81,-1.13],[2,-.51],[2.45,-.18],[2.88,-.058],[3,-.02],
  [3.24,-.25],[3.56,-.27]);
const altitude = curve([-4,253],[-3.35,236],[-3,222],[-2.51,190],[-2.16,184],
  [-2,181],[-1.77,154],[-1.5,86],[-1.29,26],[-1.12,5.84],[-1,1.76],
  [-.89,2.44],[-.63,4.41],[-.21,8.5],[0,11],[.27,25],[.63,54],[.97,65.96],[1.23,66.23],
  [1.41,66.76],[1.6,67.15],[1.68,67.12],[1.82,66.82],[2,66.32],[2.27,66.03],[2.67,65.957],[3,65.801],[3.16,65.66],[3.28,65.29],[3.49,64.05]);
const framing = curve([-4,53],[-3.32,56],[-2.6,49],[-2,60],[-1.47,69],[-1,57],
  [-.66,71],[-.26,48],[0,38.4],[.65,42],[1,45],[1.43,53.1],[1.6,54],[1.72,54.5],[2,59.8],[2.42,53],[3,43],
  [3.31,62],[3.56,69]);
const center = curve([-4,274],[-3.54,232],[-3,126],[-2.51,116],[-2,119],
  [-1.8,74],[-1.56,25],[-1.31,3.54],[-1,1.49],[-.89,6.41],[-.66,47.6],
  [-.4,42],[-.22,27],[0,11],[.27,25],[.63,54],[.97,65.96],[1.21,66.22],
  [1.43,67.13],[1.6,67.56],[1.68,67.53],[1.82,66.89],[2,65.99],[2.45,65.84],[3,65.79],[3.15,65.53],[3.25,65.26],[3.46,63.83]);
const rise = curve([-.64,0],[-.4,13],[-.22,34],[0,51.7],[.3,35],[.65,10.12],[.97,.33],[1.18,0]);
const bearing = curve([-4,24],[-3,5],[-2,.46],[-1.76,-2.25],[-1.34,-5.12],
  [-1,-2.7],[-.66,0]);
const axis = curve([-4,50],[-3,8],[-2,0],[-1.76,12.4],[-1.29,14],[-1,15.67],
  [-.67,7],[-.32,8],[0,9.35]);
const bank = curve([-4,.012],[-3.4,-.058],[-3,-.131],[-2.56,-.218],[-2,.169],
  [-1.71,.063],[-1.33,-.084],[-1,.016],[-.76,0]);

// F15 in the Blender facade is 64.5 m above the street. Keep both cameras
// optically identical so the live office in its window can fill the frame.
export function enter(
  tower: T.PerspectiveCamera, office: T.PerspectiveCamera,{p,t,x,y,aspect}: Shot,
) {
  const facade = (1-smooth(.62,1.38,p))*(1-.951*smooth(-2.15,-1.6,p)*(1-smooth(-.91,-.45,p)));
  const monitor = smooth(2.36,3,p)*(1-smooth(3.03,3.4,p));
  const portrait = 1-smooth(.52,1.65,aspect);
  // The atrium is framed at 2.65 m above F15. Keep a level horizon
  // through the glass, then settle behind the buyer at seated eye level.
  const atrium = smooth(1.27,1.595,p)*(1-smooth(1.68,2.02,p));
  const narrow = 1-smooth(.4,1.23,aspect);
  const officeDrift = smooth(1.71,1.98,p)*(1-smooth(2.31,2.98,p));
  const dx = sway(p) + facade*(2.7*x+.87*Math.sin(.195*t))
    + officeDrift*(x*.13+.021*Math.sin(.35*t)) - monitor*portrait*.15;
  const dy = altitude(p) - y*(facade*1.48+.064*officeDrift) + .012*Math.sin(.74*t)*officeDrift;
  const width = .68 / Math.max(.36,aspect);
  const dolly = Math.max(0,width*1.34-.695);
  const z = approach(p)+dolly*monitor+.168*narrow*atrium;
  const wide = 7.4*(1-smooth(.86,1.75,aspect))-1.5*smooth(1.78,2.27,aspect);
  const widen = atrium*(wide+30.5*narrow);
  const fov = framing(p) + widen + portrait * (8*facade+5*officeDrift+5.1*monitor
    + 17*smooth(-2.69,-2.1,p)*(1-smooth(-1.92,-1.53,p)));
  const targetX = bearing(p)+(.17-.7*narrow)*atrium+lerp(-.09*officeDrift,-.27,smooth(3.02,3.27,p));
  const targetZ = axis(p)*(1-smooth(1.08,1.37,p)) - 1.55*atrium + .21*smooth(3,3.31,p);
  const shift = rise(p)/(2*Math.tan(fov*Math.PI/360)*Math.max(1,z-targetZ))-.067*narrow*atrium;
  tower.near = p < -3.12 ? .016 : (z>61 ? .38:.071);
  aim(tower,aspect,[dx,dy,z],[targetX,center(p),targetZ],fov,shift,bank(p));
  office.copy(tower,false);
  office.position.y -= 64.5;
  office.near = .012;
  office.updateProjectionMatrix();
}

// Vertical cross-section coordinates are relative to the data hall floor.
// The open strip above the real aisle is just 1.36 m wide.
const drop = curve([3.1,73.49],[3.35,72.83],[3.53,70.1],[3.79,56],[4,39.42],
  [4.26,20.4],[4.45,10.86],[4.58,6.21],[4.72,3.42],[4.84,2.25],[5,1.54],
  [5.38,1.26],[5.62,1.33],[5.98,1.56],[6.28,1.42],[6.56,1.299]);
const depth = curve([3.1,1.83],[3.35,2.74],[3.63,8.4],[4,13],[4.31,10.85],
  [4.56,8.96],[4.72,8.13],[5,5.84],[5.25,2.84],[5.48,1.41],[5.67,1.56],
  [6,1.406],[6.25,1.327],[6.46,1.167],[6.59,1.081]);
const truck = curve([3.15,-.27],[3.47,-.58],[3.85,2.03],[4.29,-1.91],[4.6,0],
  [4.78,0],[5,.078],[5.29,-.16],[5.58,.19],[6,.631],[6.25,.693],[6.58,.421]);
const rackView = curve([3.17,72.75],[3.39,71.49],[3.6,64.65],[3.83,50.76],[4,36.86],
  [4.26,17.02],[4.5,5.04],[4.68,1.82],[5,1.34],[5.52,1.2],[6,1.236],[6.55,1.245]);
const focalPoint = curve([3.19,.17],[3.6,.62],[4.04,.85],[4.34,3.13],[4.55,6.42],[4.69,5.62],
  [4.86,2.86],[5,0],[5.36,0],[5.65,.42],[6,.563],[6.5,1.034]);
const corridorLens = curve([3.1,49],[3.48,71],[4,57],[4.63,65],[5,55],[5.36,45],
  [5.74,43],[6,48],[6.3,44],[6.57,36]);

export function descend(camera: T.PerspectiveCamera,{p,x,y,aspect}: Shot) {
  camera.near = .011;
  camera.far = 120;
  const narrow = 1-smooth(.53,1.66,aspect);
  const air = smooth(3.47,3.91,p)*(1-smooth(4.16,4.59,p));
  const aisle = smooth(4.82,5,p)*(1-smooth(5.28,5.54,p));
  const rack = smooth(5.46,5.86,p);
  const dx = truck(p)+x*(.57*air+.083*aisle+.046*rack);
  const dy = drop(p)-y*(.29*air+.08*aisle+.041*rack);
  const z = depth(p) + narrow*(3.62*air+.152*rack);
  const fov = corridorLens(p) + narrow*(12+24*rack);
  aim(camera,aspect,[dx,dy,z],[0,rackView(p),focalPoint(p)],fov,0,
    -.026*Math.sin((p-3.6)*4.6)*air);
}
