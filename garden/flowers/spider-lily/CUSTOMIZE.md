# Customize the Spider Lily

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `spider-lily.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `spider-lily.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `spider-lily.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `spider-lily.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/spider-lily/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `spider-lily.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'leafDark', 'leafLight', 'stemDark', 'stemLight'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `scarlet` | `#e00f2e` | addSpiderFloret |
| `crimson` | `#ad051f` | addSpiderFloret |
| `maroon` | `#6b0314` | addSpiderFloret |
| `coralRim` | `#ff576b` | addSpiderFloret |
| `rubyGlow` | `#ff3347` | addSpiderFloret |
| `throatGrn` | `#759433` | addSpiderFloret |
| `filament` | `#eb122b` | addSpiderFloret |
| `filTip` | `#ff4752` | addSpiderFloret |
| `anther` | `#fac738` | addSpiderFloret |
| `pollen` | `#fff08a` | addSpiderFloret |
| `threadTint` | `#ffe6e8` | buildSpiderLilyScene |
| `spiderFloretGreen` | `#478533` | addSpiderFloret, addSpiderUmbel |
| `spiderUmbelDeepGreen` | `#1c471c` | addSpiderUmbel |
| `spiderFloretRed` | `#ff6170` | addSpiderFloret |
| `spiderFloretWhite` | `#ffdbe0` | addSpiderFloret |
| `leafDark` | `#123317` | buildSpiderLilyScene |
| `leafLight` | `#33662e` | buildSpiderLilyScene |
| `stemDark` | `#244c1c` | addSpiderUmbel, buildSpiderLilyScene |
| `stemLight` | `#47802e` | addSpiderUmbel, buildSpiderLilyScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`umbels`**: One entry per cluster of florets.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
  - `count`: Florets in this cluster.
  - `ptsPerTepal`: Points drawn per petal. Higher looks denser and renders slower.

## Background

Set the canvas colour in `view.background` and the page colour in `spider-lily.css` so they match:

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

> You can also change these settings live at `/customize/spider-lily/` and copy the result.
