# Photography Replacement Guide

No photographs exist in Phase 00. Every garment, category and hero image is an illustrated placeholder drawn by `art()` in `build/src/common.js`. The reusable responsive image component (`build/src/photo.js`, global `KHP`) is built and **disabled by default**; it falls back to the illustration when a file is missing.

1. Read `PHOTOGRAPHY-ASSET-MANIFEST.md` (every slot, ratio, filename) and `IMAGE-GENERATION-PROMPTS.md` (shot briefs).
2. Shoot or license images. Keep originals outside the repo. Use real people with signed model releases. Do not use stock photos of identifiable people without a licence that covers e-commerce.
3. Export masters at 2400 px on the long edge, sRGB.
4. Create derivatives per slot at 320, 640, 960, 1280 and 1920 px wide in AVIF, WebP and JPG (Phase 01 adds a script using `sharp`). Place them under `build/src/photography/` using the manifest keys, for example `products/<product-slug>/<product-slug>--<colour>--front-640.webp`.
5. Enable the component: set `KHP.config.enabled = true` and `KHP.config.base = 'photography/'` in `photo.js`, and keep the alt text from the manifest.
6. Wire remaining slots (hero, category tiles, collection banners, lookbook) through `KHP.wrap()`. Product cards already pass through it. Today only the component and manifest exist; the slots still call the illustration function.
7. Re-run `tests/ui/responsive.js` and Lighthouse, and compare LCP.
Fallback check: rename one file; the illustration should appear and no console error should be raised.
