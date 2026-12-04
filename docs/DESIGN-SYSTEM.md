# KHAYA Design System

> **Status: DESIGN (not yet implemented).** This document defines tokens and rules. No production CSS exists yet. Phase 00 interactive previews use these tokens; Phase 01 turns them into `assets/css/tokens.css`, `bootstrap-overrides.css` and `components.css`.
> Version 0.1 · Phase 00 · Currency INR · Country India · Timezone Asia/Kolkata · Languages English + Malayalam

---

## 1. Brand foundation

KHAYA is a ladies' western fashion label sold through WhatsApp Business. The logo is a serif wordmark in white on burgundy where the third letter "A" carries a clothes-hanger hook. The logo is used **unaltered** (no re-typesetting, no recolouring beyond a flat one-colour version, no effects).

| Principle | What it means in the UI |
|---|---|
| Tailored, not templated | Sharp 0/2/4px radii, hairline rules, generous negative space, editorial type. |
| The garment is the hero | Photography leads; chrome stays quiet (ivory, charcoal, hairlines). |
| One bold place per screen | Burgundy is spent on the primary action and one brand moment, not everywhere. |
| WhatsApp is the till | The green WhatsApp button appears only where a customer sends an enquiry. |
| Honest states | Every list has loading, empty and error states with plain-language copy. |

**Logo usage**

- Master file: `previews/assets/khaya-logo-original.jpg` (1350×1080, white mark on burgundy).
- Production derives two **flat recolours** from the master without touching letterforms: `khaya-logo-white.svg/png` (white on transparent, for burgundy/charcoal/photo backgrounds) and `khaya-logo-burgundy.svg/png` (#65090F on transparent, for ivory/white backgrounds).
- Clear space: height of the "K" on all sides. Minimum width: 96px digital (header); the favicon uses the hanger hook alone only if the owner approves a derived mark (open decision, see PROJECT-STATUS).
- Never: stretch, outline, shadow, gradient-fill, place on busy photography without a scrim, or replace the hanger "A".

---

## 2. Colour

### 2.1 Core palette (from project instructions)

| Token | Hex | Role |
|---|---|---|
| `--kh-burgundy` | `#65090F` | Primary brand, primary buttons, links on light, headings accent |
| `--kh-wine` | `#430609` | Hover/pressed for burgundy, footer, admin sidebar, dark sections |
| `--kh-burgundy-2` | `#8C252D` | Secondary accent, focus emphasis, sale price, active tab underline |
| `--kh-ivory` | `#FAF7F2` | Default page background |
| `--kh-blush` | `#ECDDD9` | Soft panels, selected states, image placeholders |
| `--kh-charcoal` | `#242020` | Body text, dark UI text |
| `--kh-white` | `#FFFFFF` | Cards on ivory, inputs, text on burgundy |
| `--kh-wa` | `#187D45` | **WhatsApp CTAs only** |

### 2.2 Derived palette

| Token | Hex | Role |
|---|---|---|
| `--kh-ivory-deep` | `#F1EBE2` | Alternate section band, table header, skeleton base |
| `--kh-line` | `#E3D8CF` | Decorative hairlines and dividers (not for control borders) |
| `--kh-line-strong` | `#857874` | Input borders, checkbox outlines (meets 3:1 for UI components) |
| `--kh-muted` | `#6B5F5C` | Secondary text |
| `--kh-burgundy-tint` | `#F3E6E4` | Hover wash, selected row, info band |
| `--kh-success` | `#2F6B4F` | Paid, delivered, in stock |
| `--kh-warning` | `#A86A12` | Icon/fill only (see 2.4) |
| `--kh-warning-text` | `#8F5A10` | Warning text on ivory/white |
| `--kh-danger` | `#B3261E` | Errors, out of stock, cancelled |
| `--kh-info` | `#355C7D` | Neutral information |
| `--kh-overlay` | `rgba(36,32,32,.55)` | Modal/drawer scrim |
| `--kh-photo-scrim` | `linear-gradient(to top, rgba(36,32,32,.55), rgba(36,32,32,0) 55%)` | The **only** gradient allowed, over photography to protect text |

### 2.3 Measured contrast (WCAG 2.x relative luminance, computed with a script on 2026-12-01)

| Foreground | Background | Ratio | Verdict |
|---|---|---|---|
| White `#FFFFFF` | Burgundy `#65090F` | 13.13 | AAA, primary button text |
| Ivory `#FAF7F2` | Burgundy `#65090F` | 12.29 | AAA |
| Ivory | Wine `#430609` | 15.49 | AAA |
| Ivory | Burgundy-2 `#8C252D` | 8.13 | AAA |
| White | Burgundy-2 | 8.69 | AAA |
| Charcoal `#242020` | Ivory | 15.09 | AAA, body text |
| Charcoal | White | 16.12 | AAA |
| Muted `#6B5F5C` | Ivory | 5.75 | AA |
| Muted | White | 6.15 | AA |
| Muted | Ivory-deep `#F1EBE2` | 5.19 | AA |
| Muted | Blush `#ECDDD9` | 4.66 | AA (normal text) |
| Muted | Burgundy-tint `#F3E6E4` | 5.05 | AA |
| Burgundy | Ivory | 12.29 | AAA, links |
| Burgundy | Blush | 9.95 | AAA |
| Burgundy | Burgundy-tint | 10.79 | AAA |
| Burgundy-2 | Ivory | 8.13 | AAA |
| Burgundy-2 | Burgundy-tint | 7.14 | AAA |
| White | WhatsApp green `#187D45` | 5.17 | AA, WhatsApp button text |
| Ivory | WhatsApp green | 4.84 | AA |
| Blush `#ECDDD9` | Wine | 12.54 | AAA, text on dark footer |
| Blush | Charcoal | 12.22 | AAA |
| Success `#2F6B4F` | Ivory | 5.89 | AA |
| Success | White | 6.29 | AA |
| Danger `#B3261E` | Ivory | 6.12 | AA |
| Danger | White | 6.54 | AA |
| Info `#355C7D` | Ivory | 6.60 | AA |
| Warning `#A86A12` | Ivory | **4.15** | **Fails AA for normal text**; passes 3:1 for large text and icons |
| Warning `#A86A12` | White | **4.43** | **Fails AA for normal text** |
| Warning text `#8F5A10` | Ivory | 5.40 | AA (use this for warning text) |
| Line `#E3D8CF` | Ivory | **1.31** | Decorative only, never the sole boundary of an input |
| Line-strong `#857874` | Ivory | 3.98 | Passes 3:1 non-text contrast |
| Line-strong | White | 4.25 | Passes 3:1 |

Rules that follow from the numbers:

1. Warning **text** always uses `--kh-warning-text`; `--kh-warning` is for icons, fills and large text only.
2. Input and checkbox borders use `--kh-line-strong`, never `--kh-line`.
3. Never put muted text on burgundy or wine; use blush or ivory.
4. Contrast on photography is not guaranteed; any text over a photo sits on `--kh-photo-scrim` and is checked per image in the CMS preview.
5. These ratios are computed values, not an accessibility audit. A real audit (axe, manual keyboard and screen-reader pass) is scheduled for Phase 16.

### 2.4 Colour usage ratios

Ivory 60 · White/blush 20 · Charcoal text 10 · Burgundy 8 · WhatsApp green 2 (screen-level target, not enforced).

---

## 3. Typography

| Role | Family | Weights | Notes |
|---|---|---|---|
| Display / editorial | Cormorant Garamond | 400, 500, 600, italics 400/500 | Minimum 20px when weight is 400 (hairlines thin out below that) |
| Interface | DM Sans | 400, 500, 700 | Buttons, inputs, tables, nav, prices |
| Malayalam | Noto Serif Malayalam (display), Noto Sans Malayalam (UI) | 400, 500, 700 | Used when `lang="ml"`; Malayalam glyphs sit taller so line-height is raised |
| Numeric | DM Sans with `font-variant-numeric: tabular-nums` | 500 | Prices, quantities, tables |

Load via Google Fonts with `display=swap` and `preconnect`. Self-hosting subsets (Latin + Malayalam) is a Phase 15 optimisation task.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@400;500;700&family=Noto+Sans+Malayalam:wght@400;500;700&family=Noto+Serif+Malayalam:wght@400;500;600&display=swap">
```

### 3.1 Font stacks

```css
:root {
  --font-display: "Cormorant Garamond", "Noto Serif Malayalam", Georgia, "Times New Roman", serif;
  --font-ui: "DM Sans", "Noto Sans Malayalam", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
:lang(ml) { --lh-body: 1.8; --lh-display: 1.35; }
```

### 3.2 Scale (ratio 1.250, base 16px, fluid display sizes)

| Token | Mobile → Desktop | Font | Weight | Line-height | Use |
|---|---|---|---|---|---|
| `--fs-display-xl` | `clamp(3rem, 2rem + 5vw, 6.25rem)` | Display | 500 | 0.98 | Landing hero only |
| `--fs-display-l` | `clamp(2.25rem, 1.6rem + 3vw, 4rem)` | Display | 500 | 1.02 | Section statements, category hero |
| `--fs-h1` | `clamp(2rem, 1.5rem + 2vw, 3.052rem)` | Display | 500 | 1.1 | Page titles |
| `--fs-h2` | `clamp(1.5rem, 1.25rem + 1vw, 2.441rem)` | Display | 500 | 1.15 | Section titles |
| `--fs-h3` | `1.563rem` (25px) | Display | 600 | 1.2 | Card group titles |
| `--fs-h4` | `1.25rem` (20px) | Display | 600 | 1.25 | Product name in detail, drawers |
| `--fs-lead` | `1.25rem` | Display italic | 400 | 1.45 | Intro paragraphs (≥20px so 400 holds) |
| `--fs-body` | `1rem` | UI | 400 | 1.6 | Default text |
| `--fs-small` | `.875rem` (14px) | UI | 400 | 1.5 | Meta, helper text |
| `--fs-caption` | `.75rem` (12px) | UI | 500 | 1.4 | Garment tags, table meta (never for essential info) |
| `--fs-price` | `1rem` / `1.25rem` in detail | UI | 500 | 1 | Prices, tabular numerals |

Admin screens drop display sizes: titles use `--fs-h2` in DM Sans 700 to keep data legible.

### 3.3 Typographic rules

- Headings use sentence case. Avoid all-caps; the only tracked uppercase is the **garment tag** (12px, `letter-spacing: .08em`) and nothing else.
- Do not accent a single word in a headline with colour or italics; use italics for full phrases only (e.g. editorial subtitles).
- Line length: 60–68ch for display serif body, ≤ 65ch for UI body.
- Balance headings: `text-wrap: balance;` body: `text-wrap: pretty;`.
- Prices: `₹` glyph, Indian digit grouping via `Intl.NumberFormat('en-IN')`, e.g. `₹2,499`; never decimals unless non-zero.
- Hanging punctuation and `font-feature-settings: "liga","kern"` on display.

```css
body { font-family: var(--font-ui); font-size: 1rem; line-height: var(--lh-body, 1.6); color: var(--kh-charcoal); background: var(--kh-ivory); -webkit-font-smoothing: antialiased; }
h1,h2,h3,h4 { font-family: var(--font-display); line-height: var(--lh-display, 1.15); text-wrap: balance; letter-spacing: -0.01em; }
.num, .price { font-variant-numeric: tabular-nums; }
```

---

## 4. Spacing, sizing, shape, elevation

### 4.1 Spacing scale (4px base)

| Token | Value | Typical use |
|---|---|---|
| `--sp-1` | 4px | Icon-to-text gap |
| `--sp-2` | 8px | Chip padding, tight stacks |
| `--sp-3` | 12px | Input padding (vertical), card text gap |
| `--sp-4` | 16px | Page gutter on mobile, default gap |
| `--sp-5` | 24px | Card padding, grid gap |
| `--sp-6` | 32px | Block spacing |
| `--sp-7` | 48px | Section spacing (mobile) |
| `--sp-8` | 64px | Section spacing (tablet) |
| `--sp-9` | 96px | Section spacing (desktop) |
| `--sp-10` | 128px | Landing hero/lookbook breathing room |

Layout uses `gap`; margins only for page-level vertical rhythm. Page gutters: 16px (<768), 24px (768–1199), 32px (≥1200).

### 4.2 Radius

Only three values. Anything else is a defect.

| Token | Value | Use |
|---|---|---|
| `--r-0` | 0 | Photography, product cards, hero, tables, drawers' edges |
| `--r-2` | 2px | Buttons, inputs, tags, pills |
| `--r-4` | 4px | Modals, toasts, dropdowns |
| (round) | 50% | Colour swatches, avatars, wishlist heart button only |

### 4.3 Elevation

| Token | Value | Use |
|---|---|---|
| `--elev-0` | none | Default; separation by hairline `1px solid var(--kh-line)` |
| `--elev-hair` | `0 0 0 1px var(--kh-line)` | Cards on ivory |
| `--elev-lift` | `0 12px 40px rgba(36,32,32,.18)` | Drawers, modals, mega menu, popovers |

No inner glows, no blurred glass backdrops (a flat `--kh-overlay` scrim is used behind drawers).

### 4.4 Borders and hairlines

`--bw: 1px`. Dividers are hairlines or the **hanger line** (section 7). Focus ring: `outline: 2px solid var(--kh-burgundy-2); outline-offset: 2px;` (on dark surfaces `outline-color: var(--kh-blush)`). Focus ring contrast on ivory 8.13.

### 4.5 Z-index scale

| Layer | z |
|---|---|
| Content | 0 |
| Sticky header / filters bar | 100 |
| Sticky purchase bar (mobile) | 200 |
| Bottom navigation | 300 |
| Dropdown / mega menu | 400 |
| Drawer scrim | 900 |
| Drawer | 910 |
| Modal | 1000 |
| Toast | 1100 |

---

## 5. Layout and breakpoints

Mobile-first. Test range 320px–1920px. No horizontal scrolling at any width.

| Name | Min width | Columns (product grid) | Container | Notes |
|---|---|---|---|---|
| xs (base) | 320 | 2 | fluid, 16px gutter | Smallest supported; bottom nav, drawers full-width |
| sm | 576 | 2 | 540px | Large phones, landscape |
| md (tablet) | 768 | 3 | 720px, sidebar filters become inline drawer | Tablet portrait layout |
| lg | 992 | 3–4 | 960px | Tablet landscape / small laptop; desktop header appears |
| xl | 1200 | 4 | 1140px | Desktop |
| xxl | 1400 | 4 | **1320px max** | Large desktop |
| max | 1920 | 4–5 (listing), hero full-bleed | 1320px content, hero capped at 1920 | Beyond 1920 content is centred |

```css
:root {
  --container: 1320px;
  --gutter: 16px;
  --bottom-nav-h: 64px;
  --header-h: 56px;      /* mobile */
  --touch: 44px;         /* minimum interactive size */
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
}
@media (min-width: 768px)  { :root { --gutter: 24px; } }
@media (min-width: 992px)  { :root { --header-h: 72px; } }
@media (min-width: 1200px) { :root { --gutter: 32px; } }
```

Bootstrap 5 breakpoints are kept as-is (576/768/992/1200/1400); KHAYA adds the 320 floor in QA and the 1920 cap in CSS.

**Mobile rules**

- Content bottom padding = `var(--bottom-nav-h) + var(--safe-bottom)` so the bottom nav never covers content.
- Sticky purchase bar sits **above** the bottom nav (`bottom: calc(var(--bottom-nav-h) + var(--safe-bottom))`) and the two never overlap.
- Header, drawers and sheets add `padding-left/right: max(var(--gutter), var(--safe-left/right))`.
- Touch targets ≥ 44×44px; adjacent targets ≥ 8px apart.
- Inputs use `font-size: 16px` to prevent iOS zoom.
- Use `100dvh` for full-height drawers.

**Tablet rules (768–991)**

- Header: logo centred, hamburger + search + bag (no mega menu); bottom nav hidden from 768 up is **not** assumed: bottom nav stays visible until 992 so tablets keep thumb navigation.
- Listing: 3 columns; filters in a left slide-in panel (not a bottom sheet).
- Product detail: 2-column (gallery 55% / info 45%), info column sticky.
- Dashboard: collapsible 72px icon rail + content.

---

## 6. Bootstrap 5 override strategy

Bootstrap supplies grid, utilities, offcanvas, modal, dropdown, collapse JS. Visual styling is overridden through Bootstrap's CSS variables and a KHAYA layer. File order:

1. `bootstrap.min.css` (5.3.x)
2. `tokens.css` (all `--kh-*`, `--sp-*`, etc.)
3. `bootstrap-overrides.css`
4. `components.css`
5. `pages/*.css`

```css
:root {
  --bs-body-font-family: var(--font-ui);
  --bs-body-color: var(--kh-charcoal);
  --bs-body-bg: var(--kh-ivory);
  --bs-border-color: var(--kh-line);
  --bs-border-radius: var(--r-2);
  --bs-border-radius-sm: var(--r-2);
  --bs-border-radius-lg: var(--r-4);
  --bs-link-color: var(--kh-burgundy);
  --bs-link-hover-color: var(--kh-wine);
  --bs-primary: var(--kh-burgundy);
  --bs-primary-rgb: 101, 9, 15;
  --bs-success: var(--kh-success);
  --bs-danger: var(--kh-danger);
  --bs-focus-ring-color: rgba(140, 37, 45, .35);
}
.btn { --bs-btn-border-radius: var(--r-2); --bs-btn-font-weight: 500; --bs-btn-padding-y: .75rem; --bs-btn-padding-x: 1.5rem; min-height: var(--touch); letter-spacing: .01em; }
.btn-primary { --bs-btn-bg: var(--kh-burgundy); --bs-btn-border-color: var(--kh-burgundy); --bs-btn-hover-bg: var(--kh-wine); --bs-btn-hover-border-color: var(--kh-wine); --bs-btn-active-bg: var(--kh-wine); --bs-btn-color: #fff; }
.form-control, .form-select { border: 1px solid var(--kh-line-strong); border-radius: var(--r-2); background: var(--kh-white); min-height: var(--touch); font-size: 1rem; }
.form-control:focus, .form-select:focus { border-color: var(--kh-burgundy); box-shadow: 0 0 0 1px var(--kh-burgundy); }
.card { border: 0; border-radius: var(--r-0); background: var(--kh-white); box-shadow: var(--elev-hair); }
.modal-content { border: 0; border-radius: var(--r-4); box-shadow: var(--elev-lift); }
.offcanvas { box-shadow: var(--elev-lift); border: 0; }
.dropdown-menu { border: 0; border-radius: var(--r-4); box-shadow: var(--elev-lift); }
.table { --bs-table-bg: transparent; --bs-table-striped-bg: var(--kh-ivory-deep); --bs-table-hover-bg: var(--kh-burgundy-tint); }
```

Disallowed Bootstrap defaults: `rounded-pill`, `rounded-3` and larger, `shadow-sm/shadow/shadow-lg` utilities, default blue anything, `btn-lg` pill styling, default navbar toggler icon.

---

## 7. Signature motifs

### 7.1 The hanger line

A single thin curve taken from the logo's hanger hook: the hook, a short neck and the wide shoulder arc. 1.5px stroke, round caps, `currentColor`. It is the one repeated brand device and is used three ways:

| Use | Behaviour |
|---|---|
| **Loader** | Stroke-dashoffset animates the hook drawing and retracting (1100ms loop). Replaces spinners for page/section loads. |
| **Divider** | A horizontal rule with a small hook centred over it between major sections (landing, footer top). |
| **Scroll indicator** | Vertical line with the hook at its tip, translating down 12px on loop beneath the hero; also hides on first scroll. |

Hook geometry is drawn as a new SVG path **inspired by** the logo's hook; it is a supporting graphic, not a replacement for the logo, and must be reviewed by the owner before production use.

```html
<svg class="kh-hanger" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
  <path class="kh-hanger__hook" d="M20 14c0-3 3-3 3-6.5A3.5 3.5 0 0 0 16.5 6"/>
  <path class="kh-hanger__body" d="M20 14 6 30h28L20 14Z"/>
</svg>
```

### 7.2 Garment tag labels

Small die-cut tag: a rectangle with a clipped corner and a punched hole at the left. Used for `New`, `Sale`, size availability (`Only 2 left`), price on editorial images and the lookbook "Shop this look".

```css
.kh-tag { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px 4px 18px; font: 500 .75rem/1 var(--font-ui); letter-spacing: .08em; text-transform: uppercase; color: var(--kh-burgundy); background: var(--kh-white); clip-path: polygon(10px 0, 100% 0, 100% 100%, 10px 100%, 0 50%); position: relative; }
.kh-tag::before { content: ""; position: absolute; left: 11px; top: 50%; width: 4px; height: 4px; margin-top: -2px; border-radius: 50%; background: var(--kh-line-strong); }
.kh-tag--sale { background: var(--kh-burgundy); color: var(--kh-white); }
.kh-tag--sale::before { background: var(--kh-blush); }
```

Because `clip-path` removes shadow, tags use a hairline-free solid fill only. Text on `.kh-tag` is white on burgundy (13.13) or burgundy on white (13.13).

### 7.3 Other brand details

- Hairline frame on editorial images (inset 12px, 1px ivory at 60%) in lookbook only.
- Image captions in Cormorant italic.
- Numerals in size charts use tabular figures.

---

## 8. Iconography

Font Awesome Free (solid and regular only; brands for WhatsApp/Instagram/Facebook). Sizes 16 / 20 / 24px. Stroke weight is fixed by the icon set; prefer `fa-regular` for decorative, `fa-solid` for active state.

| Use | Icon |
|---|---|
| Wishlist (off / on) | `fa-regular fa-heart` / `fa-solid fa-heart` |
| Bag | `fa-solid fa-bag-shopping` |
| Search | `fa-solid fa-magnifying-glass` |
| Account | `fa-regular fa-user` |
| WhatsApp | `fa-brands fa-whatsapp` |
| Menu / close | `fa-solid fa-bars` / `fa-solid fa-xmark` |
| Filter | `fa-solid fa-sliders` |
| Size guide | `fa-solid fa-ruler` |
| Delivery | `fa-solid fa-truck-fast` |
| Returns | `fa-solid fa-rotate-left` |

The complete icon mapping table lives in COMPONENT-LIBRARY.md §4. Icons never carry meaning alone: pair with text or `aria-label`.

---

## 9. Photography direction

**No licensed KHAYA photography exists yet.** Phase 00 previews use clearly labelled placeholder frames (tonal blocks with an "Image placeholder · 4:5" caption). Final photography must be shot or licensed and supplied by the brand; no stock photos or generated imagery are to be passed off as KHAYA product photography.

### 9.1 Art direction brief

| Aspect | Direction |
|---|---|
| Light | Soft directional daylight, single window light feel; no flash, no hard studio gloss |
| Backdrop | Ivory (#FAF7F2-ish), blush plaster, deep burgundy drape for hero/campaign; occasional real interiors |
| Models | Real South Indian and pan-Indian women, varied builds and skin tones, natural poses, movement (walking, turning), candid not rigid |
| Styling | Western silhouettes (dresses, co-ords, blazers, denim, knitwear), minimal jewellery, tonal accessories |
| Colour grade | Warm neutral, slight desaturation, reds kept true to burgundy; avoid heavy orange/teal grading |
| Detail shots | Fabric texture, stitching, hanger, label tag, button, hem |
| Video | 5–8s silent loops, 9:16 and 4:5, subtle movement (fabric, turn) |
| Do not | Over-retouch skin, add heavy filters, use stock lifestyle clichés, overlay text on faces |

### 9.2 Aspect ratios and crops

| Use | Ratio | Notes |
|---|---|---|
| Product card & gallery | 4:5 | Subject centred, 8% headroom |
| Editorial / lookbook | 3:4 | Allows tall crops, text on scrim only |
| Hero (desktop) | 16:9 (21:9 optional) | Subject on right third, space left for headline |
| Hero (mobile) | 4:5 or 9:16 | Separate crop supplied, not a cropped desktop image |
| Thumbnail / swatch / cart line | 1:1 | Face-free fabric or garment crop |
| Category tile | 3:4 | Consistent crop per category |

### 9.3 Image pipeline (design)

- Master upload ≥ 2400px long edge, sRGB, JPEG/PNG; stored in Supabase Storage `product-media` (public bucket for catalogue) with originals preserved.
- Generated derivatives: AVIF + WebP + JPEG fallback at widths **320, 640, 960, 1280, 1920**.
- `<picture>` with `srcset` + `sizes`; explicit `width`/`height` to avoid CLS.
- LQIP: 20px blurred base64 stored with the media record, shown as `background-image` until load.
- First viewport image uses `fetchpriority="high"`, never `loading="lazy"`; all others `loading="lazy" decoding="async"`.
- Target: LCP image ≤ 120KB at mobile width (a target to verify, not a result).

```html
<picture>
  <source type="image/avif" srcset="p-320.avif 320w, p-640.avif 640w, p-960.avif 960w" sizes="(min-width:1200px) 25vw, (min-width:768px) 33vw, 50vw">
  <source type="image/webp" srcset="p-320.webp 320w, p-640.webp 640w, p-960.webp 960w" sizes="(min-width:1200px) 25vw, (min-width:768px) 33vw, 50vw">
  <img src="p-640.jpg" width="640" height="800" alt="Burgundy wrap dress, front view" loading="lazy" decoding="async" style="background:var(--lqip)">
</picture>
```

- Alt text required for every image in CMS (enforced by form validation).

---

## 10. Content and voice

- Sentence case. Plain verbs. Specific over clever.
- Customer-facing tone: warm, brief, confident. Example CTA: "Send enquiry on WhatsApp", "Add to bag", "Save to wishlist".
- Same action, same name throughout: **Send enquiry** (not "Order", "Checkout", "Submit") because opening WhatsApp is not a confirmed sale.
- Errors say what happened and what to do; no apologies, no jokes.
- Malayalam copy is maintained as key-value i18n files (`/locales/en.json`, `/locales/ml.json`); layouts allow 30% longer strings and taller line-height.
- Demonstration data in previews is always labelled "Demonstration data" and uses invented names, numbers and phone numbers.

---

## 11. Accessibility baseline (applies to every component)

- WCAG 2.2 AA target. Targets: Lighthouse accessibility ≥ 95 (to be measured, not asserted).
- Visible focus ring on every interactive element; no `outline: none` without replacement.
- Keyboard: Tab order follows visual order; Esc closes drawers/modals; arrow keys in size/colour radio groups, tabs, menus.
- Drawers/modals trap focus, restore focus on close, set `aria-modal`, lock body scroll.
- Colour is never the only status signal (icon + text).
- `prefers-reduced-motion: reduce` disables parallax, pinned scrolling, autoplay carousels and reduces transitions to opacity ≤ 120ms.
- `prefers-contrast: more` increases borders to `--kh-line-strong`.
- Form errors are announced (`aria-live="polite"`) and linked with `aria-describedby`.
- Language attribute switches with locale (`lang="en"` / `lang="ml"`).
- Minimum text 14px except garment tags and captions (12px, non-essential).

---

## 12. Token file (reference implementation)

```css
:root {
  /* colour */
  --kh-burgundy:#65090F; --kh-wine:#430609; --kh-burgundy-2:#8C252D;
  --kh-ivory:#FAF7F2; --kh-ivory-deep:#F1EBE2; --kh-blush:#ECDDD9; --kh-burgundy-tint:#F3E6E4;
  --kh-charcoal:#242020; --kh-muted:#6B5F5C; --kh-white:#FFFFFF;
  --kh-line:#E3D8CF; --kh-line-strong:#857874;
  --kh-wa:#187D45;
  --kh-success:#2F6B4F; --kh-warning:#A86A12; --kh-warning-text:#8F5A10; --kh-danger:#B3261E; --kh-info:#355C7D;
  --kh-overlay:rgba(36,32,32,.55);
  --kh-photo-scrim:linear-gradient(to top, rgba(36,32,32,.55), rgba(36,32,32,0) 55%);
  /* type */
  --font-display:"Cormorant Garamond","Noto Serif Malayalam",Georgia,serif;
  --font-ui:"DM Sans","Noto Sans Malayalam",system-ui,sans-serif;
  --lh-body:1.6; --lh-display:1.15;
  /* space */
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-5:24px; --sp-6:32px; --sp-7:48px; --sp-8:64px; --sp-9:96px; --sp-10:128px;
  /* shape + elevation */
  --r-0:0; --r-2:2px; --r-4:4px;
  --elev-hair:0 0 0 1px var(--kh-line);
  --elev-lift:0 12px 40px rgba(36,32,32,.18);
  /* motion (see ANIMATION-SYSTEM.md) */
  --dur-1:120ms; --dur-2:240ms; --dur-3:420ms; --dur-4:720ms; --dur-5:1100ms;
  --ease-drape:cubic-bezier(.22,.61,.36,1); --ease-snap:cubic-bezier(.65,0,.35,1);
}
```

---

## 13. Open design decisions (need owner input)

1. Approve the hanger-line SVG as a supporting graphic and decide whether a hook-only favicon is acceptable.
2. Supply or commission the first photography set (hero, 12+ products, lookbook).
3. Confirm Malayalam copy ownership (who translates and proofs).
4. Confirm whether dark mode is wanted for the admin area (not planned for the customer site).
