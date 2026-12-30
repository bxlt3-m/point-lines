import { GROUPS } from './groups.js';

export function mountCustomize({ flower, tpl, startViewer, tips = {} }) {
const CFG = flower.config, KEY = flower.key;
if (CFG.seed == null) CFG.seed = 20261110;
const api = startViewer({ canvas: document.getElementById('gl'), flowers: [flower], initial: KEY });
const base = structuredClone(CFG);
const title = CFG.label.split(' · ')[0];
const cloneState = o => structuredClone({ seed: o.seed, view: o.view, palette: o.palette, threads: o.threads, layout: o.layout, butterflies: o.butterflies });
const D = cloneState(CFG);   // draft: what the panel edits
let A = cloneState(CFG);     // last state applied to the flower
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const sp = '<svg class="i sp" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-spin"/></svg>';
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const setCol = (k, c) => { const t = D.palette[k]; t[0] = c[0]; t[1] = c[1]; t[2] = c[2]; };
const setApplied = (k, c) => { const t = CFG.palette[k]; t[0] = c[0]; t[1] = c[1]; t[2] = c[2]; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---- colour maths
const h2 = v => Math.round(v * 255).toString(16).padStart(2, '0');
const toHex = c => '#' + c.map(h2).join('');
const fromHex = s => { s = s.replace('#', ''); if (s.length === 3) s = [...s].map(x => x + x).join(''); return /^[0-9a-f]{6}$/i.test(s) ? [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255) : null; };
function toHsl([r, g, b]) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l * 100]; const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s * 100, l * 100]; }
function fromHsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0), f(8), f(4)]; }

// ---- pending edits: the panel edits a draft; Apply sends it to the flower
const live = () => Object.assign(api.meta[KEY], CFG.view);
const isNums = v => Array.isArray(v) && v.length && v.every(x => typeof x === 'number');
const diffCount = (a, b) => isNums(a) ? (a.some((x, i) => x !== b[i]) ? 1 : 0) : a && typeof a === 'object' ? Object.keys(a).reduce((s, k) => s + diffCount(a[k], b[k]), 0) : (a === b ? 0 : 1);
const pendNote = () => { const n = diffCount(A, D); return n ? ` · applied version only (${n} not applied)` : ''; };
const pend = el('div', 'pend', `<span class="pt" aria-live="polite"></span><div class="pa"><button class="btn" id="discard">Discard</button><button class="btn pri" id="apply">Apply</button></div>`);
function markDirty() { const n = diffCount(A, D); pend.classList.toggle('on', n > 0); $('.pt', pend).textContent = n + ' pending'; pend.setAttribute('aria-label', n + (n === 1 ? ' change not applied' : ' changes not applied')); }

// ---- number field: drag, keyboard, and wheel while focused (no visible arrows or text input)
function numField(label, get, set, min, max, step, onChange) {
  const f = el('div', 'f', `<span class="fill"></span><span class="lb">${label}</span><span class="val"></span>`);
  f.tabIndex = 0; f.setAttribute('role', 'slider'); f.setAttribute('aria-label', label); f.setAttribute('aria-valuemin', min); f.setAttribute('aria-valuemax', max);
  const val = $('.val', f), fill = $('.fill', f), dec = Math.max(0, (String(step).split('.')[1] || '').length);
  const show = () => { const v = get(); val.textContent = v.toFixed(dec); fill.style.width = ((v - min) / (max - min) * 100) + '%'; f.setAttribute('aria-valuenow', v); };
  const put = v => { v = clamp(Math.round(v / step) * step, min, max); set(+v.toFixed(dec)); show(); onChange(); };
  let sx, sv, drag = false;
  f.addEventListener('pointerdown', e => { sx = e.clientX; sv = get(); drag = true; f.setPointerCapture(e.pointerId); });
  f.addEventListener('pointermove', e => { if (drag) put(sv + (e.clientX - sx) / f.clientWidth * (max - min)); });
  f.addEventListener('pointerup', () => drag = false); f.addEventListener('pointercancel', () => drag = false);
  f.addEventListener('pointerleave', () => { if (!drag && document.activeElement === f) f.blur(); });
  f.addEventListener('wheel', e => { if (document.activeElement !== f) return; e.preventDefault(); put(get() + Math.sign(-e.deltaY) * step * (e.shiftKey ? 10 : 1)); }, { passive: false });
  f.addEventListener('keydown', e => { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); put(get() + d * step * (e.shiftKey ? 10 : 1)); } });
  f.refresh = show; show(); return f;
}

// ---- colour picker popover
let pop, fmt = 'HEX';
function closePop(now) { if (!pop) return; const p = pop; pop = null; p.classList.remove('on'); now ? p.remove() : setTimeout(() => p.remove(), 150); }
function openPicker(anchor, key, refreshAll) {
  closePop(true); pop = el('div', 'pop');
  let [H, S, V] = (() => { const c = D.palette[key], mx = Math.max(...c), mn = Math.min(...c), d = mx - mn; const [h] = toHsl(c); return [h, mx ? d / mx : 0, mx]; })();
  pop.innerHTML = `<canvas class="sv" width="240" height="140"></canvas><input class="hue" type="range" min="0" max="360" step="1"><div class="row"><button class="fmt"></button><div class="ins"></div><button class="sq cp" aria-label="Copy value" data-tip="Copy value">${ic('copy')}${sp}</button><button class="sq pip" aria-label="Pick from flower" data-tip="Pick from flower">${ic('pipette')}${sp}</button></div>`;
  const sv = $('.sv', pop), ctx = sv.getContext('2d'), hue = $('.hue', pop), ins = $('.ins', pop);
  const cur = () => { const c = hsv2rgb(H, S, V); return c; };
  function hsv2rgb(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; }
  const draw = () => { const g = ctx.createLinearGradient(0, 0, 240, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, toHex(hsv2rgb(H, 1, 1))); ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 140); const b = ctx.createLinearGradient(0, 0, 0, 140); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, '#000'); ctx.fillStyle = b; ctx.fillRect(0, 0, 240, 140); ctx.beginPath(); ctx.arc(S * 240, (1 - V) * 140, 6, 0, 7); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); };
  const text = c => fmt === 'HEX' ? toHex(c) : fmt === 'RGB' ? `rgb(${c.map(v => Math.round(v * 255)).join(', ')})` : (([h, s, l]) => `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`)(toHsl(c));
  const apply = fromInputs => { const c = cur(); setCol(key, c); if (!fromInputs) fields(); draw(); hue.value = H; refreshAll(); markDirty(); };
  function fields() {
    const c = cur(); ins.innerHTML = '';
    const mk = (v, on) => { const i = el('input'); i.value = v; i.onchange = () => on(i.value); ins.append(i); return i; };
    if (fmt === 'HEX') mk(toHex(c), v => { const x = fromHex(v); if (x) { setRgb(x); } });
    else if (fmt === 'RGB') c.forEach((v, n) => mk(Math.round(v * 255), () => { const a = [...ins.children].map(i => clamp(+i.value || 0, 0, 255) / 255); setRgb(a); }));
    else { const [h, s, l] = toHsl(c); [h, s, l].forEach(v => mk(Math.round(v), () => { const [a, b, d] = [...ins.children].map(i => +i.value || 0); setRgb(fromHsl(clamp(a, 0, 360), clamp(b, 0, 100), clamp(d, 0, 100))); })); }
    $('.fmt', pop).textContent = fmt;
  }
  function setRgb(c) { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn; if (d) H = toHsl(c)[0]; S = mx ? d / mx : 0; V = mx; apply(false); }
  const pick = e => { const r = sv.getBoundingClientRect(); S = clamp((e.clientX - r.left) / r.width, 0, 1); V = 1 - clamp((e.clientY - r.top) / r.height, 0, 1); apply(false); };
  sv.onpointerdown = e => { sv.setPointerCapture(e.pointerId); pick(e); sv.onpointermove = pick; }; sv.onpointerup = () => sv.onpointermove = null;
  hue.oninput = () => { H = +hue.value; apply(false); };
  $('.fmt', pop).onclick = () => { fmt = fmt === 'HEX' ? 'RGB' : fmt === 'RGB' ? 'HSL' : 'HEX'; fields(); };
  $('.cp', pop).onclick = e => busy(e.currentTarget, () => copy(text(cur()), 'Copied ' + fmt, false), 400);
  $('.pip', pop).onclick = e => startLens(key, e.currentTarget);
  document.body.append(pop); requestAnimationFrame(() => pop && pop.classList.add('on')); const r = anchor.getBoundingClientRect();
  pop.style.left = clamp(r.left, 8, innerWidth - 268) + 'px'; pop.style.top = clamp(r.bottom + 6, 8, innerHeight - 300) + 'px';
  hue.value = H; draw(); fields();
}
document.addEventListener('pointerdown', e => { if (!lensOn && pop && !pop.contains(e.target) && !e.target.closest('.c')) closePop(); });

// ---- panel
const groups = GROUPS[KEY] || GROUPS.default;
const nice = k => k.replace(/([A-Z0-9])/g, ' $1').replace(/^./, c => c.toUpperCase()).replace('Lily ', '');
const panel = $('#grid'), refreshers = [];
const section = (title, nodes, info = {}) => {
  const h = el('h3', 'sec', `<span class="st"></span><button class="info" type="button" aria-label="About ${title}" aria-expanded="false">${ic('info')}</button>`);
  $('.st', h).textContent = title; h.dataset.title = title; h.dataset.kind = info.kind || 'other';
  if (info.keys) h.dataset.keys = JSON.stringify(info.keys); if (info.path) h.dataset.path = JSON.stringify(info.path);
  panel.append(h); const g = el('div', 'g'); nodes.forEach(n => g.append(n)); panel.append(g);
};
const refreshAll = () => refreshers.forEach(f => f());
for (const grp of groups) {
  const fs = Object.keys(D.palette).filter(k => groups.find(g => g[1].test(k)) === grp).map(k => {
    const c = el('button', 'f c', `<span class="lb">${nice(k)}</span><span class="hx"></span><i class="sw"></i>`);
    const up = () => { $('.hx', c).textContent = toHex(D.palette[k]); $('.sw', c).style.background = toHex(D.palette[k]); }; up(); refreshers.push(up);
    c.onclick = () => openPicker(c, k, refreshAll); return c; });
  if (fs.length) section(grp[0], fs, { kind: 'colours', keys: Object.keys(D.palette).filter(k => groups.find(g => g[1].test(k)) === grp) });
}
const nf = (l, g, s, a, b, st, fn = markDirty) => { const f = numField(l, g, s, a, b, st, fn); refreshers.push(f.refresh); return f; };
section('View', [['camW', 'Camera width', 3, 12, .05], ['camY', 'Camera height', -1.5, 1.5, .01], ['spanY', 'Span Y', 1, 4, .05], ['spanX', 'Span X', 1, 4, .05]].filter(([k]) => k in D.view).map(([k, l, a, b, s]) => nf(l, () => D.view[k], v => D.view[k] = v, a, b, s)), { kind: 'view' });
const LABELS = { c: 'Position', a: 'Axis', L: 'Size' };
const NOUN = { F: 'Bloom', wilt: 'Wilted', bud: 'Bud' };
const noun = (k, plural) => NOUN[k] || (plural ? nice(k).replace(/s$/, '') : nice(k));
function walkLayout(node, name, out, path = []) {
  const own = [], kids = [];
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === 'number') own.push([LABELS[k] || nice(k), node, k, v]);
    else if (isNums(v)) v.forEach((x, i) => own.push([(LABELS[k] || nice(k)) + (v.length > 1 ? ' ' + 'xyzw'[i] : ''), v, i, x]));
    else if (Array.isArray(v)) v.forEach((x, i) => x && typeof x === 'object' && kids.push([noun(k, true) + ' ' + (i + 1), x, [...path, k, i]]));
    else if (v && typeof v === 'object') kids.push([noun(k), v, [...path, k]]);
  }
  if (own.length) out.push([name, own, path]);
  kids.forEach(([n, o, pth]) => walkLayout(o, name + ' · ' + n, out, pth));
}
const lay = []; walkLayout(D.layout, 'Layout', lay);
for (const [name, fields, pth] of lay) section(name, fields.map(([lab, o, k, v0]) => { const span = Math.max(1, Math.abs(v0) * 1.5); return nf(lab, () => o[k], v => o[k] = v, +(v0 - span).toFixed(2), +(v0 + span).toFixed(2), span > 20 ? .1 : .01); }), { kind: 'layout', path: pth });
const seedF = nf('Seed', () => D.seed, v => D.seed = v, 0, 99999, 1);
const rndBtn = el('button', 'btn', `${ic('rotate')}${sp}Randomize seed`);
rndBtn.onclick = () => { D.seed = Math.floor(Math.random() * 100000); seedF.refresh(); markDirty(); };
if (D.butterflies) {   // butterfly-lily only: how many butterflies and how detailed each one is
  const B = D.butterflies, pt = (lab, k) => nf(lab, () => B.points[k], v => B.points[k] = v, Math.round(base.butterflies.points[k] * .1), Math.round(base.butterflies.points[k] * 2.5), 10);
  section('Butterflies', [nf('Count', () => B.count, v => B.count = v, 0, 16, 1), pt('Fore wing dots', 'fore'), pt('Hind wing dots', 'hind'), pt('Body dots', 'body')], { kind: 'butterflies' });
}
section('Scene', [nf('Threads', () => D.threads.count, v => D.threads.count = v, 0, Math.max(12000, CFG.threads.count * 2), 100), seedF, rndBtn], { kind: 'scene' });

// ---- top bar: reset, preset, hue shift, copy menu, png
const assignDeep = (t, s) => { if (Array.isArray(s)) s.forEach((x, i) => x && typeof x === 'object' ? assignDeep(t[i], x) : (t[i] = x)); else for (const k in s) { const x = s[k]; x && typeof x === 'object' ? assignDeep(t[k], x) : (t[k] = x); } };
const resetAll = () => {
  assignDeep(CFG.view, base.view); assignDeep(CFG.layout, base.layout); CFG.threads.count = base.threads.count; CFG.seed = base.seed; api.meta[KEY].seed = CFG.seed; if (CFG.butterflies) assignDeep(CFG.butterflies, base.butterflies);
  for (const k in base.palette) setApplied(k, base.palette[k]);
  A = cloneState(CFG); assignDeep(D.view, A.view); assignDeep(D.palette, A.palette); assignDeep(D.layout, A.layout); D.threads.count = A.threads.count; D.seed = A.seed; if (D.butterflies) assignDeep(D.butterflies, A.butterflies);
  refreshAll(); markDirty(); live(); api.show(KEY); api.bloom.phase = 'opening'; api.bloom.progress = 0;
};
const frames = n => new Promise(r => { const w = i => i ? requestAnimationFrame(() => w(i - 1)) : setTimeout(r, 30); w(n); });
async function applyDraft() {
  const geom = JSON.stringify([D.layout, D.threads, D.seed, D.butterflies]) !== JSON.stringify([A.layout, A.threads, A.seed, A.butterflies]);
  document.body.classList.add('applying'); pend.querySelectorAll('button').forEach(b => b.disabled = true); loading(true);
  try {
    await frames(2);                       // let the browser paint the loading state before the heavy work
    assignDeep(CFG.view, D.view); assignDeep(CFG.layout, D.layout); CFG.threads.count = D.threads.count; CFG.seed = D.seed; if (CFG.butterflies) assignDeep(CFG.butterflies, D.butterflies);
    for (const k in D.palette) setApplied(k, D.palette[k]);
    live(); api.meta[KEY].seed = CFG.seed;
    if (geom) api.show(KEY);
    A = cloneState(D); markDirty();
    cv.animate([{ opacity: .78 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.23,1,.32,1)' });
    await new Promise(r => setTimeout(r, 450));
  } finally { loading(false); document.body.classList.remove('applying'); pend.querySelectorAll('button').forEach(b => b.disabled = false); }
}
const discardDraft = () => { assignDeep(D.view, A.view); assignDeep(D.palette, A.palette); assignDeep(D.layout, A.layout); D.threads.count = A.threads.count; D.seed = A.seed; if (D.butterflies) assignDeep(D.butterflies, A.butterflies); refreshAll(); markDirty(); };
$('#reset').onclick = e => busy(e.currentTarget, () => new Promise(res => { loading(true); setTimeout(() => { resetAll(); const w = () => api.bloom.phase === 'idle' ? (loading(false), res()) : requestAnimationFrame(w); requestAnimationFrame(w); }, 60); }), 500);

const r2 = n => +n.toFixed(4);
const jsn = o => JSON.stringify(o, (k, v) => typeof v === 'number' ? r2(v) : v, 2).replace(/\n/g, '\n  ');
const configText = () => {
  if (CFG.butterflies) {   // butterfly-lily keeps the lily and the butterflies in two config files
    const bk = Object.keys(CFG.palette).filter(k => /^butterfly/.test(k)), lk = Object.keys(CFG.palette).filter(k => !/^butterfly/.test(k));
    const pal = ks => ks.map(k => `    ${k}: hex('${toHex(CFG.palette[k])}'),`).join('\n');
    const view = Object.entries(CFG.view).map(([k, x]) => k === 'background' ? `${k}: hex('${toHex(x)}')` : `${k}: ${r2(x)}`).join(', ');
    return `// ===== butterfly-lily/js/lily.config.js =====\nimport { hex } from '../../shared/engine/color.js';\n\nexport default {\n  label: ${JSON.stringify(CFG.label)},\n  seed: ${CFG.seed},\n  view: { ${view} },\n  palette: {\n${pal(lk)}\n  },\n  threads: ${jsn(CFG.threads)},\n  layout: ${jsn(CFG.layout)},\n};\n\n// ===== butterfly-lily/js/butterflies.config.js =====\nimport { hex } from '../../shared/engine/color.js';\n\nexport default {\n  count: ${CFG.butterflies.count},\n  points: ${jsn(CFG.butterflies.points)},\n  palette: {\n${pal(bk)}\n  },\n};\n`;
  }
  const view = Object.entries(CFG.view).map(([k, x]) => k === 'background' ? `${k}: hex('${toHex(x)}')` : `${k}: ${r2(x)}`).join(', ');
  const pal = Object.entries(CFG.palette).map(([k, c]) => `    ${k}: hex('${toHex(c)}'),`).join('\n');
  const extra = Object.keys(CFG).filter(k => !['label', 'seed', 'view', 'palette', 'threads', 'layout'].includes(k)).map(k => `  ${k}: ${jsn(CFG[k])},\n`).join('');
  return `import { hex } from '../../../shared/engine/color.js';\n\nexport default {\n  label: ${JSON.stringify(CFG.label)},\n  seed: ${CFG.seed},\n  view: { ${view} },\n  palette: {\n${pal}\n  },\n  threads: ${jsn(CFG.threads)},\n  layout: ${jsn(CFG.layout)},\n${extra}};\n`;
};
const userCfg = () => JSON.stringify({ seed: CFG.seed, view: CFG.view, palette: CFG.palette, threads: CFG.threads, layout: CFG.layout, butterflies: CFG.butterflies }, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v);
const sourceText = () => tpl.replace('/*__USER__*/null', () => userCfg());
const promptText = () => `Add the "${CFG.label}" WebGL flower (points and hairlines on black) to my website.

The file below is a complete, self-contained component: no libraries, no build step. My settings (colours, camera framing, layout) are in the USER_CONFIG object at the top; keep them unchanged.

- Put the canvas and the scripts where the flower should appear on my page. Ask me where if it is not clear.
- The component sizes itself to the whole window. If I want it inside a section instead, adapt the sizing and tell me.
- Keep the drawing code as it is. Respect prefers-reduced-motion and handle WebGL being unavailable.

\`\`\`html
${sourceText()}\`\`\`
`;
function copy(text, msg, warn) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(() => { const a = el('textarea'); a.value = text; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }); toast(msg + (warn === false ? '' : pendNote())); }
function toast(m) { const x = $('#toast'); x.textContent = m; x.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => x.classList.remove('on'), 1600); }
const menu = $('#menu'); $('#ai').onclick = e => { e.stopPropagation(); $('#ai').setAttribute('aria-expanded', menu.classList.toggle('on')); }; document.addEventListener('click', () => { menu.classList.remove('on'); $('#ai').setAttribute('aria-expanded', 'false'); });
$('#m-prompt').onclick = async e => { e.stopPropagation(); await busy(e.currentTarget, () => copy(promptText(), 'Prompt copied'), 450); closeMenu(); };
$('#m-source').onclick = async e => { e.stopPropagation(); await busy(e.currentTarget, () => copy(sourceText(), 'Component source copied'), 450); closeMenu(); };
$('#m-config').onclick = async e => { e.stopPropagation(); await busy(e.currentTarget, () => copy(configText(), 'Configuration copied'), 450); closeMenu(); };
$('#png').onclick = e => busy(e.currentTarget, () => new Promise(res => requestAnimationFrame(() => { const a = el('a'); a.href = $('#gl').toDataURL('image/png'); a.download = KEY + '-customized.png'; a.click(); toast('PNG saved' + pendNote()); res(); })), 700);
$('#ai').setAttribute('aria-expanded', 'false');

// ---- frame: zoom (Fit / 100%), minimap, full screen
const frame = $('#frame'), stage = $('#stage'), cv = $('#gl');
let fitS = .5, s = .5, fitMode = true, px = 0, py = 0;
const MAXS = 2.5;
function apply() {
  const fw = stage.clientWidth, fh = stage.clientHeight, iw = innerWidth, ih = innerHeight;
  fitS = Math.min(fw / iw, fh / ih) * .96;
  if (fitMode) { s = fitS; px = py = 0; }
  s = clamp(s, Math.min(.25, fitS), MAXS);
  px = clamp(px, -iw * s / 2, iw * s / 2); py = clamp(py, -ih * s / 2, ih * s / 2);
  cv.style.transform = `translate(-50%,-50%) translate(${px}px,${py}px) scale(${s})`;
  $('#pct').textContent = Math.round(s * 100) + '%';
  const one = !fitMode && Math.abs(s - 1) < .005; $('#fit').classList.toggle('on', fitMode); $('#one').classList.toggle('on', one); $('#fitseg').dataset.m = fitMode ? 'fit' : one ? 'one' : 'none';
}
const zoomTo = v => { fitMode = false; s = v; apply(); };
$('#zi').onclick = () => zoomTo(s * 1.25); $('#zo').onclick = () => zoomTo(s / 1.25);
$('#fit').onclick = () => { fitMode = true; apply(); }; $('#one').onclick = () => { fitMode = false; px = py = 0; s = 1; apply(); };
stage.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); cv.style.transition = 'none'; zoomTo(s * Math.exp(-e.deltaY * .0015)); requestAnimationFrame(() => cv.style.transition = ''); }, { passive: false, capture: true });
const setFull = on => { frame.classList.toggle('full', on); document.body.classList.toggle('fs', on); fitMode = true; apply(); };
$('#expand').onclick = () => setFull(true); $('#close').onclick = () => setFull(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && frame.classList.contains('full')) setFull(false); });
new ResizeObserver(apply).observe(stage); addEventListener('resize', apply); apply();

// ---- Rotate / Pan, tooltips, shortcuts
let mode = 'rotate', space = false, gest = false, last = null; const pts = new Map();
const setMode = m => { mode = m; $('#seg').dataset.m = m; stage.dataset.mode = m; for (const [id, k] of [['#rot', 'rotate'], ['#pan', 'pan']]) { $(id).classList.toggle('on', m === k); $(id).setAttribute('aria-pressed', m === k); } };
$('#rot').onclick = () => setMode('rotate'); $('#pan').onclick = () => setMode('pan');
const wantsPan = e => mode === 'pan' || space || e.button === 1 || e.button === 2;
const metrics = () => { const a = [...pts.values()]; if (a.length < 2) return { d: 0, x: a[0].x, y: a[0].y }; return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; };
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('pointerdown', e => {
  if (lensOn) { moveLens(e); e.stopPropagation(); e.preventDefault(); return; }
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size > 1 || wantsPan(e)) { e.stopPropagation(); e.preventDefault(); stage.setPointerCapture(e.pointerId); gest = true; last = metrics(); cv.style.transition = 'none'; stage.classList.add('grab'); }
}, true);
stage.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!gest) return; e.stopPropagation(); const m = metrics(); fitMode = false;
  if (pts.size > 1 && last.d) s = clamp(s * m.d / last.d, .25, MAXS);
  px += m.x - last.x; py += m.y - last.y; last = m; apply();
});
const endPtr = e => { pts.delete(e.pointerId); if (!pts.size) { gest = false; cv.style.transition = ''; stage.classList.toggle('grab', space); } else last = metrics(); };
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);
['touchstart', 'touchmove'].forEach(t => stage.addEventListener(t, e => { if (mode === 'pan' || e.touches.length > 1) e.stopPropagation(); }, true));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && card.classList.contains('on')) { closeCard(); return; }
  const t = e.target, tag = t.tagName, field = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
  if (field || tag === 'BUTTON') e.stopImmediatePropagation();
  if (field || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (e.key === ' ') { if (tag !== 'BUTTON') { e.stopImmediatePropagation(); e.preventDefault(); space = true; stage.classList.add('grab'); } }
  else if (k === 'r') setMode('rotate'); else if (k === 'h') setMode('pan');
  else if (k === 'f') setFull(!frame.classList.contains('full'));
  else if (e.key === '+' || e.key === '=') zoomTo(s * 1.25); else if (e.key === '-') zoomTo(s / 1.25); else if (e.key === '0') { fitMode = true; apply(); }
}, true);
addEventListener('keyup', e => { if (e.key === ' ') { space = false; if (!gest) stage.classList.remove('grab'); } });
addEventListener('scroll', () => closePop(), { passive: true });
const tip = el('div', 'tip'); tip.setAttribute('role', 'tooltip'); document.body.append(tip);
const showTip = t => { const r = t.getBoundingClientRect(); tip.innerHTML = t.dataset.tip + (t.dataset.kbd ? `<kbd>${t.dataset.kbd}</kbd>` : ''); tip.classList.add('on'); const w = tip.offsetWidth; tip.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; tip.style.top = (r.top < 72 ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + 'px'; };
const hideTip = () => tip.classList.remove('on');
document.addEventListener('pointerover', e => { const t = e.target.closest && e.target.closest('[data-tip]'); t && e.pointerType !== 'touch' ? showTip(t) : hideTip(); });
document.addEventListener('focusin', e => { const t = e.target.closest('[data-tip]'); t && e.target.matches(':focus-visible') ? showTip(t) : hideTip(); });
addEventListener('scroll', hideTip, { passive: true }); document.addEventListener('pointerdown', hideTip);

// ---- loading states
async function busy(btn, fn, min = 450) {
  if (btn.classList.contains('busy')) return;
  btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true'); const t0 = performance.now();
  try { await fn(); } finally { await new Promise(r => setTimeout(r, Math.max(0, min - (performance.now() - t0)))); btn.classList.remove('busy'); btn.removeAttribute('aria-busy'); }
}
['#reset', '#png', '#m-prompt', '#m-source', '#m-config'].forEach(s => $(s).insertAdjacentHTML('afterbegin', sp));
const bar = $('#lbar'), loading = on => bar.classList.toggle('on', on);
const closeMenu = () => { menu.classList.remove('on'); $('#ai').setAttribute('aria-expanded', 'false'); };
(function waitIdle() { api.bloom.phase === 'idle' ? loading(false) : requestAnimationFrame(waitIdle); })();

// ---- pipette lens: reads the flower with its palette colours (no lighting or fade)
let lensOn = false, lensKey = null, shot = null, shotCtx = null;
const lens = el('div', 'lens', '<canvas width="126" height="126"></canvas><span></span>'); document.body.append(lens);
const lc = $('canvas', lens).getContext('2d'), lhex = $('span', lens);
function startLens(key, btn) {
  busy(btn, () => new Promise(res => api.flat(c => { shot = el('canvas'); shot.width = c.width; shot.height = c.height; shotCtx = shot.getContext('2d', { willReadFrequently: true }); shotCtx.drawImage(c, 0, 0); res(); })), 400)
    .then(() => { lensOn = true; lensKey = key; document.body.classList.add('picking'); toast('Move over the flower, then click to pick'); });
}
const endLens = () => { lensOn = false; lens.classList.remove('on'); document.body.classList.remove('picking'); };
const sample = e => { const r = cv.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / r.width * shot.width), y: Math.floor((e.clientY - r.top) / r.height * shot.height) }; };
function moveLens(e) {
  const { x, y } = sample(e), d = shotCtx.getImageData(x - 4, y - 4, 9, 9).data;
  lc.clearRect(0, 0, 126, 126);
  for (let b = 0; b < 9; b++) for (let a = 0; a < 9; a++) { const k = (b * 9 + a) * 4; lc.fillStyle = `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`; lc.fillRect(a * 14, b * 14, 14, 14); }
  lc.strokeStyle = 'rgba(255,255,255,.18)'; lc.lineWidth = 1; lc.beginPath(); for (let i = 1; i < 9; i++) { lc.moveTo(i * 14, 0); lc.lineTo(i * 14, 126); lc.moveTo(0, i * 14); lc.lineTo(126, i * 14); } lc.stroke();
  lc.strokeStyle = '#fff'; lc.lineWidth = 2; lc.strokeRect(57, 57, 14, 14);
  lhex.textContent = toHex([d[160] / 255, d[161] / 255, d[162] / 255]);
  lens.style.left = e.clientX + 'px'; lens.style.top = (e.clientY + (e.pointerType === 'touch' ? -90 : 0)) + 'px'; lens.classList.add('on');
}
document.addEventListener('pointermove', e => { if (!lensOn) return; e.target.closest && e.target.closest('#stage') ? moveLens(e) : lens.classList.remove('on'); });
document.addEventListener('pointerup', e => {
  if (!lensOn) return;
  if (e.target.closest && e.target.closest('#stage')) {
    const { x, y } = sample(e), d = shotCtx.getImageData(x, y, 1, 1).data;
    if (d[0] + d[1] + d[2] < 9) { toast('Nothing to pick there'); return; }
    const c = [d[0] / 255, d[1] / 255, d[2] / 255]; setCol(lensKey, c); refreshAll(); markDirty(); closePop(true); toast('Picked ' + toHex(c));
  }
  endLens();
});
addEventListener('keydown', e => { if (lensOn && e.key === 'Escape') { e.stopImmediatePropagation(); endLens(); } }, true);

// ---- section info cards: a small picture and a plain sentence, loaded the first time a card opens
const KIND_TEXT = { colours: 'Changes the colours in this group. Each swatch is one shade of the flower.', view: 'Changes how the flower is framed: how big it looks and where it sits in the picture.', layout: 'Moves, turns or resizes one part of the flower. Use the sliders to see what changes.', scene: 'Sets how many fine threads float around the flower and the random pattern of its dots and hairs.', butterflies: 'Sets how many butterflies fly around the flower and how many dots draw each part of them.' };
const card = el('div', 'infocard', '<div class="im"><img alt="" decoding="async"></div><p></p><button class="x" type="button" aria-label="Close">' + ic('close') + '</button>');
card.id = 'infocard'; card.setAttribute('role', 'tooltip'); document.body.append(card);
const cimg = $('img', card), cp = $('p', card), coarse = matchMedia('(hover: none)');
let openBtn = null, hideT = 0, showT = 0;
function placeCard(btn) {
  const r = btn.getBoundingClientRect(), w = Math.min(272, innerWidth - 16); card.style.width = w + 'px';
  const h = card.offsetHeight, below = innerHeight - r.bottom >= h + 12 || r.top < h + 12;
  card.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
  card.style.top = clamp(below ? r.bottom + 6 : r.top - h - 6, 8, Math.max(8, innerHeight - h - 8)) + 'px';
}
function openCard(btn) {
  clearTimeout(hideT); clearTimeout(showT); const h = btn.closest('.sec'), t = tips[h.dataset.title] || {};
  if (openBtn && openBtn !== btn) openBtn.setAttribute('aria-expanded', 'false');
  openBtn = btn; btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-describedby', 'infocard');
  cp.textContent = t.text || KIND_TEXT[h.dataset.kind] || '';
  cimg.classList.remove('ok'); card.classList.toggle('noimg', !t.img);
  if (t.img) { cimg.onload = () => cimg.classList.add('ok'); if (cimg.getAttribute('src') !== t.img) cimg.src = t.img; else cimg.classList.add('ok'); }
  placeCard(btn); card.classList.add('on');
}
const closeCard = () => { clearTimeout(showT); card.classList.remove('on'); if (openBtn) openBtn.setAttribute('aria-expanded', 'false'); openBtn = null; };
const later = () => { clearTimeout(hideT); hideT = setTimeout(closeCard, 160); };
panel.addEventListener('pointerover', e => { const b = e.target.closest('.info'); if (b && e.pointerType === 'mouse') { clearTimeout(hideT); showT = setTimeout(() => openCard(b), 90); } });
panel.addEventListener('pointerout', e => { if (e.target.closest('.info') && e.pointerType === 'mouse') { clearTimeout(showT); later(); } });
card.addEventListener('pointerenter', () => clearTimeout(hideT)); card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(); });
panel.addEventListener('click', e => { const b = e.target.closest('.info'); if (b) { openBtn === b && card.classList.contains('on') && (e.detail || coarse.matches) ? closeCard() : openCard(b); } });
panel.addEventListener('focusin', e => { const b = e.target.closest('.info'); if (b && b.matches(':focus-visible')) openCard(b); });
panel.addEventListener('focusout', e => { if (e.target.closest('.info') && !card.matches(':hover')) later(); });
$('.x', card).onclick = closeCard;
document.addEventListener('pointerdown', e => { if (card.classList.contains('on') && !card.contains(e.target) && !e.target.closest('.info')) closeCard(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && card.classList.contains('on')) closeCard(); }, true);
addEventListener('scroll', closeCard, { passive: true }); addEventListener('resize', closeCard);

$('.side').append(pend); $('#apply').insertAdjacentHTML('afterbegin', sp);
$('#apply').onclick = e => busy(e.currentTarget, applyDraft, 600); $('#discard').onclick = discardDraft; markDirty();
if (new URLSearchParams(location.search).has('sections')) window.__sections = [...panel.querySelectorAll('.sec')].map(h => ({ title: h.dataset.title, kind: h.dataset.kind, keys: h.dataset.keys && JSON.parse(h.dataset.keys), path: h.dataset.path && JSON.parse(h.dataset.path) }));
$('.head h1').textContent = 'Customize · ' + title; document.title = 'Customize · ' + title + ' · Point-Lines';
}
