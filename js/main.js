import CFG from './tile-reveal.config.js';
import { createTileReveal } from './tile-reveal.js';
import { startScroll } from './smooth-scroll.js';
import { playIntro } from './intro.js';
import { startCursor } from './cursor.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = id => document.getElementById(id);
const section = el('reveal');
const reveal = createTileReveal({ stage: el('stage'), hl: el('hl'), after: el('after'), row: el('row'), hint: el('hint') });

let lenis = null;
if (RM) {
  section.style.height = '100svh';          // no scroll story: show the final state
  reveal.measure(); reveal.render(1);
} else {
  section.style.height = `${(1 + CFG.scrollLength) * 100}svh`;
  lenis = startScroll({ section, scrub: CFG.scrub, onProgress: reveal.render, onRefresh: reveal.measure });
  playIntro();
}
addEventListener('resize', reveal.measure);

// The Discover button glides down to the page links.
el('discover').addEventListener('click', e => {
  e.preventDefault();
  const target = el('ways');
  if (lenis) lenis.scrollTo(target, { duration: 1.8 });
  else target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
});

startCursor(el('cur'), RM);
window.__home = { render: reveal.render, tiles: reveal.tiles };   // debug hook used by tests
