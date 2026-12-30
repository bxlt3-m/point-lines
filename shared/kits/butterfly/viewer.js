// The butterfly-lily viewer: compiles the shader, owns the camera, input, HUD buttons and the render loop.
import { VS, FS } from './shaders.js';
import { TAU, clamp, rnd, seedRng } from '../../engine/math.js';
import { CONN, HAIR, POLLEN, PTS, clearBuffers, frame, landingSpots } from './buffers.js';
import { createGL, watchContext } from '../../engine/gl.js';

// Takes either { canvas, buildScene, createButterflies, view, seed } (the public page) or { canvas, flowers, initial } (the customize page).
export function startViewer(opts) {
  const cv = opts.canvas;
  let buildScene = opts.buildScene, createButterflies = opts.createButterflies, view = opts.view, seed = opts.seed, palette = null, key = 'butterfly-lily';
  if (opts.flowers) { const f = opts.flowers.find(x => x.key === opts.initial) || opts.flowers[0]; buildScene = f.build; createButterflies = f.createButterflies; view = f.config.view; seed = f.config.seed; palette = f.config.palette; key = f.key; }
  const M = { ...view, seed };   // live copy of the view; the customize page edits it through meta
  const bloom = { phase: 'idle', progress: 1 };   // Reset sets phase to 'opening' and waits for 'idle'
  const gl = createGL(cv);
  let fly, butterflies, N_BFLIES, BFLY_ARR, updateButterflies, flatReq = null, paused = false;
  // Palette colours are tagged so every vertex stores which palette entries it blends; the shader applies palette changes.
  let palList = [], palBase = [];
  const palFlat = new Float32Array(64 * 3);
  function tagPal(P) {
    palList = []; palBase = [];
    if (!P) return;
    const ks = Object.keys(P);
    if (ks.length > 64) return;
    ks.forEach((k, i) => { const c = P[k]; if (Array.isArray(c) && c.length === 3) { c.w = { [i]: 1 }; palList[i] = c; palBase[i] = [c[0], c[1], c[2]]; } });
  }
  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const loc = {};
  for (const n of ['aPos', 'aCol', 'aVec', 'aSF', 'aWi', 'aWw']) loc[n] = gl.getAttribLocation(prog, n);
  const U = {};
  for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uMode', 'uPulse', 'uPal', 'uFlat']) {
    U[n] = gl.getUniformLocation(prog, n);
  }

  function buf(arr, usage = gl.STATIC_DRAW) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, arr instanceof Float32Array ? arr : new Float32Array(arr), usage);
    return { b, n: arr.length / 19 };
  }

  let B = null;
  function show() {
    seedRng(M.seed ?? seed); clearBuffers(); tagPal(palette); buildScene();
    fly = createButterflies();
    ({ butterflies, N_BFLIES, BFLY_ARR, update: updateButterflies } = fly);
    if (B) for (const o of Object.values(B)) gl.deleteBuffer(o.b);
    B = { pts: buf(PTS), hair: buf(HAIR), conn: buf(CONN), pollen: buf(POLLEN), bfly: buf(BFLY_ARR, gl.DYNAMIC_DRAW) };
  }
  show();

  function bind(o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    const S = 76;
    gl.enableVertexAttribArray(loc.aPos);   gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(loc.aCol);   gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(loc.aVec);   gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(loc.aSF);    gl.vertexAttribPointer(loc.aSF, 2, gl.FLOAT, false, S, 36);
    gl.enableVertexAttribArray(loc.aWi);    gl.vertexAttribPointer(loc.aWi, 4, gl.FLOAT, false, S, 44);
    gl.enableVertexAttribArray(loc.aWw);    gl.vertexAttribPointer(loc.aWw, 4, gl.FLOAT, false, S, 60);
  }

  // ============================================================================
  // INTERACTIVE ORBIT, ZOOM, CLICK-TO-SUMMON BUTTERFLIES & HUD CONTROLS
  // ============================================================================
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
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    gl.viewport(0, 0, cv.width, cv.height);
  }
  addEventListener('resize', resize);
  resize();

  const cam = { yaw: 0, pitch: 0.04, tYaw: 0, tPitch: 0.04, dragging: false, lx: 0, ly: 0, moved: false };
  const z0 = innerWidth / innerHeight < 0.8 ? M.zoomPortrait : M.zoom; // keeps the whole bouquet inside the frame
  const zoom = { cur: z0, target: z0 };
  let autoOrbit = true;
  let nectarPulse = 0.25;

  const ptrs = new Map();
  let pinch0 = 0, zoomStart = 1, hintDone = false;
  cam.vyaw = 0; cam.vpitch = 0;
  const hintEl = document.getElementById('hint');
  function hideHint() { if (hintDone) return; hintDone = true; hintEl && hintEl.classList.add('gone'); }
  setTimeout(hideHint, 9000);

  function summon(e) {
    // Tap anywhere to call the butterflies to that spot
    const nx = (e.clientX / W) * 2 - 1;
    const ny = -(e.clientY / H) * 2 + 1;
    const worldX = nx * 1.75;
    const worldY = ny * 1.55 - 0.15;
    butterflies.forEach((b, idx) => {
      if (b.spot) { b.spot.occupied = false; b.spot = null; }
      b.state = 'flying';
      b.stateTimer = rnd(3.5, 6.0);
      const ang = (idx / N_BFLIES) * TAU;
      b.target = [worldX + Math.cos(ang) * 0.35, worldY + Math.sin(ang) * 0.35, rnd(0.55, 1.25)];
    });
  }

  cv.addEventListener('pointerdown', e => {
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    hideHint();
    if (ptrs.size === 1) { cam.dragging = true; cam.moved = false; cam.lx = e.clientX; cam.ly = e.clientY; cam.vyaw = cam.vpitch = 0; }
    else if (ptrs.size === 2) { cam.dragging = false; cam.moved = true; const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomStart = zoom.target; }
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2 && pinch0 > 0) { const [a, b] = [...ptrs.values()]; zoom.target = clamp(zoomStart * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0, 0.55, 2.20); return; }
    if (!cam.dragging) return;
    const dx = e.clientX - cam.lx, dy = e.clientY - cam.ly;
    if (Math.hypot(dx, dy) > 4) cam.moved = true;
    cam.tYaw += dx * 0.0065;
    cam.tPitch = clamp(cam.tPitch + dy * 0.0055, -0.75, 0.75);
    cam.vyaw = cam.vyaw * 0.5 + dx * 0.0065 * 0.5;
    cam.vpitch = cam.vpitch * 0.5 + dy * 0.0055 * 0.5;
    cam.lx = e.clientX; cam.ly = e.clientY;
  });
  function endPtr(e) {
    const tap = cam.dragging && !cam.moved && e.type === 'pointerup';
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch0 = 0;
    if (!ptrs.size) cam.dragging = false;
    if (tap) summon(e);
  }
  cv.addEventListener('pointerup', endPtr);
  cv.addEventListener('pointercancel', endPtr);

  cv.addEventListener('wheel', e => {
    e.preventDefault();
    zoom.target = clamp(zoom.target * Math.exp(-e.deltaY * 0.0012), 0.55, 2.20);
  }, { passive: false });

  // HUD Buttons
  const btnAuto = document.getElementById('btnAuto');
  if (btnAuto) btnAuto.addEventListener('click', () => {
    autoOrbit = !autoOrbit;
    btnAuto.setAttribute('aria-pressed', autoOrbit);
  });

  const btnGlow = document.getElementById('btnGlow');
  if (btnGlow) btnGlow.addEventListener('click', () => {
    nectarPulse = nectarPulse > 0.5 ? 0.25 : 1.0;
    btnGlow.setAttribute('aria-pressed', nectarPulse > 0.5);
  });

  // ============================================================================
  // MAIN RENDER LOOP
  // ============================================================================
  let t = 0, last = performance.now();
  function frameLoop(now) {
    const dt = paused ? 0 : Math.min(0.05, (now - last) / 1000);
    if (bloom.phase === 'opening') { bloom.start ??= now; bloom.progress = Math.min(1, (now - bloom.start) / 1150); if (bloom.progress >= 1) { bloom.phase = 'idle'; bloom.start = null; } }
    adaptDPR(dt);
    last = now;
    t += dt;

    if (autoOrbit && !cam.dragging) {
      // ease toward the slow sway so releasing a drag glides back instead of snapping
      cam.tYaw += (Math.sin(t * 0.26) * 0.28 - cam.tYaw) * 0.02;
      cam.tPitch += ((Math.sin(t * 0.19 + 0.8) * 0.08 + 0.04) - cam.tPitch) * 0.02;
    }
    if (!cam.dragging && !RM && (cam.vyaw || cam.vpitch)) {
      cam.tYaw += cam.vyaw;
      cam.tPitch = clamp(cam.tPitch + cam.vpitch, -0.75, 0.75);
      cam.vyaw *= 0.93; cam.vpitch *= 0.93;
      if (Math.abs(cam.vyaw) < 1e-5) cam.vyaw = 0;
      if (Math.abs(cam.vpitch) < 1e-5) cam.vpitch = 0;
    }
    cam.yaw += (cam.tYaw - cam.yaw) * 0.06;
    cam.pitch += (cam.tPitch - cam.pitch) * 0.06;
    zoom.cur += (zoom.target - zoom.cur) * 0.08;

    // Update 3D butterflies & upload dynamic vertex buffer
    updateButterflies(dt, t);
    gl.bindBuffer(gl.ARRAY_BUFFER, B.bfly.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, BFLY_ARR);

    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cx = Math.cos(cam.pitch), sx = Math.sin(cam.pitch);
    const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];

    const asp = cv.width / cv.height;
    const baseF = Math.min(M.camW / M.spanY, M.camW * asp / M.spanX);

    const drawScene = flat => {
    gl.depthMask(true);
    gl.clearColor(M.background[0], M.background[1], M.background[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.uniformMatrix3fv(U.uR, false, R);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uAsp, asp);
    gl.uniform1f(U.uF, baseF * zoom.cur * (RM ? 1 : 1 + 0.009 * Math.sin(t * 0.6)));
    gl.uniform1f(U.uPs, Math.max(1.8, Math.min(cv.height, cv.width * 1.2) / 900 * 2.65 * Math.sqrt(zoom.cur)));
    gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
    gl.uniform1f(U.uPulse, nectarPulse);
    for (let i = 0; i < palList.length; i++) { const c = palList[i], b0 = palBase[i]; if (c) { palFlat[i * 3] = c[0] - b0[0]; palFlat[i * 3 + 1] = c[1] - b0[1]; palFlat[i * 3 + 2] = c[2] - b0[2]; } }
    gl.uniform3fv(U.uPal, palFlat); gl.uniform1f(U.uFlat, flat ? 1 : 0);

    // 1. Lily Flowers, Stems, Leaves & Anthers
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.uniform1f(U.uMode, 0.0);
    gl.uniform1f(U.uAlpha, 1.0);
    gl.uniform1f(U.uBias, 0.0);
    bind(B.pts);
    gl.drawArrays(gl.POINTS, 0, B.pts.n);
    if (flat) { gl.uniform1f(U.uMode, 2.0); gl.uniform1f(U.uAlpha, 1.0); gl.uniform1f(U.uBias, 0.008); bind(B.bfly); gl.drawArrays(gl.POINTS, 0, B.bfly.n); return; }

    // 2. Gossamer Cobalt-Blue Connecting Threads
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false); 
    gl.uniform1f(U.uAlpha, 0.12);
    bind(B.conn);
    gl.drawArrays(gl.LINES, 0, B.conn.n);

    // 3. Electric Blue Rim Cilia
    gl.uniform1f(U.uAlpha, 0.74);
    gl.uniform1f(U.uBias, 0.004);
    bind(B.hair);
    gl.drawArrays(gl.LINES, 0, B.hair.n);

    // 4. Floating Nectar & Stardust Motes
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.uniform1f(U.uMode, 1.0);
    gl.uniform1f(U.uAlpha, 0.78);
    bind(B.pollen);
    gl.drawArrays(gl.POINTS, 0, B.pollen.n);

    // 5. 3D Particle-Crafted Electric Pink & Cobalt Swallowtail Butterflies
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(true);
    gl.uniform1f(U.uMode, 2.0);
    gl.uniform1f(U.uAlpha, 1.0);
    gl.uniform1f(U.uBias, 0.008);
    bind(B.bfly);
    gl.drawArrays(gl.POINTS, 0, B.bfly.n);
    };
    drawScene(false);
    if (flatReq) { const cb = flatReq; flatReq = null; drawScene(true); cb(cv); drawScene(false); }

    if (!document.documentElement.classList.contains('ready')) document.documentElement.classList.add('ready');
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
  return { show, meta: { [key]: M }, bloom, flat: cb => { flatReq = cb; }, setPaused: v => { paused = v; }, buffers: () => ({ PTS, HAIR, CONN, POLLEN }), butterflies: () => butterflies, landingSpots: () => landingSpots, tpl: () => fly.BFLY_TPL };
}
