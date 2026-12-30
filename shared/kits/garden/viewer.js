// The viewer: compiles the shader, owns the camera, input, bloom transition and the render loop.
// startViewer({ canvas, flowers, initial }) draws one flower or a whole set with the pill switcher.
import { VS, FS } from './shaders.js';
import { clamp, seedRng, smooth } from '../../engine/math.js';
import { CONN, FIL, HAIR, PTS, clearBuffers } from './buffers.js';
import { createGL, watchContext } from '../../engine/gl.js';

export function startViewer({ canvas: cv, flowers, initial = flowers[0].key }) {
  const gl = createGL(cv);
  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s));
    }
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const loc = {};
  for (const n of ['aPos', 'aCol', 'aVec', 'aSF', 'aWi', 'aWw']) loc[n] = gl.getAttribLocation(prog, n);
  const U = {};
  for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uCamW', 'uCamY', 'uBloom', 'uDir', 'uPal', 'uFlat']) {
    U[n] = gl.getUniformLocation(prog, n);
  }

  const B = {
    pts:  { b: gl.createBuffer(), n: 0 },
    hair: { b: gl.createBuffer(), n: 0 },
    fil:  { b: gl.createBuffer(), n: 0 },
    conn: { b: gl.createBuffer(), n: 0 }
  };

  function uploadBuf(slot, arr) {
    gl.bindBuffer(gl.ARRAY_BUFFER, slot.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    slot.n = arr.length / 19;
  }

  function bindBuf(o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    const S = 76;
    gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(loc.aSF);  gl.vertexAttribPointer(loc.aSF,  2, gl.FLOAT, false, S, 36);
    gl.enableVertexAttribArray(loc.aWi);  gl.vertexAttribPointer(loc.aWi,  4, gl.FLOAT, false, S, 44);
    gl.enableVertexAttribArray(loc.aWw);  gl.vertexAttribPointer(loc.aWw,  4, gl.FLOAT, false, S, 60);
  }


  // Palette colours are tagged so every vertex stores which palette entries it blends; the shader rebuilds colours from uPal.
  let palList = [], palBase = [], flatReq = null;
  const palFlat = new Float32Array(64 * 3);
  function tagPal(P) {
    palList = []; palBase = [];
    if (!P) return;
    const ks = Object.keys(P);
    if (ks.length > 64) return;
    ks.forEach((k, i) => { const c = P[k]; if (Array.isArray(c) && c.length === 3) { c.w = { [i]: 1 }; palList[i] = c; palBase[i] = [c[0], c[1], c[2]]; } });
  }

  const FLOWER_META = {};
    for (const f of flowers) FLOWER_META[f.key] = { label: f.config.label, ...f.config.view, seed: f.config.seed, build: f.build };

  const FLOWER_KEYS = Object.keys(FLOWER_META);
  let currentFlower = initial;
  const badgeEl = document.getElementById('badge');

  // Bloom transition state machine: 'closing' -> swap -> 'opening' -> 'idle'
  const bloom = {
    phase: 'opening',
    progress: 0.0,
    pendingKey: null,
    dir: 1.0
  };

  const navEl = document.getElementById('ui'), indEl = document.getElementById('ind');
  function moveInd(instant) {
    if (!navEl || !indEl) return;
    const a = navEl.querySelector('.pill.active');
    if (!a) return;
    if (instant) indEl.style.transition = 'none';
    indEl.style.width = a.offsetWidth + 'px';
    indEl.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    if (instant) { void indEl.offsetWidth; indEl.style.transition = ''; }
  }
  function applyFlowerGeometry(key) {
    const meta = FLOWER_META[key];
    if (!meta) return;
    currentFlower = key;

    if (badgeEl) {
      badgeEl.style.opacity = '0';
      badgeEl.style.transform = 'translateX(-50%) translateY(-4px)';
      setTimeout(() => {
        badgeEl.textContent = meta.label;
        badgeEl.style.opacity = '1';
        badgeEl.style.transform = 'translateX(-50%) translateY(0)';
      }, 140);
    }
    if (meta.background) document.body.style.background = `rgb(${meta.background.map(v => Math.round(v * 255)).join(',')})`;

    document.querySelectorAll('.pill').forEach(btn => {
      const active = btn.dataset.flower === key;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
      if (active) btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });

    seedRng(meta.seed ?? 20261110);
    clearBuffers();
    const fl = flowers.find(f => f.key === key);
    tagPal(fl && fl.config && fl.config.palette);
    meta.build();

    uploadBuf(B.pts, PTS);
    uploadBuf(B.hair, HAIR);
    uploadBuf(B.fil, FIL);
    uploadBuf(B.conn, CONN);
  }

  function transitionToFlower(key, dir = 1.0) {
    if (!FLOWER_META[key]) return;
    if (key === currentFlower && bloom.phase === 'idle') return;
    bloom.dir = dir;
    bloom.pendingKey = key;
    // If already mid-close, keep closing; otherwise fold current flower inward first
    if (bloom.phase !== 'closing') {
      bloom.phase = 'closing';
    }
  }

  function stepFlower(delta) {
    const idx = FLOWER_KEYS.indexOf(bloom.pendingKey || currentFlower);
    const nextIdx = (idx + delta + FLOWER_KEYS.length) % FLOWER_KEYS.length;
    transitionToFlower(FLOWER_KEYS[nextIdx], delta >= 0 ? 1.0 : -1.0);
  }

  if (navEl) navEl.addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (btn && btn.dataset.flower) {
      document.querySelectorAll('.pill').forEach(b => { const on = b === btn; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
      moveInd(false);
      const curIdx = FLOWER_KEYS.indexOf(currentFlower);
      const nextIdx = FLOWER_KEYS.indexOf(btn.dataset.flower);
      transitionToFlower(btn.dataset.flower, nextIdx >= curIdx ? 1.0 : -1.0);
    }
  });

  // Load initial flower and unfurl on page open
  applyFlowerGeometry(initial);
  moveInd(true);
  addEventListener('resize', () => moveInd(true));
  addEventListener('load', () => moveInd(true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveInd(true));
  bloom.phase = 'opening';
  bloom.progress = 0.0;

  // Viewport & Responsive Sizing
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
    W = innerWidth;
    H = innerHeight;
    cv.width = W * DPR;
    cv.height = H * DPR;
    gl.viewport(0, 0, cv.width, cv.height);
  }
  addEventListener('resize', resize);
  resize();

  // Mouse, Touch Drag & Pinch-to-Zoom Controls
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const zoom = { cur: 1.0, target: 1.0 };
  let isDragging = false, lastX = 0, lastY = 0, pinchDist = 0;

  const hover = { x: 0, y: 0 }, orbit = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, ptrs = new Set();
  function syncTarget() {
    mouse.tx = clamp(hover.x + orbit.x, -1.4, 1.4);
    mouse.ty = clamp(hover.y + orbit.y, -1.4, 1.4);
  }
  cv.addEventListener('pointerdown', e => {
    ptrs.add(e.pointerId);
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    isDragging = ptrs.size === 1;
    lastX = e.clientX; lastY = e.clientY; vel.x = vel.y = 0;
  });
  const endPtr = e => { ptrs.delete(e.pointerId); if (!ptrs.size) isDragging = false; };
  addEventListener('pointerup', endPtr);
  addEventListener('pointercancel', endPtr);
  addEventListener('pointermove', e => {
    if (isDragging) {
      const dx = (e.clientX - lastX) / Math.max(W, 1) * 2.4;
      const dy = (e.clientY - lastY) / Math.max(H, 1) * 2.4;
      lastX = e.clientX; lastY = e.clientY;
      orbit.x = clamp(orbit.x + dx, -1.4, 1.4);
      orbit.y = clamp(orbit.y + dy, -1.4, 1.4);
      vel.x = vel.x * 0.5 + dx * 0.5; vel.y = vel.y * 0.5 + dy * 0.5;
    } else if (e.pointerType === 'mouse') {
      hover.x = (e.clientX / W) * 2 - 1;
      hover.y = (e.clientY / H) * 2 - 1;
    }
    syncTarget();
  });

  cv.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });

  cv.addEventListener('touchmove', e => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (pinchDist > 0) {
        zoom.target = clamp(zoom.target * (d / pinchDist), 0.55, 2.10);
      }
      pinchDist = d;
    }
  }, { passive: true });

  cv.addEventListener('wheel', e => {
    e.preventDefault();
    zoom.target = clamp(zoom.target * Math.exp(-e.deltaY * 0.0012), 0.55, 2.10);
  }, { passive: false });

  // Keyboard Navigation: Arrow Keys, Number Keys & Space Pause
  let paused = false, t = 0, last = performance.now();
  addEventListener('keydown', e => {
    if (e.key === ' ') {
      paused = !paused;
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepFlower(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepFlower(-1);
    } else if (e.key >= '1' && e.key <= String(FLOWER_KEYS.length)) {
      const idx = Number(e.key) - 1;
      const curIdx = FLOWER_KEYS.indexOf(currentFlower);
      transitionToFlower(FLOWER_KEYS[idx], idx >= curIdx ? 1.0 : -1.0);
    }
  });

  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    adaptDPR(dt);
    last = now;
    if (!paused) t += dt;

    // Advance bloom transition state machine
    if (bloom.phase === 'closing') {
      bloom.progress = Math.max(0.0, bloom.progress - dt / 0.42);
      if (bloom.progress <= 0.0) {
        if (bloom.pendingKey) {
          applyFlowerGeometry(bloom.pendingKey);
          bloom.pendingKey = null;
        }
        bloom.phase = 'opening';
      }
    } else if (bloom.phase === 'opening') {
      bloom.progress = Math.min(1.0, bloom.progress + dt / 1.15);
      if (bloom.progress >= 1.0) {
        bloom.phase = 'idle';
      }
    }

    if (!isDragging && !RM && (vel.x || vel.y)) {
      orbit.x = clamp(orbit.x + vel.x, -1.4, 1.4); orbit.y = clamp(orbit.y + vel.y, -1.4, 1.4);
      vel.x *= 0.93; vel.y *= 0.93;
      if (Math.abs(vel.x) < 1e-4) vel.x = 0;
      if (Math.abs(vel.y) < 1e-4) vel.y = 0;
      syncTarget();
    }
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    zoom.cur += (zoom.target - zoom.cur) * 0.08;

    const ay = Math.sin(t * 0.23) * 0.10 + mouse.x * 0.32;
    const ax = Math.sin(t * 0.17 + 1.0) * 0.04 + mouse.y * 0.18;
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const cx = Math.cos(ax), sx = Math.sin(ax);

    const R = [
      cy, sx * sy, -cx * sy,
      0,  cx,      sx,
      sy, -sx * cy, cx * cy
    ];

    const meta = FLOWER_META[currentFlower];
    const asp = cv.width / cv.height;
    const baseF = Math.min(meta.camW / meta.spanY, (meta.camW * asp) / meta.spanX);

    const drawScene = flat => {
    gl.depthMask(true);
    const bg = meta.background || [0, 0, 0];
    gl.clearColor(bg[0], bg[1], bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.uniformMatrix3fv(U.uR, false, R);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uAsp, asp);
    gl.uniform1f(U.uCamW, meta.camW);
    gl.uniform1f(U.uCamY, meta.camY);
    gl.uniform1f(U.uF, baseF * zoom.cur * (RM ? 1 : 1 + 0.009 * Math.sin(t * 0.6)));
    gl.uniform1f(U.uPs, Math.max(1.45, (Math.min(cv.height, cv.width * 1.2) / 900) * 2.25 * Math.sqrt(zoom.cur)));
    gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
    gl.uniform1f(U.uBloom, bloom.progress);
    gl.uniform1f(U.uDir, bloom.dir);
    for (let i = 0; i < palList.length; i++) { const c = palList[i], b0 = palBase[i]; if (c) { palFlat[i * 3] = c[0] - b0[0]; palFlat[i * 3 + 1] = c[1] - b0[1]; palFlat[i * 3 + 2] = c[2] - b0[2]; } }
    gl.uniform3fv(U.uPal, palFlat);
    gl.uniform1f(U.uFlat, flat ? 1 : 0);

    // 1. Opaque point-cloud pass
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.uniform1f(U.uAlpha, 1.0);
    gl.uniform1f(U.uBias, 0.0);
    bindBuf(B.pts);
    gl.drawArrays(gl.POINTS, 0, B.pts.n);
    if (flat) return;

    // 2. Blended gossamer background lines, continuous stamen filaments & cilia
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);

    if (B.conn.n > 0) {
      gl.uniform1f(U.uAlpha, 0.12);
      bindBuf(B.conn);
      gl.drawArrays(gl.LINES, 0, B.conn.n);
    }
 
    if (B.fil.n > 0) {
      gl.uniform1f(U.uAlpha, 0.88);
      gl.uniform1f(U.uBias, 0.002);
      bindBuf(B.fil);
      gl.drawArrays(gl.LINES, 0, B.fil.n);
    }

    if (B.hair.n > 0) {
      gl.uniform1f(U.uAlpha, 0.72);
      gl.uniform1f(U.uBias, 0.004);
      bindBuf(B.hair);
      gl.drawArrays(gl.LINES, 0, B.hair.n);
    }
    };
    drawScene(false);
    if (flatReq) { const cb = flatReq; flatReq = null; drawScene(true); cb(cv); drawScene(false); }

    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
    return { show: applyFlowerGeometry, meta: FLOWER_META, flat: cb => { flatReq = cb; }, buffers: () => ({ PTS, HAIR, FIL, CONN }), bloom };

}
