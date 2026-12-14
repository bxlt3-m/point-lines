# Garden

Eight flowers drawn from points and hairlines, switched from one floating bar.

```
garden/
  index.html          the page with the flower switcher
  css/garden.css      styles for the switcher
  js/garden.js        starts the viewer
  js/flowers.js       the list of flowers, in switcher order
  flowers/
    lily/ rose/ spider-lily/ blue-spider-lily/
    sunflower/ lavender/ hydrangea/ mixed-bouquet/
      index.html      this flower on its own page
      <name>.js       drawing code
      <name>.config.js  colours, layout, camera (edit this)
      <name>.css      page style
      CUSTOMIZE.md    how to change this flower
```

## Run locally

ES modules need a server:

```bash
npx serve .          # from the project root
# http://localhost:3000/garden/
```

## Add or remove a flower

1. Copy a flower folder, rename it and its files.
2. Add one `import` and one entry in `js/flowers.js`.
3. Add a `<button class="pill" data-flower="your-key">` to `index.html` (the key is the `key` exported by your flower file).

Controls: drag to turn, scroll or pinch to zoom, arrow keys to switch flower, space to pause.
