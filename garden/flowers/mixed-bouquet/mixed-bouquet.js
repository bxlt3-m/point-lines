// Mixed Bouquet: geometry builder. Colours, sizes and positions come from mixed-bouquet.config.js.
import { addConnections, addLeaf, addStem } from '../../../shared/kits/garden/helpers.js';
import { addLily } from '../lily/lily.js';
import { addRose } from '../rose/rose.js';
import { addSpiderUmbel } from '../spider-lily/spider-lily.js';
import { addSunflower } from '../sunflower/sunflower.js';
import { addLavenderSpike } from '../lavender/lavender.js';
import { addHydrangeaHead } from '../hydrangea/hydrangea.js';
import CFG from './mixed-bouquet.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

export function buildBouquetScene() {
  const root = LAY.root;

  const lilyPos = LAY.lilyPos;
  const lilyAx = LAY.lilyAx;
  addStem(lilyPos, [-0.04, -1.15, 0.18], root, 0.030, 3200, PAL.stemDark3, PAL.stemLight3);
  addLily(lilyPos, lilyAx, 1.02, { n: 8500 });

  const sunPos = LAY.sunPos;
  const sunAx = LAY.sunAx;
  addStem(sunPos, [0.05, -0.75, -0.05], root, 0.034, 3400, PAL.stemDark3, PAL.stemLight3);
  addSunflower(sunPos, sunAx, 0.88, { rays: 26 });

  const spidPos = LAY.spidPos;
  const spidAx = LAY.spidAx;
  addStem(spidPos, [-0.42, -0.95, -0.04], root, 0.024, 3000, PAL.stemDark3, PAL.stemLight3);
  addSpiderUmbel(spidPos, spidAx, { count: 6, L: 0.56, pedicel: 0.15, forward: 0.22, ptsPerTepal: 1450 });

  const hydPos = LAY.hydPos;
  const hydAx = LAY.hydAx;
  addStem(hydPos, [0.44, -0.95, -0.04], root, 0.032, 3200, PAL.stemDark3, PAL.stemLight3);
  addHydrangeaHead(hydPos, hydAx, 0.62, 'blue');

  const rose1Pos = LAY.rose1Pos;
  const rose1Ax = LAY.rose1Ax;
  addStem(rose1Pos, [-0.34, -1.55, 0.02], root, 0.028, 3000, PAL.stemDark3, PAL.stemLight3);
  addRose(rose1Pos, rose1Ax, 0.82, { petals: 20, variant: 'crimson' });

  const rose2Pos = LAY.rose2Pos;
  const rose2Ax = LAY.rose2Ax;
  addStem(rose2Pos, [0.34, -1.55, 0.02], root, 0.028, 3000, PAL.stemDark3, PAL.stemLight3);
  addRose(rose2Pos, rose2Ax, 0.80, { petals: 20, variant: 'blush' });

  const lavStalks = LAY.lavStalks;
  for (const s of lavStalks) {
    addStem(s.base, [s.mid[0] * 0.55, (s.base[1] + root[1]) * 0.5, -0.14], root, 0.018, 2200, PAL.stemDark, PAL.stemLight);
    addStem(s.top, s.mid, s.base, 0.015, 1100, PAL.stemDark2, PAL.stemLight2);
    addLavenderSpike(s.base, s.top, s.mid, 1.02);
  }

  addLeaf([-0.14, -1.25, -0.22], [-0.55, 0.70, 0.45], 3.0, 0.96, 0.24, PAL.leafDark, PAL.leafLight);
  addLeaf([0.16, -1.18, -0.20], [0.55, 0.70, 0.45], 0.1, 0.94, 0.24, PAL.leafDark, PAL.leafLight);
  addLeaf([0.00, -1.68, -0.15], [0.02, 0.80, 0.58], 1.5, 0.88, 0.22, PAL.leafDark, PAL.leafLight);
  addConnections( CFG.threads.count, PAL.threadTint);
}
export { buildBouquetScene as build };
export const key = 'bouquet';
export { default as config } from './mixed-bouquet.config.js';
