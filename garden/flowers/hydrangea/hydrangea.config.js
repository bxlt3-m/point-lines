import { hex, shiftHue } from '../../../shared/engine/color.js';

// Hydrangea settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Hydrangea · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    eye: hex('#dbeba3'),                    // addHydrangeaHead
    base: hex('#f070a8'),                   // addHydrangeaHead
    rim: hex('#ffd1e6'),                    // addHydrangeaHead
    vein: hex('#c2427a'),                   // addHydrangeaHead
    eyePaleLime: hex('#cce0b8'),            // addHydrangeaHead
    basePink: hex('#d17adb'),               // addHydrangeaHead
    rimWhite: hex('#f5d6ff'),               // addHydrangeaHead
    veinViolet: hex('#9e4cb2'),             // addHydrangeaHead
    eyePaleLime2: hex('#d1f0b8'),           // addHydrangeaHead
    baseBlue: hex('#57a3fa'),               // addHydrangeaHead
    rimWhite2: hex('#d1edff'),              // addHydrangeaHead
    veinBlue: hex('#3875d6'),               // addHydrangeaHead
    eyePaleLime3: hex('#dbebc7'),           // addHydrangeaHead
    baseBlue2: hex('#8f85f5'),              // addHydrangeaHead
    rimWhite3: hex('#e6e0ff'),              // addHydrangeaHead
    veinBlue2: hex('#6157d1'),              // addHydrangeaHead
    eyePaleLime4: hex('#d6f0c2'),           // addHydrangeaHead
    baseBlue3: hex('#70c2f5'),              // addHydrangeaHead
    rimWhite4: hex('#e0f5ff'),              // addHydrangeaHead
    veinBlue3: hex('#428fcc'),              // addHydrangeaHead
    threadTint: hex('#e6f2ff'),             // buildHydrangeaScene
    hydrangeaFloretWhite: hex('#f5faff'),   // addHydrangeaFloret
    stemDark: hex('#244c1a'),               // buildHydrangeaScene
    stemLight: hex('#528a2e'),              // buildHydrangeaScene
    leafDark: hex('#1a4714'),               // buildHydrangeaScene
    leafLight: hex('#478529'),              // buildHydrangeaScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5400 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.02, -2.55, -0.22],
    heads: [
    { c: [-0.18, 0.48, 0.24],  a: [-0.14, 0.34, 0.93], r: 0.76, hue: 'blue' },
    { c: [0.58, 0.14, 0.18],   a: [0.38, 0.24, 0.89],  r: 0.68, hue: 'pink' },
    { c: [-0.46, -0.46, 0.20], a: [-0.34, 0.08, 0.94], r: 0.64, hue: 'blue' }
  ],
  },
};
