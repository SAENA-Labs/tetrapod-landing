import { MathUtils } from "three";
import { lerp, smooth } from "./kit";

export interface WorldFrame {
  /** 0 and 5 share the same framing. Product stops are 1, 2, 3 and 4. */
  progress: number;
  /** Absolute seconds are passed in by either the page or the composition. */
  time: number;
  intro?: number;
  pointerX?: number;
  pointerY?: number;
  reducedMotion?: boolean;
  explosion?: number;
}

// Camera keys: chapter, focal height, minimum landscape / portrait width,
// eye distance, elevation, azimuth, then vertical offset of the look-at point.
const keys = [
  [0,    6.28,  9.70, 5.32, 10.52, .138,  .239, .154],
  [.26,  7.67, 10.54, 6.29, 12.32, .191,  .598, .112],
  [.56,  7.79, 11.58, 7.31, 12.17, .157,  .414, .032],
  [1,    6.31, 10.72, 6.73, 10.54, .112,  .163, 0],
  [1.41, 6.72, 11.24, 7.15, 10.82, .162, -.219, 0],
  [1.7,  6.48, 10.48, 6.32, 10.69, .279, -.175, 0],
  [2,    6.27, 10.32, 5.93, 10.6,  .426,  .132, 0],
  [2.2,  6.49, 10.46, 6.32, 10.73, .47,   .203, 0],
  [2.54, 6.83,  8.12, 5.23, 10.27, 1.43, -.068, 0],
  [2.66, 8.95, 10.24, 6.53, 11.92, 1.49, -.209, 0],
  [2.82, 8.52, 11.37, 7.5,  12.73, .959, -.406, 0],
  [3,    7.32, 12.18, 7.91, 12.43, .355, -.386, 0],
  [3.24, 7.89, 12.82, 8.14, 12.83, .218, -.235, 0],
  [3.57, 7.32, 12.41, 8.13, 13.18, .263, -.052, 0],
  [4,    6.46, 11.32, 7.57, 12.73, .191, -.313, 0],
  [4.28, 6.98, 11.53, 7.76, 12.88, .124,  .173, 0],
  [4.59, 7.63, 11.14, 6.71, 12.2,  .211, -.307, .07],
  [4.78, 6.98, 10.42, 5.99, 11.27, .19,  -.126, .14],
  [5,    6.28,  9.70, 5.32, 10.52, .138,  .239, .154],
];

// Monotone cubic Hermite interpolation. A shared tangent at each join
// prevents a stop at every mark, without overshoot at a direction reversal.
const tangents = keys.map((row, i) => row.map((value, j) => {
  if (!i || i === keys.length - 1) return 0;
  const left = keys[i-1], right = keys[i+1];
  const a = (value - left[j]) / (row[0] - left[0]);
  const b = (right[j] - value) / (right[0] - row[0]);
  return a * b <= 0 ? 0 : 2 * a * b / (a + b);
}));

function cameraAt(p: number) {
  let i = 0;
  while (i + 2 < keys.length && p > keys[i+1][0]) i++;
  const a = keys[i], b = keys[i+1];
  const span = b[0] - a[0];
  const u = (p - a[0]) / span;
  const v = 1 - u;
  return (j: number) => lerp(a[j], b[j], u * u * (3 - 2 * u))
    + span * u * v * (v * tangents[i][j] - u * tangents[i+1][j]);
}

export function flight(frame: WorldFrame, aspect: number, portrait: boolean) {
  const p = MathUtils.euclideanModulo(frame.progress, 5);
  const local = p > 2.5 ? p - 5 : p;
  const intro = frame.reducedMotion ? 1 : MathUtils.clamp(frame.intro ?? 1, 0, 1);
  const seconds = frame.reducedMotion ? 0 : frame.time;
  const swing = smooth(.012,.91,intro);
  const drawing = 1 - smooth(.14,.61,intro);
  const assembly = (1 - smooth(.50,1,intro)) * smooth(.06,.49,intro);
  const open = Math.max(1 - smooth(-.475,-.015,local), assembly, .37 * smooth(.005,.408,local));
  const spread = (n: number) => frame.explosion != null
    ? MathUtils.clamp(frame.explosion,0,1)
    : smooth(.002,.247,p - n) * (1 - smooth(.284,.56,p - n));

  const plunge = smooth(2.19,2.61,p);
  const descent = smooth(2.635,3.035,p);
  const approach = smooth(.27,.88,p) * (1 - smooth(4.26,4.68,p));
  const caption = approach * (1 - plunge + descent);
  const x = portrait ? .5 : .5 + .18 * caption;
  const y = lerp(.476,.5,approach) - (portrait ? .15 : 0) * caption;
  const pass = (from: number, peak: number, to: number) =>
    smooth(from,peak,p) * (1 - smooth(peak,to,p));
  const flare = Math.max(
    .15 * pass(.12,.412,.69), .14 * pass(1.23,1.45,1.76),
    .42 * pass(2.34,2.577,2.798), .13 * pass(3.25,3.54,3.81),
    .185 * pass(4.26,4.55,4.845), drawing * .12,
  );
  const devices = smooth(2.24,2.71,p) * (1 - smooth(4.24,4.675,p));
  const key = cameraAt(p);
  const minWidth = key(portrait ? 3 : 2) / aspect;
  const height = Math.max(key(1),minWidth);
  const h = lerp(Math.max(11.62,15.45 / aspect),height,swing);
  const breathe = Math.sin(seconds * .54);
  const distance = Math.max(lerp(24,key(4),swing) + .042 * breathe, .972 * h);
  // Avoid flipping across the vertical pole as the lens passes the iris.
  const sensitivity = frame.reducedMotion ? 0 : 1 - .87 * plunge * (1 - descent);
  const elevation = lerp(.773,key(5),swing) + .041 * sensitivity * (frame.pointerY ?? 0) + .007 * breathe;
  const bearing = lerp(.752,key(6),swing) + .088 * sensitivity * (frame.pointerX ?? 0) + .033 * Math.sin(seconds * .23);
  return {
    p, local, seconds, x, y, h, distance, elevation, bearing,
    target: lerp(-.77,key(7),swing),
    intro, drawing, open, spread, plunge, descent, flare, caption, devices,
    ascent: smooth(.048,.544,p),
    returning: smooth(4.31,4.825,p),
    entry: smooth(.235,.859,p),
    handoff: smooth(1.224,1.701,p),
    transfer: smooth(3.223,3.851,p),
  };
}
