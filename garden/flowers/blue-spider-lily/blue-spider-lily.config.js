import { hex, shiftHue } from '../../../shared/engine/color.js';

// Blue Spider Lily settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Blue Spider Lily · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.6, camY: 0.28, spanY: 2.85, spanX: 2.65, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    scarlet: hex('#1a57ff'),                // addBlueFloret
    crimson: hex('#081a8c'),                // addBlueFloret
    maroon: hex('#03083d'),                 // addBlueFloret
    coralRim: hex('#8cdbff'),               // addBlueFloret
    rubyGlow: hex('#338fff'),               // addBlueFloret
    throatGrn: hex('#0a2480'),              // addBlueFloret
    filament: hex('#1f6bff'),               // addBlueFloret
    filTip: hex('#75ccff'),                 // addBlueFloret
    anther: hex('#081475'),                 // addBlueFloret
    pollen: hex('#1a42e0'),                 // addBlueFloret
    threadTint: hex('#73a6ff'),             // buildBlueSpiderScene
    blueFloretDeepBlue: hex('#081f6b'),     // addBlueFloret
    blueUmbelDeepBlue: hex('#0d0a2e'),      // addBlueUmbel
    blueUmbelDeepBlue2: hex('#241a57'),     // addBlueUmbel
    blueFloretBlue: hex('#4099ff'),         // addBlueFloret
    blueFloretWhite: hex('#d9f2ff'),        // addBlueFloret
    stemDark: hex('#1a0d38'),               // addBlueUmbel, buildBlueSpiderScene
    stemLight: hex('#3d246b'),              // addBlueUmbel
    stemLight2: hex('#422670'),             // buildBlueSpiderScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 3400 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.04, -2.62, -0.18],
    umbels: [
    { c: [0.20, 0.90, 0.10],   a: [0.10, 0.80, 0.55],  count: 6, L: 0.95, pedicel: 0.36, ptsPerTepal: 2300 },
    { c: [0.78, -0.30, 0.30],  a: [0.45, 0.62, 0.64],  count: 5, L: 0.86, pedicel: 0.34, ptsPerTepal: 2100 },
    { c: [-0.72, -0.05, 0.22], a: [-0.40, 0.66, 0.62], count: 5, L: 0.78, pedicel: 0.32, ptsPerTepal: 2000 },
    { c: [-0.05, -0.95, 0.34], a: [-0.05, 0.55, 0.82], count: 4, L: 0.64, pedicel: 0.28, ptsPerTepal: 1800 }
  ],
  },
};
