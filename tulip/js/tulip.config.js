import { hex, shiftHue } from '../../shared/engine/color.js';

// Tulip settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Tulip · Point-Lines',

  // Change this number for a different random arrangement of petals and points.
  seed: 20261110,

  // How the scene sits in the frame, and the canvas background.
  view: { camW: 6.5, spanY: 2.25, spanX: 2.0, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    crimson: hex('#d61447'),                // scene
    pink: hex('#f5598a'),                   // scene
    pale: hex('#ffe0e8'),                   // scene
    deep: hex('#6b0324'),                   // scene
    indigo: hex('#1f0833'),                 // scene
    gold: hex('#f0c733'),                   // scene
    backPink: hex('#d1708f'),               // scene
    backGreen: hex('#99ad57'),              // scene
    wiltY: hex('#e6b847'),                  // scene
    wiltP: hex('#d1577a'),                  // scene
    leafD: hex('#1c451f'),                  // scene
    leafL: hex('#578a5c'),                  // scene
    tulipStamensLime: hex('#85ad47'),       // addTulipStamens
    tulipStamensYellow: hex('#e6f094'),     // addTulipStamens
    tulipStamensDeepViolet: hex('#3d244c'), // addTulipStamens
    tulipStamensOrange: hex('#998047'),     // addTulipStamens
    budGreen: hex('#528a33'),               // addBud
    budPink: hex('#e0577a'),                // addBud
    budGreen2: hex('#3d6b29'),              // addBud
    budYellow: hex('#dbe099'),              // addBud
    budWhite: hex('#fffaeb'),               // addBud
    tepalGreen: hex('#75a366'),             // addTepal
    tepalPaleYellow: hex('#f5e09e'),        // addTepal
    tepalPalePink: hex('#fad1de'),          // addTepal
    tulipStamensYellow2: hex('#fad62e'),    // addTulipStamens
    tulipStamensDeepViolet2: hex('#240f38'),// addTulipStamens
  },

  // Faint background threads. count = how many lines.
  threads: { count: 2800 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.12, -2.5, -0.35],
    F: [
    { c: [-0.52, 0.78, 0.05], a: [-0.46, 0.14, 0.88], L: 1.08, open: 0.12 },
    { c: [0.54, 0.16, 0.30],  a: [0.18, 0.04, 0.98],  L: 1.12, open: 0.10 },
    { c: [-0.58, -0.84, 0.16], a: [-0.30, -0.28, 0.91], L: 1.10, open: 0.20 },
  ],
    wilt: { c: [0.76, -0.78, -0.02], a: [0.34, -0.58, 0.74], L: 0.94, open: 0.22 },
    bud: { c: [0.30, 1.18, -0.26], a: [0.22, 0.94, 0.26], L: 0.70 },
  },
};
