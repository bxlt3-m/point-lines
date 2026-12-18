// The 404 flower: its dots fall away from the outside in, then the flower grows back from the middle.
// Every dot gets its own keyframes inside one shared 14 second cycle, so the whole loop stays in sync.
import { startCursor } from '/js/cursor.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CYCLE = 14000;
const hash = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };   // steady pseudo-random number per dot

if (!RM) {
  const dots = [...document.querySelectorAll('#mark circle')];
  const cx = 256, cy = 256;
  const dist = dots.map(d => Math.hypot(+d.getAttribute('cx') - cx, +d.getAttribute('cy') - cy));
  const far = Math.max(...dist);
  dots.forEach((d, i) => {
    const rn = dist[i] / far;                               // 0 in the middle, 1 at the tips
    const s = 0.16 + (1 - rn) * 0.30 + hash(i) * 0.04;      // when this dot lets go: tips first
    const e = s + 0.2;                                      // when it has fallen out of sight
    const back = 0.80 + rn * 0.08;                          // when it starts to grow back: middle first
    const dx = (hash(i + 400) - 0.5) * 70, fall = 120 + hash(i + 800) * 150;
    const still = { opacity: 1, transform: 'translate(0px, 0px)' };
    d.animate([
      { offset: 0, ...still },
      { offset: s, ...still, easing: 'cubic-bezier(.45,0,.9,.6)' },
      { offset: e, opacity: 0, transform: `translate(${dx}px, ${fall}px)` },
      { offset: back, opacity: 0, transform: 'translate(0px, 0px)' },
      { offset: back + 0.1, ...still },
      { offset: 1, ...still },
    ], { duration: CYCLE, iterations: Infinity });
  });
}

startCursor(document.getElementById('cur'), RM);
