// The only animation that runs on load: the headline fades up and the Scroll line draws and erases itself.
export function playIntro() {
  const { gsap } = window;
  if (!gsap) return;
  gsap.from('#h1', { opacity: 0, y: 16, duration: 1.1, ease: 'power3.out', delay: 0.1 });
  gsap.timeline({ repeat: -1, repeatDelay: 0.25 })
    .fromTo('#hline', { scaleY: 0, transformOrigin: 'top' }, { scaleY: 1, duration: 0.9, ease: 'power2.inOut' })
    .set('#hline', { transformOrigin: 'bottom' })
    .to('#hline', { scaleY: 0, duration: 0.9, ease: 'power2.inOut' });
}
