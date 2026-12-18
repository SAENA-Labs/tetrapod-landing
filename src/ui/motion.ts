// The world repeats at 5. Keep the camera and the surrounding type on the same clock.
export const CYCLE = 5;
export const INTRO_SECONDS = 4.8;
export const OPEN_OFFSET = 0.255;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function curve(from: number, to: number, x: number) {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

// Exact critically damped response, with velocity retained as the user
// reverses direction. Rates are in seconds, independent of refresh rate.
export function follower(initial = 0) {
  let value = initial;
  let speed = 0;
  function reset(target: number) {
    value = target;
    speed = 0;
    return value;
  }
  function follow(target: number, seconds: number, rate: number) {
    const error = value - target;
    const c = speed + error * rate;
    const decay = Math.exp(-rate * seconds);
    value = target + (error + c * seconds) * decay;
    speed = (speed - rate * c * seconds) * decay;
    if (Math.abs(value - target) < .00006 && Math.abs(speed) < .001) return reset(target);
    return value;
  }
  return { reset, follow, get value() { return value; } };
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
