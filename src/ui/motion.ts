// The world repeats at 5. Keep the camera and the surrounding type on the same clock.
export const CYCLE = 5;
export const INTRO_SECONDS = 4.8;
export const OPEN_OFFSET = 0.255;
export const wrap = (x: number) => ((x % CYCLE) + CYCLE) % CYCLE;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function curve(from: number, to: number, x: number) {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function position(progress: number) {
  const nearest = Math.round(progress);
  const chapter = nearest % CYCLE;
  const delta = progress - nearest;
  const magnitude = Math.abs(delta);
  return {
    chapter,
    delta,
    opacity: chapter
      ? 1 - curve(delta > 0 ? 0.28 : 0.19, 0.39, magnitude)
      : 1 - curve(0.08, 0.32, magnitude),
    expanded: chapter > 0 && delta >= 0.115,
  };
}
