import { hex, shiftHue } from '../../../shared/engine/color.js';

// Spider Lily settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Red Spider Lily · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.6, camY: 0.28, spanY: 2.85, spanX: 2.65, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    scarlet: hex('#e00f2e'),                // addSpiderFloret
    crimson: hex('#ad051f'),                // addSpiderFloret
    maroon: hex('#6b0314'),                 // addSpiderFloret
    coralRim: hex('#ff576b'),               // addSpiderFloret
    rubyGlow: hex('#ff3347'),               // addSpiderFloret
    throatGrn: hex('#759433'),              // addSpiderFloret
    filament: hex('#eb122b'),               // addSpiderFloret
    filTip: hex('#ff4752'),                 // addSpiderFloret
    anther: hex('#fac738'),                 // addSpiderFloret
    pollen: hex('#fff08a'),                 // addSpiderFloret
    threadTint: hex('#ffe6e8'),             // buildSpiderLilyScene
    spiderFloretGreen: hex('#478533'),      // addSpiderFloret, addSpiderUmbel
    spiderUmbelDeepGreen: hex('#1c471c'),   // addSpiderUmbel
    spiderFloretRed: hex('#ff6170'),        // addSpiderFloret
    spiderFloretWhite: hex('#ffdbe0'),      // addSpiderFloret
    leafDark: hex('#123317'),               // buildSpiderLilyScene
    leafLight: hex('#33662e'),              // buildSpiderLilyScene
    stemDark: hex('#244c1c'),               // addSpiderUmbel, buildSpiderLilyScene
    stemLight: hex('#47802e'),              // addSpiderUmbel, buildSpiderLilyScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5600 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.04, -2.62, -0.18],
    umbels: [
    { c: [0.06, 0.95, 0.08],   a: [0.05, 0.88, 0.47],  count: 7, L: 0.65, ptsPerTepal: 1850 },
    { c: [-0.04, 0.14, 0.44],  a: [-0.04, 0.62, 0.78], count: 7, L: 0.67, ptsPerTepal: 1950 },
    { c: [-0.74, 0.54, 0.15],  a: [-0.46, 0.74, 0.49], count: 6, L: 0.62, ptsPerTepal: 1700 },
    { c: [0.76, 0.46, 0.12],   a: [0.48, 0.72, 0.50],  count: 6, L: 0.61, ptsPerTepal: 1700 },
    { c: [-0.60, -0.44, 0.25], a: [-0.42, 0.58, 0.69], count: 6, L: 0.59, ptsPerTepal: 1650 },
    { c: [0.62, -0.48, 0.22],  a: [0.44, 0.56, 0.70],  count: 6, L: 0.59, ptsPerTepal: 1650 }
  ],
  },
};
