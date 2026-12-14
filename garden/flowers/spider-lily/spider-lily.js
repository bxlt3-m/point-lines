// Spider Lily: geometry builder. Colours, sizes and positions come from spider-lily.config.js.
import { LIGHT, TAU, cross, mix3, norm, rand, rnd, smooth } from '../../../shared/engine/math.js';
import { FIL, HAIR, PTS, frame, put, surfSamples } from '../../../shared/kits/garden/buffers.js';
import { addConnections, addLeaf, addStem, petalSurface } from '../../../shared/kits/garden/helpers.js';
import CFG from './spider-lily.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

export function addSpiderFloret(center, axis, L, umbelUpWorld, nPtsPerTepal = 1850) {
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const C = {
    scarlet: PAL.scarlet, crimson: PAL.crimson, maroon: PAL.maroon,
    coralRim: PAL.coralRim, rubyGlow: PAL.rubyGlow, throatGrn: PAL.throatGrn,
    filament: PAL.filament, filTip: PAL.filTip, anther: PAL.anther, pollen: PAL.pollen
  };

  for (let i = 0; i < 260; i++) {
    const t = rand(), th = rnd(0, TAU);
    const rad = (0.022 + 0.015 * t) * L;
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), -0.05 * L * (1 - t)]);
    put(PTS, p, mix3( PAL.spiderFloretGreen, C.crimson, smooth(0.32, 1.0, t)), [0, 0, 0], rand(), 0);
  }

  for (let i = 0; i < 6; i++) {
    const az = baseAz + (i * TAU) / 6 + rnd(-0.10, 0.10);
    const o = {
      L: L * rnd(0.92, 1.08), W: L * rnd(0.064, 0.076), az,
      r0: 0.014, wp1: 0.72, wp2: 0.62,
      phi0: rnd(0.76, 0.98), a1: rnd(1.30, 1.65), a2: rnd(0.75, 1.25),
      tw: rnd(-0.55, 0.55), bend: rnd(-0.15, 0.15), k: -rnd(0.28, 0.42),
      ruf: rnd(0.28, 0.42), fr: rnd(28, 42), ph: rnd(0, TAU), keel: 0.15
    };
    const S = petalSurface(o);
    for (let j = 0; j < nPtsPerTepal; j++) {
      const u = Math.pow(rand(), 0.88), v = rnd(-1, 1), av = Math.abs(v);
      const P = S.pos(u, v), e = 0.0032;
      const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      const ruffleCrest = 0.5 + 0.5 * Math.sin(u * o.fr + o.ph + v * 1.55);
      let c = mix3(C.crimson, C.scarlet, 0.30 + 0.62 * smooth(0.10, 0.85, u));
      if (av < 0.24) c = mix3(c, C.rubyGlow, 0.56 * (1.0 - av / 0.24));
      c = mix3(c, C.maroon, (1.0 - ruffleCrest) * smooth(0.28, 0.96, av) * 0.68);
      const crestMask = smooth(0.58, 1.0, av) * (0.42 + 0.58 * ruffleCrest);
      c = mix3(c, C.coralRim, Math.max(crestMask, smooth(0.84, 1.0, u) * 0.52) * 0.74);
      c = mix3(c, C.throatGrn, (1.0 - smooth(0.0, 0.14, u)) * 0.72);

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.42 + 0.78 * diff) * (0.64 + 0.36 * smooth(0.0, 0.20, u)) * (0.86 + 0.28 * rand());
      if (crestMask > 0.45 && rand() < 0.11) sh *= 1.58;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
      if (j % 18 === 0) surfSamples.push(W);
    }
    for (let j = 0; j < 150; j++) {
      const u = 0.06 + 0.94 * Math.pow(rand(), 0.80), v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.35);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.46, 0.46), d[1] + rnd(-0.46, 0.46), d[2] + rnd(-0.46, 0.46)]);
      const W = fr.pt(P), V = fr.dir(d).map(x => x * o.L * rnd(0.03, 0.08));
      const seed = rand();
      put(HAIR, W, PAL.spiderFloretRed, V, seed, 0);
      put(HAIR, W, PAL.spiderFloretWhite, V, seed, 1);
    }
  }

  const sb = rnd(0, TAU);
  const worldSky = norm([umbelUpWorld[0] * 0.25, 0.96, umbelUpWorld[2] * 0.25 + 0.12]);
  const eX = fr.dir([1, 0, 0]), eY = fr.dir([0, 1, 0]), eZ = fr.dir([0, 0, 1]);
  const upLocal = norm([
    worldSky[0] * eX[0] + worldSky[1] * eX[1] + worldSky[2] * eX[2],
    worldSky[0] * eY[0] + worldSky[1] * eY[1] + worldSky[2] * eY[2],
    worldSky[0] * eZ[0] + worldSky[1] * eZ[1] + worldSky[2] * eZ[2]
  ]);
  for (let i = 0; i < 7; i++) {
    const isStyle = i === 6;
    const a = isStyle ? rnd(0, TAU) : sb + (i * TAU) / 6 + rnd(-0.14, 0.14);
    const len = L * (isStyle ? rnd(2.5, 2.8) : rnd(2.1, 2.6));
    const spread = isStyle ? rnd(0.24, 0.34) : rnd(0.38, 0.54);
    const upLift = isStyle ? rnd(0.56, 0.70) : rnd(0.42, 0.62);
    const ca = Math.cos(a), sa = Math.sin(a);
    const at = t => {
      const r = spread * len * Math.pow(t, 1.08);
      const z = len * (0.68 * t - 0.28 * t * t);
      const lift = upLift * len * Math.pow(t, 1.95);
      return [ca * r + upLocal[0] * lift, sa * r + upLocal[1] * lift, z + upLocal[2] * lift];
    };
    const filSeed = rand();
    for (let s = 0; s < 22; s++) {
      const t0 = s / 22, t1 = (s + 1) / 22;
      const c0 = mix3(C.crimson, C.filament, smooth(0.0, 0.45, t0));
      const c1 = mix3(c0, C.filTip, smooth(0.55, 1.0, t1));
      put(FIL, fr.pt(at(t0)), t0 > 0.92 ? mix3(c0, C.anther, (t0 - 0.92) / 0.08) : c0, [0, 0, 0], filSeed, t0 * 0.25);
      put(FIL, fr.pt(at(t1)), t1 > 0.92 ? mix3(c1, C.anther, (t1 - 0.92) / 0.08) : c1, [0, 0, 0], filSeed, t1 * 0.25);
    }
    for (let k = 0; k < 340; k++) {
      const t = Math.pow(rand(), 0.94), p = at(t), j = 0.0034 * L * (1 - 0.3 * t);
      const c = mix3(mix3(C.crimson, C.filament, smooth(0, 0.45, t)), C.filTip, smooth(0.65, 1, t));
      put(PTS, fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]), c, [0, 0, 0], rand(), 0);
    }
    const tip = at(1), tPrev = at(0.95);
    const tangent = norm([tip[0] - tPrev[0], tip[1] - tPrev[1], tip[2] - tPrev[2]]);
    const side = norm(cross(tangent, [ca, sa, 0.25])), ortho = cross(tangent, side);
    if (!isStyle) {
      const halfArc = 0.056 * L;
      for (let k = 0; k < 260; k++) {
        const s = rnd(-1, 1), th = rnd(0, TAU);
        const rad = 0.014 * L * Math.sqrt(Math.max(0.05, 1 - 0.78 * s * s));
        const curveBack = -0.020 * L * s * s;
        const ap = [
          tip[0] + side[0] * s * halfArc + tangent[0] * curveBack + (ortho[0] * Math.cos(th) + tangent[0] * Math.sin(th)) * rad,
          tip[1] + side[1] * s * halfArc + tangent[1] * curveBack + (ortho[1] * Math.cos(th) + tangent[1] * Math.sin(th)) * rad,
          tip[2] + side[2] * s * halfArc + tangent[2] * curveBack + (ortho[2] * Math.cos(th) + tangent[2] * Math.sin(th)) * rad
        ];
        put(PTS, fr.pt(ap), rand() < 0.48 ? C.pollen : C.anther, [0, 0, 0], rand(), 0);
      }
    }
  }
}

export function addSpiderUmbel(center, normalAxis, opts = {}) {
  const nFlorets = opts.count || 7, L = opts.L || 0.64, pedLen = opts.pedicel || 0.17;
  const tiltForward = opts.forward || 0.22;
  const fr = frame(center, normalAxis), startAz = rnd(0, TAU);
  for (let i = 0; i < 900; i++) {
    const s = rand(), th = rnd(0, TAU);
    const rad = 0.054 * Math.sin(Math.PI * Math.pow(s, 0.75)) + 0.012;
    put(PTS, fr.pt([rad * Math.cos(th), rad * Math.sin(th), (s - 0.4) * 0.09]), mix3( PAL.spiderUmbelDeepGreen, PAL.spiderFloretGreen, rand()), [0, 0, 0], rand(), 0);
  }
  for (let i = 0; i < nFlorets; i++) {
    const az = startAz + (i * TAU) / nFlorets + rnd(-0.12, 0.12);
    const ca = Math.cos(az), sa = Math.sin(az);
    const pedDirLocal = norm([ca * rnd(0.84, 0.98), sa * rnd(0.84, 0.98), tiltForward + rnd(-0.12, 0.14)]);
    const fcLocal = [pedDirLocal[0] * pedLen, pedDirLocal[1] * pedLen, pedDirLocal[2] * pedLen];
    const fcWorld = fr.pt(fcLocal);
    const faWorld = fr.dir(norm([pedDirLocal[0] * 0.95, pedDirLocal[1] * 0.95, pedDirLocal[2] + 0.18]));
    addStem(center, fr.pt([fcLocal[0] * 0.5, fcLocal[1] * 0.5, fcLocal[2] * 0.5 - 0.015]), fcWorld, 0.012, 420, PAL.stemDark, PAL.stemLight);
    addSpiderFloret(fcWorld, faWorld, L * rnd(0.92, 1.08), norm(normalAxis), opts.ptsPerTepal || 1750);
  }
}

export function buildSpiderLilyScene() {
  const root = LAY.root;
  const umbels = LAY.umbels;
  for (const u of umbels) {
    const ctrl = [u.c[0] * 0.56, (u.c[1] + root[1]) * 0.52 - 0.15, u.c[2] * 0.55 - 0.08];
    addStem(u.c, ctrl, root, 0.025, 3400, PAL.stemDark, PAL.stemLight);
    addSpiderUmbel(u.c, u.a, u);
  }
  addLeaf([0.00, -2.50, -0.16], [-0.46, 0.85, 0.26], 2.8, 0.98, 0.06, PAL.leafDark, PAL.leafLight, 2200);
  addLeaf([0.08, -2.53, -0.14], [0.48, 0.84, 0.24], 0.3, 0.92, 0.06, PAL.leafDark, PAL.leafLight, 2200);
  addConnections( CFG.threads.count, PAL.threadTint);
}
export { buildSpiderLilyScene as build };
export const key = 'spider';
export { default as config } from './spider-lily.config.js';
