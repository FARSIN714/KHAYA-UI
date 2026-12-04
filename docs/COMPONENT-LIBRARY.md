# KHAYA Component Library

> **Status: DESIGN (not yet implemented).** Specs and reference markup. Tokens come from DESIGN-SYSTEM.md; motion from ANIMATION-SYSTEM.md. Components are built in Phase 01 (base set) and extended per phase. Class prefix: `kh-`. Bootstrap 5 provides JS behaviour (Offcanvas, Modal, Dropdown, Collapse, Tooltip); KHAYA classes provide the look.

Conventions: BEM (`kh-block__element--modifier`), state via ARIA attributes first (`aria-pressed`, `aria-current`, `aria-expanded`, `aria-invalid`), classes second. Minimum touch target 44px. Radii 0/2/4 only.

---

## 1. Buttons

| Variant | Class | Look | Use |
|---|---|---|---|
| Primary | `btn btn-primary` | Burgundy fill, white text; hover wine | Add to bag, Save, Continue |
| Secondary | `btn kh-btn-outline` | 1px burgundy border, burgundy text; hover burgundy-tint fill | Secondary actions, Quick view |
| Ghost | `btn kh-btn-ghost` | No border, burgundy text, underline on hover | Tertiary, "Clear all" |
| WhatsApp | `btn kh-btn-wa` | `--kh-wa` fill, white text, WhatsApp icon left | **Only** Send enquiry / Chat with us |
| Danger | `btn kh-btn-danger` | Danger outline; filled only inside a confirm dialog | Delete, Cancel order |
| Icon | `btn kh-btn-icon` | 44×44, no fill, 20px icon; hover blush | Header icons, close, wishlist |
| On dark | `btn kh-btn-light` | Ivory fill, wine text | CTAs on burgundy/wine/photo |

Sizes: default 44px min height; `kh-btn-sm` 36px (admin tables only, with 44px hit area via padding on touch); `kh-btn-lg` 52px (hero, sticky purchase bar).

```css
.kh-btn-outline { --bs-btn-color: var(--kh-burgundy); --bs-btn-border-color: var(--kh-burgundy); --bs-btn-hover-bg: var(--kh-burgundy-tint); --bs-btn-hover-color: var(--kh-wine); --bs-btn-hover-border-color: var(--kh-wine); }
.kh-btn-wa { --bs-btn-bg: var(--kh-wa); --bs-btn-border-color: var(--kh-wa); --bs-btn-color: #fff; --bs-btn-hover-bg: #12683A; --bs-btn-hover-border-color: #12683A; --bs-btn-hover-color:#fff; }
.kh-btn-icon { width: var(--touch); height: var(--touch); padding: 0; display: inline-grid; place-items: center; border-radius: var(--r-2); background: transparent; border: 0; color: inherit; }
.kh-btn-icon:hover { background: var(--kh-blush); }
```

```html
<button class="btn btn-primary" type="button">Add to bag</button>
<button class="btn kh-btn-wa" type="button"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Send enquiry on WhatsApp</button>
<button class="btn kh-btn-icon" type="button" aria-label="Open bag"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i></button>
```

States: hover, focus-visible (2px ring), active (1px down), disabled (`aria-disabled="true"`, 45% opacity, cursor not-allowed; text still ≥ 3:1 not required for disabled), loading (hanger loader, width locked). Disabled primary buttons explain why via adjacent helper text ("Choose a size to continue").
A11y: native `<button>`; icon-only needs `aria-label`; loading sets `aria-busy="true"`.

---

## 2. Form controls

### 2.1 Text input / textarea / select

```html
<div class="kh-field">
  <label class="kh-label" for="phone">WhatsApp number</label>
  <div class="kh-input-group">
    <span class="kh-input-prefix">+91</span>
    <input class="form-control" id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" aria-describedby="phone-help phone-err" required>
  </div>
  <p class="kh-help" id="phone-help">We reply on this number.</p>
  <p class="kh-error" id="phone-err" role="alert" hidden>Enter a 10-digit mobile number.</p>
</div>
```

| Spec | Value |
|---|---|
| Height | 44px min (48px on mobile for primary forms) |
| Border | 1px `--kh-line-strong`; focus 1px burgundy + 1px box-shadow burgundy |
| Background | White on ivory pages; ivory on white cards |
| Label | Above field, DM Sans 500, 14px, sentence case |
| Help | 14px muted |
| Error | 14px danger with `fa-circle-exclamation`; border danger; `aria-invalid="true"` |
| Success | Check icon at right, no green border (colour-independent) |
| Disabled | Ivory-deep fill, muted text |

Select: native `<select class="form-select">` on mobile (best UX). Searchable select (admin category/tags) is a custom listbox with `role="combobox"`.

### 2.2 Quantity stepper

`[ − ] 2 [ + ]`, 44px buttons, centred numeric input (`inputmode="numeric"`), min 1, max = server-verified stock (display only; server enforces). Holding `+` repeats at 150ms. Disables `−` at 1 and `+` at max with helper "Only 3 available".

```html
<div class="kh-stepper" role="group" aria-label="Quantity">
  <button class="kh-btn-icon" type="button" aria-label="Decrease quantity" data-step="-1"><i class="fa-solid fa-minus"></i></button>
  <input class="kh-stepper__value" type="text" inputmode="numeric" value="1" aria-live="polite" aria-label="Quantity">
  <button class="kh-btn-icon" type="button" aria-label="Increase quantity" data-step="1"><i class="fa-solid fa-plus"></i></button>
</div>
```

### 2.3 OTP input (customer sign-in, Phase 02)

Six single-digit boxes 48×56, `inputmode="numeric"`, `autocomplete="one-time-code"` on the first box, auto-advance, backspace goes back, paste distributes digits, resend countdown "Resend in 0:30" (tabular numerals), error state shakes boxes (reduced-motion: border only). Single `aria-label="Verification code, digit N of 6"` per box inside `role="group"`.

### 2.4 Checkbox / radio / switch

Custom 20px box with 1px line-strong border, burgundy fill + white check when selected; radio is a circle; switch 40×24 track, burgundy when on, thumb white; each has a visible label and 44px hit area. Switches use `role="switch"` + `aria-checked`.

### 2.5 Size selector

Segmented buttons in a `radiogroup`. Each is 44×44 min (wider for "XXL"), 1px line-strong border, 0 radius; selected = burgundy fill/white text. Unavailable = diagonal hairline + `aria-disabled`, still focusable so screen readers hear "Out of stock". "Size guide" link opens modal. Arrow keys move selection.

```html
<fieldset class="kh-sizes" role="radiogroup" aria-labelledby="size-legend">
  <legend id="size-legend">Size <button class="kh-link" type="button" data-bs-toggle="modal" data-bs-target="#sizeGuide">Size guide</button></legend>
  <button role="radio" aria-checked="false" class="kh-size" data-size="S">S</button>
  <button role="radio" aria-checked="true"  class="kh-size" data-size="M">M</button>
  <button role="radio" aria-checked="false" class="kh-size" data-size="L" aria-disabled="true" title="Out of stock">L</button>
</fieldset>
```

### 2.6 Colour swatches

28px circles (44px hit area) with 1px line-strong ring; selected shows a 2px burgundy ring with 3px ivory gap. Colour name is shown beside the selected swatch and in `aria-label` ("Burgundy, selected"). Swatch can be a flat colour or a 28px fabric crop. Out-of-stock colour has diagonal hairline.

### 2.7 Validation rules (client, mirror of server)

| Field | Rule | Message |
|---|---|---|
| Name | 2–60 chars | "Enter your name." |
| Phone | India mobile `^[6-9]\d{9}$` | "Enter a 10-digit mobile number starting with 6–9." |
| Pincode | `^[1-9]\d{5}$` | "Enter a 6-digit pincode." |
| Email | RFC-light | "Enter a valid email address." |
| Quantity | integer 1–max | "Choose between 1 and {max}." |
| Price (admin) | ≥ 0, ≤ 2 decimals | "Enter a price in rupees." |

Validation runs on blur and submit (not on every keystroke); the first invalid field is focused and an error summary appears at the top of long forms. Client validation is a convenience only; all prices, quantities and stock are validated server-side.

---

## 3. Product cards

### 3.1 Grid card (listing, category, search)

```
┌──────────────┐
│   4:5 photo  │ ♡  (top-right, 44px target)
│              │
│ [New]        │ garment tag, bottom-left over scrim only if needed
├──────────────┤
│ Wrap dress   │ DM Sans 500 14–16px, 2 lines max
│ ₹2,499  ₹3,199 (struck, muted)
│ ● ● ●  +2    │ swatches (max 4, then +n)
└──────────────┘
Hover (desktop): second image crossfade 420ms + "Quick add" bar slides up
```

| Element | Spec |
|---|---|
| Image | 4:5, `object-fit: cover`, LQIP background, second image on hover only for `(hover:hover)` |
| Wishlist heart | Top-right 44px target, white 90% disc not allowed (no glass): use solid white circle 36px with 1px line; `aria-pressed` toggle, `aria-label="Save Wrap dress to wishlist"` |
| Tag | `kh-tag` New/Sale/Low stock (max 1 shown; priority Low stock > Sale > New) |
| Title | Link wrapping the whole card via stretched-link, one tab stop |
| Price | `₹`, tabular, compare-at price struck and `<del>`, sale price burgundy-2; screen reader text "Was ₹3,199, now ₹2,499" |
| Quick add | Desktop hover/focus bar with sizes; mobile: no quick add (opens product page); sizes unavailable disabled |
| Out of stock | Image 60% opacity, label "Sold out", heart still works, button "Notify me on WhatsApp" |

```html
<article class="kh-pcard" data-product-id="demo-001">
  <a class="kh-pcard__media stretched-link" href="/product/wrap-dress-burgundy" aria-label="Burgundy wrap dress">
    <img src="..." width="640" height="800" alt="Burgundy wrap dress, front" loading="lazy">
  </a>
  <button class="kh-heart" type="button" aria-pressed="false" aria-label="Save Burgundy wrap dress to wishlist"><i class="fa-regular fa-heart"></i></button>
  <span class="kh-tag">New</span>
  <div class="kh-pcard__body">
    <h3 class="kh-pcard__title">Burgundy wrap dress</h3>
    <p class="price"><span class="visually-hidden">Price </span>₹2,499</p>
  </div>
</article>
```

Note: a stretched link plus a button inside requires the heart to sit above it (`position:relative; z-index:2`).

### 3.2 Compact card

Used in bag suggestions, wishlist on mobile, CRM order lines: 72px 1:1 thumb left, text right, no hover effects. Height 88px.

### 3.3 Wishlist heart behaviour

| Situation | Behaviour |
|---|---|
| Guest | Saved in `localStorage` (`kh-wishlist`), synced to Supabase on sign-in (merge by product id) |
| Signed in | Optimistic UI, then upsert to `wishlists`; on failure revert + toast "Couldn't save. Try again." |
| Toggle | Heart pop animation, toast "Saved to wishlist · Undo" |
| Wishlist page | Moves to bag by selecting size; removal collapses row 240ms |

---

## 4. Icons (Font Awesome Free mapping)

| Use | Class | Notes |
|---|---|---|
| Wishlist off/on | `fa-regular fa-heart` / `fa-solid fa-heart` | |
| Bag | `fa-solid fa-bag-shopping` | Badge count `kh-badge` |
| Search | `fa-solid fa-magnifying-glass` | |
| Account | `fa-regular fa-user` | |
| Menu / close | `fa-solid fa-bars` / `fa-solid fa-xmark` | |
| Filter / sort | `fa-solid fa-sliders` / `fa-solid fa-arrow-down-wide-short` | |
| Grid / list view | `fa-solid fa-table-cells-large` / `fa-solid fa-list` | |
| Chevrons | `fa-solid fa-chevron-down/right/left` | |
| WhatsApp | `fa-brands fa-whatsapp` | |
| Instagram / Facebook | `fa-brands fa-instagram` / `fa-brands fa-facebook-f` | |
| Phone / email | `fa-solid fa-phone` / `fa-regular fa-envelope` | |
| Location / store | `fa-solid fa-location-dot` | |
| Delivery / shipping | `fa-solid fa-truck-fast` | |
| Returns | `fa-solid fa-rotate-left` | |
| Payment (UPI/bank) | `fa-solid fa-mobile-screen` / `fa-solid fa-building-columns` | |
| Cash on delivery | `fa-solid fa-money-bill-wave` | |
| Size guide | `fa-solid fa-ruler` | |
| Star rating | `fa-solid fa-star` / `fa-regular fa-star` / `fa-solid fa-star-half-stroke` | |
| Check / error / warning / info | `fa-solid fa-check`, `fa-circle-exclamation`, `fa-triangle-exclamation`, `fa-circle-info` | |
| Edit / delete / duplicate | `fa-regular fa-pen-to-square` / `fa-regular fa-trash-can` / `fa-regular fa-copy` | |
| Add / remove | `fa-solid fa-plus` / `fa-solid fa-minus` | |
| Upload / image | `fa-solid fa-cloud-arrow-up` / `fa-regular fa-image` | |
| Video | `fa-solid fa-circle-play` | |
| Download / export | `fa-solid fa-download` | |
| Eye (visibility) | `fa-regular fa-eye` / `fa-regular fa-eye-slash` | |
| Lock / security | `fa-solid fa-lock` | |
| Dashboard | `fa-solid fa-gauge` | |
| Products | `fa-solid fa-shirt` | |
| Categories | `fa-solid fa-layer-group` | |
| Collections | `fa-regular fa-bookmark` | |
| Inventory | `fa-solid fa-boxes-stacked` | |
| Orders | `fa-solid fa-receipt` | |
| Enquiries / chat | `fa-regular fa-comments` | |
| CRM pipeline | `fa-solid fa-table-columns` | |
| Customers | `fa-solid fa-users` | |
| Coupons | `fa-solid fa-ticket` | |
| Reviews | `fa-regular fa-star` | |
| Banners / CMS | `fa-regular fa-image`, `fa-solid fa-pen-ruler` | |
| Reports | `fa-solid fa-chart-line` | |
| Settings | `fa-solid fa-gear` | |
| Roles | `fa-solid fa-user-shield` | |
| Audit log | `fa-solid fa-clock-rotate-left` | |
| Notification bell | `fa-regular fa-bell` | |
| Language | `fa-solid fa-language` | |
| Calendar | `fa-regular fa-calendar` | |

All icons `aria-hidden="true"` unless standalone; standalone icon buttons require `aria-label`. Only icons from Font Awesome **Free** are listed; `fa-shirt` and others should be verified to exist in the Free set at the chosen version (6.x) during Phase 01.

---

## 5. Navigation

### 5.1 Desktop header (≥ 992)

```
┌──────────────────────────────────────────────────────────────┐
│ announcement strip (wine, 36px): Free shipping over ₹1,999    │
├──────────────────────────────────────────────────────────────┤
│ [logo]   New  Dresses  Tops  Bottoms  Co-ords  Lookbook   🔍 ♡ 👤 🛍(2) │
└──────────────────────────────────────────────────────────────┘
```

Height 72px, ivory, hairline bottom border; becomes sticky on scroll-up only. Logo (burgundy version) left, 120px wide. Search opens inline panel with suggestions. Language switcher EN | മലയാളം.

### 5.2 Mega menu

Opens on hover-intent (120ms) or click/Enter; 4-column panel: category columns (links), a featured collection image 3:4 with garment tag, "Shop all" link. `aria-expanded`, Esc closes, arrow keys move between items. Not used below 992.

### 5.3 Mobile header and drawer

Header 56px: hamburger (left), logo centred, search + bag (right). Drawer left, 88vw max 360px: ivory, top: language and account row; list of categories with chevrons to a sub-level; bottom: WhatsApp button and social icons. Uses Bootstrap Offcanvas.

### 5.4 Bottom navigation (mobile and tablet < 992)

64px + safe-area, white, hairline top. Five items: Home, Shop, Wishlist, Bag (badge), Account. Active item burgundy with weight 700 label (not colour alone). Each ≥ 44px wide, labels 12px. Hides on scroll down in listings only. Provides `<nav aria-label="Primary mobile">` and `aria-current="page"`.

### 5.5 Breadcrumbs

`Home / Dresses / Wrap dresses`, DM Sans 14px muted, current page non-link `aria-current="page"`; on mobile show only the parent ("‹ Dresses"). Schema.org BreadcrumbList JSON-LD on product and category pages.

### 5.6 Admin sidebar

| Viewport | Behaviour |
|---|---|
| ≥ 1200 | 248px fixed, wine background, ivory text, grouped sections (Catalogue, Sales, Customers, Content, Settings), active item blush background + 3px ivory left marker |
| 768–1199 | 72px icon rail, tooltips; expands as overlay on hover/click |
| < 768 | Hidden; hamburger opens Offcanvas; bottom nav replaced by top app bar |

Items shown depend on role permissions (server-enforced; UI hides, never relies on hiding).

---

## 6. Drawers and sheets

| Component | Desktop | Mobile | Contents |
|---|---|---|---|
| Shopping bag drawer | Right, 420px | Full width, 100dvh | Header "Your bag (2)", line items (thumb, name, colour/size, stepper, price, remove), note field, subtotal, shipping note, **Review & send on WhatsApp** (WA button), "Continue shopping" |
| Filter | Left sidebar (≥ 992) | Bottom sheet 85dvh with drag handle | Category, size, colour, price range (dual slider + inputs), availability, sort; footer sticky: "Show 48 items" + "Clear all" |
| Navigation | – | Left drawer | See 5.3 |
| Search | Inline panel | Full-screen overlay | Input, recent searches, popular, product suggestions with thumbs |
| Admin edit drawer | Right 480px | Full | Quick edit forms (category, banner) |

Common: scrim `--kh-overlay`, `--elev-lift`, close button top-right 44px, Esc closes, focus trapped, focus returns to trigger, body scroll locked, `role="dialog" aria-modal="true" aria-labelledby`. Sticky footer actions respect `--safe-bottom`.

Bag line item markup:

```html
<li class="kh-bagline">
  <img class="kh-bagline__img" src="..." alt="" width="72" height="90">
  <div class="kh-bagline__info">
    <a class="kh-bagline__name" href="...">Burgundy wrap dress</a>
    <p class="kh-bagline__meta">Burgundy · M</p>
    <div class="kh-stepper kh-stepper--sm">...</div>
  </div>
  <div class="kh-bagline__price"><span class="price">₹2,499</span><button class="kh-link" type="button">Remove</button></div>
</li>
```

---

## 7. Modals

Bootstrap Modal with KHAYA skin; 4px radius; max 560px (size guide 720px); mobile: full-width bottom-aligned panel with 4px top radius. Types: Size guide (tabs for cm/inches, table, "How to measure" illustration), Quick view, Confirm (destructive: danger button + plain consequence text, e.g. "This removes 3 variations. This can't be undone."), Image lightbox, Share. Confirm dialogs name the object and use the same verb as the trigger button.

---

## 8. Data tables (admin)

| Feature | Spec |
|---|---|
| Header | Ivory-deep, DM Sans 500 14px, sortable columns show `fa-arrow-up/down` and `aria-sort` |
| Rows | 56px (comfortable) / 44px (compact toggle), hairline separators, hover burgundy-tint, selected row blush |
| Selection | Leading checkbox; header checkbox selects page; "Select all 128 results" link after page select |
| Bulk actions | Bar replaces the toolbar when ≥ 1 selected: "3 selected · Publish · Hide · Delete · Export · Clear"; destructive actions confirm |
| Toolbar | Search, filter chips, column visibility, density, export CSV |
| Pagination | 25/50/100 per page, "1–25 of 128", prev/next + page input; server-side pagination via Supabase `range()` |
| Inline edit | Stock and price cells editable on double-click/Enter; Esc cancels; saves on Enter/blur with row flash |
| Empty | See 11 |
| Sticky | Header sticks under admin top bar; first column sticky on horizontal scroll |

Responsive collapse: below 768 each row becomes a stacked card (primary cell as title, 2–3 key fields as label/value pairs, actions in a kebab menu); less important columns hidden with a "Details" disclosure. Use real `<table>` semantics with CSS `display:block` transform only at small widths while preserving `data-label` attributes; wide tables in a `overflow-x:auto` wrapper as fallback.

```html
<div class="kh-table-wrap">
  <table class="table kh-table" aria-describedby="products-caption">
    <caption id="products-caption" class="visually-hidden">Products</caption>
    <thead><tr><th scope="col"><input type="checkbox" aria-label="Select all on this page"></th><th scope="col" aria-sort="ascending">Product</th><th scope="col">Stock</th><th scope="col" class="text-end">Price</th><th scope="col">Status</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr></thead>
    <tbody>...</tbody>
  </table>
</div>
```

---

## 9. Charts (Chart.js)

| Token | Value |
|---|---|
| Series colours (in order) | `#65090F`, `#8C252D`, `#355C7D`, `#2F6B4F`, `#A86A12`, `#857874` |
| Grid | `#E3D8CF`, 1px, horizontal only |
| Axis text | DM Sans 12px `#6B5F5C` |
| Tooltip | White bg, 1px line border, 4px radius, charcoal text, tabular numerals |
| Line | 2px, points hidden except hover; area fill none or burgundy 8% flat |
| Bars | 0 radius, 24px max thickness, 8px gap |
| Doughnut | 64% cutout, 2px ivory gap, centre label in Cormorant |
| Legends | HTML legend below chart (accessible), not canvas |
| Currency | `Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})` |

Each chart has a text summary (`aria-describedby`) and a "View as table" toggle. Colour is not the only encoding when more than 2 series: add direct labels or markers. Charts in previews are labelled "Demonstration data".

---

## 10. Notifications

### 10.1 Toasts (SweetAlert2)

| Type | Icon | Duration | Example |
|---|---|---|---|
| Success | `fa-check` success | 3.5s | "Saved to wishlist." [Undo] |
| Info | `fa-circle-info` | 3.5s | "Prices updated in your bag." |
| Warning | `fa-triangle-exclamation` | 5s | "Only 2 left in size M." |
| Error | `fa-circle-exclamation` | Until dismissed | "We couldn't send your enquiry. Check your connection and try again." [Retry] |

White card, 4px radius, `--elev-lift`, 4px colour stripe on the left is **not** used (avoid accent-bar-on-card); the icon carries colour. `role="status"` (polite) or `role="alert"` for errors.

### 10.2 Inline banners

Full-width band inside a page region: burgundy-tint (info), blush (notice), danger-tinted `#FBEAE8` (error) with icon + text + optional action; dismissible only when non-critical.

### 10.3 Admin realtime

Bell icon with count; new WhatsApp enquiry shows a toast "New enquiry from Anita (demo)" with link; sound off by default.

---

## 11. Loading, empty and error states

### 11.1 Loading

| Context | Pattern |
|---|---|
| Product grid | 8 skeleton cards (4:5 block + 2 text lines) matching final layout to avoid CLS |
| Product detail | Gallery block + title/price/size skeletons |
| Table | 8 skeleton rows |
| Button | Inline hanger loader |
| Full page / auth | 64px hanger loader centred, only after 400ms delay |
| Images | LQIP then fade 240ms |

### 11.2 Empty states (copy is final-draft)

| Screen | Illustration | Title | Body | Action |
|---|---|---|---|---|
| Bag | Hanger line, empty | Your bag is empty | Save pieces you love and send them to us on WhatsApp when you're ready. | Shop new arrivals |
| Wishlist | Hanger line + heart | Nothing saved yet | Tap the heart on any piece to keep it here. | Browse the collection |
| Search no results | – | No results for "{query}" | Check the spelling or try a broader word like "dress" or "top". | Clear search · See all products |
| Filters no results | – | No pieces match these filters | Remove a filter to see more. | Clear filters |
| Orders (customer) | – | No orders yet | Orders confirmed on WhatsApp appear here. | Start shopping |
| Enquiries (admin) | – | No enquiries in this view | New WhatsApp enquiries appear here as they arrive. | Clear filters |
| Products (admin) | – | Add your first product | Products you add appear in the shop once published. | Add product |
| Reports | – | No data for this period | Try a wider date range. | Change dates |

### 11.3 Error states

| Case | Title | Body | Action |
|---|---|---|---|
| Network | You're offline | Check your connection. Your bag is saved on this device. | Try again |
| Load failure | We couldn't load this page | Something went wrong on our side. Your bag is safe. | Reload · Contact on WhatsApp |
| 404 | We can't find that page | The link may be old or mistyped. | Go to home · Shop new arrivals |
| 403 | You don't have access | Your account can't open this page. Ask an owner to change your role. | Go back |
| Out of stock at send | Some items just sold out | {Item} in {size} is no longer available. We've updated your bag. | Review bag |
| Price changed | Prices were updated | We've refreshed prices in your bag. Review before sending. | Review bag |
| Enquiry failed | We couldn't send your enquiry | Nothing was sent. Check your connection and try again. | Retry |
| Form | (inline) | Says the field and the fix | – |
| Rate limit | Too many attempts | Wait a minute and try again. | – |

Errors never apologise, never blame the user, always give the next step.

---

## 12. Badges and status pills

Pill: 2px radius, 12px text weight 500, 4px×8px padding, icon + label (never colour alone).

### 12.1 Enquiry / CRM stages

| Stage | Pill colours (bg / text) | Icon |
|---|---|---|
| New | Burgundy-tint / burgundy | `fa-regular fa-comment-dots` |
| Contacted | `#E4EBF1` / info | `fa-solid fa-paper-plane` |
| Awaiting payment | `#F6EAD3` / warning-text | `fa-regular fa-clock` |
| Payment received | `#DDEDE5` / success | `fa-solid fa-indian-rupee-sign` |
| Confirmed | success / white | `fa-solid fa-check` |
| Lost | Ivory-deep / muted | `fa-solid fa-ban` |

### 12.2 Order status

| Status | bg / text | Icon |
|---|---|---|
| Pending confirmation | `#F6EAD3` / warning-text | `fa-regular fa-hourglass-half` |
| Payment pending | `#F6EAD3` / warning-text | `fa-regular fa-clock` |
| Paid / verified | `#DDEDE5` / success | `fa-solid fa-circle-check` |
| Packed | `#E4EBF1` / info | `fa-solid fa-box` |
| Shipped | `#E4EBF1` / info | `fa-solid fa-truck-fast` |
| Delivered | success / white | `fa-solid fa-house-circle-check` |
| Return requested | Blush / burgundy | `fa-solid fa-rotate-left` |
| Cancelled | `#FBEAE8` / danger | `fa-solid fa-xmark` |
| Refunded | Ivory-deep / charcoal | `fa-solid fa-arrow-rotate-left` |

Contrast of pill text on pill backgrounds must be re-verified when final hex values are fixed in Phase 01 (the tinted backgrounds above are proposals and have not been measured). Stock badges: In stock (success), Low stock ≤ 3 (warning-text), Sold out (danger).

---

## 13. WhatsApp CRM kanban card

```
┌────────────────────────────────┐
│ ENQ-1042 (demo)       2h ago   │
│ Anita K.   +91 98•••• 4210     │
│ 3 items · ₹7,497                │
│ [thumb][thumb][thumb]          │
│ ● Awaiting payment   Owner: Rhea│
│ 💬 Last: "Is M available?"      │
│ [Open chat]  [Mark paid]  ⋯    │
└────────────────────────────────┘
```

| Element | Spec |
|---|---|
| Card | White, hairline, 0 radius, 12px padding, draggable with handle `fa-grip-vertical`; keyboard alternative: menu "Move to…" |
| Columns | New · Contacted · Awaiting payment · Payment received · Confirmed · Lost; header shows count and ₹ total; sticky; horizontal scroll on mobile with snap |
| Card actions | **Open chat** (WA button, opens `wa.me`), Add note, Assign, Convert to order |
| Age signal | > 24h in "New": clock icon + "Reply overdue" in danger text |
| Mobile | One column at a time via tab strip with counts; no drag, use "Move to…" |
| A11y | `role="list"` per column, live region announces "Moved ENQ-1042 to Contacted" |
| Rule | Opening WhatsApp never changes stage automatically to Confirmed; staff must confirm payment/sale |

---

## 14. Forms: patterns

- One column on mobile and tablet; two columns at ≥ 992 only for short related fields (city/pincode).
- Group with fieldset/legend; required fields marked "(required)" in text, optional fields "(optional)".
- Autocomplete attributes set; correct `inputmode`.
- Long admin forms (product edit): left sticky section nav, auto-save draft indicator "Draft saved 10:42", sticky save bar "Discard · Save draft · Publish".
- Guest enquiry form: name, WhatsApp number, city, optional note; no account required; consent line "We'll use your details only to reply to this enquiry" linking to privacy policy.
- Double-submit prevention: disable submit while pending; an idempotency key is generated client-side per enquiry attempt and verified server-side.

---

## 15. Accessibility requirements per component (summary)

| Component | Requirements |
|---|---|
| Button | Native element, 44px target, focus ring, `aria-busy` when loading |
| Icon button | `aria-label`; icon `aria-hidden` |
| Input | Visible label, `aria-describedby` help/error, `aria-invalid`, autocomplete |
| Stepper | Group label; value announced politely; limits communicated |
| Size / colour | `radiogroup`, arrow-key navigation, unavailable options announced |
| Product card | Single link; heart is a separate button with state; price text includes "was/now" |
| Drawer/modal | Focus trap, Esc, focus return, `aria-modal`, scroll lock |
| Bottom nav | `nav` landmark, `aria-current`, visible labels |
| Mega menu | Disclosure pattern (`aria-expanded`), keyboard operable, closes on focus-out |
| Tabs | Roving tabindex, arrow keys, `aria-selected`, panels labelled |
| Table | Real table semantics, `scope`, `aria-sort`, caption, accessible bulk selection count |
| Chart | Text alternative + data table toggle |
| Toast | `role=status/alert`, not the only way to find out (state also visible in UI), pause on hover/focus |
| Kanban | Non-drag alternative, live announcements |
| Skeleton | `aria-busy="true"` on region; not announced item by item |
| Carousel | Pause/stop not needed (no autoplay), labelled controls, slide `aria-label="3 of 8"` |
| Gallery zoom | Keyboard close, alt text per image |
| Forms | Error summary, focus management, no placeholder-as-label |

Tooling planned: axe DevTools and manual NVDA/VoiceOver passes in Phase 16. No audit has been run.

---

## 16. File structure (planned)

```
assets/css/tokens.css
assets/css/bootstrap-overrides.css
assets/css/components/{buttons,forms,cards,nav,drawers,modals,tables,badges,toasts,skeleton,kanban}.css
assets/js/components/{wishlist,bag,sizes,stepper,filters,drawer,toast,table,kanban}.js
```
