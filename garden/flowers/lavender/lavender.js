// Lavender: geometry builder. Colours, sizes and positions come from lavender.config.js.
import { TAU, mix3, norm, rand, rnd, smooth } from '../../../shared/engine/math.js';
import { HAIR, PTS, frame, put, surfSamples } from '../../../shared/kits/garden/buffers.js';
import { addConnections, addLeaf, addStem } from '../../../shared/kits/garden/helpers.js';
import CFG from './lavender.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

export function addLavenderSpike(basePt, tipPt, ctrlPt, L = 1.15) {
  const C = {
    deepViolet: PAL.deepViolet,
    royalLav: PAL.royalLav,
    periwinkle: PAL.periwinkle,
    lilacMist: PAL.lilacMist,
    calyxSage: PAL.calyxSage
  };

  const nWhorls = 8;
  for (let w = 0; w < nWhorls; w++) {
    const wt = 0.12 + 0.86 * (w / (nWhorls - 1));
    const m = 1 - wt;
    const center = [0, 1, 2].map(q => m * m * basePt[q] + 2 * m * wt * ctrlPt[q] + wt * wt * tipPt[q]);
    const tang = norm([0, 1, 2].map(q => 2 * m * (ctrlPt[q] - basePt[q]) + 2 * wt * (tipPt[q] - ctrlPt[q])));
    const fr = frame(center, tang);

    const taper = 1.0 - 0.48 * Math.pow(wt, 1.3);
    const nFlorets = w === nWhorls - 1 ? 4 : 6;
    const whorlAz = w * 0.55 + rnd(-0.15, 0.15);

    for (let f = 0; f < nFlorets; f++) {
      const az = whorlAz + (f * TAU) / nFlorets + rnd(-0.16, 0.16);
      const ca = Math.cos(az), sa = Math.sin(az);
      const fLen = L * 0.165 * taper * rnd(0.88, 1.14);
      const fRad = L * 0.056 * taper;
      const fDir = fr.dir(norm([ca * 0.86, sa * 0.86, 0.48 + 0.25 * wt]));
      const fCenter = fr.pt([ca * 0.025, sa * 0.025, 0]);
      const fFrame = frame(fCenter, fDir);

      const nPts = (1350 * taper) | 0;
      for (let i = 0; i < nPts; i++) {
        const u = Math.pow(rand(), 0.85);
        const th = rnd(0, TAU);
        const lobeFlare = u > 0.45 ? (1.0 + 0.65 * smooth(0.45, 1.0, u) * (0.6 + 0.4 * Math.cos(2 * th))) : 0.72;
        const r = fRad * (0.45 + 0.55 * Math.sin(Math.PI * Math.pow(u, 0.65))) * lobeFlare;
        const p = fFrame.pt([r * Math.cos(th), r * Math.sin(th), u * fLen]);

        let c;
        if (u < 0.42) {
          c = mix3(C.calyxSage, C.deepViolet, smooth(0.15, 0.42, u));
        } else {
          c = mix3(C.deepViolet, C.royalLav, smooth(0.42, 0.78, u));
          c = mix3(c, C.periwinkle, smooth(0.72, 0.96, u) * 0.75);
          if (u > 0.86) c = mix3(c, C.lilacMist, smooth(0.86, 1.0, u) * 0.65);
        }
        const sh = rnd(0.82, 1.24);
        put(PTS, p, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
        if (i % 16 === 0) surfSamples.push(p);
      }

      for (let h = 0; h < 22; h++) {
        const u = 0.25 + 0.75 * rand(), th = rnd(0, TAU);
        const r = fRad * 0.85;
        const p = fFrame.pt([r * Math.cos(th), r * Math.sin(th), u * fLen]);
        const d = fFrame.dir(norm([Math.cos(th) + rnd(-0.4, 0.4), Math.sin(th) + rnd(-0.4, 0.4), rnd(0.1, 0.7)])).map(x => x * fLen * rnd(0.18, 0.42));
        const seed = rand();
        put(HAIR, p, C.periwinkle, d, seed, 0);
        put(HAIR, p, C.lilacMist, d, seed, 1);
      }
    }
  }
}

export function buildLavenderScene() {
  const root = LAY.root;
  const stalks = LAY.stalks;

  for (const s of stalks) {
    const stemCtrl = [s.mid[0] * 0.55, (s.spkBase[1] + root[1]) * 0.5, s.mid[2] * 0.55 - 0.05];
    addStem(s.spkBase, stemCtrl, root, 0.020, 2600, PAL.stemDark, PAL.stemLight);
    addStem(s.top, s.mid, s.spkBase, 0.016, 1400, PAL.stemDark2, PAL.stemLight2);
    addLavenderSpike(s.spkBase, s.top, s.mid, 1.18);
  }

  const leafSpecs = LAY.leafSpecs;
  for (const [ax, ay, az, rot, len] of leafSpecs) {
    addLeaf([0.02, -2.35, -0.14], [ax, ay, az], rot, len, 0.075, PAL.leafDark, PAL.leafLight, 2100);
  }
  addConnections( CFG.threads.count, PAL.threadTint);
}
export { buildLavenderScene as build };
export const key = 'lavender';
export { default as config } from './lavender.config.js';
