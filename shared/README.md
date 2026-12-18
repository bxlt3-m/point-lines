# Shared code

Used by every site in this project.

- `engine/`: small pieces that do not depend on any one flower: `math.js` (seeded random numbers, vectors), `color.js` (`hex()` and `shiftHue()` for the config files), `gl.js` (WebGL setup and context-loss handling).
- `kits/garden/`: the garden renderer: `buffers.js` and `helpers.js` (geometry), `shaders.js`, `viewer.js` (camera, input, bloom transition, render loop) and `base.css`.
- `kits/tulip/`: the tulip renderer (`buffers.js`, `shaders.js`, `viewer.js`).
- `kits/butterfly/`: the butterfly-lily renderer, which also draws pollen and the butterflies.

Each kit has its own shaders and geometry helpers because the three sites draw differently. The engine files are shared by all three.
