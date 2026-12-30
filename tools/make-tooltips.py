#!/usr/bin/env python3
"""Photographs each flower and writes the pictures and sentences behind the (i) buttons of the customize pages.

For every section of a page it takes a real screenshot of the flower in headless Chromium. Large parts (petals, leaves)
are shown alone, with everything else removed. Stems and leaves, small or separate parts (a bloom, the bud, the centre) keep the whole
flower and get a white circle and an arrow. The part is found by rendering twice, with and without it, and comparing.
All pictures of a flower are cropped the same way, saved as small WebP files, and listed in customize/<flower>/meta.js.

Dev only. Needs: pip install playwright pillow && playwright install chromium
Usage: python3 tools/make-tooltips.py [flower ...] [--only 'Petals|Threads']      (default: all flowers)
Afterwards run: node tools/make-customize.mjs
"""
import base64, io, json, math, re, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
FLOWERS = ['lily', 'rose', 'spider-lily', 'blue-spider-lily', 'sunflower', 'lavender', 'hydrangea', 'tulip', 'butterfly-lily']
PORT, SIZE, OUT = 8791, 900, (400, 300)
REMOVE = {'Petals', 'Flower'}                                 # large parts: show them alone
WHOLE = {'Stem and leaves', 'Leaves'}                         # one circle round all of it
SPREAD = {'Threads', 'Tepal hairs', 'Glow'}                   # scattered parts: point at the densest spot
POS_KEYS = ['c', 'top', 'mid', 'spkBase']

KNOWN = {
    'Petals': 'Changes the colours of the petals. Each swatch is one shade, and the flower blends between them.',
    'Wilted petal': 'Colours of the drooping, faded petal that hangs at the side of the bunch.',
    'Centre': 'Colours of the middle of each bloom: the long stamens and the throat.',
    'Bud': 'Colours of the closed bud that has not opened yet.',
    'Butterfly colours': 'Colours of the butterflies: wings, body and the shine along their edges.',
    'Butterflies': 'Sets how many butterflies fly around the flower and how many dots draw each part of them.',
    'Glow': 'Colours of the soft glow and light threads in the background of the scene.',
    'Stamens': 'Colours of the stamens in the middle of each bloom.',
    'Tepal hairs': 'Colours of the fine hairs along the edges of the petals.',
    'Stem and leaves': 'Colours of the green stems and leaves.',
    'Threads': 'Colour of the fine threads that float around the flower.',
    'Flower': 'Colours of the blooms. Each swatch is one shade that the flower blends between.',
    'View': 'Changes how the flower is framed: how big it looks and where it sits in the picture.',
    'Scene': 'Threads sets how many fine threads float around the flower. Seed changes the random pattern of its dots and hairs, so the same flower looks slightly different.',
    'Layout': 'Moves the whole bunch together. Small numbers make small moves.',
}
PART = {'wilted': 'the wilted petal', 'bud': 'the bud'}

def slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')

def text_for(sec, movable):
    t = sec['title']
    if t in KNOWN: return KNOWN[t]
    if sec['kind'] == 'colours': return f'Changes the colours of the {t.lower()}.'
    last = t.split(' · ')[-1].lower()
    noun = PART.get(last, last)
    if movable == 'full': return f'Changes {noun}: Position moves it, Axis turns it, and Size makes it bigger or smaller.'
    if 'leaf spec' in last: return f"Changes {noun.replace('leaf spec', 'leaf')}: the numbers set where it grows and how it is shaped."
    return f'Changes {noun}. Each group of numbers moves one point on it, such as its top or its middle.'

JS_SHOT = """() => new Promise(r => { let n = 0; const f = () => { if (++n < 2) requestAnimationFrame(f); else r(document.getElementById('gl').toDataURL('image/png').split(',')[1]); }; requestAnimationFrame(f); })"""
JS_BLACK = """(keys) => { window.__pal = {}; const P = cap.CFG.palette; for (const k of keys) { if (!P[k]) continue; window.__pal[k] = [...P[k]]; P[k][0] = P[k][1] = P[k][2] = 0; } }"""
JS_RESTORE = """() => { const P = cap.CFG.palette; for (const k in window.__pal || {}) for (let i = 0; i < 3; i++) P[k][i] = window.__pal[k][i]; window.__pal = {}; }"""
JS_KEYS = """() => Object.keys(cap.CFG.palette)"""
JS_LEAF = """([path, len]) => { const spec = path.reduce((o, k) => o[k], cap.CFG.layout); if (window.__len === undefined) window.__len = spec[4]; spec[4] = len === null ? window.__len : len; if (len === null) delete window.__len; cap.api.show(cap.KEY); }"""
# Rebuild with just some vertices (by palette colour, or only the thread lines) and some parts moved out of the picture.
# Nothing is painted over, so what stays is complete: no holes where something used to be in front.
JS_ONLY = """async ([kit, keep, away, threads, fixed, flies]) => {
  const B = await import(`/shared/kits/${kit}/buffers.js`), names = Object.keys(cap.CFG.palette);
  window.__moved2 = [];
  for (const p of away) { const o = p.reduce((a, k) => a[k], cap.CFG.layout); for (const k of ['c', 'top', 'mid', 'spkBase']) if (Array.isArray(o[k])) { window.__moved2.push(o[k]); o[k][0] += 100; } }
  if (cap.CFG.butterflies && !flies) { window.__count = cap.CFG.butterflies.count; cap.CFG.butterflies.count = 0; }
  window.__filter = () => { for (const n of ['PTS', 'HAIR', 'FIL', 'CONN', 'POLLEN']) { const a = B[n], out = []; if (!a) continue;
    for (let i = 0; i < a.length; i += 19) { let share = 0, total = 0;
      for (let j = 0; j < 4; j++) { const w = a[i + 15 + j]; total += w; if (keep && keep.includes(names[a[i + 11 + j]])) share += w; }
      if (threads ? n === 'CONN' : (!keep || (total > 0 && share / total >= 0.2) || (fixed && total === 0 && n === 'PTS'))) for (let k = 0; k < 19; k++) out.push(a[i + k]); }
    a.length = 0; for (const v of out) a.push(v); } };
  cap.api.show(cap.KEY); }"""
JS_ALL = """() => { window.__filter = null; window.__moved2.forEach(c => c[0] -= 100); if (cap.CFG.butterflies && window.__count !== undefined) { cap.CFG.butterflies.count = window.__count; delete window.__count; } cap.api.show(cap.KEY); }"""
# hand-tuned circles where the automatic one runs into a neighbour: (size factor, shift x, shift y) in picture pixels
TUNE = {('lily', 'Layout · Bloom 1'): (0.8, -16, -14)}
JS_MOVE = """([path, keys, off]) => {
  const get = (p) => p.reduce((o, k) => o[k], cap.CFG.layout), target = path ? get(path) : null, moved = [];
  const walk = (n) => { if (Array.isArray(n)) { n.forEach(walk); return; } if (!n || typeof n !== 'object') return;
    if (n !== target && keys.some(k => Array.isArray(n[k]))) keys.forEach(k => { if (Array.isArray(n[k])) { moved.push([n[k], [...n[k]]]); n[k][0] += off; } });
    else if (n === target) return; else Object.values(n).forEach(walk); };
  walk(cap.CFG.layout); window.__moved = moved; cap.api.show(cap.KEY); }"""
JS_UNMOVE = """() => { for (const [arr, orig] of window.__moved || []) arr.splice(0, arr.length, ...orig); window.__moved = []; cap.api.show(cap.KEY); }"""
JS_MOVABLE = """([path, keys]) => { const o = path.reduce((a, k) => a[k], cap.CFG.layout); return keys.some(k => Array.isArray(o[k])) ? (Array.isArray(o.c) && Array.isArray(o.a) && typeof o.L === 'number' ? 'full' : 'pos') : 'none'; }"""

def img(b64): return Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGB')

def lit(im, thr=14): return im.convert('L').point(lambda v: 255 if v > thr else 0)

def crop_box(full):
    x0, y0, x1, y1 = lit(full).getbbox() or (0, 0, SIZE, SIZE)
    h = (y1 - y0) * 1.14; w = max((x1 - x0) * 1.14, h * 4 / 3); h = w * 3 / 4
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    l, t = cx - w / 2, cy - h / 2                       # may reach past the screenshot: crop() pads with black, so 4:3 holds
    return (round(l), round(t), round(l + w), round(t + h))

def diff_mask(a, b): return ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 16 else 0)

def open_mask(m): return m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7))   # drops hairlines and stray dots

def blobs(mask):
    """Connected areas of a mask as (area, box) in screenshot pixels, largest first."""
    f = 5; small = mask.resize((SIZE // f, SIZE // f), Image.BOX).point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(3))
    w, h = small.size; px = small.load(); seen = set(); out = []
    for y in range(h):
        for x in range(w):
            if not px[x, y] or (x, y) in seen: continue
            stack, cells = [(x, y)], []; seen.add((x, y))
            while stack:
                cx, cy = stack.pop(); cells.append((cx, cy))
                for nx in (cx - 1, cx, cx + 1):
                    for ny in (cy - 1, cy, cy + 1):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and (nx, ny) not in seen: seen.add((nx, ny)); stack.append((nx, ny))
            xs, ys = [c[0] for c in cells], [c[1] for c in cells]
            out.append((len(cells), (min(xs) * f, min(ys) * f, (max(xs) + 1) * f, (max(ys) + 1) * f)))
    return sorted(out, reverse=True)

def densest(mask, r=75):
    """A circle-sized square around the busiest spot of a scattered mask."""
    small = mask.resize((90, 90), Image.BOX); px = small.load(); k = r // 10
    best = max(((sum(px[i, j] for i in range(x - k, x + k + 1) for j in range(y - k, y + k + 1)), x, y)
                for x in range(k, 90 - k, 2) for y in range(k, 90 - k, 2)))
    cx, cy = best[1] * 10 + 5, best[2] * 10 + 5
    return (cx - r, cy - r, cx + r, cy + r)

def bright(im):
    """Lifts faint renders (thin strands, very dark stems) so they can be seen; bright ones stay as they are."""
    top = im.convert('L').getextrema()[1]
    return ImageEnhance.Brightness(im).enhance(min(4.0, 210 / max(top, 1))) if top < 180 else im

def magnify(shot, box, mask, alone):
    """Circles the thickest patch of threads and shows it enlarged in the corner, drawn alone."""
    W, H = OUT[0] * 2, OUT[1] * 2; s = W / (box[2] - box[0])
    x0, y0, x1, y1 = densest(mask, 45)
    im = shot.crop(box).resize((W, H), Image.LANCZOS); d = ImageDraw.Draw(im)
    spot = [(x0 - box[0]) * s, (y0 - box[1]) * s, (x1 - box[0]) * s, (y1 - box[1]) * s]
    big = 300; zoom = bright(alone.crop((x0, y0, x1, y1)).resize((big, big), Image.LANCZOS))
    left = 16 if (spot[0] + spot[2]) / 2 > W * 0.42 else W - big - 16; top = H - big - 16
    hole = Image.new('L', (big, big), 0); ImageDraw.Draw(hole).ellipse([0, 0, big - 1, big - 1], fill=255)
    centre = ((spot[0] + spot[2]) / 2, (spot[1] + spot[3]) / 2); inset = (left + big / 2, top + big / 2)
    d.line([centre, inset], fill=(255, 255, 255), width=4)
    im.paste(zoom, (left, top), hole); d = ImageDraw.Draw(im)
    d.ellipse([left, top, left + big, top + big], outline=(255, 255, 255), width=5)
    d.ellipse(spot, outline=(0, 0, 0), width=11); d.ellipse(spot, outline=(255, 255, 255), width=5)
    return im.resize(OUT, Image.LANCZOS)

def annotate(shot, box, targets, arrows=3, tune=(1, 0, 0)):
    """Crops the picture, then draws a white circle round each target and an arrow to the first few."""
    W, H = OUT[0] * 2, OUT[1] * 2; im = shot.crop(box).resize((W, H), Image.LANCZOS); d = ImageDraw.Draw(im)
    s = W / (box[2] - box[0])
    ellipses = []
    for x0, y0, x1, y1 in targets:
        cx, cy = ((x0 + x1) / 2 - box[0]) * s, ((y0 + y1) / 2 - box[1]) * s
        rx = max(34, (x1 - x0) * s * 0.58 + 8); ry = max(34, (y1 - y0) * s * 0.58 + 8)
        k, dx, dy = tune; cx, cy, rx, ry = cx + dx, cy + dy, rx * k, ry * k
        e = [max(6, cx - rx), max(6, cy - ry), min(W - 6, cx + rx), min(H - 6, cy + ry)]; ellipses.append(e)
    for e in ellipses:
        d.ellipse(e, outline=(0, 0, 0), width=11); d.ellipse(e, outline=(255, 255, 255), width=5)
    for e in ellipses[:arrows]:
        cx, cy = (e[0] + e[2]) / 2, (e[1] + e[3]) / 2; rx, ry = (e[2] - e[0]) / 2, (e[3] - e[1]) / 2
        # come in from the side of the picture that has the most room
        ux = -1 if cx < W / 2 else 1; uy = -0.55 if cy > H * 0.3 else 0.55
        n = math.hypot(ux, uy); ux, uy = ux / n, uy / n
        t = 1 / math.hypot(ux / rx, uy / ry); tip = (cx + ux * (t + 8), cy + uy * (t + 8))
        tail = (min(W - 14, max(14, tip[0] + ux * 100)), min(H - 14, max(14, tip[1] + uy * 100)))
        a = math.atan2(tail[1] - tip[1], tail[0] - tip[0])
        head = [tip, (tip[0] + 26 * math.cos(a - 0.45), tip[1] + 26 * math.sin(a - 0.45)), (tip[0] + 26 * math.cos(a + 0.45), tip[1] + 26 * math.sin(a + 0.45))]
        if math.hypot(tail[0] - tip[0], tail[1] - tip[1]) < 30: continue
        d.line([tail, tip], fill=(0, 0, 0), width=12); d.polygon(head, fill=(255, 255, 255), outline=(0, 0, 0))
        d.line([tail, (tip[0] + 16 * math.cos(a), tip[1] + 16 * math.sin(a))], fill=(255, 255, 255), width=6)
    return im.resize(OUT, Image.LANCZOS)

def run(flower, browser, only=(), stamp=0, deadline=0):
    out = ROOT / 'customize' / flower / 'tooltips'; out.mkdir(exist_ok=True)
    if not only and not stamp:
        for f in out.glob('*.webp'): f.unlink()
    if stamp:                                              # resuming: skip pictures already redone since the stamp
        names = re.findall(r'img: "tooltips/([^"]+)"', (ROOT / 'customize' / flower / 'meta.js').read_text())
        if names and all((out / n).exists() and (out / n).stat().st_mtime > stamp for n in names): return
    garden = flower not in ('tulip', 'butterfly-lily')
    kit = 'garden' if garden else 'tulip' if flower == 'tulip' else 'butterfly'
    cache = Path(tempfile.gettempdir()) / f'sections-{flower}.json'          # reused while resuming, the page is slow to load
    if stamp and cache.exists() and cache.stat().st_mtime > stamp: secs = json.loads(cache.read_text())
    else:
        page = browser.new_page(viewport={'width': 1100, 'height': 800})
        page.goto(f'http://localhost:{PORT}/customize/{flower}/index.html?sections', timeout=120000)
        page.wait_for_function('window.__sections', timeout=120000)
        secs = page.evaluate('window.__sections'); page.close(); cache.write_text(json.dumps(secs))
    page = browser.new_page(viewport={'width': SIZE, 'height': SIZE})
    page.goto(f'http://localhost:{PORT}/tools/capture.html?f={flower}', timeout=120000)
    page.wait_for_function("window.cap && cap.api.bloom.phase === 'idle'", timeout=120000)
    page.keyboard.press('Space'); page.evaluate('cap.api.setPaused && cap.api.setPaused(true)'); page.wait_for_timeout(5000 if flower == 'butterfly-lily' else 1500)   # freeze the motion so renders can be compared
    shoot = lambda: img(page.evaluate(JS_SHOT))
    keys = page.evaluate(JS_KEYS); stems = [k for k in keys if re.search('stem|leaf', k, re.I)]
    full = shoot(); box = crop_box(full); tips = {}; nothing = None

    def without_colours(ks):
        page.evaluate(JS_BLACK, ks); im = shoot(); page.evaluate(JS_RESTORE); return im

    def only_part(path):   # render with every other positioned part moved out of the picture, stems painted black
        page.evaluate(JS_BLACK, stems); page.evaluate(JS_MOVE, [path, POS_KEYS, 100]); page.wait_for_timeout(300)
        im = shoot(); page.evaluate(JS_RESTORE); page.evaluate(JS_UNMOVE); page.wait_for_timeout(300); return im

    plain = lambda im: bright(im.crop(box).resize(OUT, Image.LANCZOS))

    def isolated(keep, away=(), threads=False, fixed=False, flies=False):
        page.evaluate(JS_ONLY, [kit, keep, list(away), threads, fixed, flies]); page.wait_for_timeout(400)
        im = shoot(); page.evaluate(JS_ALL); page.wait_for_timeout(400); return im

    parts = [s['path'] for s in secs if s['kind'] == 'layout' and s.get('path')]
    loose = [p for p in parts if p[0] in ('wilt', 'bud')]          # parts with their own section
    blooms = [p for p in parts if p[0] == 'F']
    solid = [k for k in keys if not re.search('stem|leaf|thread', k, re.I)]
    for s in secs:
        title, movable, picture = s['title'], None, None
        if only and title not in only: continue
        done = out / (slug(title) + '.webp')
        if stamp and done.exists() and done.stat().st_mtime > stamp: continue
        if deadline and time.time() > deadline: print('STOP: time budget reached, run again', flush=True); break
        part = [p for p in loose if (p[0] == 'wilt' and title == 'Wilted petal') or (p[0] == 'bud' and title == 'Bud')]
        if s['kind'] == 'colours' and part:                # the wilted petal or the bud: circle where that part itself is
            found = blobs(open_mask(lit(isolated(solid, [p for p in parts if p != part[0]]), 40)))   # largest patch: ignores stray dots
            if found: picture = annotate(full, box, [found[0][1]], 1)
        elif title == 'Leaves':                            # leaves with their stems, everything else gone
            picture = plain(isolated(s['keys'], fixed=True))
        elif title in ('Butterfly colours', 'Butterflies'):
            found = blobs(lit(isolated([], flies=True), 40))
            picture = annotate(full, box, [b for a, b in found if a >= found[0][0] * 0.25][:6])
        elif title == 'Stem and leaves' and garden:          # the stems and leaves themselves, nothing cut out of them
            picture = plain(isolated(s['keys']))
        elif title in REMOVE:                              # petals alone; the wilted petal and the bud have their own sections
            picture = plain(isolated(s['keys'], loose))
        elif title in ('Centre', 'Stamens') and blooms:    # one circle per bloom
            found = [lit(isolated(s['keys'], [p for p in blooms if p != b] + loose)).getbbox() for b in blooms]
            picture = annotate(full, box, [f for f in found if f])
        elif title in SPREAD:                              # strands: circle a spot in the open and show it enlarged, alone
            alone = isolated(None, threads=True) if title == 'Threads' else isolated(s['keys'])
            clear = lit(full, 40).resize((150, 150), Image.BOX).point(lambda v: 255 if v > 20 else 0).filter(ImageFilter.MaxFilter(3)).resize((SIZE, SIZE)).point(lambda v: 0 if v > 8 else 255)
            spot = ImageChops.multiply(lit(alone, 3), clear)
            if title == 'Tepal hairs': picture = magnify(full, box, lit(alone, 30), full)        # shown as they look on the petal edge
            elif sum(spot.histogram()[255:]) > 600: picture = magnify(full, box, spot, alone)
            else: picture = plain(bright(alone))                                              # hidden behind the blooms: show them alone
        elif s['kind'] in ('colours', 'butterflies'):
            ks = s.get('keys') or [k for k in keys if k.startswith('butterfly')]
            without = without_colours(ks); mask = diff_mask(full, without)
            if title in ('Stem and leaves', 'Leaves'): mask = mask.filter(ImageFilter.MedianFilter(5))   # drop stray petal dots
            if title in SPREAD: mask = ImageChops.multiply(mask, without.convert('L').point(lambda v: 255 if v < 30 else 0))   # strands seen against black
            if title in REMOVE and sum(mask.histogram()[255:]) > 600:
                picture = plain(Image.composite(full, Image.new('RGB', full.size), mask.filter(ImageFilter.MaxFilter(7 if title in ('Petals', 'Flower') else 3))))
            elif title in WHOLE and blobs(mask):
                found = [b for a, b in blobs(mask) if a >= blobs(mask)[0][0] * 0.1]
                picture = annotate(full, box, [(min(b[0] for b in found), min(b[1] for b in found), max(b[2] for b in found), max(b[3] for b in found))], 1)
            elif title in SPREAD:
                picture = annotate(full, box, [densest(mask)], 1)
            else:
                found = blobs(open_mask(mask)) or blobs(mask)
                if found: picture = annotate(full, box, [b for a, b in found if a >= found[0][0] * 0.18][:6])
        elif s['kind'] == 'layout' and s.get('path'):
            path = s['path']; movable = page.evaluate(JS_MOVABLE, [path, POS_KEYS]); mask = None
            if len(path) == 2 and path[0] == 'leafSpecs':   # a leaf has no position of its own: shrink it away and compare
                page.evaluate(JS_LEAF, [path, 0.001]); gone = shoot(); page.evaluate(JS_LEAF, [path, None]); page.wait_for_timeout(300)
                mask = diff_mask(full, gone)
            elif movable != 'none':
                if nothing is None: nothing = only_part(None)
                mask = diff_mask(only_part(path), nothing)
            if mask is not None and len(path) == 2 and path[0] == 'leafSpecs':
                mask.paste(0, (0, 0, SIZE, int(SIZE * 0.6)))      # leaves grow at the base; ignore stray dots above
            if mask is not None and not garden:                  # their stems have fixed colours: keep only the part's own petals
                found = blobs(open_mask(lit(isolated(solid, [p for p in blooms + loose if p != path]), 40)))
                if found: picture = annotate(full, box, [found[0][1]], 1, (0.85, 0, 0))
            elif mask is not None:
                if garden and (flower, title) in TUNE:
                    spot = lit(isolated(solid, [p for p in blooms if p != path] + loose)).getbbox()
                    picture = annotate(full, box, [spot], 1, TUNE[(flower, title)])
                else:
                    found = blobs(open_mask(mask)) or blobs(mask)
                    if found: picture = annotate(full, box, [found[0][1]], 1, (0.78, 0, 0))
        picture = picture or plain(full)
        name = slug(title) + '.webp'
        picture.save(out / name, 'WEBP', quality=82, method=6)
        tips[title] = {'img': f'tooltips/{name}', 'text': text_for(s, movable)}
        print('  ', flower, title, '->', name, f'({(out / name).stat().st_size // 1024} KB)', flush=True)
    page.close()
    if only or stamp: return                                    # pictures keep their names, so meta.js stays as it is
    body = ',\n'.join(f"  {json.dumps(k)}: {{ img: {json.dumps(v['img'])}, text: {json.dumps(v['text'])} }}" for k, v in tips.items())
    (ROOT / 'customize' / flower / 'meta.js').write_text(
        "// Section info shown by the (i) buttons. Generated by tools/make-tooltips.py; the text can be edited by hand.\n"
        f"// Image paths are relative to customize/{flower}/index.html.\nexport default {{ tips: {{\n{body}\n}} }};\n")

if __name__ == '__main__':
    args = sys.argv[1:]; only = ()
    if '--only' in args: i = args.index('--only'); only = tuple(args[i + 1].split('|')); del args[i:i + 2]
    stamp = deadline = 0
    if '--newer' in args: i = args.index('--newer'); stamp = Path(args[i + 1]).stat().st_mtime; del args[i:i + 2]     # resume
    if '--budget' in args: i = args.index('--budget'); deadline = time.time() + float(args[i + 1]); del args[i:i + 2]  # seconds
    todo = args or FLOWERS
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            for f in todo:
                if deadline and time.time() > deadline: break
                run(f, b, only, stamp, deadline)
            b.close()
    finally:
        srv.terminate()
