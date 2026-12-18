import { hex, shiftHue } from '../../shared/engine/color.js';

// Butterfly Lily settings. Edit this file, save, refresh. See CUSTOMIZE.md for what each part does.
export default {
  label: 'Butterfly Lily · Point-Lines',

  // How the scene sits in the frame, and the canvas background.
  view: { camW: 6.2, spanY: 2.25, spanX: 2.0, zoom: 0.86, zoomPortrait: 0.74, background: hex('#020307') },

  // Every colour is a hex string. Tip: wrap the whole palette in shiftHue({ ... }, 120) to turn all colours around the colour wheel.
  palette: {
    crimson: hex('#fa1a75'),                // scene
    pink: hex('#db38c7'),                   // scene
    cobalt: hex('#1461ff'),                 // scene
    cyanRim: hex('#3dadff'),                // scene
    pale: hex('#faf2ff'),                   // scene
    deep: hex('#6b0338'),                   // scene
    nectar: hex('#85fa57'),                 // scene
    backBlue: hex('#3870fa'),               // scene
    backGreen: hex('#66db8f'),              // scene
    wiltBlue: hex('#2e61f5'),               // scene
    wiltPink: hex('#eb2ea8'),               // scene
    leafD: hex('#12401f'),                  // scene
    leafL: hex('#3d8a3d'),                  // scene
    petalPink: hex('#ff298a'),              // addPetal
    lilyGreen: hex('#75f070'),              // addLily
    lilyBlue: hex('#2957d1'),               // addLily
    lilyGreen2: hex('#85f575'),             // addLily
    lilyWhite: hex('#f5e6fa'),              // addLily
    lilyOrange: hex('#f05705'),             // addLily
    lilyOrange2: hex('#ff940f'),            // addLily
    budGreen: hex('#5cd685'),               // addBud
    budBlue: hex('#3d5cfa'),                // addBud
    budViolet: hex('#d15cf5'),              // addBud
    budBlue2: hex('#2447c2'),               // addBud
    budBlue3: hex('#5994ff'),               // addBud
    budPaleBlue: hex('#c7dbff'),            // addBud
    petalGreen: hex('#66ad6b'),             // addPetal
    petalBlue: hex('#2e7aff'),              // addPetal
    lilyBlue2: hex('#1f42c7'),              // addLily
    sceneBlue: hex('#3894ff'),              // buildScene
    scenePink: hex('#ff3dad'),              // buildScene
    sceneGreen: hex('#8aff6b'),             // buildScene
  },

  // Faint background threads. count = how many lines.
  threads: { count: 2600 },

  // Change this number for a different random arrangement of petals and points.
  seed: 20261208,

  // Where the blooms are and how big. See CUSTOMIZE.md for each field.
  layout: {
    root: [0.05, -2.75, -0.35],
    F: [
    { c: [-0.66, 0.86, 0.14],  a: [-0.64, 0.24, 0.73], L: 1.48 },
    { c: [0.60, 0.14, 0.42],   a: [0.24, 0.02, 0.97],  L: 1.56 },
    { c: [-0.68, -0.94, 0.24], a: [-0.36, -0.42, 0.83], L: 1.50 },
  ],
    wilt: { c: [0.92, -0.92, 0.02], a: [0.30, -0.82, 0.48], L: 1.18 },
    bud: { c: [0.44, 1.38, -0.22], a: [0.26, 0.94, 0.22], L: 0.92 },
  },
};
