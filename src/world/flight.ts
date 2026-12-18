import { MathUtils } from "three";
import { lerp, smooth } from "./kit";

export interface WorldFrame {
  /** 0 and 5 are the same frame. Product stops are 1, 2, 3 and 4. */
  progress: number;
  /** Absolute seconds are passed in by either the page or the composition. */
  time: number;
  intro?: number;
  pointerX?: number;
  pointerY?: number;
  reducedMotion?: boolean;
  explosion?: number;
}

const clamp = (x: number) => MathUtils.clamp(x, 0, 1);

/**
 * One continuous move, including backwards seeks. The chapter landmarks
 * reflect the observed sequence. The camera values and easing are original.
 */
export function flight(frame: WorldFrame, aspect: number, portrait: boolean) {
  const p = MathUtils.euclideanModulo(frame.progress, 5);
  const local = p > 4 ? p - 5 : p;
  const intro = frame.reducedMotion ? 1 : clamp(frame.intro ?? 1);
  const seconds = frame.reducedMotion ? 0 : frame.time;
  const cursorX = frame.reducedMotion ? 0 : frame.pointerX ?? 0;
  const cursorY = frame.reducedMotion ? 0 : frame.pointerY ?? 0;
  const swing = smooth(.065, .67, intro);
  const drawing = 1 - smooth(.11, .56, intro);
  const assembly = 1 - smooth(.59, 1, intro);
  const reentry = 1 - smooth(-.355, -.05, local);
  const exit = smooth(.015, .398, local);
  const open = Math.max(reentry, assembly * smooth(.18, .52, intro), exit * .56);
  const spread = (n: number) => {
    if (frame.explosion != null) return clamp(frame.explosion);
    return smooth(.008, .234, p - n) * (1 - smooth(.285, .479, p - n));
  };

  // Centre the aperture during the plunge. Rest positions leave room for
  // type on the left or, in portrait, along the lower edge of the frame.
  const plunge = smooth(2.288, 2.59, p);
  const descent = smooth(2.678, 2.988, p);
  const approach = smooth(.334, .811, p) * (1 - smooth(4.281, 4.596, p));
  const caption = approach * (1 - plunge + descent);
  const x = portrait ? .5 : .5 + .18 * caption;
  const y = lerp(.476, .5, approach) - (portrait ? .15 : 0) * caption;

  const pass = (from: number, peak: number, to: number) =>
    smooth(from, peak, p) * (1 - smooth(peak, to, p));
  const rising = pass(.12,.362,.59);
  const turn = pass(1.274,1.447,1.633);
  const iris = pass(2.41,2.604,2.747);
  const transfer = pass(3.275,3.54,3.747);
  const landing = pass(4.276,4.538,4.798);
  const flare = Math.max(.24 * rising, .31 * turn, iris, .23 * transfer, .31 * landing, drawing * .14);

  // h is the visible height at the focal plane. Compose by width on
  // narrower screens without changing the perspective of a close approach.
  const cover = (h: number, w: number, phone: number) => Math.max(h, (portrait ? phone : w) / aspect);
  const landSpan = cover(6.28, 9.7, 5.32);
  const surveySpan = Math.max(11.62, 15.45 / aspect);
  let h = lerp(surveySpan, landSpan, swing);
  let distance = lerp(24, 10.52, swing);
  let elevation = lerp(.773, .138, swing);
  let bearing = lerp(.752, .239, swing);
  let target = lerp(-.77, .154, swing);
  const devices = smooth(2.28, 2.57, p) * (1 - smooth(4.309, 4.626, p));

  if (local < .54) {
    h += exit * 2.22 + reentry * .58 + open * .42;
    distance += exit * 3.8 + reentry * .82;
    bearing += exit * .88 - reentry * .94;
    elevation += .067 * (exit + reentry);
  }
  // Walk the camera settings between the physical spaces while their
  // contents pass each other along the camera's own vertical axis.
  function key(weight: number, height: number, eye: number, tilt: number, azimuth: number) {
    h = lerp(h, height, weight);
    distance = lerp(distance, eye, weight);
    elevation = lerp(elevation, tilt, weight);
    bearing = lerp(bearing, azimuth, weight);
    target = lerp(target, 0, weight);
  }
  const home = { h, distance, elevation, bearing, target };
  key(smooth(.25,.539,p),
    cover(6.29, 10.78, 6.96) + .38 * spread(1), 10.25, .124,
    .39 - .495 * smooth(.502,1.277,p));
  key(smooth(1.284,1.647,p),
    cover(6.25, 9.92, 5.88) + .49 * spread(2), 10.42,
    .17 + .326 * smooth(1.598,1.984,p) - .167 * spread(2), -.21 + .355 * smooth(1.56,2.22,p));
  key(plunge, cover(6.2, 6.3, 4.57), 9.65, 1.548, -.31);
  key(smooth(2.552,2.72,p),
    lerp(11.54, cover(7.32,12.18,7.91) + .56 * spread(3), descent),
    lerp(14.33,12.43,descent), lerp(1.537, .334, descent) - .134 * spread(3),
    lerp(-.31,-.386,descent) + .126 * spread(3));
  key(smooth(3.287,3.812,p),
    cover(6.46,11.06,7.35) + .489 * spread(4), 12.92, .196 - .095 * spread(4),
    -.386 + .038 * smooth(3.812,4.28,p) + .638 * spread(4));

  // The return uses the same lens and bearing as the first frame.
  const returnWeight = smooth(4.299,4.611,p);
  key(returnWeight, home.h, home.distance, home.elevation, home.bearing);
  target = lerp(target, home.target, returnWeight);
  const breathe = frame.reducedMotion ? 0 : Math.sin(seconds * .54);
  const orbit = frame.reducedMotion ? 0 : Math.sin(seconds * .23) * .039;
  bearing += .104 * cursorX + orbit;
  elevation = Math.min(1.556, elevation + .048 * cursorY + .008 * breathe);
  distance += .042 * breathe;
  // Add just enough working distance for a narrow sensor, maintaining a
  // moderately wide field of view even at a portrait aspect ratio.
  distance = Math.max(distance, .972 * h);

  return {
    p, local, seconds, x, y, h, distance, elevation, bearing, target,
    intro, drawing, open, spread, plunge, descent, flare, caption, devices,
    ascent: smooth(.145,.418,p),
    returning: smooth(4.363,4.692,p),
    entry: smooth(.321,.717,p),
    handoff: smooth(1.274,1.562,p),
    transfer: smooth(3.274,3.721,p),
  };
}

