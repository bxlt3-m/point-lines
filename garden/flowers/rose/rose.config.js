import { hex, shiftHue } from '../../../shared/engine/color.js';

// Rose settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Garden Rose · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    heart: hex('#c2294c'),                  // addRose
    mid: hex('#f58fa8'),                    // addRose
    rim: hex('#ffe0e6'),                    // addRose
    dark: hex('#750f29'),                   // addRose
    heartRed: hex('#b81424'),               // addRose
    midRed: hex('#f24752'),                 // addRose
    rimPaleRed: hex('#ffa394'),             // addRose
    darkDeepRed: hex('#61050f'),            // addRose
    heartDeepRed: hex('#700314'),           // addRose
    midRed2: hex('#d60d2e'),                // addRose
    rimRed: hex('#fa5c7a'),                 // addRose
    darkDeepRed2: hex('#3d000a'),           // addRose
    threadTint: hex('#ffebed'),             // buildRoseScene
    roseDeepGreen: hex('#244c1a'),          // addRose
    roseGreen: hex('#52852e'),              // addRose, buildRoseScene
    roseWhite: hex('#ffebf0'),              // addRose
    stemDark: hex('#1f4217'),               // buildRoseScene
    stemLight: hex('#427526'),              // buildRoseScene
    leafDark: hex('#24521a'),               // addRose
    leafLight: hex('#578a33'),              // addRose
    roseYellow: hex('#fad138'),             // addRose
    roseOrange: hex('#d1701a'),             // addRose
    leafDark2: hex('#1a4214'),              // buildRoseScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5400 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.04, -2.55, -0.25],
    blooms: [
    { c: [-0.04, 0.26, 0.36], a: [-0.04, 0.34, 0.94], L: 1.02, petals: 24, variant: 'crimson' },
    { c: [-0.66, 0.72, 0.05], a: [-0.46, 0.48, 0.75], L: 0.86, petals: 21, variant: 'blush' },
    { c: [0.68, 0.56, 0.12],  a: [0.46, 0.42, 0.78],  L: 0.88, petals: 22, variant: 'coral' },
    { c: [-0.56, -0.68, 0.18],a: [-0.42, -0.18, 0.89],L: 0.84, petals: 20, variant: 'crimson' },
    { c: [0.60, -0.62, 0.14], a: [0.44, -0.16, 0.88], L: 0.82, petals: 20, variant: 'blush' }
  ],
  },
};
