// Tulip bouquet: geometry builder. Colours, sizes and positions come from tulip.config.js.
import { LIGHT, TAU, clamp, cross, mix3, norm, rand, rnd, smooth } from '../../shared/engine/math.js';
import { CONN, HAIR, PTS, frame, put, surfSamples } from '../../shared/kits/tulip/buffers.js';
import CFG from './tulip.config.js';
const PAL = CFG.palette;
const LAY = CFG.layout;

const C = {
  crimson: PAL.crimson, pink: PAL.pink, pale: PAL.pale, deep: PAL.deep,
  indigo: PAL.indigo, gold: PAL.gold, backPink: PAL.backPink, backGreen: PAL.backGreen,
  wiltY: PAL.wiltY, wiltP: PAL.wiltP, leafD: PAL.leafD, leafL: PAL.leafL,
};

export function tulipSurface(o) {
  const N = 140, R = new Float32Array(N + 1), Zt = new Float32Array(N + 1), PH = new Float32Array(N + 1);
  let r = 0.04 * o.L, z = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const ph = o.phi0 - o.cup * Math.sin(Math.PI * Math.pow(u, 0.74)) + o.lip * Math.pow(u, 3.0);
    R[i] = r; Zt[i] = z; PH[i] = ph;
    r += Math.sin(ph) * o.L / N; z += Math.cos(ph) * o.L / N;
  }
  const ca = Math.cos(o.az), sa = Math.sin(o.az);
  // Broad oval tulip tepal silhouette (wide mid-belly, rounded-pointed tip)
  const width = u => o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.68)), 0.56);
  function pos(u, v) {
    const uc = clamp(u, 0, 1), f = uc * N, i = Math.min(N - 1, f | 0), t = f - i;
    const rr = R[i] + (R[i + 1] - R[i]) * t, zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t, ph = PH[i] + (PH[i + 1] - PH[i]) * t;
    const w = width(uc);
    const nr = -Math.cos(ph), nz = Math.sin(ph);
    const tw = o.tw * uc, ct = Math.cos(tw), st = Math.sin(tw);
    const off = w * (
      -o.k * (1.0 - 0.30 * uc) * v * v
      + o.ruf * Math.sin(uc * o.fr + o.ph + v * 1.6) * v * v * smooth(0.45, 0.95, uc)
      - 0.075 * Math.exp(-(v * v) / 0.025) * Math.sin(Math.PI * uc)
    );
    const sv = v * w;
    const sideAmt = sv * ct - off * st, nAmt = sv * st + off * ct;
    const rad = rr + nr * nAmt, zloc = zz + nz * nAmt, tang = sideAmt + o.bend * uc * uc * o.L;
    return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
  }
  function inner(u) { const i = Math.round(clamp(u, 0, 1) * N), ph = PH[i]; return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)]; }
  return { pos, width, inner };
}

export function addTepal(fr, o, mode, nPts, nHair) {
  const S = tulipSurface(o);
  const flameSeed = rnd(0, 40);
  for (let i = 0; i < nPts; i++) {
    const u = Math.pow(rand(), 0.86), v = rnd(-1, 1), av = Math.abs(v);
    const P = S.pos(u, v), e = 0.004;
    const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
    let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
    const ni = S.inner(u); if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
    let n = fr.dir(nl);
    const W = fr.pt(P);
    let front = n[2] > 0; if (!front) n = [-n[0], -n[1], -n[2]];
    let c;
    if (mode === 'leaf') {
      c = mix3(C.leafD, C.leafL, 0.28 + 0.52 * rand() * u);
      const rib = 0.5 + 0.5 * Math.cos(v * 24.0);
      c = mix3(c, C.leafL, 0.16 * rib + (av < 0.06 ? 0.45 : 0));
    } else if (mode === 'wilt') {
      const flame = 0.5 + 0.5 * Math.sin(v * 16.0 + Math.sin(u * 8.0 + flameSeed) * 2.0);
      c = mix3(C.wiltY, C.wiltP, smooth(0.22, 0.88, av) * 0.78 + 0.22 * flame);
      c = mix3(c, C.pale, smooth(0.84, 1.0, av) * 0.78);
      const eye = 1.0 - smooth(0.10, 0.30, u);
      c = mix3(c, C.indigo, eye * 0.85);
    } else if (front) {
      // Rembrandt feathered flames + crimson/rose body + pale rims
      const flame = 0.5 + 0.5 * Math.sin(v * 17.0 + Math.sin(u * 8.5 + flameSeed) * 2.1);
      const flameMask = smooth(0.25, 0.85, flame) * smooth(0.20, 0.90, u);
      c = mix3(C.crimson, C.pink, smooth(0.30, 0.86, av));
      if (av < 0.14 && u > 0.25) c = mix3(c, C.deep, 0.35 * (1 - av / 0.14));
      c = mix3(c, C.pale, Math.max(flameMask * 0.62, Math.max(smooth(0.82, 1.0, av), smooth(0.88, 1.0, u) * 0.55)));
      // Classic tulip dark indigo-plum basal eye ringed with warm gold inside the throat
      const eye = 1.0 - smooth(0.10, 0.31, u);
      const goldRing = smooth(0.16, 0.26, u) * (1.0 - smooth(0.26, 0.38, u));
      c = mix3(c, C.indigo, eye * 0.92);
      c = mix3(c, C.gold, goldRing * 0.78);
    } else {
      c = mix3(C.backPink, C.backGreen, (1 - smooth(0.0, 0.42, u)) * 0.72);
      c = mix3(c, C.pale, smooth(0.82, 1.0, av) * 0.65);
    }
    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    let sh = (0.38 + 0.8 * diff) * (0.58 + 0.42 * smooth(0, 0.28, u)) * (0.84 + 0.3 * rand());
    if (rand() < 0.04) sh *= 1.5;
    c = [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)];
    put(PTS, W, c, [0, 0, 0], rand(), 0);
    if (i % 14 === 0) surfSamples.push(W);
  }
  for (let i = 0; i < nHair; i++) {
    const u = 0.06 + 0.94 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.28);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-.42, .42), d[1] + rnd(-.42, .42), d[2] + rnd(-.42, .42)]);
    const len = o.L * rnd(0.024, 0.072) * (rand() < 0.08 ? 2.1 : 1) * (mode === 'leaf' ? 0.58 : 1);
    const W = fr.pt(P), V = fr.dir(d).map(x => x * len);
    const base = mode === 'leaf' ? PAL.tepalGreen : mode === 'wilt' ? PAL.tepalPaleYellow : PAL.tepalPalePink;
    const tip = mode === 'leaf' ? [0.72, 0.84, 0.62] : [1, 0.96, 0.96];
    const seed = rand();
    put(HAIR, W, base, V, seed, 0); put(HAIR, W, tip, V, seed, 1);
  }
}

export function tulipTepalOpts(L, az, inner, openBoost) {
  return {
    L: L * (inner ? rnd(0.92, 1.0) : rnd(0.95, 1.04)),
    W: L * (inner ? rnd(0.28, 0.33) : rnd(0.26, 0.31)),
    az,
    // Open goblet angle so the dark-gold throat & stamens inside are clearly visible
    phi0: (inner ? 0.82 : 0.94) + openBoost + rnd(-0.04, 0.04),
    cup:  (inner ? 0.48 : 0.56) - openBoost * 0.45 + rnd(-0.04, 0.04),
    lip:  rnd(0.16, 0.32) + openBoost * 0.35,
    tw:   rnd(-0.24, 0.24),
    bend: rnd(-0.06, 0.06),
    k:    inner ? rnd(0.30, 0.38) : rnd(0.34, 0.44),
    ruf:  rnd(0.06, 0.14),
    fr:   rnd(12, 18),
    ph:   rnd(0, TAU),
  };
}

export function addTulipStamens(fr, L) {
  const base = rnd(0, TAU);
  // Central 3-lobed chartreuse-cream pistil column
  for (let k = 0; k < 760; k++) {
    const t = rand(), th = rnd(0, TAU);
    const lobe = 1.0 + 0.26 * Math.cos(3.0 * th) * smooth(0.62, 1.0, t);
    const rad = (0.036 + 0.025 * smooth(0.68, 1.0, t)) * L * lobe * Math.sqrt(rand());
    const p = [rad * Math.cos(th), rad * Math.sin(th), L * 0.48 * t];
    const c = mix3( PAL.tulipStamensLime, PAL.tulipStamensYellow, smooth(0.55, 1.0, t));
    const sh = rnd(0.75, 1.15);
    put(PTS, fr.pt(p), c.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
  }
  // 6 upright stamens
  for (let i = 0; i < 6; i++) {
    const a = base + i * TAU / 6 + rnd(-0.16, 0.16);
    const len = L * rnd(0.46, 0.55), spread = rnd(0.16, 0.24);
    const ca = Math.cos(a), sa = Math.sin(a);
    const at = t => {
      const r = spread * len * Math.sin(t * 1.45);
      const z = len * t;
      return [ca * r, sa * r, z];
    };
    for (let k = 0; k < 360; k++) {
      const t = rand() * 0.60, p = at(t), j = 0.010 * L;
      const c = mix3( PAL.tulipStamensDeepViolet, PAL.tulipStamensOrange, t);
      put(PTS, fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]), c, [0, 0, 0], rand(), 0);
    }
    for (let k = 0; k < 500; k++) {
      const t = 0.56 + 0.44 * rand(), p = at(t), th = rnd(0, TAU);
      const rad = 0.024 * L * Math.sin(Math.PI * ((t - 0.56) / 0.44));
      const ap = [p[0] + rad * Math.cos(th), p[1] + rad * Math.sin(th), p[2]];
      const pollen = rand() < 0.42;
      const c = pollen ? PAL.tulipStamensYellow2 : PAL.tulipStamensDeepViolet2;
      put(PTS, fr.pt(ap), c, [0, 0, 0], rand(), 0);
    }
  }
}

export function addTulip(center, axis, L, opts = {}) {
  const fr = frame(center, axis), base = rnd(0, TAU), droop = !!opts.wilt;
  const openBoost = opts.open ?? (droop ? 0.24 : 0.12);
  const n = opts.n || 14000;
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) {
    const az = base + i * TAU / 3 + (k ? TAU / 6 : 0) + rnd(-0.08, 0.08);
    addTepal(fr, tulipTepalOpts(L, az, k === 1, openBoost), droop ? 'wilt' : 'tulip', k ? n : n * 0.88 | 0, droop ? 450 : 620);
  }
  addTulipStamens(fr, L);
}

export function addLeaf(origin, axis, az, L) {
  const fr = frame(origin, axis);
  addTepal(fr, { L, W: L * 0.22, az, phi0: rnd(0.55, 0.85), cup: rnd(0.18, 0.34), lip: rnd(0.25, 0.5), tw: rnd(-0.5, 0.5), bend: rnd(-0.12, 0.12), k: 0.36, ruf: 0.10, fr: 9, ph: rnd(0, TAU) }, 'leaf', 7200, 200);
}

export function addBud(center, axis, L) {
  const fr = frame(center, axis);
  for (let i = 0; i < 9000; i++) {
    const s = rand(), th = rnd(0, TAU), seam = Math.cos(3 * th);
    const rad = 0.24 * L * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.66)), 0.74) * (1 + 0.08 * seam);
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
    let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.22 - s * 0.45])); if (n[2] < 0) n = n.map(x => -x);
    let c = mix3( PAL.budGreen, PAL.budPink, smooth(0.30, 0.90, s));
    if (seam < -0.72) c = mix3(c, PAL.budGreen2, 0.55);
    const sh = (0.32 + 0.8 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])) * rnd(0.85, 1.15);
    put(PTS, p, c.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
    if (i % 14 === 0) surfSamples.push(p);
    if (i % 22 === 0) {
      const d = fr.dir(norm([Math.cos(th) + rnd(-.4, .4), Math.sin(th) + rnd(-.4, .4), rnd(-.3, .5)])).map(x => x * L * rnd(0.02, 0.05));
      const seed = rand(); put(HAIR, p, PAL.budYellow, d, seed, 0); put(HAIR, p, PAL.budWhite, d, seed, 1);
    }
  }
}

export function addStem(a, ctrl, b, rad) {
  for (let i = 0; i < 4200; i++) {
    const t = rand(), m = 1 - t, th = rnd(0, TAU);
    const c = [0, 1, 2].map(q => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q]);
    const n = [Math.cos(th), 0, Math.sin(th)];
    const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
    const sh = (0.26 + 0.75 * Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2])) * rnd(0.8, 1.15);
    put(PTS, p, [0.24 * sh, 0.46 * sh, 0.20 * sh], [0, 0, 0], rand(), 0);
    if (i % 40 === 0) surfSamples.push(p);
  }
}

export function buildScene() {
  const root = LAY.root;
  // Exact 3 hero blooms + 1 side-angled golden-rose bloom + 1 upright crown bud,
  // tilted forward toward the camera so the inside of every flower cup is clearly visible
  const F = LAY.F;
  const wilt = LAY.wilt;
  const bud = LAY.bud;

  for (const f of [...F, wilt, bud]) {
    const ax = norm(f.a), back = [f.c[0] - ax[0] * 0.75, f.c[1] - ax[1] * 0.75 - 0.32, f.c[2] - ax[2] * 0.75];
    addStem(f.c, back, root, 0.032);
  }

  addLeaf([0.05, 0.55, -0.30], [0.20, 0.90, 0.30], 0.3, 1.05);
  addLeaf([0.08, -0.30, -0.30], [-0.14, 0.90, 0.30], 2.6, 1.02);
  addLeaf([0.18, -0.60, -0.34], [0.48, 0.72, 0.30], 0.0, 1.12);
  addLeaf([0.08, -1.45, -0.30], [-0.48, 0.65, 0.38], 3.3, 1.00);
  addLeaf([0.48, 0.75, -0.38], [0.55, 0.65, 0.24], 0.4, 0.88);

  addBud(bud.c, bud.a, bud.L);
  addTulip(wilt.c, wilt.a, wilt.L, { wilt: true, open: wilt.open, n: 9500 });
  for (const f of F) addTulip(f.c, f.a, f.L, { open: f.open, n: 14000 });

  const bins = new Map(), bh = 0.022;
  surfSamples.forEach((p, i) => { const k = Math.floor(p[1] / bh); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(i); });
  let made = 0, guard = 0;
  while (made < CFG.threads.count && guard++ < 200000) {
    const a = surfSamples[rand() * surfSamples.length | 0];
    const row = bins.get(Math.floor(a[1] / bh) + (rand() * 3 | 0) - 1); if (!row) continue;
    const b = surfSamples[row[rand() * row.length | 0]], dx = Math.abs(a[0] - b[0]);
    if (dx < 0.22 || dx > 0.95) continue;
    const z = Math.min(a[2], b[2]) - rnd(0.2, 0.5), g = rnd(0.3, 0.9);
    const col = [g, g * 0.95, g * 0.93];
    put(CONN, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
    put(CONN, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
    made++;
  }
}
export { buildScene as build };
export { default as config } from './tulip.config.js';
