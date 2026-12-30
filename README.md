# Point-Lines

Flowers drawn from points and hairlines in WebGL. No build step, no dependencies to install.

```
index.html           main page (markup only)
404.html             page shown for any address that does not exist
favicon.svg/.ico, apple-touch-icon.png, icon-*.png, site.webmanifest   site icons
css/home.css         main page styles
js/                  main page behaviour: tile reveal, smooth scroll, cursor, intro
CUSTOMIZE.md         how to change the main page
garden/              eight flowers, each also on its own page (ES modules)
tulip/               tulip bouquet (ES modules)
butterfly-lily/      lily with butterflies (ES modules)
shared/              engine and kits used by the sites above
assets/              tile images and GSAP, ScrollTrigger and Lenis for the main page
screenshots/         one image per flower
vercel.json          hosting settings
```

## Run locally

```bash
npx serve .
```

## Deploy

Push the folder to a Git repository and import it in Vercel. No framework, no build command, output directory is the repository root.

Each site has its own `README.md`, and every flower or site has a `CUSTOMIZE.md` that explains how to change its colours and layout.

Every page lives at a path with a trailing slash (`/garden/`, `/garden/flowers/lily/`) so relative file paths keep working.

## Customize a flower

Open `/customize/<flower>/` (for example `/customize/lily/`). Change colours, camera, layout and seed, then use **Copy for AI** to copy a prompt, the component source (one self-contained HTML file) or just the configuration. See `STRUCTURE.md` for how it is built.

## License

Copyright (c) 2026 [Farah Mohamed Amine](https://github.com/bxlt3-m). Released under the [MIT License](LICENSE).

Repository: https://github.com/bxlt3-m/point-lines

The libraries in `assets/vendor/` keep their own licences, listed in [assets/vendor/LICENSES.md](assets/vendor/LICENSES.md).
