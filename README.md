# Point-Lines

Flowers drawn from points and hairlines in WebGL. No build step, no dependencies to install.

```
index.html           main page
garden/              eight flowers, each also on its own page (ES modules)
tulip/               tulip bouquet (single file for now)
butterfly-lily/      lily with butterflies (single file for now)
shared/              engine and kits used by the sites above
assets/              images and libraries for the main page
screenshots/         one image per flower
vercel.json          hosting settings
```

## Run locally

```bash
npx serve .
```

## Deploy

Push the folder to a Git repository and import it in Vercel. No framework, no build command, output directory is the repository root.

Every page lives at a path with a trailing slash (`/garden/`, `/garden/flowers/lily/`) so relative file paths keep working.
