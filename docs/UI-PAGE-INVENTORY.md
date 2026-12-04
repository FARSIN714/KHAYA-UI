# KHAYA UI Page Inventory

> **Status: Phase 00 previews implemented for the pages listed in `UI-PREVIEW-INDEX.md` (demo data); production pages are not yet built.** Planned pages, routes and states. Routes are proposed; Netlify redirects map clean URLs to HTML files (e.g. `/product/:slug` → `/product.html?slug=…`).
> Preview batches refer to the 16 interactive Phase 00 design previews. Preview data is **demonstration data** only.

Legend — **Roles:** G = guest, C = signed-in customer, S = staff (sales/support), M = manager, O = owner/admin. **Phase** = development phase (01–16). **Preview** = preview number (P1–P16) or — if no dedicated Phase 00 preview.

Previews: P1 Desktop landing · P2 Mobile landing · P3 Tablet landing · P4 Product listing · P5 Product details · P6 Category · P7 Wishlist · P8 Shopping bag · P9 WhatsApp order review · P10 Customer dashboard · P11 Admin dashboard · P12 Product management · P13 Product create/edit · P14 Variation management · P15 Order management · P16 WhatsApp sales CRM.

Preview batches: **Batch A** P1, P2 · **Batch B** P3, P4, P5, P6 · **Batch C** P7, P8, P9 · **Batch D** P10, P11 · **Batch E** P12, P13, P14 · **Batch F** P15, P16.

---

## 1. Shared shell definitions

| Shell | Contents | Mobile behaviour |
|---|---|---|
| Customer shell | Announcement strip, header (logo, nav, search, wishlist, account, bag), footer (shop links, help, policies, WhatsApp, social, language switch, hanger-line divider), floating WhatsApp button (hidden when sticky purchase bar present) | Header 56px, bottom nav 64px, drawers, safe-area |
| Account shell | Customer shell + left account nav (Dashboard, Orders, Returns, Wishlist, Addresses, Profile) | Account nav becomes horizontal scroll tabs |
| Admin shell | Top bar (search, bell, user), sidebar (grouped), breadcrumbs, page title row with primary action | Offcanvas sidebar, top app bar, tables become cards |

---

## 2. Customer-facing pages

### 2.1 Discovery

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile behaviour | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| C1 | Home (landing) | `/` | Introduce brand, drive to new arrivals, collections, WhatsApp | G C | Hero (reveal), hanger-line scroll cue, new arrivals Swiper, category tiles, pinned lookbook, "How ordering works" (WhatsApp), reviews strip, footer | Loading (skeleton), no JS (static hero), reduced motion, banner scheduled/expired | Single-column, full-bleed 4:5 hero crop, no pin/parallax, bottom nav | 05 | P1, P2, P3 |
| C2 | Shop all | `/shop` | Browse all products with filters | G C | Product grid, filter sidebar/sheet, sort, active filter chips, pagination/"Load more", result count | Loading, empty (no results), error, out-of-stock items | Filter bottom sheet, 2-col grid, sticky filter/sort bar | 06 | P4 |
| C3 | Category | `/category/:slug` | Category landing (e.g. Dresses) with subcategory tiles and grid | G C | Category hero (editorial), subcategory chips/tiles, grid, filters, SEO intro text | Loading, empty category, unpublished (404) | Hero shrinks to 40vh, chips horizontally scroll | 03 / 06 | P6 |
| C4 | Subcategory | `/category/:parent/:slug` | Narrower listing | G C | Breadcrumbs, grid, filters | Same as C3 | Parent shown as back link | 03 / 06 | P6 (variant) |
| C5 | Collection | `/collection/:slug` | Curated/seasonal edit (e.g. "Monsoon Edit") | G C | Editorial header, story block, grid, related lookbook | Scheduled/expired, empty | Story collapses to 3 lines + "Read more" | 03 / 06 | — |
| C6 | Search | `/search?q=` | Full-screen search and results | G C | Search overlay, suggestions, recent searches, results grid, "did you mean" | Empty query (popular), no results, loading, error | Full-screen overlay, keyboard-aware sticky input | 06 | — (P4 variant) |
| C7 | Lookbook | `/lookbook` | Editorial stories with shoppable looks | G C | Pinned frames (desktop), Swiper (mobile), garment-tag "Shop this look" | Loading, no looks, reduced motion | Swiper with peeking slides | 05 / 07 | — |
| C8 | Outfit recommendations | `/outfits` and product-detail module | "Complete the look" pairings | G C | Look cards, add-all-to-wishlist, per-item size pick | No recommendations (module hidden) | Horizontal cards | 07 | — |

### 2.2 Product and purchase

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile behaviour | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| C9 | Product details | `/product/:slug` | Select colour, size, quantity; save or enquire | G C | Gallery (Swiper, zoom, video), title/price, swatches, size selector, size-guide modal, stepper, Add to bag, WhatsApp "Ask about this", accordions (details, fabric & care, delivery & returns), reviews, outfit recommendations, recently viewed | Loading, variant out of stock ("Notify me on WhatsApp"), low stock, unpublished (404), price change | Swipeable gallery with fraction counter, **sticky purchase bar** above bottom nav | 07 | P5 |
| C10 | Size guide | modal + `/size-guide` | Measurement tables, how to measure | G C | Tabs (cm/in), tables by garment type, illustrations | Loading, missing chart (fallback to generic) | Full-screen modal | 07 | — (in P5) |
| C11 | Wishlist | `/wishlist` | Saved items, move to bag | G C | Grid/list of saved items, size picker per item, move-to-bag, share (WhatsApp) | Empty, loading, item unavailable, merging guest list after sign-in | List cards, swipe actions optional | 07 | P7 |
| C12 | Shopping bag | `/bag` and drawer | Review items, adjust quantities, add note | G C | Line items, steppers, note, subtotal, validation banner (price/stock changes), "Review & send on WhatsApp" | Empty, loading, stock/price changed, item removed, error | Full-height drawer; page version at `/bag` | 08 | P8 |
| C13 | WhatsApp order review | `/bag/review` | Collect name, number, city, address and payment preference; final summary before opening WhatsApp | G C | Summary, guest form, payment preference (UPI / bank transfer / COD), consent, **Send enquiry on WhatsApp** | Validation errors, sending (enquiry being created server-side), failure with retry, duplicate protection | Single column, sticky Send button | 08 | P9 |
| C14 | Enquiry sent | `/enquiry/:ref` | Confirm the enquiry was **recorded** (not a confirmed sale) and explain next steps | G C | Reference number, summary, "Open WhatsApp again", what happens next (we confirm stock, share payment details), copy reference | WhatsApp did not open (fallback link), expired ref, not found | Compact timeline | 08 | — (in P9) |
| C15 | Track order | `/track` | Look up by reference + phone | G C | Form, status timeline, courier link | Not found, invalid, loading | Vertical timeline | 11 | — |

### 2.3 Account

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile behaviour | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| C16 | Login | `/account/login` | Sign in (phone OTP / email / Google as configured) | G | Method tabs, OTP input, error summary | Invalid code, resend timer, locked (rate limit), already signed in (redirect) | Full-height form, keyboard-aware | 02 | — |
| C17 | Register | `/account/register` | Create account (optional) | G | Form, consent | Validation, existing account | Same | 02 | — |
| C18 | Dashboard | `/account` | Overview: recent enquiries/orders, wishlist, addresses | C | Greeting, active order card, recent orders, quick links, saved items | New customer (empty), loading | Tabs scroll; single column | 12 | P10 |
| C19 | Orders | `/account/orders` | Order and enquiry history | C | Filterable list, status pills, reorder | Empty, loading | Card list | 12 | P10 (section) |
| C20 | Order detail | `/account/orders/:id` | Items, status timeline, payment status, invoice, return button | C | Timeline, items, address, payment, support WhatsApp | Not found/forbidden, return window closed | Stacked | 12 | P10 (section) |
| C21 | Returns | `/account/returns` | Request and track returns | C | Request form (reason, photos), status list | Empty, window closed, upload error | Stepper-style form | 12 | — |
| C22 | Addresses | `/account/addresses` | Manage saved addresses | C | Address cards, add/edit modal, pincode validation | Empty, validation | Full-screen modal | 12 | — |
| C23 | Profile | `/account/profile` | Name, phone, email, language, communication consent, delete account request | C | Form, language switch | Saving, error | Single column | 12 | — |

### 2.4 Information

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| C24 | Contact | `/contact` | WhatsApp, phone, hours, store address | G C | WhatsApp CTA, contact form (creates enquiry), hours | Form errors | Click-to-chat primary | 14 | — |
| C25 | Policies | `/policies/:slug` (shipping, returns, privacy, terms, payments) | Legal and policy content from CMS | G C | Rich text, contents list, last updated | Missing page | Collapsible contents | 14 | — |
| C26 | 404 | `/404` | Not found | G C | Hanger-line graphic, search, links | – | – | 01 | — |
| C27 | Offline | `/offline` (service worker, optional) | Offline notice | G C | Message, saved bag note | – | – | 15 | — |

---

## 3. Administration pages

All admin routes live under `/admin/*`, require authentication and are authorised server-side (RLS + Edge Functions). Hiding menu items is a convenience only.

### 3.1 Overview and sales

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile behaviour | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| A1 | Dashboard | `/admin` | Today's enquiries, sales, stock alerts, pipeline summary | S M O | KPI row (count-up), revenue line chart, enquiries by stage, low-stock list, recent enquiries, top products | Loading skeleton, no data, partial permissions (widgets hidden) | KPIs 2×2, charts stacked, tables as cards | 13 | P11 |
| A2 | Enquiries | `/admin/enquiries` | All WhatsApp enquiries list/detail | S M O | Table, filters (stage, date, assignee), detail drawer (items, notes, timeline) | Empty, loading, realtime new row | Cards | 09 | P16 (list view) |
| A3 | Sales CRM (kanban) | `/admin/crm` | Pipeline management | S M O | Kanban columns, cards, assign, notes, quick replies, convert to order | Empty column, drag fail (revert + toast), realtime conflicts | Tabbed single column, "Move to…" | 09 | P16 |
| A4 | Orders | `/admin/orders` | Manage orders | S M O | Table, status filters, bulk status update, export | Empty, loading, bulk partial failure | Cards | 10 | P15 |
| A5 | Order detail | `/admin/orders/:id` | Items, customer, payment, shipping, history | S M O | Timeline, line items, payment verification panel, shipping panel, internal notes | Not found, concurrent edit warning | Stacked sections | 10 | P15 (drawer) |
| A6 | Payment verification | `/admin/payments` | Verify UPI/bank/COD payments with proof | M O (S view) | Queue, proof viewer (private storage, signed URL), verify/reject with reason | Empty queue, expired signed URL | Full-screen viewer | 10 | — |
| A7 | Shipping | `/admin/shipping` | Packing, courier, tracking numbers | S M O | Ready-to-ship queue, label fields, tracking entry, status updates | Empty, invalid tracking | Cards | 11 | — |
| A8 | Returns | `/admin/returns` | Review return requests | S M O | Queue, photos, approve/reject, refund note | Empty, expired window | Cards | 11 | — |
| A9 | Customers | `/admin/customers` | Customer list/detail, history, notes | S M O | Table, detail (enquiries, orders, wishlist count), consent flags, export | Empty, privacy masking for S role | Cards | 12 / 13 | — |

### 3.2 Catalogue

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile behaviour | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| A10 | Categories | `/admin/categories` | CRUD, ordering, SEO | M O | Tree list with drag reorder, edit drawer, image upload | Empty, delete blocked (has products) | Drawer full-screen | 03 | — |
| A11 | Subcategories | `/admin/categories/:id/children` | Child categories | M O | As above | As above | – | 03 | — |
| A12 | Collections | `/admin/collections` | Curated collections, schedule, product picker | M O | List, product multi-select, schedule dates, cover image | Scheduled/expired labels | – | 03 | — |
| A13 | Products list | `/admin/products` | Browse, search, bulk actions | S(view) M O | Data table, filters (category, status, stock), bulk publish/hide, inline stock/price | Empty, loading, bulk error | Cards | 04 | P12 |
| A14 | Product create/edit | `/admin/products/new`, `/admin/products/:id` | Full product form | M O | Section nav, basics, pricing, media uploader (drag reorder, alt text), categories/collections, attributes, SEO, English + Malayalam fields, sticky save bar, live card preview | Dirty/unsaved, validation, autosaved draft, upload progress/error, publish blocked (missing image/price) | Accordion sections, sticky save bar above safe-area | 04 | P13 |
| A15 | Variations | `/admin/products/:id/variations` | Colour × size matrix with SKU, price override, stock, images per colour | M O | Matrix grid, generate-variants action, bulk fill, per-colour image assignment, SKU validation | Duplicate SKU error, zero-stock, orphaned variant | Colour tabs with size rows | 04 | P14 |
| A16 | Images | `/admin/media` | Media library, alt text, usage | M O | Grid, upload, filters, replace, "used in" list | Empty, large-file error, unused flag | Grid 2-col | 04 | — |
| A17 | Size charts | `/admin/size-charts` | Reusable size tables | M O | Table editor (cm/in), assign to categories/products | Empty, in-use delete blocked | Horizontal scroll editor | 04 | — |
| A18 | Inventory | `/admin/inventory` | Stock levels, adjustments, movements, low-stock thresholds | S(view) M O | Table by variant, adjust dialog (reason required), movement history, alerts, CSV import | Negative stock blocked, concurrent adjustment conflict | Cards | 11 | — |
| A19 | Coupons | `/admin/coupons` | Discount codes | M O | Table, form (type, value, min spend, dates, usage limit), usage report | Expired, limit reached | Cards | 14 | — |
| A20 | Reviews | `/admin/reviews` | Moderate reviews | S M O | Queue, approve/hide/reply | Empty | Cards | 14 | — |

### 3.3 Content, settings, security

| # | Page | Route | Purpose | Roles | Key components | Key states | Mobile behaviour | Phase | Preview |
|---|---|---|---|---|---|---|---|---|---|
| A21 | Homepage banners | `/admin/banners` | Hero/campaign banners with schedule | M O | List, image (desktop + mobile crops), copy EN/ML, link, schedule, preview | Expired, overlapping schedule warning | – | 14 | — |
| A22 | Homepage content | `/admin/homepage` | Section order, featured collections, lookbook, announcement strip | M O | Sortable sections, per-section editor, preview | Draft vs published | – | 14 | — |
| A23 | Branding | `/admin/settings/branding` | Logo files, colours (locked to brand), social links, favicon | O | Upload, read-only palette preview | Invalid file | – | 14 | — |
| A24 | Business settings | `/admin/settings/business` | Business name, GSTIN (optional), address, hours, currency, shipping rules, payment instructions (UPI ID, bank details) | O | Sectioned form | Validation | – | 14 | — |
| A25 | WhatsApp settings | `/admin/settings/whatsapp` | Business number, message templates (EN/ML), `wa.me` preview, Cloud API toggle (disabled by default; credentials stored server-side only) | O | Template editor with variables (`{name}`, `{items}`, `{total}`), live preview, test link | Invalid number, API not configured | – | 09 / 14 | — |
| A26 | Roles & permissions | `/admin/settings/roles` | Manage staff, roles, permission matrix | O | Staff table, invite, permission matrix | Last-owner protection, invite pending | – | 02 / 14 | — |
| A27 | Reports | `/admin/reports` | Sales, enquiries conversion, product performance, stock, customers; date range; export | M O | Chart cards, tables, export CSV | No data, loading, long-range slow warning | Stacked | 13 | — (P11 partial) |
| A28 | Audit logs | `/admin/audit` | Who changed what and when | O | Table, filters, diff viewer | Empty, large result paging | Cards | 02 / 13 | — |

---

## 4. Coverage cross-check

| Preview | Page(s) | Batch | Phase |
|---|---|---|---|
| P1 Desktop landing | C1 | A | 05 |
| P2 Mobile landing | C1 | A | 05 |
| P3 Tablet landing | C1 | B | 05 |
| P4 Product listing | C2, C6 | B | 06 |
| P5 Product details | C9, C10 | B | 07 |
| P6 Category | C3, C4 | B | 03 / 06 |
| P7 Wishlist | C11 | C | 07 |
| P8 Shopping bag | C12 | C | 08 |
| P9 WhatsApp order review | C13, C14 | C | 08 |
| P10 Customer dashboard | C18–C20 | D | 12 |
| P11 Admin dashboard | A1 | D | 13 |
| P12 Product management | A13 | E | 04 |
| P13 Product create/edit | A14 | E | 04 |
| P14 Variation management | A15 | E | 04 |
| P15 Order management | A4, A5 | F | 10 |
| P16 WhatsApp sales CRM | A2, A3 | F | 09 |

Pages without a Phase 00 preview (C4–C8 partly, C15–C17, C21–C27, A6–A12, A16–A28) inherit the design system and are designed at build time in their phase.

---

## 5. Phase to page map

| Phase | Pages |
|---|---|
| 01 Foundation | C26 (404), shells, tokens, base components |
| 02 Auth & security | C16, C17, A26 (roles), A28 (audit base) |
| 03 Categories & collections | A10, A11, A12, C3/C4/C5 data wiring |
| 04 Products & variations | A13, A14, A15, A16, A17 |
| 05 Animated landing | C1, C7 (lookbook base) |
| 06 Product discovery | C2, C3, C4, C5, C6 |
| 07 Product details & wishlist | C9, C10, C11, C8 |
| 08 Bag & WhatsApp | C12, C13, C14 |
| 09 WhatsApp CRM | A2, A3, A25 (templates) |
| 10 Orders & payments | A4, A5, A6 |
| 11 Inventory & fulfilment | A7, A8, A18, C15 |
| 12 Customer dashboard | C18–C23, A9 |
| 13 Admin dashboard & reports | A1, A27, A28 |
| 14 CMS & settings | A19–A25, C24, C25 |
| 15 UI refinement & performance | C27, all pages polish, image pipeline, font subsetting |
| 16 Testing, security, deployment | All pages: accessibility, cross-device 320–1920, RLS tests, Netlify deploy |

---

## 6. Global requirements for every page

- Responsive 320–1920px, no horizontal scroll, safe-area support, 44px touch targets.
- Loading, empty and error states defined (see COMPONENT-LIBRARY §11).
- English + Malayalam via i18n keys; layouts tolerate longer text.
- Meta title/description, canonical URL, Open Graph, structured data where relevant (Product, BreadcrumbList, Organization).
- Admin pages: `noindex`, role check on load, session-expiry handling, audit entries for changes.
- Accessibility: landmarks, one `h1`, keyboard operable, focus management on overlays.
- Demonstration data in previews is labelled "Demonstration data"; production pages never show invented data.
