# Customize the Blue Spider Lily

This folder is one complete flower page. You can change its colours, size, layout and background by editing **one file**: `blue-spider-lily.config.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `blue-spider-lily.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `blue-spider-lily.js` | The drawing code for this flower. Edit only if you want a new shape. |
| `blue-spider-lily.css` | Page style: background and badge colour. |
| `main.js` | Starts the viewer with this flower. |

The drawing engine lives in `../../../shared/` and is used by every flower and by the garden page.

## Run it

This project uses ES modules, so the page has to be served over http. Double-clicking `index.html` will show a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/garden/flowers/blue-spider-lily/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `blue-spider-lily.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

```js
palette: shiftHue({
  // ...the colours...
}, 120),
```

To recolour the flower but keep the stems, leaves and threads as they are, tell `shiftHue` which keys to skip:

```js
}, 120, { skip: ['threadTint', 'stemDark', 'stemLight', 'stemLight2'] }),
```

### Precise way: pick each colour

Every colour is `hex('#rrggbb')`. Change the string and save.

| Key | Default | Used in |
| --- | --- | --- |
| `scarlet` | `#1a57ff` | addBlueFloret |
| `crimson` | `#081a8c` | addBlueFloret |
| `maroon` | `#03083d` | addBlueFloret |
| `coralRim` | `#8cdbff` | addBlueFloret |
| `rubyGlow` | `#338fff` | addBlueFloret |
| `throatGrn` | `#0a2480` | addBlueFloret |
| `filament` | `#1f6bff` | addBlueFloret |
| `filTip` | `#75ccff` | addBlueFloret |
| `anther` | `#081475` | addBlueFloret |
| `pollen` | `#1a42e0` | addBlueFloret |
| `threadTint` | `#73a6ff` | buildBlueSpiderScene |
| `blueFloretDeepBlue` | `#081f6b` | addBlueFloret |
| `blueUmbelDeepBlue` | `#0d0a2e` | addBlueUmbel |
| `blueUmbelDeepBlue2` | `#241a57` | addBlueUmbel |
| `blueFloretBlue` | `#4099ff` | addBlueFloret |
| `blueFloretWhite` | `#d9f2ff` | addBlueFloret |
| `stemDark` | `#1a0d38` | addBlueUmbel, buildBlueSpiderScene |
| `stemLight` | `#3d246b` | addBlueUmbel |
| `stemLight2` | `#422670` | buildBlueSpiderScene |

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

Set the canvas colour in `view.background` and the page colour in `blue-spider-lily.css` so they match:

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

> You can also change these settings live at `/customize/blue-spider-lily/` and copy the result.
