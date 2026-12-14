// Hydrangea: geometry builder. Colours, sizes and positions come from hydrangea.config.js.
import { LIGHT, TAU, cross, mix3, norm, rand, rnd, smooth } from '../../../shared/engine/math.js';
import { HAIR, PTS, frame, put, surfSamples } from '../../../shared/kits/garden/buffers.js';
import { addConnections, addLeaf, addStem, petalSurface } from '../../../shared/kits/garden/helpers.js';
import CFG from './hydrangea.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

export function addHydrangeaFloret(center, axis, L, palette) {
  const fr = frame(center, axis);
  const baseAz = rnd(0, TAU);
  const tilt = rnd(-0.18, 0.18);

  for (let i = 0; i < 120; i++) {
    const th = rnd(0, TAU), r = 0.06 * L * Math.sqrt(rand()), z = 0.04 * L * rand();
    put(PTS, fr.pt([r * Math.cos(th), r * Math.sin(th), z]), palette.eye, [0, 0, 0], rand(), 0);
  }

  for (let s = 0; s < 4; s++) {
    const az = baseAz + (s * TAU) / 4 + rnd(-0.08, 0.08);
    const sL = L * (s % 2 === 0 ? rnd(0.94, 1.06) : rnd(0.84, 0.96));
    const o = {
      L: sL,
      W: sL * rnd(0.68, 0.82),
      az,
      r0: 0.04,
      wp1: 0.56,
      wp2: 0.52,
      phi0: 1.32 + tilt + rnd(-0.08, 0.08),
      a1: rnd(0.18, 0.36),
      a2: rnd(-0.12, 0.18),
      tw: rnd(-0.18, 0.18),
      bend: rnd(-0.06, 0.06),
      k: rnd(0.18, 0.30),
      ruf: rnd(0.04, 0.08),
      fr: rnd(10, 15),
      ph: rnd(0, TAU),
      keel: 0.04
    };
    const S = petalSurface(o);
    for (let i = 0; i < 620; i++) {
      const u = Math.pow(rand(), 0.85), v = rnd(-1, 1), av = Math.abs(v);
      const P = S.pos(u, v), e = 0.004;
      const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      const vein = 0.5 + 0.5 * Math.cos(v * 14.0 + u * 4.0);
      let c = mix3(palette.eye, palette.base, smooth(0.05, 0.55, u));
      c = mix3(c, palette.rim, Math.max(smooth(0.68, 1.0, u), smooth(0.75, 1.0, av) * 0.65) * 0.75);
      c = mix3(c, palette.vein, (1.0 - vein) * 0.22);

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.44 + 0.76 * diff) * (0.66 + 0.34 * smooth(0, 0.25, u)) * (0.86 + 0.28 * rand());
      if (rand() < 0.05) sh *= 1.40;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
      if (i % 16 === 0) surfSamples.push(W);
    }
    for (let i = 0; i < 28; i++) {
      const u = 0.15 + 0.85 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03), v * 1.2);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P), V = fr.dir(d).map(x => x * sL * rnd(0.04, 0.09));
      const seed = rand();
      put(HAIR, W, palette.rim, V, seed, 0);
      put(HAIR, W, PAL.hydrangeaFloretWhite, V, seed, 1);
    }
  }
}

export function addHydrangeaHead(center, normalAxis, radius = 0.74, hueMode = 'blue') {
  const fr = frame(center, normalAxis);
  const nFlorets = 34;
  const golden = 2.3999632;

  const palettes = hueMode === 'pink'
    ? [
        { eye: PAL.eye, base: PAL.base, rim: PAL.rim, vein: PAL.vein },
        { eye: PAL.eyePaleLime, base: PAL.basePink, rim: PAL.rimWhite, vein: PAL.veinViolet }
      ]
    : [
        { eye: PAL.eyePaleLime2, base: PAL.baseBlue, rim: PAL.rimWhite2, vein: PAL.veinBlue },
        { eye: PAL.eyePaleLime3, base: PAL.baseBlue2, rim: PAL.rimWhite3, vein: PAL.veinBlue2 },
        { eye: PAL.eyePaleLime4, base: PAL.baseBlue3, rim: PAL.rimWhite4, vein: PAL.veinBlue3 }
      ];

  for (let i = 0; i < nFlorets; i++) {
    const t = (i + 0.5) / nFlorets;
    const phi = Math.acos(1 - 0.78 * t);
    const theta = i * golden + rnd(-0.14, 0.14);
    const rShell = radius * rnd(0.92, 1.08);
    const localDir = [Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi)];
    const fCenter = fr.pt([localDir[0] * rShell, localDir[1] * rShell, localDir[2] * rShell * 0.85]);
    const fAxis = fr.dir(norm([localDir[0] + rnd(-0.15, 0.15), localDir[1] + rnd(-0.15, 0.15), localDir[2] + 0.15]));
    const pal = palettes[(rand() * palettes.length) | 0];
    addHydrangeaFloret(fCenter, fAxis, radius * rnd(0.28, 0.34), pal);
  }
}

export function buildHydrangeaScene() {
  const root = LAY.root;
  const heads = LAY.heads;
  for (const h of heads) {
    const ax = norm(h.a);
    const ctrl = [h.c[0] - ax[0] * 0.55, h.c[1] - ax[1] * 0.55 - 0.38, h.c[2] - ax[2] * 0.55 - 0.15];
    addStem(h.c, ctrl, root, 0.036, 3600, PAL.stemDark, PAL.stemLight);
    addHydrangeaHead(h.c, h.a, h.r, h.hue);
  }
  addLeaf([-0.14, -1.15, -0.20], [-0.56, 0.66, 0.50], 3.0, 1.05, 0.36, PAL.leafDark, PAL.leafLight, 4800);
  addLeaf([0.16, -1.08, -0.18], [0.56, 0.66, 0.50], 0.1, 1.02, 0.36, PAL.leafDark, PAL.leafLight, 4800);
  addLeaf([0.02, -1.62, -0.14], [0.04, 0.78, 0.62], 1.5, 0.92, 0.34, PAL.leafDark, PAL.leafLight, 4200);
  addConnections( CFG.threads.count, PAL.threadTint);
}
export { buildHydrangeaScene as build };
export const key = 'hydrangea';
export { default as config } from './hydrangea.config.js';
