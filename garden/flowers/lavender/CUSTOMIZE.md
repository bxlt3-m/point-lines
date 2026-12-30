# Customize the Lavender

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `lavender.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `lavender.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `lavender.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `lavender.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/lavender/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `lavender.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'stemDark', 'stemLight', 'stemDark2', 'stemLight2', 'leafDark', 'leafLight'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `deepViolet` | `#421a7a` | addLavenderSpike |
| `royalLav` | `#8052d6` | addLavenderSpike |
| `periwinkle` | `#ad8ffa` | addLavenderSpike |
| `lilacMist` | `#e0d1ff` | addLavenderSpike |
| `calyxSage` | `#57616b` | addLavenderSpike |
| `threadTint` | `#ebe0ff` | buildLavenderScene |
| `stemDark` | `#335238` | buildLavenderScene |
| `stemLight` | `#6b8f6b` | buildLavenderScene |
| `stemDark2` | `#3d5747` | buildLavenderScene |
| `stemLight2` | `#75947a` | buildLavenderScene |
| `leafDark` | `#33573d` | buildLavenderScene |
| `leafLight` | `#7aa380` | buildLavenderScene |

Key names come from where the colour is used and what it started as (for example `lilyPetalPaleYellow`). After you recolour, the name may no longer match the colour. That is fine.

## Change size and position

`layout` in the config lists where things sit. Edit the numbers:

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`stalks`**: One entry per lavender stalk.
  - `mid`: Middle of the stalk.
  - `spkBase`: Where the flower spike starts.
  - `top`: Tip of the stalk, `[x, y, z]`.
- **`leafSpecs`**: One entry per leaf.


## Background

Set the canvas colour in `view.background` and the page colour in `lavender.css` so they match:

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

> You can also change these settings live at `/customize/lavender/` and copy the result.
