// Tile Reveal: three columns of image tiles slide in as you scroll, grow, then step aside to clear the headline.
import { clamp, lerp, seg, sm } from './util.js';
import CFG from './tile-reveal.config.js';

export function createTileReveal({ stage, hl, after, row, hint }) {
  const group = stage.querySelector('.group');
  const tiles = CFG.tiles.map(t => {
    const el = document.createElement('img');
    el.className = 'tile';
    el.src = t.src; el.alt = ''; el.width = 1000; el.height = 625; el.draggable = false;
    stage.insertBefore(el, group);
    return { el, c: t.col, j: t.row };
  });
  const buttons = row.querySelectorAll('.btn');
  const ph = CFG.phases;
  let afterH = 0;
  const measure = () => { afterH = after.offsetHeight + 20; };

  function render(p) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const gridW = Math.min(CFG.gridWidth, W * CFG.gridFraction), tile = (gridW - 2 * CFG.gap) / 3;
    const ratio = lerp(CFG.rowPitch.phone, CFG.rowPitch.desktop, clamp((W - 320) / 616, 0, 1));   // row pitch / tile size
    const z = 1 + (CFG.zoom - 1) * sm(seg(p, ph.zoom[0], ph.zoom[1])), h = tile * z, pz = ratio * h;
    const Ku = CFG.travel * H / (ratio * tile);                                                   // slide distance, in row pitches
    const uS = (-tile / 2 - H / 2) / (ratio * tile), uC = (H / 2 + tile / 2) / (ratio * tile);    // start positions: just outside the frame
    const dxBase = (tile + CFG.gap) * z * (1 + CFG.spreadRate * Math.max(0, p - ph.spread));      // side columns drift outward
    const dx = lerp(dxBase, Math.max(dxBase, W / 2 + h / 2 + 6), sm(seg(p, ph.exit[0], ph.exit[1])));   // and leave the frame
    const w = sm(seg(p, ph.split[0], ph.split[1])), d0 = h * (CFG.clear.base + CFG.clear.grow * seg(p, CFG.clear.from, 1));

    for (const t of tiles) {
      let x = W / 2, y;
      if (t.c === 'C') {
        let o = (uC - Ku * p + t.j) * pz;
        const sg = t.j < 2 ? -1 : 1, n = (t.j === 1 || t.j === 2) ? 0 : 1;
        o = lerp(o, sg * (d0 + n * h * 1.1), w);                                                  // centre column splits around the headline
        y = H / 2 + o;
      } else {
        x = W / 2 + (t.c === 'L' ? -dx : dx);
        y = H / 2 + (uS + Ku * p + t.j) * pz;
      }
      const s = t.el.style;
      s.width = s.height = h + 'px';
      s.transform = `translate3d(${x - h / 2}px,${y - h / 2}px,0)`;
      s.visibility = (y + h / 2 < 0 || y - h / 2 > H || x + h / 2 < 0 || x - h / 2 > W) ? 'hidden' : 'visible';
    }

    const o = seg(p, ph.text[0], ph.text[1]);
    after.style.opacity = o;
    after.style.transform = `translateY(${(1 - o) * 14}px)`;
    hl.style.transform = `translateY(${-afterH / 2 * o}px)`;
    buttons.forEach(b => b.style.pointerEvents = o > .6 ? 'auto' : 'none');
    hint.style.opacity = 1 - seg(p, ph.hint[0], ph.hint[1]);
  }
  return { render, measure, tiles };
}
