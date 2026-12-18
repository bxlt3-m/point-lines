// Small math helpers for the animation code.
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);   // 0 before a, 1 after b, linear between
export const sm = x => x * x * (3 - 2 * x);                         // smoothstep
