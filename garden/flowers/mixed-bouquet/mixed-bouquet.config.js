import { hex, shiftHue } from '../../../shared/engine/color.js';

// Mixed Bouquet settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Mixed Bouquet · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.8, camY: 0.28, spanY: 2.95, spanX: 2.75, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    threadTint: hex('#fff2f2'),             // buildBouquetScene
    stemDark: hex('#335238'),               // buildBouquetScene
    stemLight: hex('#6b8f6b'),              // buildBouquetScene
    stemDark2: hex('#3d5747'),              // buildBouquetScene
    stemLight2: hex('#75947a'),             // buildBouquetScene
    stemDark3: hex('#244c1c'),              // buildBouquetScene
    stemLight3: hex('#47802e'),             // buildBouquetScene
    leafDark: hex('#1a4214'),               // buildBouquetScene
    leafLight: hex('#52852e'),              // buildBouquetScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5800 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.02, -2.62, -0.22],
    lilyPos: [-0.06, 0.16, 0.44],
    lilyAx: [-0.05, 0.22, 0.97],
    sunPos: [0.06, 1.02, 0.06],
    sunAx: [0.04, 0.34, 0.94],
    spidPos: [-0.74, 0.64, 0.14],
    spidAx: [-0.44, 0.66, 0.61],
    hydPos: [0.74, 0.56, 0.14],
    hydAx: [0.44, 0.32, 0.84],
    rose1Pos: [-0.62, -0.54, 0.22],
    rose1Ax: [-0.44, -0.10, 0.89],
    rose2Pos: [0.60, -0.52, 0.20],
    rose2Ax: [0.44, -0.10, 0.89],
    lavStalks: [
    { top: [-0.44, 1.38, -0.12], mid: [-0.26, 0.18, -0.04], base: [-0.28, 0.20, -0.06] },
    { top: [0.46, 1.34, -0.10],  mid: [0.28, 0.16, -0.02],  base: [0.30, 0.18, -0.04] },
    { top: [-0.94, 0.12, -0.04], mid: [-0.56, -0.78, -0.08],base: [-0.58, -0.75, -0.10] },
    { top: [0.94, 0.08, -0.04],  mid: [0.56, -0.80, -0.08], base: [0.58, -0.78, -0.10] }
  ],
  },
};
