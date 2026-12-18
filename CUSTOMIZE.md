# Customize the main page

The main page is `index.html` plus three kinds of files: styles in `css/`, behaviour in `js/`, and images in `assets/`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The words and the structure: headline, sentence, Discover button, the three place cards and the eight flower links. |
| `css/home.css` | Colours, fonts, sizes. Variables sit at the top (`--ink`, `--mute`, `--line`, `--font`, `--tile-radius`). |
| `js/tile-reveal.config.js` | Every setting of the scroll animation and the list of twelve tile images. **Start here.** |
| `js/tile-reveal.js` | The animation itself: where each tile is for a given scroll position. |
| `js/smooth-scroll.js` | Lenis smooth scrolling and the GSAP ScrollTrigger that feeds the animation. |
| `js/intro.js` | The headline fade-in and the looping Scroll line. |
| `js/cursor.js` | The arrow cursor that turns toward where it moves. |
| `js/main.js` | Connects everything and handles the Discover button. |
| `js/util.js` | Small math helpers. |
| `assets/vendor/` | GSAP, ScrollTrigger and Lenis, so the page does not need a CDN. |

## Run it

ES modules need to be served over http:

```bash
npx serve .
# open http://localhost:3000/
```

## Change the words

Edit `index.html`:

- Headline: the `<h1 id="h1">`.
- Sentence under it: the `<p class="sub">`.
- Button label: the `<a id="discover">`. It scrolls to the section with `id="ways"`.
- Place cards: the three `<article class="card">` blocks.
- Flower links: the `<li>` items in `<ul class="flower-list">`. To add one, copy a `<li>`, change `href`, the image and the name.

## Change the scroll animation

All of it is in `js/tile-reveal.config.js`:

| Setting | What it does |
| --- | --- |
| `gap` | Space between tiles, in px. |
| `gridWidth` | Width of the three columns at the start, in px. Tile size is `(gridWidth - 2 * gap) / 3`. |
| `gridFraction` | On narrow screens the grid uses this share of the frame width instead. |
| `zoom` | How much the tiles grow before they clear the headline. |
| `scrollLength` | How far you scroll, in screens. The section is `1 + scrollLength` screens tall. |
| `scrub` | Seconds of smoothing between scrolling and the animation. Lower is tighter. |
| `travel` | How far the columns slide, in frame heights. |
| `rowPitch` | Distance between rows as a multiple of tile size (`phone` and `desktop`). |
| `phases` | When each step happens, from 0 to 1 over the whole scroll. |
| `tiles` | The twelve tiles: `col` (`L`, `C`, `R`), `row`, and `src`. |

The number of columns is fixed at three, and the sides always move down while the centre moves up.

To use other images, change the `src` paths. Use 16:10 images, around 1000 by 625 px, as WebP.

## Change the colours and fonts

Edit the variables at the top of `css/home.css`. The page is pure black (`#000`). `--tile-radius` rounds the tile corners (default `0`).

## Smooth scrolling feel

In `js/smooth-scroll.js`, `duration: 1.15` is how long Lenis glides after a wheel tick. Higher is slower and softer.

## Favicon and 404 page

- **Favicon:** `favicon.svg` (sharp at any size), `favicon.ico` (16, 32 and 48 px), `apple-touch-icon.png` (180 px), `icon-192.png`, `icon-512.png` and `site.webmanifest`. They sit in the project root and every page links them with absolute paths. To change the icon, replace those files and keep the names.
- **404 page:** `404.html`, styled by `css/404.css` and animated by `js/404.js`. Vercel shows it for any address that does not exist. Because it appears at any URL depth, every path inside it starts with `/`. The dotted flower is inline SVG, and in `js/404.js` the `CYCLE` number (milliseconds) sets how long one wilt-and-regrow loop takes. With reduced motion the flower stays still.

## Reduced motion

If the visitor asks their system for reduced motion, the scroll story is skipped and the page shows the final state with the headline, the sentence and the button. The cursor stops easing.

## If something goes wrong

- **Blank page or no tiles:** the page is not served over http. Use `npx serve .`.
- **Tiles do not move:** open the browser console. If GSAP or Lenis failed to load, the page falls back to plain scroll events, so tiles should still move but without smoothing.
- **Change did not show:** hard refresh (Ctrl+Shift+R).
