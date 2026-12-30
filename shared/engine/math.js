// Deterministic random numbers and the small vector helpers every flower uses.
export const TAU = Math.PI * 2;
let _s = 20261110;
export function seedRng(s = 20261110) { _s = s >>> 0; }
export function rand() { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; }
export const rnd = (a, b) => a + rand() * (b - a);
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// Colours can carry `.w` (weights per palette entry) so the shader can rebuild them from the live palette.
export const mix3 = (a, b, t) => {
  const c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  if (a.w && b.w) { const w = {}; for (const k in a.w) w[k] = a.w[k] * (1 - t); for (const k in b.w) w[k] = (w[k] || 0) + b.w[k] * t; c.w = w; }
  return c;
};
export const scale3 = (c, s) => {
  // Tagged colours stay unclamped so recolouring is exact; the shader clamps. Plain colours are clamped here as before.
  if (c.w) { const w = {}; for (const k in c.w) w[k] = c.w[k] * s; const o = [c[0] * s, c[1] * s, c[2] * s]; o.w = w; return o; }
  return [Math.min(1, c[0] * s), Math.min(1, c[1] * s), Math.min(1, c[2] * s)];
};
export const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const LIGHT = norm([-0.35, 0.55, 0.78]);
