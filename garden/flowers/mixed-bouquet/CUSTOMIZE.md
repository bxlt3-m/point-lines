# Customize the Mixed Bouquet

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `mixed-bouquet.config.js`.

> **Mixed bouquet note.** The bouquet reuses the other flowers' drawing code, so the colours of its roses, lilies, sunflowers and hydrangea come from *their* config files. This file controls the bouquet's own stems, leaves, threads and layout.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `mixed-bouquet.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `mixed-bouquet.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `mixed-bouquet.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/mixed-bouquet/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `mixed-bouquet.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'stemDark', 'stemLight', 'stemDark2', 'stemLight2', 'stemDark3', 'stemLight3', 'leafDark', 'leafLight'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `threadTint` | `#fff2f2` | buildBouquetScene |
| `stemDark` | `#335238` | buildBouquetScene |
| `stemLight` | `#6b8f6b` | buildBouquetScene |
| `stemDark2` | `#3d5747` | buildBouquetScene |
| `stemLight2` | `#75947a` | buildBouquetScene |
| `stemDark3` | `#244c1c` | buildBouquetScene |
| `stemLight3` | `#47802e` | buildBouquetScene |
| `leafDark` | `#1a4214` | buildBouquetScene |
| `leafLight` | `#52852e` | buildBouquetScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`lilyPos`**: A list of positions and sizes used by the build function.

- **`lilyAx`**: A list of positions and sizes used by the build function.

- **`sunPos`**: A list of positions and sizes used by the build function.

- **`sunAx`**: A list of positions and sizes used by the build function.

- **`spidPos`**: A list of positions and sizes used by the build function.

- **`spidAx`**: A list of positions and sizes used by the build function.

- **`hydPos`**: A list of positions and sizes used by the build function.

- **`hydAx`**: A list of positions and sizes used by the build function.

- **`rose1Pos`**: A list of positions and sizes used by the build function.

- **`rose1Ax`**: A list of positions and sizes used by the build function.

- **`rose2Pos`**: A list of positions and sizes used by the build function.

- **`rose2Ax`**: A list of positions and sizes used by the build function.

- **`lavStalks`**: A list of positions and sizes used by the build function.
  - `mid`: Middle of the stalk.
  - `top`: Tip of the stalk, `[x, y, z]`.

## Background

Set the canvas colour in `view.background` and the page colour in `mixed-bouquet.css` so they match:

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
