import { cross, norm } from '../../engine/math.js';
// Shared drawing buffers for the butterfly-lily renderer. The lily and the butterflies push points in here; the viewer uploads them to the GPU.
export const PTS = [], HAIR = [], CONN = [], POLLEN = [];
export const surfSamples = [];
export const landingSpots = []; // 3D perches on petal rims & anthers for butterflies
export const LIGHT = norm([-0.32, 0.58, 0.75]);

export function put(arr, p, c, v, seed, flag) {
  arr.push(p[0], p[1], p[2], c[0], c[1], c[2], v[0], v[1], v[2], seed, flag);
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
    ],
    Z
  };
}
