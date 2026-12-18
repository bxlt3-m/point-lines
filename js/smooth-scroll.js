// Drives the animation from scrolling. Uses Lenis for smooth scrolling and GSAP ScrollTrigger for progress.
// If the libraries did not load, it falls back to plain scroll events so the page still works.
import { clamp } from './util.js';

export function startScroll({ section, scrub, onProgress, onRefresh }) {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!(gsap && ScrollTrigger && Lenis)) {
    const progress = () => clamp(-section.getBoundingClientRect().top / (section.offsetHeight - innerHeight), 0, 1);
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onProgress(progress()); }); } }, { passive: true });
    addEventListener('resize', () => { onRefresh(); onProgress(progress()); });
    onRefresh(); onProgress(progress());
    return null;
  }
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  const state = { p: 0 };
  ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    onUpdate: self => gsap.to(state, { p: self.progress, duration: scrub, ease: 'none', overwrite: true, onUpdate: () => onProgress(state.p) }),
    onRefresh: self => { onRefresh(); state.p = self.progress; onProgress(state.p); },
  });
  return lenis;
}
