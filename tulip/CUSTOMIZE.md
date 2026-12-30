# Customize the Tulip bouquet

This folder is one complete page. You can change the tulips' colours, size, layout and background by editing **one file**: `js/tulip.config.js`. The renderer lives in `../shared/kits/tulip/`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. Open this one. |
| `js/tulip.config.js` | Colours, camera framing, background, threads and layout. **Start here.** |
| `js/tulip.js` | The drawing code for the tulips. Edit only for new shapes. |
| `js/main.js` | Starts the viewer. |
| `css/tulip.css` | Page style: background colour. |

## Run it

ES modules need to be served over http. Double-clicking `index.html` shows a blank page.

```bash
# from the project root (the folder that contains vercel.json)
npx serve .
# then open http://localhost:3000/tulip/
```

Edit the config, save, refresh the page.

## Change the colours

### Fast way: turn the hue

In `js/tulip.config.js`, wrap the palette in `shiftHue`. The number is degrees around the colour wheel (0 to 360):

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
| `crimson` | `#d61447` | scene |
| `pink` | `#f5598a` | scene |
| `pale` | `#ffe0e8` | scene |
| `deep` | `#6b0324` | scene |
| `indigo` | `#1f0833` | scene |
| `gold` | `#f0c733` | scene |
| `backPink` | `#d1708f` | scene |
| `backGreen` | `#99ad57` | scene |
| `wiltY` | `#e6b847` | scene |
| `wiltP` | `#d1577a` | scene |
| `leafD` | `#1c451f` | scene |
| `leafL` | `#578a5c` | scene |
| `tulipStamensLime` | `#85ad47` | addTulipStamens |
| `tulipStamensYellow` | `#e6f094` | addTulipStamens |
| `tulipStamensDeepViolet` | `#3d244c` | addTulipStamens |
| `tulipStamensOrange` | `#998047` | addTulipStamens |
| `budGreen` | `#528a33` | addBud |
| `budPink` | `#e0577a` | addBud |
| `budGreen2` | `#3d6b29` | addBud |
| `budYellow` | `#dbe099` | addBud |
| `budWhite` | `#fffaeb` | addBud |
| `tepalGreen` | `#75a366` | addTepal |
| `tepalPaleYellow` | `#f5e09e` | addTepal |
| `tepalPalePink` | `#fad1de` | addTepal |
| `tulipStamensYellow2` | `#fad62e` | addTulipStamens |
| `tulipStamensDeepViolet2` | `#240f38` | addTulipStamens |

Key names come from where the colour is used and what it started as. After you recolour, the name may no longer match. That is fine.

## Change size and position

- **`root`**: Where all the stems meet at the bottom, `[x, y, z]`.

- **`F`**: The three open blooms.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
  - `open`: How open the cup is: 0 closed, higher is wider.
- **`wilt`**: The drooping bloom.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.
  - `open`: How open the cup is: 0 closed, higher is wider.
- **`bud`**: The closed bud.
  - `L`: Size. Try 10 to 20 percent bigger or smaller.
  - `a`: Direction the bloom faces, `[x, y, z]`.
  - `c`: Centre of the bloom, `[x, y, z]`. Move it to place the flower.


## Random arrangement

`seed` in `js/tulip.config.js` fixes the random choices (which petal points, which hairs). Change the number for a different arrangement of the same tulips.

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

> You can also change these settings live at `/customize/tulip/` and copy the result.
