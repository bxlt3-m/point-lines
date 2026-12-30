# Customize the Lily

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `lily.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `lily.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `lily.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `lily.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/lily/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `lily.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'stemDark', 'stemLight', 'leafDark', 'leafLight'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `crimson` | `#d11245` | addLilyPetal |
| `pink` | `#f25485` | addLilyPetal |
| `pale` | `#ffdbe8` | addLilyPetal |
| `deep` | `#750324` | addLilyPetal |
| `nectar` | `#e6d138` | addLilyPetal |
| `backPink` | `#cc6b8c` | addLilyPetal |
| `backGreen` | `#a8b257` | addLilyPetal |
| `wiltY` | `#e0c242` | addLilyPetal |
| `wiltP` | `#bd6680` | addLilyPetal |
| `threadTint` | `#fff2ed` | buildLilyScene |
| `lilyYellow` | `#ccdb5c` | addLily |
| `lilyYellow2` | `#f7cc33` | addLily |
| `lilyOrange` | `#8c330d` | addLily |
| `lilyOrange2` | `#e68026` | addLily |
| `lilyBudLime` | `#477524` | addLilyBud |
| `lilyBudYellow` | `#e0d64c` | addLilyBud |
| `lilyBudDeepLime` | `#4c661a` | addLilyBud |
| `lilyPetalWhite` | `#fff2f5` | addLilyPetal |
| `lilyBudYellow2` | `#e6e080` | addLilyBud |
| `lilyBudWhite` | `#ffffd9` | addLilyBud |
| `lilyPetalPaleYellow` | `#f2e099` | addLilyPetal |
| `lilyPetalPalePink` | `#f7ccdb` | addLilyPetal |
| `lilyLime` | `#b8cc6b` | addLily |
| `lilyLime2` | `#738038` | addLily |
| `stemDark` | `#244c1c` | buildLilyScene |
| `stemLight` | `#47802e` | buildLilyScene |
| `leafDark` | `#1a4214` | buildLilyScene |
| `leafLight` | `#52852e` | buildLilyScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`F`**: The three open lilies.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
- **`wilt`**: The drooping lily.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
- **`bud`**: The closed bud.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.

## Background

Set the canvas colour in `view.background` and the page colour in `lily.css` so they match:

```js
view: { /* ... */ background: hex('#06101f') },
```
```css
:root { --page-bg: #06101f; }
```

## Background threads

`threads.count` is how many faint lines are drawn behind the flower. Fewer is lighter and faster, `0` removes them.

## If something goes wrong

- **Blank page:** the page is not being served over http. Use `npx serve .`.
- **Colour did not change:** hard refresh (Ctrl+Shift+R). Browsers cache modules.
- **Slow on a phone:** lower `threads.count` and `ptsPerTepal` values.
- **Nothing draws and the console shows `WebGL unavailable`:** the browser has WebGL turned off.

> You can also change these settings live at `/customize/lily/` and copy the result.
