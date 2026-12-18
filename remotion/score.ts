import { clamp, curve, INTRO_SECONDS, OPEN_OFFSET } from "../src/ui/motion";

export const FPS = 30;
export const DURATION = 48;

// All cuts and the camera position depend only on the requested frame. Rendering
// an isolated frame or scrubbing backwards does not accumulate wheel motion.
const marks = [
  [0, 0], [6.6, 0],
  [9.2, 1], [10.1, 1], [12.3, 1 + OPEN_OFFSET], [13.9, 1 + OPEN_OFFSET],
  [16.7, 2], [17.5, 2], [19.9, 2 + OPEN_OFFSET], [21.4, 2 + OPEN_OFFSET],
  [24.1, 3], [24.9, 3], [27.1, 3 + OPEN_OFFSET], [31.5, 3 + OPEN_OFFSET],
  [34.3, 4], [35.1, 4], [37.4, 4 + OPEN_OFFSET], [41.9, 4 + OPEN_OFFSET],
  [45.5, 5], [DURATION, 5],
] as const;

export function score(time: number) {
  const segment = marks.findIndex(([at]) => at > time);
  const [from, a] = marks[segment - 1] ?? marks[marks.length - 1];
  const [to, b] = marks[segment] ?? [DURATION + 1, 5];
  const progress = a + (b - a) * curve(from, to, time);
  const intro = clamp(time / INTRO_SECONDS);
  const insertTime = time - (time < 34 ? 28.3 : 38.7);
  const insertOpacity = curve(0, 0.38, insertTime) * (1 - curve(2.97, 3.3, insertTime));
  return { progress, intro, insertTime, insertOpacity };
}
