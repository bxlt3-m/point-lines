# Customize the Rose

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `rose.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `rose.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `rose.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `rose.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/rose/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `rose.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'stemDark', 'stemLight', 'leafDark', 'leafLight', 'leafDark2'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `heart` | `#c2294c` | addRose |
| `mid` | `#f58fa8` | addRose |
| `rim` | `#ffe0e6` | addRose |
| `dark` | `#750f29` | addRose |
| `heartRed` | `#b81424` | addRose |
| `midRed` | `#f24752` | addRose |
| `rimPaleRed` | `#ffa394` | addRose |
| `darkDeepRed` | `#61050f` | addRose |
| `heartDeepRed` | `#700314` | addRose |
| `midRed2` | `#d60d2e` | addRose |
| `rimRed` | `#fa5c7a` | addRose |
| `darkDeepRed2` | `#3d000a` | addRose |
| `threadTint` | `#ffebed` | buildRoseScene |
| `roseDeepGreen` | `#244c1a` | addRose |
| `roseGreen` | `#52852e` | addRose, buildRoseScene |
| `roseWhite` | `#ffebf0` | addRose |
| `stemDark` | `#1f4217` | buildRoseScene |
| `stemLight` | `#427526` | buildRoseScene |
| `leafDark` | `#24521a` | addRose |
| `leafLight` | `#578a33` | addRose |
| `roseYellow` | `#fad138` | addRose |
| `roseOrange` | `#d1701a` | addRose |
| `leafDark2` | `#1a4214` | buildRoseScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`blooms`**: One entry per flower head.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
  - `petals`: Number of petals in this rose.
  - `variant`: Colour family: `'crimson'`, `'blush'` or `'coral'`.

## Background

Set the canvas colour in `view.background` and the page colour in `rose.css` so they match:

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

> You can also change these settings live at `/customize/rose/` and copy the result.
