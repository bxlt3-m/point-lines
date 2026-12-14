import { hex, shiftHue } from '../../../shared/engine/color.js';

// Lavender settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Lavender · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.45, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    deepViolet: hex('#421a7a'),             // addLavenderSpike
    royalLav: hex('#8052d6'),               // addLavenderSpike
    periwinkle: hex('#ad8ffa'),             // addLavenderSpike
    lilacMist: hex('#e0d1ff'),              // addLavenderSpike
    calyxSage: hex('#57616b'),              // addLavenderSpike
    threadTint: hex('#ebe0ff'),             // buildLavenderScene
    stemDark: hex('#335238'),               // buildLavenderScene
    stemLight: hex('#6b8f6b'),              // buildLavenderScene
    stemDark2: hex('#3d5747'),              // buildLavenderScene
    stemLight2: hex('#75947a'),             // buildLavenderScene
    leafDark: hex('#33573d'),               // buildLavenderScene
    leafLight: hex('#7aa380'),              // buildLavenderScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5400 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.02, -2.55, -0.18],
    stalks: [
    { top: [-0.04, 1.48, 0.14],  mid: [-0.02, 0.22, 0.22], spkBase: [-0.03, 0.25, 0.20] },
    { top: [-0.58, 1.26, 0.04],  mid: [-0.34, 0.08, 0.12], spkBase: [-0.36, 0.10, 0.10] },
    { top: [0.56, 1.30, 0.08],   mid: [0.32, 0.10, 0.14],  spkBase: [0.34, 0.12, 0.12] },
    { top: [-0.96, 0.88, -0.06], mid: [-0.58, -0.18, 0.02],spkBase: [-0.60, -0.15, 0.00] },
    { top: [0.94, 0.92, -0.04],  mid: [0.56, -0.15, 0.04], spkBase: [0.58, -0.12, 0.02] },
    { top: [-0.28, 1.12, 0.34],  mid: [-0.16, -0.06, 0.28],spkBase: [-0.18, -0.04, 0.28] },
    { top: [0.28, 1.06, 0.32],   mid: [0.16, -0.08, 0.26], spkBase: [0.18, -0.06, 0.26] }
  ],
    leafSpecs: [
    [-0.52, 0.82, 0.24, 2.9, 1.15], [0.52, 0.82, 0.24, 0.2, 1.15],
    [-0.36, 0.88, 0.32, 2.4, 1.05], [0.36, 0.88, 0.32, 0.7, 1.05],
    [-0.14, 0.92, 0.36, 1.8, 0.95], [0.16, 0.92, 0.36, 1.2, 0.95]
  ],
  },
};
