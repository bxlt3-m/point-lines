# Customize the Hydrangea

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `hydrangea.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `hydrangea.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `hydrangea.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `hydrangea.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/hydrangea/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `hydrangea.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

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
| `eye` | `#dbeba3` | addHydrangeaHead |
| `base` | `#f070a8` | addHydrangeaHead |
| `rim` | `#ffd1e6` | addHydrangeaHead |
| `vein` | `#c2427a` | addHydrangeaHead |
| `eyePaleLime` | `#cce0b8` | addHydrangeaHead |
| `basePink` | `#d17adb` | addHydrangeaHead |
| `rimWhite` | `#f5d6ff` | addHydrangeaHead |
| `veinViolet` | `#9e4cb2` | addHydrangeaHead |
| `eyePaleLime2` | `#d1f0b8` | addHydrangeaHead |
| `baseBlue` | `#57a3fa` | addHydrangeaHead |
| `rimWhite2` | `#d1edff` | addHydrangeaHead |
| `veinBlue` | `#3875d6` | addHydrangeaHead |
| `eyePaleLime3` | `#dbebc7` | addHydrangeaHead |
| `baseBlue2` | `#8f85f5` | addHydrangeaHead |
| `rimWhite3` | `#e6e0ff` | addHydrangeaHead |
| `veinBlue2` | `#6157d1` | addHydrangeaHead |
| `eyePaleLime4` | `#d6f0c2` | addHydrangeaHead |
| `baseBlue3` | `#70c2f5` | addHydrangeaHead |
| `rimWhite4` | `#e0f5ff` | addHydrangeaHead |
| `veinBlue3` | `#428fcc` | addHydrangeaHead |
| `threadTint` | `#e6f2ff` | buildHydrangeaScene |
| `hydrangeaFloretWhite` | `#f5faff` | addHydrangeaFloret |
| `stemDark` | `#244c1a` | buildHydrangeaScene |
| `stemLight` | `#528a2e` | buildHydrangeaScene |
| `leafDark` | `#1a4714` | buildHydrangeaScene |
| `leafLight` | `#478529` | buildHydrangeaScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`heads`**: One entry per hydrangea head.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.

## Background

Set the canvas colour in `view.background` and the page colour in `hydrangea.css` so they match:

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

> You can also change these settings live at `/customize/hydrangea/` and copy the result.
