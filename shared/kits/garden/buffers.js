import { cross, norm } from '../../engine/math.js';
// Shared drawing buffers. Every flower pushes points and lines in here; the viewer uploads them to the GPU.
// `let` exports are live bindings: other files always see the current arrays after clearBuffers().
export let PTS = [], HAIR = [], FIL = [], CONN = [], surfSamples = [];
export function clearBuffers() {
  PTS = []; HAIR = []; FIL = []; CONN = []; surfSamples = [];
}

// 19 floats per vertex: position, colour, hair vector, seed, flag, then 4 palette indices and 4 weights (zeros when the colour is fixed).
export function put(arr, p, c, v, seed, flag) {
  arr.push(p[0], p[1], p[2], c[0], c[1], c[2], v[0], v[1], v[2], seed, flag);
  const w = c.w;
  if (!w) { arr.push(0, 0, 0, 0, 0, 0, 0, 0); return; }
  const e = Object.entries(w).sort((a, b) => b[1] - a[1]), top = e.slice(0, 4);
  let all = 0, kept = 0;
  for (const x of e) all += x[1];
  for (const x of top) kept += x[1];
  const k = kept > 0 ? all / kept : 0;
  for (let i = 0; i < 4; i++) arr.push(top[i] ? +top[i][0] : 0);
  for (let i = 0; i < 4; i++) arr.push(top[i] ? top[i][1] * k : 0);
}

export function frame(center, axis) {
  const Z = norm(axis);
  let X = cross([0, 1, 0], Z);
  if (Math.hypot(...X) < 1e-3) X = [1, 0, 0];
  X = norm(X);
  const Y = cross(Z, X);
  return {
    pt: p => [
      center[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
      center[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
      center[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]
    ],
    dir: p => [
      X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
      X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
      X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]
    ]
  };
}
