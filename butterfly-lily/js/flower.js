// The butterfly-lily as one flower for the customize page: the lily and the butterflies share one palette and one config object.
import lilyCfg from './lily.config.js';
import bflyCfg from './butterflies.config.js';
export { build } from './lily.js';
export { createButterflies } from './butterflies.js';

export const key = 'butterfly-lily';
export const config = {
  label: lilyCfg.label,
  seed: lilyCfg.seed,
  view: lilyCfg.view,
  palette: { ...lilyCfg.palette, ...bflyCfg.palette },   // the same colour arrays as in the two config files
  threads: lilyCfg.threads,
  layout: lilyCfg.layout,
  butterflies: Object.defineProperties({}, {             // count lives in butterflies.config.js, so reads and writes go there
    count: { get: () => bflyCfg.count, set: v => { bflyCfg.count = v; }, enumerable: true },
    points: { value: bflyCfg.points, enumerable: true },
  }),
};
