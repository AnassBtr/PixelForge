# PixelForge

[Open the live demo](https://anassbtr.github.io/PixelForge/)

Edit images offline with live color controls, crop presets, rotation, mirroring, undo and full-resolution PNG export.

![PixelForge preview](preview.png)

## Start

Open `index.html` directly, or run the included local server. With Node.js 22 or newer, run `npm start` in this directory and open http://127.0.0.1:8080. The app has no npm runtime dependencies.

## Workflow

Try the generated sunset or open a PNG, JPEG or WebP (up to 30 MB, 16 megapixels and 10,000 pixels on either side). Adjust colors, rotate and select a center crop. Undo keeps 40 settings snapshots. Opening another image starts a new history.

Each edit redraws from the original bitmap. Export saves the rendered pixels at the displayed dimensions. Metadata and animation are not retained. Use a current Chromium browser with Canvas 2D filter support.

## Browser tests

Run `npm install` and then `npm test`. The suite starts an isolated local server and uses Playwright Core with Microsoft Edge. Set the `BROWSER_PATH` environment variable to your Chromium executable to use another installation. Set `CAPTURE=1` to regenerate the preview.
