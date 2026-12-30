# Customize the Butterfly Lily

This folder is one complete page. The lilies are set in `js/lily.config.js` and the butterflies in `js/butterflies.config.js`. The renderer lives in `../shared/kits/butterfly/`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `js/lily.config.js` | Lily colours, camera framing, background, threads and layout. **Start here.** |
| `js/butterflies.config.js` | How many butterflies, how detailed, and their colours. |
| `js/lily.js` | The drawing code for the lilies. |
| `js/butterflies.js` | The butterfly shape and how it flies, lands and takes off. |
| `js/main.js` | Starts the viewer. |
| `css/butterfly-lily.css` | Page style: background, hint and the two buttons. |

## Run it

ES modules need to be served over http. Double-clicking `index.html` shows a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/butterfly-lily/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `js/lily.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To keep some colours (for example leaves) as they are, list them to skip:

```js
}, 120, { skip: ['leafD', 'leafL'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `crimson` | `#fa1a75` | scene |
| `pink` | `#db38c7` | scene |
| `cobalt` | `#1461ff` | scene |
| `cyanRim` | `#3dadff` | scene |
| `pale` | `#faf2ff` | scene |
| `deep` | `#6b0338` | scene |
| `nectar` | `#85fa57` | scene |
| `backBlue` | `#3870fa` | scene |
| `backGreen` | `#66db8f` | scene |
| `wiltBlue` | `#2e61f5` | scene |
| `wiltPink` | `#eb2ea8` | scene |
| `leafD` | `#12401f` | scene |
| `leafL` | `#3d8a3d` | scene |
| `petalPink` | `#ff298a` | addPetal |
| `lilyGreen` | `#75f070` | addLily |
| `lilyBlue` | `#2957d1` | addLily |
| `lilyGreen2` | `#85f575` | addLily |
| `lilyWhite` | `#f5e6fa` | addLily |
| `lilyOrange` | `#f05705` | addLily |
| `lilyOrange2` | `#ff940f` | addLily |
| `budGreen` | `#5cd685` | addBud |
| `budBlue` | `#3d5cfa` | addBud |
| `budViolet` | `#d15cf5` | addBud |
| `budBlue2` | `#2447c2` | addBud |
| `budBlue3` | `#5994ff` | addBud |
| `budPaleBlue` | `#c7dbff` | addBud |
| `petalGreen` | `#66ad6b` | addPetal |
| `petalBlue` | `#2e7aff` | addPetal |
| `lilyBlue2` | `#1f42c7` | addLily |
| `sceneBlue` | `#3894ff` | buildScene |
| `scenePink` | `#ff3dad` | buildScene |
| `sceneGreen` | `#8aff6b` | buildScene |

Key names come from where the colour is used and what it started as. After you recolour, the name may no longer match. That is fine.

## Change size and position

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`F`**: The three open blooms.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
- **`wilt`**: The drooping bloom.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
- **`bud`**: The closed bud.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.

## Butterflies

`js/butterflies.config.js` controls the flock:

- `count`: how many butterflies fly (default 5).
- `points`: points per wing and body part. Lower numbers are lighter and faster.
- `palette`: colours of the butterfly.

| Key | Default | Used in |
| --- | --- | --- |
| `butterflyTemplatePink` | `#fa2485` | buildButterflyTemplate |
| `butterflyTemplateViolet` | `#c238eb` | buildButterflyTemplate |
| `butterflyTemplateBlue` | `#1a7aff` | buildButterflyTemplate |
| `butterflyTemplateDeepBlue` | `#0d0f29` | buildButterflyTemplate |
| `butterflyTemplateGreen` | `#85fa61` | buildButterflyTemplate |
| `butterflyTemplatePink2` | `#f52994` | buildButterflyTemplate |
| `butterflyTemplateBlue2` | `#1f75ff` | buildButterflyTemplate |
| `butterflyTemplateWhite` | `#d9f5ff` | buildButterflyTemplate |
| `butterflyTemplateBlue3` | `#38adff` | buildButterflyTemplate |
| `butterflyTemplateOrange` | `#fa8f1a` | buildButterflyTemplate |
| `butterflyTemplateBlue4` | `#3d8fff` | buildButterflyTemplate |
| `butterflyTemplateCyan` | `#73e0ff` | buildButterflyTemplate |
| `butterflyTemplatePink3` | `#d952eb` | buildButterflyTemplate |

To recolour the butterflies only, wrap their palette in `shiftHue({ ... }, 120)` in that file.

## Random arrangement

`seed` in `js/lily.config.js` fixes the random choices (which petal points, which hairs). Change the number for a different arrangement of the same flowers.


## Background

Set the canvas colour in `view.background` and the page colour in the CSS file so they match:

```js
view: { /* ... */ background: hex('#06101f') },
```
```css
:root { --page-bg: #06101f; }
```

## Background threads

`threads.count` is how many faint lines are drawn behind the flowers. Fewer is lighter and faster, `0` removes them.

## If something goes wrong

- **Blank page:** the page is not being served over http. Use `npx serve .`.
- **Colour did not change:** hard refresh (Ctrl+Shift+R). Browsers cache modules.
- **Slow on a phone:** lower `threads.count`.
- **`WebGL unavailable` in the console:** the browser has WebGL turned off.

> You can also change these settings live at `/customize/butterfly-lily/` and copy the result.
