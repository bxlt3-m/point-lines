// Deterministic random numbers and the small vector helpers every flower uses.
export const TAU = Math.PI * 2;
let _s = 20261110;
export function seedRng(s = 20261110) { _s = s >>> 0; }
export function rand() { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; }
export const rnd = (a, b) => a + rand() * (b - a);
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const LIGHT = norm([-0.35, 0.55, 0.78]);
