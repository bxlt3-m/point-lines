// WebGL context helpers shared by every site in this project.
export function createGL(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false });
  if (!gl) {
    document.body.insertAdjacentHTML('beforeend', '<p class="nogl">This scene needs WebGL, which your browser has turned off or does not support.</p>');
    throw new Error('WebGL unavailable');
  }
  return gl;
}

// If the browser drops the GPU context, show a short note and reload once it comes back.
export function watchContext(canvas) {
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.add('lost'); });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
}
