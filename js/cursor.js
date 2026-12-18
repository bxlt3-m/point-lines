// An arrow cursor that turns toward where it moves and settles back when still. Hidden on touch screens.
export function startCursor(cur, reducedMotion) {
  const REST = -35;
  let px = 0, py = 0, lx = 0, ly = 0, ang = REST, tgt = REST, last = 0, seen = false, hot = false;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    if (!seen) { seen = true; lx = e.clientX; ly = e.clientY; document.documentElement.classList.add('has-cursor'); }
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (Math.hypot(dx, dy) > 4) { tgt = Math.atan2(dy, dx) * 180 / Math.PI + 90; lx = e.clientX; ly = e.clientY; last = performance.now(); }
    px = e.clientX; py = e.clientY;
    hot = !!e.target.closest('a,button');
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { cur.style.opacity = 0; });
  document.documentElement.addEventListener('mouseenter', () => { cur.style.opacity = ''; });
  (function loop(now) {
    if (seen) {
      if (now - last > 700) tgt = REST;
      const d = ((tgt - ang + 540) % 360) - 180;
      ang += d * (reducedMotion ? 1 : 0.16);
      cur.style.transform = `translate3d(${px}px,${py}px,0) rotate(${ang}deg) scale(${hot ? 1.2 : 1})`;
    }
    requestAnimationFrame(loop);
  })(0);
}
