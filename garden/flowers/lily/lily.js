// Lily: geometry builder. Colours, sizes and positions come from lily.config.js.
import { LIGHT, TAU, cross, mix3, norm, rand, rnd, smooth } from '../../../shared/engine/math.js';
import { HAIR, PTS, frame, put, surfSamples } from '../../../shared/kits/garden/buffers.js';
import { addConnections, addLeaf, addStem, petalSurface } from '../../../shared/kits/garden/helpers.js';
import CFG from './lily.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

export function addLilyPetal(fr, o, mode, nPts, nHair) {
  const C = {
    crimson: PAL.crimson, pink: PAL.pink, pale: PAL.pale, deep: PAL.deep,
    nectar: PAL.nectar, backPink: PAL.backPink, backGreen: PAL.backGreen,
    wiltY: PAL.wiltY, wiltP: PAL.wiltP
  };
  const S = petalSurface(o);
  const spots = [];
  for (let i = 0; i < (mode === 'lily' ? 105 : 40); i++) {
    spots.push([0.07 + 0.62 * Math.pow(rand(), 1.25), rnd(-0.8, 0.8), rnd(0.004, 0.011) * o.L]);
  }
  for (let i = 0; i < nPts; i++) {
    const u = Math.pow(rand(), 0.85), v = rnd(-1, 1), av = Math.abs(v);
    const P = S.pos(u, v), e = 0.004;
    const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
    let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
    const ni = S.inner(u);
    if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
    let n = fr.dir(nl);
    const W = fr.pt(P);
    const front = n[2] > 0;
    if (!front) n = [-n[0], -n[1], -n[2]];
    let c;
    if (mode === 'wilt') {
      c = mix3(C.wiltY, C.wiltP, smooth(0.25, 0.9, av) * 0.8 + 0.15 * Math.sin(u * 9 + v * 3));
      c = mix3(c, C.pale, smooth(0.86, 1, av) * 0.8);
    } else if (front) {
      c = mix3(C.crimson, C.pink, smooth(0.3, 0.85, av));
      if (av < 0.12 && u > 0.25) c = mix3(c, C.deep, 0.35 * (1 - av / 0.12));
      c = mix3(c, C.pale, Math.max(smooth(0.8, 1.0, av), smooth(0.86, 1, u) * 0.6));
      const nect = (1 - smooth(0.12, 0.5, u)) * (1 - smooth(0.08, 0.3 + 0.2 * (1 - u), av));
      c = mix3(c, C.nectar, nect);
    } else {
      c = mix3(C.backPink, C.backGreen, (1 - smooth(0.0, 0.35, av)) * 0.75);
      c = mix3(c, C.pale, smooth(0.8, 1, av) * 0.7);
    }
    if (front || mode === 'wilt') {
      const w = S.width(u);
      for (let s = 0; s < spots.length; s++) {
        const sp = spots[s], du = (u - sp[0]) * o.L, dv = (v - sp[1]) * w;
        if (du * du * 0.5 + dv * dv < sp[2] * sp[2]) { c = mix3(c, C.deep, mode === 'lily' ? 0.9 : 0.5); break; }
      }
    }
    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    let sh = (0.36 + 0.8 * diff) * (0.55 + 0.45 * smooth(0, 0.3, u)) * (0.84 + 0.3 * rand());
    if (rand() < 0.04) sh *= 1.5;
    c = [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)];
    put(PTS, W, c, [0, 0, 0], rand(), 0);
    if (i % 15 === 0) surfSamples.push(W);
  }
  for (let i = 0; i < nHair; i++) {
    const u = 0.06 + 0.94 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-0.45, 0.45), d[1] + rnd(-0.45, 0.45), d[2] + rnd(-0.45, 0.45)]);
    const len = o.L * rnd(0.025, 0.072) * (rand() < 0.08 ? 2.1 : 1);
    const W = fr.pt(P), V = fr.dir(d).map(x => x * len);
    const base = mode === 'wilt' ? PAL.lilyPetalPaleYellow : PAL.lilyPetalPalePink;
    const seed = rand();
    put(HAIR, W, base, V, seed, 0);
    put(HAIR, W, PAL.lilyPetalWhite, V, seed, 1);
  }
}

export function addLily(center, axis, L, opts = {}) {
  const fr = frame(center, axis), base = rnd(0, TAU), droop = !!opts.wilt;
  const n = opts.n || 11500;
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) {
    const az = base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.12, 0.12);
    const o = {
      L: L * rnd(0.9, 1.06), W: L * (k ? rnd(0.2, 0.235) : rnd(0.15, 0.18)), az,
      phi0: droop ? rnd(0.05, 0.25) : rnd(0.7, 0.9),
      a1: droop ? rnd(0.3, 0.7) : rnd(0.9, 1.25),
      a2: droop ? rnd(0.2, 1.2) : rnd(1.2, 2.3),
      tw: rnd(-1.0, 1.0), bend: rnd(-0.18, 0.18), k: rnd(0.22, 0.4),
      ruf: rnd(0.16, 0.3), fr: rnd(16, 26), ph: rnd(0, TAU)
    };
    addLilyPetal(fr, o, droop ? 'wilt' : 'lily', k ? n : (n * 0.8) | 0, droop ? 320 : 540);
  }
  if (!droop) {
    const sb = rnd(0, TAU);
    for (let i = 0; i < 7; i++) {
      const pist = i === 6, a = pist ? rnd(0, TAU) : sb + (i * TAU) / 6 + rnd(-0.25, 0.25);
      const len = L * (pist ? 0.78 : rnd(0.55, 0.68)), spread = pist ? 0.12 : rnd(0.28, 0.42);
      const ca = Math.cos(a), sa = Math.sin(a);
      const at = t => { const r = spread * len * t * t, z = len * t * (1 - 0.15 * t); return [ca * r, sa * r, z]; };
      for (let k = 0; k < 420; k++) {
        const t = rand(), p = at(t), j = 0.007 * L;
        const c = pist ? PAL.lilyLime : mix3( PAL.lilyYellow, PAL.lilyYellow2, t);
        const sh = rnd(0.7, 1.15);
        put(PTS, fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]), c.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
      }
      const tip = at(1), t0 = at(0.96), ax = norm([tip[0] - t0[0], tip[1] - t0[1], tip[2] - t0[2]]);
      const side = norm(cross(ax, [ca, sa, 0.3]));
      for (let k = 0; k < (pist ? 140 : 340); k++) {
        const s = rnd(-1, 1), th = rnd(0, TAU), rr = (pist ? 0.022 : 0.02) * L * Math.sqrt(1 - s * s);
        const along = pist ? ax : side, o2 = cross(along, pist ? side : ax), hl = (pist ? 0.02 : 0.075) * L;
        const p = [0, 1, 2].map(q => tip[q] + along[q] * s * hl + (o2[q] * Math.cos(th) + (pist ? side[q] : ax[q]) * Math.sin(th)) * rr);
        const c = pist ? PAL.lilyLime2 : mix3( PAL.lilyOrange, PAL.lilyOrange2, rand());
        put(PTS, fr.pt(p), c, [0, 0, 0], rand(), 0);
      }
    }
  }
}

export function addLilyBud(center, axis, L) {
  const fr = frame(center, axis);
  for (let i = 0; i < 7200; i++) {
    const s = rand(), th = rnd(0, TAU), rib = Math.cos(3 * th);
    const rad = 0.17 * L * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.72)), 0.8) * (1 + 0.1 * rib);
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
    let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.25 - s * 0.5]));
    if (n[2] < 0) n = n.map(x => -x);
    let c = mix3( PAL.lilyBudLime, PAL.lilyBudYellow, smooth(0.05, 0.55, s));
    if (rib < -0.75) c = mix3(c, PAL.lilyBudDeepLime, 0.6);
    const sh = (0.3 + 0.8 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])) * rnd(0.85, 1.15);
    put(PTS, p, c.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
    if (i % 15 === 0) surfSamples.push(p);
    if (i % 24 === 0) {
      const d = fr.dir(norm([Math.cos(th) + rnd(-0.4, 0.4), Math.sin(th) + rnd(-0.4, 0.4), rnd(-0.3, 0.5)])).map(x => x * L * rnd(0.02, 0.05));
      const seed = rand();
      put(HAIR, p, PAL.lilyBudYellow2, d, seed, 0);
      put(HAIR, p, PAL.lilyBudWhite, d, seed, 1);
    }
  }
}

export function buildLilyScene() {
  const root = LAY.root;
  const F = LAY.F;
  const wilt = LAY.wilt;
  const bud = LAY.bud;
  for (const f of [...F, wilt, bud]) {
    const ax = norm(f.a), back = [f.c[0] - ax[0] * 0.7, f.c[1] - ax[1] * 0.7 - 0.3, f.c[2] - ax[2] * 0.7];
    addStem(f.c, back, root, 0.032, 3600, PAL.stemDark, PAL.stemLight);
  }
  addLeaf([0.05, 0.75, -0.3], [0.2, 0.9, 0.3], 0.3, 0.9, 0.14, PAL.leafDark, PAL.leafLight);
  addLeaf([0.1, -0.2, -0.3], [-0.1, 0.9, 0.3], 2.6, 0.85, 0.14, PAL.leafDark, PAL.leafLight);
  addLeaf([0.2, -0.5, -0.35], [0.5, 0.7, 0.3], 0.0, 0.95, 0.14, PAL.leafDark, PAL.leafLight);
  addLeaf([0.1, -1.4, -0.3], [-0.5, 0.6, 0.4], 3.3, 0.8, 0.14, PAL.leafDark, PAL.leafLight);
  addLeaf([0.55, 0.9, -0.4], [0.6, 0.6, 0.2], 0.4, 0.7, 0.14, PAL.leafDark, PAL.leafLight);
  addLilyBud(bud.c, bud.a, bud.L);
  addLily(wilt.c, wilt.a, wilt.L, { wilt: true, n: 7500 });
  for (const f of F) addLily(f.c, f.a, f.L, { n: 11500 });
  addConnections( CFG.threads.count, PAL.threadTint);
}
export { buildLilyScene as build };
export const key = 'lily';
export { default as config } from './lily.config.js';
