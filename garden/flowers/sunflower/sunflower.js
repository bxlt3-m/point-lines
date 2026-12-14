// Sunflower: geometry builder. Colours, sizes and positions come from sunflower.config.js.
import { LIGHT, TAU, cross, mix3, norm, rand, rnd, smooth } from '../../../shared/engine/math.js';
import { HAIR, PTS, frame, put, surfSamples } from '../../../shared/kits/garden/buffers.js';
import { addConnections, addLeaf, addStem, petalSurface } from '../../../shared/kits/garden/helpers.js';
import CFG from './sunflower.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

export function addSunflower(center, axis, L, opts = {}) {
  const fr = frame(center, axis);
  const discR = L * 0.46;
  const nRay = opts.rays || 28;
  const baseAz = rnd(0, TAU);
  const golden = 2.3999632;

  for (let b = 0; b < 18; b++) {
    const baz = baseAz + (b * TAU) / 18 + rnd(-0.08, 0.08);
    addLeaf(fr.pt([Math.cos(baz) * discR * 0.85, Math.sin(baz) * discR * 0.85, -0.04 * L]), fr.dir([0, 0, -0.25]), baz, L * 0.48, 0.24, PAL.leafDark, PAL.leafLight, 520);
  }

  const nDiscPts = 14500;
  for (let i = 0; i < nDiscPts; i++) {
    const idx = rand() * 900;
    const t = Math.sqrt(idx / 900);
    const th = idx * golden + rnd(-0.18, 0.18);
    const r = discR * t;
    const domeZ = (0.14 * (1 - 0.72 * t * t) + 0.025 * Math.sin(t * 58.0)) * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), domeZ]);

    let c;
    if (t < 0.56) {
      const cell = 0.5 + 0.5 * Math.cos(t * 72.0);
      c = mix3( PAL.sunflowerBlack, PAL.sunflowerDeepOrange, cell * 0.75 + 0.25 * rand());
    } else if (t < 0.84) {
      c = mix3( PAL.sunflowerOrange, PAL.sunflowerOrange2, smooth(0.56, 0.80, t));
    } else {
      c = mix3( PAL.sunflowerOrange3, PAL.sunflowerYellow, rand());
    }
    const sh = rnd(0.82, 1.22);
    put(PTS, p, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
    if (i % 24 === 0) surfSamples.push(p);
  }

  for (let k = 0; k < nRay; k++) {
    const layer = k % 2;
    const az = baseAz + (k * TAU) / nRay + rnd(-0.04, 0.04);
    const pL = L * (layer ? rnd(0.68, 0.78) : rnd(0.74, 0.84));
    const o = {
      L: pL,
      W: pL * rnd(0.17, 0.21),
      az,
      r0: (discR * 0.92) / pL,
      wp1: 0.74,
      wp2: 0.68,
      phi0: (layer ? 1.38 : 1.52) + rnd(-0.06, 0.06),
      a1: rnd(0.12, 0.32),
      a2: rnd(-0.18, 0.25),
      tw: rnd(-0.24, 0.24),
      bend: rnd(-0.08, 0.08),
      k: rnd(0.14, 0.26),
      ruf: rnd(0.06, 0.12),
      fr: rnd(14, 22),
      ph: rnd(0, TAU),
      keel: 0.08
    };
    const S = petalSurface(o);
    for (let i = 0; i < 1450; i++) {
      const u = Math.pow(rand(), 0.86), v = rnd(-1, 1), av = Math.abs(v);
      const P = S.pos(u, v), e = 0.004;
      const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      let c = mix3( PAL.sunflowerOrange4, PAL.sunflowerYellow2, smooth(0.06, 0.72, u));
      c = mix3(c, PAL.sunflowerYellow3, Math.max(smooth(0.75, 1.0, u), smooth(0.82, 1.0, av) * 0.5) * 0.65);
      const rib = 0.5 + 0.5 * Math.cos(v * 18.0);
      c = mix3(c, PAL.sunflowerOrange5, (1.0 - rib) * 0.22);

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.44 + 0.76 * diff) * (0.68 + 0.32 * smooth(0, 0.25, u)) * (0.86 + 0.28 * rand());
      if (rand() < 0.05) sh *= 1.42;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
      if (i % 20 === 0) surfSamples.push(W);
    }
    for (let i = 0; i < 75; i++) {
      const u = 0.10 + 0.90 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03), v * 1.25);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P), V = fr.dir(d).map(x => x * pL * rnd(0.025, 0.065));
      const seed = rand();
      put(HAIR, W, PAL.sunflowerYellow4, V, seed, 0);
      put(HAIR, W, PAL.sunflowerPaleYellow, V, seed, 1);
    }
  }
}

export function buildSunflowerScene() {
  const root = LAY.root;
  const blooms = LAY.blooms;
  for (const b of blooms) {
    const ax = norm(b.a);
    const ctrl = [b.c[0] - ax[0] * 0.65, b.c[1] - ax[1] * 0.65 - 0.35, b.c[2] - ax[2] * 0.65 - 0.15];
    addStem(b.c, ctrl, root, 0.038, 3800, PAL.stemDark, PAL.stemLight);
    addSunflower(b.c, b.a, b.L, b);
  }
  addLeaf([-0.10, -1.25, -0.22], [-0.55, 0.68, 0.48], 3.0, 1.05, 0.34, PAL.leafDark2, PAL.leafLight2, 4600);
  addLeaf([0.14, -1.15, -0.20], [0.55, 0.68, 0.48], 0.1, 1.02, 0.34, PAL.leafDark2, PAL.leafLight2, 4600);
  addLeaf([0.02, -1.72, -0.16], [0.05, 0.78, 0.62], 1.6, 0.92, 0.32, PAL.leafDark2, PAL.leafLight2, 4000);
  addConnections( CFG.threads.count, PAL.threadTint);
}
export { buildSunflowerScene as build };
export const key = 'sunflower';
export { default as config } from './sunflower.config.js';
