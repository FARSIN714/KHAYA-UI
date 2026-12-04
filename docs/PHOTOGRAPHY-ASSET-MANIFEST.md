# KHAYA — Photography Asset Manifest

**Status: no photographs exist yet.** Phase 00 uses illustrated placeholders. Nothing in this repository claims otherwise.
The image component (`build/src/photo.js`) is wired in but disabled (`KHP.config.enabled = false`).

**Totals:** 116 master images → 1491 delivered files (AVIF + WebP + JPEG at the widths listed).

## Rules
- Master: sRGB, JPEG q90 or PNG at the master size; deliver AVIF (q55), WebP (q72), JPEG (q78, progressive) at each width, e.g. `products/ember-satin-slip-dress/ember-satin-slip-dress--wine--front-640.webp`.
- Folder: `build/src/photography/<key>-<width>.<ext>` (empty tree already created). Netlify serves it as `/photography/…`.
- Photo must be licensed, owner-supplied or generated with rights cleared. Do not use photographs of real public figures. Models need signed releases.
- Hero/LCP image: preload the 1280w AVIF, never lazy-load it; all others `loading=lazy`.
- Alt text is stored in Supabase (`product_images.alt`), not hard-coded.
- The first-priority set for Phase 01/05 is **Hero (2)**, **Category tiles (6)**, and the `front` view of every product colour (25).

## Product (100)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `products/ember-satin-slip-dress/ember-satin-slip-dress--wine--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--wine--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--wine--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--wine--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ivory--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ivory--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ivory--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ivory--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ink--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ink--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ink--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ember-satin-slip-dress/ember-satin-slip-dress--ink--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--ivory--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--ivory--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--ivory--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--ivory--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--blush--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--blush--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--blush--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/ivory-pleated-midi-skirt/ivory-pleated-midi-skirt--blush--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/wine-structured-blazer/wine-structured-blazer--wine--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/wine-structured-blazer/wine-structured-blazer--wine--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/wine-structured-blazer/wine-structured-blazer--wine--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/wine-structured-blazer/wine-structured-blazer--wine--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/wine-structured-blazer/wine-structured-blazer--charcoal--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/wine-structured-blazer/wine-structured-blazer--charcoal--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/wine-structured-blazer/wine-structured-blazer--charcoal--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/wine-structured-blazer/wine-structured-blazer--charcoal--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--blush--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--blush--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--blush--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--blush--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--ivory--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--ivory--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--ivory--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/blush-tie-neck-blouse/blush-tie-neck-blouse--ivory--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--charcoal--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--charcoal--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--charcoal--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--charcoal--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--camel--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--camel--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--camel--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/charcoal-wide-leg-trousers/charcoal-wide-leg-trousers--camel--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--burgundy--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--burgundy--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--burgundy--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--burgundy--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--blush--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--blush--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--blush--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/burgundy-co-ord-set/burgundy-co-ord-set--blush--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--indigo--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--indigo--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--indigo--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--indigo--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--washed--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--washed--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--washed--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/high-rise-straight-jeans/high-rise-straight-jeans--washed--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/camel-belted-trench/camel-belted-trench--camel--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/camel-belted-trench/camel-belted-trench--camel--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/camel-belted-trench/camel-belted-trench--camel--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/camel-belted-trench/camel-belted-trench--camel--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/camel-belted-trench/camel-belted-trench--ink--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/camel-belted-trench/camel-belted-trench--ink--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/camel-belted-trench/camel-belted-trench--ink--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/camel-belted-trench/camel-belted-trench--ink--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--rosewood--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--rosewood--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--rosewood--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--rosewood--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--ink--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--ink--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--ink--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rosewood-bodycon-dress/rosewood-bodycon-dress--ink--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rib-knit-polo-top/rib-knit-polo-top--ink--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/rib-knit-polo-top/rib-knit-polo-top--ink--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rib-knit-polo-top/rib-knit-polo-top--ink--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rib-knit-polo-top/rib-knit-polo-top--ink--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rib-knit-polo-top/rib-knit-polo-top--ivory--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/rib-knit-polo-top/rib-knit-polo-top--ivory--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rib-knit-polo-top/rib-knit-polo-top--ivory--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/rib-knit-polo-top/rib-knit-polo-top--ivory--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/linen-shirt-dress/linen-shirt-dress--sand--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/linen-shirt-dress/linen-shirt-dress--sand--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/linen-shirt-dress/linen-shirt-dress--sand--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/linen-shirt-dress/linen-shirt-dress--sand--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/linen-shirt-dress/linen-shirt-dress--wine--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/linen-shirt-dress/linen-shirt-dress--wine--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/linen-shirt-dress/linen-shirt-dress--wine--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/linen-shirt-dress/linen-shirt-dress--wine--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--blush--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--blush--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--blush--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--blush--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--charcoal--front` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1 |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--charcoal--back` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--charcoal--detail` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |
| `products/cropped-tweed-jacket/cropped-tweed-jacket--charcoal--model` | 4:5 | 2400x3000 | 640, 960, 1280, 1920 | Product gallery |

## Category tile (6)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/categories/dresses` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Homepage and category page tile: Dresses |
| `slots/categories/tops` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Homepage and category page tile: Tops & shirts |
| `slots/categories/coords` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Homepage and category page tile: Co-ords |
| `slots/categories/denim` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Homepage and category page tile: Denim |
| `slots/categories/trousers` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Homepage and category page tile: Trousers & skirts |
| `slots/categories/outerwear` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Homepage and category page tile: Outerwear |

## Homepage hero, desktop (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/home/hero-desktop` | 16:9 | 3840x2160 | 960, 1280, 1920 | Homepage hero, desktop |

## Homepage hero, mobile (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/home/hero-mobile` | 3:4 | 1620x2160 | 640, 960, 1280 | Homepage hero, mobile |

## Promo / sale banner (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/home/promo-banner-wide` | 3:1 | 3600x1200 | 960, 1280, 1920 | Promo / sale banner |

## Collection cover (3)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/collections/autumn-edit` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Collection cover |
| `slots/collections/evening` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Collection cover |
| `slots/collections/workwear` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Collection cover |

## Lookbook look 1 (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/lookbook/look-01` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Lookbook look 1 |

## Lookbook look 2 (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/lookbook/look-02` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Lookbook look 2 |

## Lookbook look 3 (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/lookbook/look-03` | 4:5 | 2400x3000 | 320, 640, 960, 1280, 1920 | Lookbook look 3 |

## About / contact page (1)

| Key (file stem) | Ratio | Master | Delivered widths | Usage |
|---|---|---|---|---|
| `slots/brand/about-atelier` | 3:2 | 3000x2000 | 960, 1280, 1920 | About / contact page |

## How to replace placeholders
See `docs/PHOTOGRAPHY-REPLACEMENT-GUIDE.md`.
