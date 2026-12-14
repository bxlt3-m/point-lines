// Colour helpers used by every *.config.js file.

// hex('#d11245') -> [0.82, 0.07, 0.27]   (the 0 to 1 RGB the renderer expects)
export function hex(str) {
  const h = str.replace('#', '');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16) / 255);
}

// rgb(209, 18, 69) -> [0.82, 0.07, 0.27]
export const rgb = (r, g, b) => [r / 255, g / 255, b / 255];

function toHsl([r, g, b]) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function fromHsl([h, s, l]) {
  if (!s) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}

// shiftHue(palette, 120) turns every colour in the palette around the colour wheel by 120 degrees.
// Third argument, either a list of keys to change: shiftHue(p, 120, ['crimson', 'pink'])
// or { skip: [...] } to leave some colours alone:  shiftHue(p, 120, { skip: ['stemDark', 'leafDark'] })
export function shiftHue(palette, degrees, which) {
  const only = Array.isArray(which) ? which : null, skip = (which && which.skip) || [];
  const out = {};
  for (const [k, v] of Object.entries(palette)) {
    if ((only && !only.includes(k)) || skip.includes(k)) { out[k] = v; continue; }
    const [h, s, l] = toHsl(v);
    out[k] = fromHsl([((h + degrees / 360) % 1 + 1) % 1, s, l]);
  }
  return out;
}
