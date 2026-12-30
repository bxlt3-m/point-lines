# Project structure

A complete map of the Point-Lines project: what every folder and file is for, how the pieces depend on each other, and what happens when a page loads. Read this first if you are new to the code.

## What this is

Flowers drawn from points and hairlines in WebGL. There is no build step and nothing to install: plain HTML, CSS and ES modules, served as static files.

| | |
| --- | --- |
| Pages | 13: main page, 404, garden hub, 8 single-flower pages, tulip, butterfly-lily |
| Rendering | WebGL 1, one small renderer ("kit") per site |
| Main page libraries | GSAP 3.12.5, ScrollTrigger 3.12.5, Lenis 1.1.20 (vendored in `assets/vendor/`) |
| Hosting | Static, written for Vercel (`vercel.json`) |
| Files | 130 (20 are WebP images), about 7.6 MB |
| Look | Pure black `#000`, white text, Segoe UI font stack, outlined pill buttons |

## Folder tree

Numbers are line counts. Images are listed without counts.

```
flowers-site/
│
├── index.html                 66   Main page: markup only
├── 404.html                   27   Page shown for any address that does not exist
├── vercel.json                18   Hosting settings
├── package.json                9   Marks the project as ES modules; "dev" script = npx serve .
├── README.md                  33   Short overview and how to run
├── CUSTOMIZE.md               81   How to change the main page, the favicon and the 404
├── STRUCTURE.md                    This file
│
├── favicon.svg                     Sharp icon at any size (dots enlarged so it reads at 16 px)
├── favicon.ico                     16, 32 and 48 px, PNG-compressed entries
├── apple-touch-icon.png            180 px
├── icon-192.png, icon-512.png      Web app icons
├── site.webmanifest           21   Name, colours and the two icons above
│
├── css/
│   ├── home.css               54   Main page styles; variables at the top
│   └── 404.css                24   404 page styles (same tokens, button and cursor as the main page)
│
├── js/                             Main page behaviour (ES modules)
│   ├── main.js                32   Connects the modules, handles the Discover button
│   ├── tile-reveal.config.js  41   Every setting of the scroll animation and the 12 tile images
│   ├── tile-reveal.js         55   Where each tile is for a given scroll position
│   ├── smooth-scroll.js       27   Lenis + ScrollTrigger; plain scroll fallback
│   ├── intro.js               10   Headline fade-in and the looping Scroll line
│   ├── cursor.js              24   Arrow cursor that turns toward where it moves
│   ├── util.js                 5   clamp, lerp, seg, smoothstep
│   └── 404.js                 32   The wilting flower on the 404 page
│
├── assets/                         Used by the main page only
│   ├── tile-01.webp … tile-10.webp   Ten 1000×625 images for the tile reveal
│   └── vendor/
│       ├── gsap.min.js             GSAP 3.12.5
│       ├── ScrollTrigger.min.js    ScrollTrigger 3.12.5
│       └── lenis.min.js            Lenis 1.1.20
│
├── screenshots/                    Ten 3200×2000 WebP renders, one per flower
│   ├── 01-lily · 02-rose · 03-spider-lily · 04-blue-spider-lily · 05-sunflower
│   └── 06-lavender · 07-hydrangea · 08-mixed-bouquet · 09-tulip · 10-butterfly-lily
│
├── shared/                         Code used by more than one site
│   ├── README.md              10
│   ├── engine/                     Knows nothing about any particular flower
│   │   ├── math.js            12   TAU, seedRng, rand, rnd, clamp, smooth, mix3, norm, cross, LIGHT
│   │   ├── color.js           39   hex(), rgb(), shiftHue(): used by every *.config.js
│   │   └── gl.js              15   createGL() with a friendly fallback, watchContext() for lost GPU context
│   └── kits/                       One renderer per site (their shaders and helpers differ)
│       ├── garden/
│       │   ├── base.css       10   Black page, full-screen canvas, badge, notices
│       │   ├── buffers.js     31   PTS, HAIR, FIL, CONN arrays; put(), frame(), clearBuffers()
│       │   ├── helpers.js    114   addStem, addConnections, petalSurface, addLeaf
│       │   ├── shaders.js     80   GLSL, including the bloom (unfurl) transition
│       │   └── viewer.js     356   startViewer(): camera, input, bloom, switcher, render loop
│       ├── tulip/
│       │   ├── buffers.js     15
│       │   ├── shaders.js     28
│       │   └── viewer.js     121
│       └── butterfly/
│           ├── buffers.js     31   Adds POLLEN and landingSpots, and its own LIGHT
│           ├── shaders.js     52   Four modes: points, hairs, pollen, butterflies
│           └── viewer.js     249   Camera, input, the two HUD buttons, butterfly rendering
│
├── garden/                         Site 1: /garden/
│   ├── README.md              36
│   ├── index.html             32   Page with the 8-flower switcher
│   ├── css/garden.css         11   The floating glass bar and its sliding indicator
│   ├── js/
│   │   ├── garden.js           4   Starts the viewer with all eight flowers
│   │   └── flowers.js         20   The flower list, in switcher order
│   └── flowers/                    Eight folders, each a complete page (see "A flower folder")
│       ├── lily/  rose/  spider-lily/  blue-spider-lily/
│       └── sunflower/  lavender/  hydrangea/  mixed-bouquet/
│
├── tulip/                          Site 2: /tulip/
│   ├── README.md              15
│   ├── CUSTOMIZE.md          124
│   ├── index.html             19   Canvas only, no interface
│   ├── css/tulip.css          12
│   └── js/
│       ├── main.js             4
│       ├── tulip.js          248   Drawing code
│       └── tulip.config.js    57   Colours, camera, background, seed, threads, layout
│
└── butterfly-lily/                 Site 3: /butterfly-lily/
    ├── README.md              17
    ├── CUSTOMIZE.md          156
    ├── index.html             24   Hint, canvas, and the two buttons (Auto Orbit, Pulse Nectar)
    ├── css/butterfly-lily.css 26   Page background, hint and buttons
    └── js/
        ├── main.js             5
        ├── lily.js           305   Lily drawing code
        ├── lily.config.js     63   Lily colours, camera, background, seed, threads, layout
        ├── butterflies.js    243   Butterfly shape and how it flies, lands and takes off
        └── butterflies.config.js 27   Butterfly count, point counts and colours
```

### A flower folder

Every folder under `garden/flowers/` has the same six files, named after the folder.

```
garden/flowers/<name>/
├── index.html            The flower on its own page
├── main.js               4 lines: starts the viewer with this one flower
├── <name>.js             Drawing code; exports build() and the add* functions
├── <name>.config.js      Colours, camera, background, layout. Edit this one
├── <name>.css            Two variables: --page-bg and --badge-color
└── CUSTOMIZE.md          How to change this flower
```

| Folder | Key | Drawing code | Config | CUSTOMIZE.md |
| --- | --- | ---: | ---: | ---: |
| `lily` | `lily` | 157 | 56 | 123 |
| `rose` | `rose` | 124 | 51 | 112 |
| `spider-lily` | `spider` | 161 | 48 | 108 |
| `blue-spider-lily` | `bluespider` | 199 | 46 | 108 |
| `sunflower` | `sunflower` | 118 | 45 | 107 |
| `lavender` | `lavender` | 92 | 47 | 101 |
| `hydrangea` | `hydrangea` | 121 | 52 | 112 |
| `mixed-bouquet` | `bouquet` | 60 | 48 | 121 |

The **key** is the short name the code uses (`data-flower` on the switcher buttons, `initial` in `startViewer`). The folder name is the one in the URL.

## Address map

`vercel.json` sets `trailingSlash: true`, so every page address ends with `/`. This matters: pages load their own files with relative paths, and those only resolve correctly from a folder-style address.

| Address | File |
| --- | --- |
| `/` | `index.html` |
| `/garden/` | `garden/index.html` |
| `/garden/flowers/<name>/` | `garden/flowers/<name>/index.html` (8 addresses) |
| `/tulip/` | `tulip/index.html` |
| `/butterfly-lily/` | `butterfly-lily/index.html` |
| any other address | `404.html` (Vercel serves a file with this name from the root; not yet tried on a live deployment) |
| `/shared/…`, `/assets/…`, `/screenshots/…`, `/css/…`, `/js/…` | static files, public |

`404.html`, the icons and the manifest use absolute paths (`/css/404.css`, `/favicon.svg`) because they are shown or requested from any depth. Everything else uses relative paths.

## How the pieces depend on each other

```
shared/engine/math.js    ◄── every flower and kit file that draws
shared/engine/color.js   ◄── every *.config.js
shared/engine/gl.js      ◄── the three viewer.js files

Garden
  garden/flowers/<name>/<name>.js ──► math.js, kits/garden/buffers.js, kits/garden/helpers.js, <name>.config.js
  mixed-bouquet.js ───────────────► the add* functions of lily, rose, spider-lily, sunflower, lavender, hydrangea
  garden/js/flowers.js ───────────► the eight flower modules
  garden/js/garden.js ────────────► kits/garden/viewer.js + flowers.js
  garden/flowers/<name>/main.js ──► kits/garden/viewer.js + that flower only

Tulip
  tulip/js/main.js ──► kits/tulip/viewer.js + tulip.js (+ tulip.config.js)

Butterfly lily
  butterfly-lily/js/main.js ──► kits/butterfly/viewer.js + lily.js + butterflies.js (+ their configs)

Main page
  js/main.js ──► tile-reveal.js (+ tile-reveal.config.js), smooth-scroll.js, intro.js, cursor.js
  404.html ────► js/404.js ──► js/cursor.js
```

There are no circular dependencies. Because the bouquet reuses the other flowers' drawing code, the colours of its roses, lilies, sunflowers and hydrangea come from **their** config files; the bouquet's own config controls its stems, leaves, threads and layout.

## What happens when a page loads

**A flower or site page**

1. The browser loads `index.html` and its CSS, then runs the `<script type="module">`, which pulls in the whole import tree.
2. `startViewer` creates the WebGL context (`createGL`) and watches for GPU context loss (`watchContext`).
3. It fixes the random seed (`seedRng`) and calls the flower's `build()`. The flower fills the shared arrays (points, hairs, threads) using its config.
4. The arrays are uploaded to the GPU and the `requestAnimationFrame` loop starts.
5. In the garden hub, choosing another flower clears the arrays, rebuilds, and plays the bloom transition.
6. While running: drag to turn, scroll or pinch to zoom, resolution drops automatically if the frame rate suffers, and motion is reduced when the visitor asks for it.

The same seed always gives the same flower. Changing `seed` in a config gives a different random arrangement of the same shape.

**The main page**

1. `index.html` loads GSAP, ScrollTrigger and Lenis as classic scripts, then `js/main.js` as a module.
2. `tile-reveal.js` creates the 12 tile images from `tile-reveal.config.js` and exposes `render(p)`, where `p` is scroll progress from 0 to 1.
3. `smooth-scroll.js` makes Lenis smooth the scrolling and ScrollTrigger report progress, smoothed again by `scrub` seconds. If the libraries fail to load, plain scroll events are used instead.
4. `intro.js` fades in the headline and loops the Scroll line.
5. The Discover button glides down to the section with `id="ways"`.
6. With reduced motion requested, the scroll story is skipped and the final state is shown.

## Anatomy of a config file

Every `*.config.js` is a plain object. The parts that appear in most of them:

| Key | Meaning |
| --- | --- |
| `label` | Text of the small badge at the top of the page |
| `view` | Camera framing (`camW`, `camY`, `spanY`, `spanX`) and `background`. The butterfly-lily view also has `zoom` and `zoomPortrait` |
| `seed` | Random seed (tulip and butterfly-lily) |
| `palette` | Every colour as `hex('#rrggbb')`, with a comment naming the function that uses it |
| `threads` | `count` of faint background lines |
| `layout` | Positions, directions and sizes of the blooms |
| `count`, `points` | Butterflies only: how many, and how many points per part |

Colour keys were named automatically from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match.

`shiftHue(palette, degrees, which)` in `shared/engine/color.js` turns a whole palette around the colour wheel. `which` is either a list of keys to change, or `{ skip: [...] }` to leave some alone.

## The three kits compared

The three sites draw differently, so each has its own kit. The engine files are shared by all of them.

| | garden | tulip | butterfly |
| --- | --- | --- | --- |
| Several flowers with a switcher | yes, with a bloom transition | no | no |
| Buffers | `PTS`, `HAIR`, `FIL`, `CONN` | `PTS`, `HAIR`, `CONN` | `PTS`, `HAIR`, `CONN`, `POLLEN`, `landingSpots` |
| Light direction `LIGHT` | `engine/math.js` | `engine/math.js` | its own, in `buffers.js` |
| Interface elements the viewer looks for | `#ui`, `#ind`, `#badge` (all optional) | none | `#btnAuto`, `#btnGlow`, `#hint` |
| Starts with | `initial` flower key | `seed` | `seed` |

## Hosting

`vercel.json`:

```json
{
  "trailingSlash": true,
  "headers": [{ "source": "/(.*)", "headers": [
    { "key": "X-Content-Type-Options", "value": "nosniff" },
    { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
  ] }]
}
```

No framework, no build command. Import the repository in Vercel and deploy with the repository root as the output directory.

To try it locally, run `npx serve .` from the root and open `http://localhost:3000/`. ES modules do not work from `file://`, so double-clicking an `index.html` shows a blank page.

## Look and conventions

| Token | Value |
| --- | --- |
| Page and canvas | `#000` |
| Text | `#fff`; muted text `rgba(255,255,255,.62)`; lines `rgba(255,255,255,.14)` |
| Font | `"Segoe UI"`, then `system-ui`, `-apple-system`, `Helvetica Neue`, Arial |
| Small labels | Bahnschrift, then `DIN Alternate`, `Arial Narrow` |
| Buttons | Outlined pill, 46 px tall, `#0a0a0a` fill, 1 px border `rgba(255,255,255,.16)` |
| Cursor | White arrow that turns toward its movement; hidden on touch screens |

- Folder and file names are lowercase with hyphens.
- A flower's drawing code never contains colours or sizes you might want to change: they live in its config.
- A new page that is shown at any depth (like the 404) must use absolute paths. Every other page uses relative ones.

### Add a flower to the garden

1. Copy a flower folder, then rename the folder and its files.
2. In the new `<name>.js`, change the exported `key`.
3. Add an `import` and an entry in `garden/js/flowers.js`.
4. Add a `<button class="pill" data-flower="<key>">` to `garden/index.html`.
5. If you want a link on the main page, add an `<li>` to the flower list in `index.html`.

## Known limits

- **Debug hooks.** `js/main.js`, `garden/js/garden.js`, `tulip/js/main.js` and `butterfly-lily/js/main.js` each set one `window.__…` variable (`__home`, `__garden`, `__tulip`, `__bfly`). They were used for testing. They do no harm and can be deleted.
- **Hidden coupling.** The viewers look for elements by id (see the kits table). Removing one from the HTML can break the page.
- **Seeds and order.** A flower's look depends on the order in which the random generator is used. Reordering drawing calls inside a flower changes its shape.
- **Duplicated shaders.** Each kit has its own shader and helpers, so a fix to one is not applied to the others.
- **Density is not in the configs.** Point counts per part are still inside the drawing code (the butterflies are the exception).
- **No automated tests.** The refactor was checked by comparing the generated geometry against the original single-file versions; there is no test suite in the repository.
- **Not covered.** Deployment on Vercel and the new pages on a real phone have not been tested by the author of this document.
- **Icon cache.** Browsers cache favicons aggressively, so a changed icon may need a hard refresh to appear.
- **Sub-pages have no link back to the main page.** The main page links to all of them.

## Files that are not in the project folder

Five single-file previews were made only to show the pages inside a chat window: `home-preview.html`, `garden-preview.html`, `tulip-preview.html`, `butterfly-lily-preview.html` and `404-preview.html`. They are built from these sources and are not part of the project.

## Customize pages

Each of these flowers links to its customize page with a "Customize" button at the bottom (`shared/customize/link.css`; above the switcher in the garden hub, inside the bottom bar on the butterfly-lily), on its own page and in the garden hub. The mixed bouquet has none.

`/customize/<flower>/` lets a visitor change one flower live and copy the result. Done for lily, rose, spider-lily, blue-spider-lily, sunflower, lavender, hydrangea, tulip and butterfly-lily. Each kit has its own viewer: garden flowers use `shared/kits/garden/`, the tulip `shared/kits/tulip/`, the butterfly-lily `shared/kits/butterfly/`. For the butterfly-lily, `butterfly-lily/js/flower.js` joins the lily and butterfly configs into one config (one palette, plus the butterfly count and dots); its Copy configuration gives both config files.

- `customize/<flower>/index.html`, `main.js`: the page (generated, see below).
- `customize/<flower>/standalone.tpl.js`: template behind "Copy component source" (one self-contained HTML file).
- `shared/customize/app.js`: panel, colour picker, pipette lens, copy menu, loading states. `groups.js` names the colour groups; `customize.css` is the look.
- `tools/make-customize.mjs`: regenerates the pages and templates. Dev only, needs `esbuild` (`npm i esbuild`, then `node tools/make-customize.mjs`). The site itself still has no build step.

How colours update live: each point stores which palette entries it blends (up to 4) and the shader applies palette changes on the GPU (`uPal` in the kit's `shaders.js`, 19 floats per point in its `buffers.js`). Colours that are not in the palette (for example the moon and stars of blue-spider-lily) stay fixed. Layout, threads and seed rebuild the flower.

A new `seed` field in each flower config sets the random pattern (default 20261110, the previous fixed value).
