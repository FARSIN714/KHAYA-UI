# KHAYA Phase 00 Responsive and Functional Test Report

Run date: 2026-12-04. Tool: Playwright with headless Chromium, against the local builds `previews/_test-*.html` (built by `build/build.py <name> local`). Script: `tests/ui/responsive.js` (machine results in `tests/ui/results.json`). Screenshots: `previews/screens/` (landing, shop, dashboard and CRM at 320, 390, 768 and 1440 px, plus earlier per-view shots).

## Result of the final run
**590 checks run, 590 passed, 0 failed** (the last run, after fixes below).

| Group | Checks | Passed |
|---|---|---|
| overflow | 279 | 279 |
| fixed-overlap | 279 | 279 |
| js-errors | 11 | 11 |
| functional-390 | 8 | 8 |
| functional-admin | 12 | 12 |
| reduced-motion | 1 | 1 |

## What was checked
- **Widths:** 320, 360, 390, 430, 768, 820, 1024, 1440, 1920 px.
- **Routes at every width (horizontal overflow and overlapping fixed elements):** landing; shop routes `shop, product-p1, bag, wishlist, review, account, login, register, reset, track`; admin routes `dashboard, products, productedit-p1, variations-p1, orders, crm, categories, collections, inventory, payments, customers, settings, shipping, returns, coupons, reviews, homepage, roles, audit, reports`. Overflow = `scrollWidth > clientWidth`. Overlap = bounding boxes of visible `position:fixed` elements intersecting by more than 4 px.
- **JS errors:** any uncaught page error fails the run.
- **Functional, 390 px touch emulation:** navigation drawer opens and closes with Escape; full-screen search; filter sheet with size filter and Apply; wishlist heart toggles `aria-pressed`; quick view colour, size and quantity (+, +, -) and add to bag; bag to WhatsApp review form (name, phone, consent) to message preview; no overflow afterwards.
- **Functional, admin 1440 px:** dashboard date-range switch (7 and 90 days); product list to editor; product edit rejects an empty name and saves a valid one; variation matrix edit sets the unsaved flag and saves; order detail refuses "Mark shipped" without an AWB, then ships after an AWB is saved; order dialogs expose `role="dialog"`, `aria-modal`, `aria-labelledby` and take focus; CRM drag from Enquiry created to Contacted moves the card; CRM refuses a drag from Enquiry created to Converted (card stays); the keyboard "Move to" menu opens with options.
- **Reduced motion:** with `prefers-reduced-motion: reduce` emulated the landing page has no infinite animations and no hidden headings.

## Defects found by this run and fixed
1. Horizontal overflow at 320 and 360 px on landing and every shop route: the hidden desktop mega menu was still sized wider than the viewport. It is now `display:none` below 992 px.
2. Horizontal overflow at 320 px on the shop listing: the sort control and grid item could not shrink. Added `min-width:0`, wrapping and a viewport-relative `max-width`.
3. Uncaught `TypeError` on the landing page when a colour swatch inside the quick-view dialog was clicked (the card-swatch handler also matched it). The handler now returns when there is no product card.
4. Test-script corrections (not product defects): the routes use `-` not `/` (`#product-p1`), and the CRM drop check needed the board scrolled back to the left.

## Accessibility: axe-core
`tests/ui/axe.js` runs axe-core (WCAG 2.0/2.1 A and AA rules) on 31 views at 390 and 1440 px (62 scans). Final run: **0 violations.** The first run found 62 pages with violations; fixed: missing `lang` in the local build, accessible-name/visible-label mismatches on the wishlist, bag and bag-bar buttons, unnamed sort select, `aria-label` on an element without a role (CRM avatar), low-contrast `code` text, low-contrast "disabled" homepage banner previews, and keyboard access to scrollable tables.
**axe finds only a subset of WCAG issues. No screen reader, keyboard-only walkthrough on a device, or manual contrast audit was performed, so no WCAG conformance is claimed.**

## Lighthouse (mobile emulation, default throttling)
Run with Lighthouse from npm against a local static server (`tests/ui/lh-serve.js`), headless Chrome. Landing and admin were measured before the last small CSS changes; shop was re-measured after the layout-shift fix.

| Preview | Performance | Accessibility | Best practices | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| landing | 67 | 98 | 96 | 5.1 s | 0 | 120 ms |
| shop | 55 | not run | not run | 13.6 s | 0 | 50 ms |
| admin | 49 | 100 | 96 | 13.9 s | 0 | 430 ms |

**The performance targets in the master specification (mobile 90+, LCP 2.5 s or less) are NOT met by these previews.** Causes seen in the reports: the preview build loads the full Font Awesome SVG script (about 1.4 MB, render blocking), unminified libraries from `node_modules`, and a 500 to 650 KB single HTML file. Google Fonts could not load in this sandbox (the proxy refused the request), so font timing is not representative. Accessibility scored 98 to 100 and CLS is 0 for all three after the fix (shop CLS was 0.786 before `#view` was given a minimum height). Production performance work (icon subsetting, minified split bundles, self-hosted fonts, real AVIF/WebP photography) is scheduled in Phases 01, 05 and 15, and must be re-measured then.

## Not run
- Real-device testing (iOS Safari, Android Chrome), Firefox and WebKit.
- Screen-reader testing (NVDA, VoiceOver, TalkBack).
- INP measurement.
- Visual review of every route at every width: screenshots were taken at 4 widths for 4 views and inspected for the earlier batch; the 590 checks above are scripted and do not judge visual quality.
- Playwright drag and drop uses mouse events on HTML5 draggable cards in Chromium only.
