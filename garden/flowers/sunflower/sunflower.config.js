import { hex, shiftHue } from '../../../shared/engine/color.js';

// Sunflower settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Sunflower · Point-Lines',

  // How the flower sits in the frame, and the page background.
  view: { camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.55, background: hex('#000000') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    threadTint: hex('#fff5db'),             // buildSunflowerScene
    sunflowerBlack: hex('#1c0d05'),         // addSunflower
    sunflowerDeepOrange: hex('#52290d'),    // addSunflower
    sunflowerOrange: hex('#85420a'),        // addSunflower
    sunflowerOrange2: hex('#fab81f'),       // addSunflower
    sunflowerOrange3: hex('#f59e14'),       // addSunflower
    sunflowerYellow: hex('#ffdb38'),        // addSunflower
    sunflowerOrange4: hex('#e06b0a'),       // addSunflower
    sunflowerYellow2: hex('#ffd11f'),       // addSunflower
    sunflowerYellow3: hex('#fff06b'),       // addSunflower
    sunflowerOrange5: hex('#d98a0f'),       // addSunflower
    sunflowerYellow4: hex('#ffdb47'),       // addSunflower
    sunflowerPaleYellow: hex('#fffabd'),    // addSunflower
    stemDark: hex('#294c17'),               // buildSunflowerScene
    stemLight: hex('#578529'),              // buildSunflowerScene
    leafDark: hex('#1f4714'),               // addSunflower
    leafLight: hex('#4c8029'),              // addSunflower
    leafDark2: hex('#1f4214'),              // buildSunflowerScene
    leafLight2: hex('#477a26'),             // buildSunflowerScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 5400 },

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.04, -2.58, -0.25],
    blooms: [
    { c: [-0.14, 0.54, 0.28],  a: [-0.16, 0.24, 0.96], L: 1.08, rays: 30 },
    { c: [0.64, -0.10, 0.22],  a: [0.42, 0.10, 0.90],  L: 0.92, rays: 26 },
    { c: [-0.62, -0.58, 0.16], a: [-0.46, -0.16, 0.87],L: 0.86, rays: 24 }
  ],
  },
};
