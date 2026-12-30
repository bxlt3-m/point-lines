// The tulip viewer: compiles the shader, owns the camera and input, and runs the render loop.
import { VS, FS } from './shaders.js';
import { clamp, seedRng } from '../../engine/math.js';
import { CONN, HAIR, PTS, clearBuffers } from './buffers.js';
import { createGL, watchContext } from '../../engine/gl.js';

// Takes either { canvas, build, view, seed } (the public tulip page) or { canvas, flowers, initial } (the customize page).
export function startViewer(opts) {
  const cv = opts.canvas;
  let build = opts.build, view = opts.view, seed = opts.seed ?? 20261110, palette = null, key = 'tulip';
  if (opts.flowers) { const f = opts.flowers.find(x => x.key === opts.initial) || opts.flowers[0]; build = f.build; view = f.config.view; seed = f.config.seed ?? seed; palette = f.config.palette; key = f.key; }
  const bloom = { phase: 'idle', progress: 1 };   // the customize page's Reset sets phase to 'opening' and waits for 'idle'
  const M = { ...view, seed };   // live copy of the view; the customize page edits it through meta
  const gl = createGL(cv);
  // Palette colours are tagged so every vertex stores which palette entries it blends; the shader applies palette changes.
  let palList = [], palBase = [], flatReq = null;
  const palFlat = new Float32Array(64 * 3);
  function tagPal(P) {
    palList = []; palBase = [];
    if (!P) return;
    const ks = Object.keys(P);
    if (ks.length > 64) return;
    ks.forEach((k, i) => { const c = P[k]; if (Array.isArray(c) && c.length === 3) { c.w = { [i]: 1 }; palList[i] = c; palBase[i] = [c[0], c[1], c[2]]; } });
  }
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const loc = {}; for (const n of ['aPos', 'aCol', 'aVec', 'aSF', 'aWi', 'aWw']) loc[n] = gl.getAttribLocation(prog, n);
  const U = {}; for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uPal', 'uFlat']) U[n] = gl.getUniformLocation(prog, n);

  function buf(arr) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 19 }; }
  let B = null;
  function show() {
    seedRng(M.seed ?? seed); clearBuffers(); tagPal(palette); build();
    if (B) for (const o of Object.values(B)) gl.deleteBuffer(o.b);
    B = { pts: buf(PTS), hair: buf(HAIR), conn: buf(CONN) };
  }
  show();
  function bind(o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b); const S = 76;
    gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(loc.aSF); gl.vertexAttribPointer(loc.aSF, 2, gl.FLOAT, false, S, 36);
    gl.enableVertexAttribArray(loc.aWi); gl.vertexAttribPointer(loc.aWi, 4, gl.FLOAT, false, S, 44);
    gl.enableVertexAttribArray(loc.aWw); gl.vertexAttribPointer(loc.aWw, 4, gl.FLOAT, false, S, 60);
  }

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dprCap = Math.min(window.devicePixelRatio || 1, 2), slowT = 0;
  function adaptDPR(dt) {
    slowT = dt > 0.028 ? slowT + dt : Math.max(0, slowT - dt * 0.5);
    if (slowT > 1.2 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.25); slowT = 0; resize(); }
  }
  watchContext(cv);
  let W, H, DPR;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, dprCap);
    W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR;
    gl.viewport(0, 0, cv.width, cv.height);
  }
  addEventListener('resize', resize); resize();

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const hover = { x: 0, y: 0 }, orbit = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, ptrs = new Map();
  let dragging = false, lx = 0, ly = 0, pinch0 = 0, zoomStart = 1;
  function syncTarget() { mouse.tx = clamp(hover.x + orbit.x, -1.4, 1.4); mouse.ty = clamp(hover.y + orbit.y, -1.4, 1.4); }
  cv.addEventListener('pointerdown', e => {
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    if (ptrs.size === 1) { dragging = true; lx = e.clientX; ly = e.clientY; vel.x = vel.y = 0; }
    else if (ptrs.size === 2) { dragging = false; const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomStart = zoom.target; }
  });
  addEventListener('pointermove', e => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2 && pinch0 > 0) { const [a, b] = [...ptrs.values()]; zoom.target = clamp(zoomStart * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0, 0.65, 1.90); return; }
    if (dragging) {
      const dx = (e.clientX - lx) / Math.max(W, 1) * 2.4, dy = (e.clientY - ly) / Math.max(H, 1) * 2.4;
      lx = e.clientX; ly = e.clientY;
      orbit.x = clamp(orbit.x + dx, -1.4, 1.4); orbit.y = clamp(orbit.y + dy, -1.4, 1.4);
      vel.x = vel.x * 0.5 + dx * 0.5; vel.y = vel.y * 0.5 + dy * 0.5;
    } else if (e.pointerType === 'mouse') { hover.x = e.clientX / W * 2 - 1; hover.y = e.clientY / H * 2 - 1; }
    syncTarget();
  });
  const endPtr = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (!ptrs.size) dragging = false; };
  addEventListener('pointerup', endPtr);
  addEventListener('pointercancel', endPtr);

  const zoom = { cur: 1.0, target: 1.0 };
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    zoom.target = clamp(zoom.target * Math.exp(-e.deltaY * 0.0012), 0.65, 1.90);
  }, { passive: false });

  let paused = false, t = 0, last = performance.now();
  addEventListener('keydown', e => { if (e.key === ' ') { paused = !paused; e.preventDefault(); } });

  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    adaptDPR(dt); last = now; if (!paused) t += dt;
    if (bloom.phase === 'opening') { bloom.start ??= now; bloom.progress = Math.min(1, (now - bloom.start) / 1150); if (bloom.progress >= 1) { bloom.phase = 'idle'; bloom.start = null; } }
    if (!dragging && !RM && (vel.x || vel.y)) {
      orbit.x = clamp(orbit.x + vel.x, -1.4, 1.4); orbit.y = clamp(orbit.y + vel.y, -1.4, 1.4);
      vel.x *= 0.93; vel.y *= 0.93;
      if (Math.abs(vel.x) < 1e-4) vel.x = 0;
      if (Math.abs(vel.y) < 1e-4) vel.y = 0;
      syncTarget();
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    zoom.cur += (zoom.target - zoom.cur) * 0.08;

    const ay = Math.sin(t * 0.23) * 0.10 + mouse.x * 0.28, ax = Math.sin(t * 0.17 + 1) * 0.04 + mouse.y * 0.16;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    // R = Rx * Ry  (column-major)
    const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    const asp = cv.width / cv.height;
    const baseF = Math.min(M.camW / M.spanY, M.camW * asp / M.spanX);

    const drawScene = flat => {
    gl.depthMask(true);
    const bg = M.background || [0, 0, 0];
    gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.uniformMatrix3fv(U.uR, false, R);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uAsp, asp);
    gl.uniform1f(U.uF, baseF * zoom.cur * (RM ? 1 : 1 + 0.009 * Math.sin(t * 0.6)));
    gl.uniform1f(U.uPs, Math.max(1.6, Math.min(cv.height, cv.width * 1.2) / 900 * 2.45 * Math.sqrt(zoom.cur)));
    gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
    for (let i = 0; i < palList.length; i++) { const c = palList[i], b0 = palBase[i]; if (c) { palFlat[i * 3] = c[0] - b0[0]; palFlat[i * 3 + 1] = c[1] - b0[1]; palFlat[i * 3 + 2] = c[2] - b0[2]; } }
    gl.uniform3fv(U.uPal, palFlat); gl.uniform1f(U.uFlat, flat ? 1 : 0);

    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.uniform1f(U.uAlpha, 1); gl.uniform1f(U.uBias, 0);
    bind(B.pts); gl.drawArrays(gl.POINTS, 0, B.pts.n);
    if (flat) return;

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1f(U.uAlpha, 0.11);
    bind(B.conn); gl.drawArrays(gl.LINES, 0, B.conn.n);
    gl.uniform1f(U.uAlpha, 0.7); gl.uniform1f(U.uBias, 0.004);
    bind(B.hair); gl.drawArrays(gl.LINES, 0, B.hair.n);
    };
    drawScene(false);
    if (flatReq) { const cb = flatReq; flatReq = null; drawScene(true); cb(cv); drawScene(false); }
    if (!document.documentElement.classList.contains('ready')) document.documentElement.classList.add('ready');
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
  return { buffers: () => ({ PTS, HAIR, CONN }), show, meta: { [key]: M }, bloom, flat: cb => { flatReq = cb; } };
}
