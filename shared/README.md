# Shared code

Used by every site in this project.

- `engine/`: small pieces that do not depend on any one flower: `math.js` (seeded random numbers, vectors), `color.js` (`hex()` and `shiftHue()` for the config files), `gl.js` (WebGL setup and context-loss handling).
- `kits/garden/`: the garden renderer: `buffers.js` and `helpers.js` (geometry), `shaders.js`, `viewer.js` (camera, input, bloom transition, render loop) and `base.css`.

Tulip and Butterfly Lily still use their own single-file renderers. They move onto this folder in the next step.
