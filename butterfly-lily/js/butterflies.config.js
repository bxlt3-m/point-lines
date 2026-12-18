import { hex, shiftHue } from '../../shared/engine/color.js';

// Butterfly settings. Edit this file, save, refresh. See CUSTOMIZE.md.
export default {
  // How many butterflies fly.
  count: 5,

  // Points used to draw each butterfly: forewings, hindwings and body. More points look denser and render slower.
  points: { fore: 1650, hind: 1150, body: 260 },

  // Butterfly colours. Wrap in shiftHue({ ... }, 120) to turn them all around the colour wheel.
  palette: {
    butterflyTemplatePink: hex('#fa2485'),  // buildButterflyTemplate
    butterflyTemplateViolet: hex('#c238eb'),// buildButterflyTemplate
    butterflyTemplateBlue: hex('#1a7aff'),  // buildButterflyTemplate
    butterflyTemplateDeepBlue: hex('#0d0f29'),// buildButterflyTemplate
    butterflyTemplateGreen: hex('#85fa61'), // buildButterflyTemplate
    butterflyTemplatePink2: hex('#f52994'), // buildButterflyTemplate
    butterflyTemplateBlue2: hex('#1f75ff'), // buildButterflyTemplate
    butterflyTemplateWhite: hex('#d9f5ff'), // buildButterflyTemplate
    butterflyTemplateBlue3: hex('#38adff'), // buildButterflyTemplate
    butterflyTemplateOrange: hex('#fa8f1a'),// buildButterflyTemplate
    butterflyTemplateBlue4: hex('#3d8fff'), // buildButterflyTemplate
    butterflyTemplateCyan: hex('#73e0ff'),  // buildButterflyTemplate
    butterflyTemplatePink3: hex('#d952eb'), // buildButterflyTemplate
  },
};
