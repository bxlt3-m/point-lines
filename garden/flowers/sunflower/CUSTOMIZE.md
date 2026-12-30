# Customize the Sunflower

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `sunflower.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `sunflower.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `sunflower.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `sunflower.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/sunflower/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `sunflower.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'stemDark', 'stemLight', 'leafDark', 'leafLight', 'leafDark2', 'leafLight2'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `threadTint` | `#fff5db` | buildSunflowerScene |
| `sunflowerBlack` | `#1c0d05` | addSunflower |
| `sunflowerDeepOrange` | `#52290d` | addSunflower |
| `sunflowerOrange` | `#85420a` | addSunflower |
| `sunflowerOrange2` | `#fab81f` | addSunflower |
| `sunflowerOrange3` | `#f59e14` | addSunflower |
| `sunflowerYellow` | `#ffdb38` | addSunflower |
| `sunflowerOrange4` | `#e06b0a` | addSunflower |
| `sunflowerYellow2` | `#ffd11f` | addSunflower |
| `sunflowerYellow3` | `#fff06b` | addSunflower |
| `sunflowerOrange5` | `#d98a0f` | addSunflower |
| `sunflowerYellow4` | `#ffdb47` | addSunflower |
| `sunflowerPaleYellow` | `#fffabd` | addSunflower |
| `stemDark` | `#294c17` | buildSunflowerScene |
| `stemLight` | `#578529` | buildSunflowerScene |
| `leafDark` | `#1f4714` | addSunflower |
| `leafLight` | `#4c8029` | addSunflower |
| `leafDark2` | `#1f4214` | buildSunflowerScene |
| `leafLight2` | `#477a26` | buildSunflowerScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`blooms`**: One entry per flower head.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
  - `rays`: Number of ray petals around the sunflower disc.

## Background

Set the canvas colour in `view.background` and the page colour in `sunflower.css` so they match:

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

> You can also change these settings live at `/customize/sunflower/` and copy the result.
