import { hex, shiftHue } from '../../../shared/engine/color.js';

// Lily settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Lily · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 6.2, camY: 0.24, spanY: 2.15, spanX: 1.95, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    crimson: hex('#d11245'),                // addLilyPetal
    pink: hex('#f25485'),                   // addLilyPetal
    pale: hex('#ffdbe8'),                   // addLilyPetal
    deep: hex('#750324'),                   // addLilyPetal
    nectar: hex('#e6d138'),                 // addLilyPetal
    backPink: hex('#cc6b8c'),               // addLilyPetal
    backGreen: hex('#a8b257'),              // addLilyPetal
    wiltY: hex('#e0c242'),                  // addLilyPetal
    wiltP: hex('#bd6680'),                  // addLilyPetal
    threadTint: hex('#fff2ed'),             // buildLilyScene
    lilyYellow: hex('#ccdb5c'),             // addLily
    lilyYellow2: hex('#f7cc33'),            // addLily
    lilyOrange: hex('#8c330d'),             // addLily
    lilyOrange2: hex('#e68026'),            // addLily
    lilyBudLime: hex('#477524'),            // addLilyBud
    lilyBudYellow: hex('#e0d64c'),          // addLilyBud
    lilyBudDeepLime: hex('#4c661a'),        // addLilyBud
    lilyPetalWhite: hex('#fff2f5'),         // addLilyPetal
    lilyBudYellow2: hex('#e6e080'),         // addLilyBud
    lilyBudWhite: hex('#ffffd9'),           // addLilyBud
    lilyPetalPaleYellow: hex('#f2e099'),    // addLilyPetal
    lilyPetalPalePink: hex('#f7ccdb'),      // addLilyPetal
    lilyLime: hex('#b8cc6b'),               // addLily
    lilyLime2: hex('#738038'),              // addLily
    stemDark: hex('#244c1c'),               // buildLilyScene
    stemLight: hex('#47802e'),              // buildLilyScene
    leafDark: hex('#1a4214'),               // buildLilyScene
    leafLight: hex('#52852e'),              // buildLilyScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5600 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.12, -2.5, -0.35],
    F: [
    { c: [-0.52, 0.80, 0.00], a: [-0.72, 0.28, 0.63], L: 1.15 },
    { c: [0.52, 0.18, 0.28], a: [0.30, 0.02, 0.95], L: 1.2 },
    { c: [-0.60, -0.85, 0.12], a: [-0.42, -0.5, 0.75], L: 1.18 }
  ],
    wilt: { c: [0.78, -0.8, -0.1], a: [0.22, -0.95, 0.2], L: 0.95 },
    bud: { c: [0.34, 1.2, -0.3], a: [0.25, 0.95, 0.15], L: 0.72 },
  },
};
