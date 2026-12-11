/** A damped spring: `x` chases `to`. */
export type Spring = { x: number; v: number; to: number; k: number; c: number };

export const spring = (x: number, k: number, c: number): Spring => ({
  x,
  v: 0,
  to: x,
  k,
  c,
});

/** Moves the spring on by `dt` seconds. False once it is at rest, so the scene can stop drawing. */
export function step(s: Spring, dt: number) {
  s.v += ((s.to - s.x) * s.k - s.v * s.c) * dt;
  s.x += s.v * dt;
  return Math.abs(s.v) > 0.002 || Math.abs(s.to - s.x) > 0.002;
}

/** Seconds a dropped piece spends in the air. */
export const FALL = 0.4;

/** A dropped piece `t` seconds in: it falls stretched, then squashes and wobbles to rest. */
export function landing(t: number) {
  if (t < FALL) {
    const k = t / FALL;
    return { lift: 8 * (1 - k * k), stretch: 1 + 0.12 * k, moving: true };
  }
  const u = t - FALL;
  if (u >= 1.1) return { lift: 0, stretch: 1, moving: false };
  return {
    lift: 0,
    stretch: 1 - 0.2 * Math.exp(-7 * u) * Math.cos(21 * u),
    moving: true,
  };
}
