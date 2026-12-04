# KHAYA — Application Architecture

> **Status: DESIGN (Phase 00). Nothing in this document is implemented yet.**
> No code, database, Edge Function or deployment described here exists. Every table, function and path is a specification for Phases 01–16.

Related documents: `DATABASE-DESIGN.md`, `SECURITY-ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `DEVELOPMENT-ROADMAP.md`.

---

## 1. Goals and constraints

| Item | Decision |
|---|---|
| Business | KHAYA, ladies' western fashion, India. Currency INR. Timezone Asia/Kolkata. Languages English and Malayalam. |
| Primary sales channel | WhatsApp Business. Customers build a bag on the site and submit it as an enquiry; staff close the sale in WhatsApp. |
| Payments | Manual UPI, bank transfer, Cash on Delivery. No online payment gateway required. |
| Frontend stack | HTML5, CSS3, JavaScript ES6+, jQuery, Bootstrap 5, Font Awesome Free, GSAP + ScrollTrigger, Swiper.js, Chart.js, SweetAlert2. |
| Backend stack | Supabase: PostgreSQL, Auth, Storage, Edge Functions (Deno), Realtime. |
| Hosting | GitHub → Netlify (static). Supabase hosted projects. |
| Forbidden | React, Angular, Vue, Tailwind, Laravel, PHP, paid templates. |
| Build tooling | None required. Native ES modules plus jQuery. An optional minify/image step runs in CI only. |
| Performance targets | Lighthouse mobile ≥ 90, accessibility ≥ 95, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. These are **targets**; none have been measured. |

---

## 2. System context

```
                         ┌────────────────────────────────────────────┐
                         │                 Customer                   │
                         │   (guest or registered, mobile-first)      │
                         └───────────────┬────────────────────────────┘
                                         │ HTTPS
                         ┌───────────────▼────────────────┐
                         │   Netlify CDN (static site)    │
                         │   HTML · CSS · JS · images     │
                         │   _headers (CSP, HSTS …)       │
                         └───────┬───────────────┬────────┘
              anon key + user JWT│               │ window.open(wa.me/…)
                                 │               ▼
                  ┌──────────────▼─────────┐   ┌────────────────────────┐
                  │      Supabase          │   │  WhatsApp Business app │
                  │ ┌────────────────────┐ │   │  (staff phones / web)  │
                  │ │ PostgREST (RLS)    │ │   └───────────┬────────────┘
                  │ │ Auth (GoTrue)      │ │               │ optional, off by default
                  │ │ Storage            │ │   ┌───────────▼────────────┐
                  │ │ Realtime           │ │◄──┤ Meta WhatsApp Cloud API│
                  │ │ Edge Functions     │ │   │ (webhook → function)   │
                  │ │ Postgres + pg_cron │ │   └────────────────────────┘
                  │ └────────────────────┘ │
                  └──────────────▲─────────┘
                                 │ same API, staff JWT
                         ┌───────┴────────┐
                         │  Admin panel   │  /admin (static pages, permission-gated)
                         └────────────────┘
```

Trust boundaries:

1. Browser ↔ Netlify: public, untrusted client.
2. Browser ↔ Supabase: authenticated only by anon key plus user JWT. All authorization is enforced by Postgres RLS and Edge Functions.
3. Edge Function ↔ Postgres: may use the service-role key, only inside the function, only after the function has itself authorized the caller.
4. WhatsApp: opening a `wa.me` link proves nothing. A sale exists only when staff convert an enquiry to an order.

---

## 3. Project folder structure

The Netlify publish directory is `public/`. Source and runtime code are the same files; there is no compile step.

```
khaya/
├── netlify.toml                  # publish = "public", redirects, build command (optional image step)
├── _headers                      # copied into public/ at deploy: CSP, HSTS, cache rules
├── README.md
├── CHANGELOG.md
├── PROJECT-STATUS.md
├── NEXT-PHASE.md
├── .github/workflows/
│   ├── ci.yml                    # lint, html validate, unit tests, SQL tests
│   └── supabase-deploy.yml       # migrations + functions to staging/prod (manual approval for prod)
├── docs/                         # the ten Phase 00 documents + per-phase notes
├── tests/
│   ├── unit/                     # pure JS: price math, bag logic, message builder
│   ├── sql/                      # pgTAP: RLS and stock-function tests
│   ├── functions/                # Deno tests for Edge Functions
│   └── e2e/                      # Playwright scripts (run manually or in CI)
├── supabase/
│   ├── config.toml
│   ├── migrations/               # 0001_foundation.sql … incremental, never edited after merge
│   ├── seed/                     # roles, permissions, settings, demo catalogue (clearly flagged DEMO)
│   └── functions/
│       ├── _shared/              # cors.ts, auth.ts, supabase.ts, validate.ts, ratelimit.ts, errors.ts
│       ├── create-enquiry/
│       ├── validate-bag/
│       ├── reserve-stock/
│       ├── convert-enquiry-to-order/
│       ├── verify-payment/
│       ├── release-expired-reservations/
│       ├── signed-upload-url/
│       ├── whatsapp-webhook/
│       ├── export-report/
│       └── admin-user-management/
└── public/
    ├── index.html                # landing
    ├── shop/index.html           # product listing + filters
    ├── category/index.html       # ?slug=
    ├── collection/index.html     # ?slug=
    ├── product/index.html        # ?slug=
    ├── lookbook/index.html
    ├── wishlist/index.html
    ├── bag/index.html            # bag + WhatsApp order review
    ├── account/                  # login, register, dashboard, orders, returns, addresses
    ├── pages/                    # about, contact, policies, size guide
    ├── admin/
    │   ├── index.html            # dashboard
    │   ├── products/ categories/ collections/ inventory/
    │   ├── enquiries/ crm/ customers/ orders/ payments/ shipments/ returns/
    │   ├── coupons/ reviews/ banners/ content/ settings/ roles/ reports/ audit/
    │   └── login.html
    └── assets/
        ├── css/
        │   ├── tokens.css        # CSS custom properties (colour, type, spacing, motion)
        │   ├── base.css          # reset, typography, utilities
        │   ├── components.css    # buttons, inputs, cards, drawers, modals, tables …
        │   ├── pages/            # landing.css, product.css, admin.css …
        │   └── vendor/           # bootstrap.min.css (self-hosted, pinned)
        ├── js/
        │   ├── core/             # config.js, supabase.js, state.js, events.js, router.js, i18n.js, format.js, dom.js
        │   ├── services/         # auth, catalog, bag, wishlist, enquiry, orders, content, admin-*
        │   ├── components/       # header, bottom-nav, drawer, bag-drawer, product-card, gallery, toast, modal …
        │   ├── pages/            # landing.js, shop.js, product.js, bag.js, account.js …
        │   ├── admin/            # guard.js, table.js, forms/, charts.js, crm-board.js …
        │   └── vendor/           # jquery, bootstrap.bundle, gsap, ScrollTrigger, swiper, chart.js, sweetalert2 (pinned, self-hosted)
        ├── img/                  # logo variants, icons, static brand imagery
        ├── fonts/                # Cormorant Garamond, DM Sans (WOFF2, subset, self-hosted)
        └── i18n/                 # en.json, ml.json
```

Rules:

- One HTML file per route. Each includes the shared head partial (pasted by a tiny pre-deploy script, or written out by hand), loads `core` modules and exactly one `pages/*.js` entry.
- No page may import from another page's module. Shared logic lives in `services/` or `components/`.
- Vendor libraries are pinned and self-hosted so CSP can stay `script-src 'self'`.
- Migrations are append-only. A change after merge is a new file.

---

## 4. Frontend architecture

### 4.1 Pattern

Multi-page application with progressive enhancement. Each page is server-delivered HTML that contains meaningful markup, then enhanced by ES modules and jQuery.

```
HTML page
  └─ <script type="module" src="/assets/js/pages/product.js">
        ├─ import { config }      from '../core/config.js'
        ├─ import { sb }          from '../core/supabase.js'     // supabase-js client, anon key
        ├─ import { store }       from '../core/state.js'        // tiny pub/sub store
        ├─ import { catalog }     from '../services/catalog.js'
        ├─ import { bag }         from '../services/bag.js'
        └─ import { mountHeader } from '../components/header.js'
```

### 4.2 Layers

| Layer | Responsibility | Rules |
|---|---|---|
| `core/` | Config, Supabase client, state store, event bus, i18n, formatters (paise → ₹), DOM helpers. | No page knowledge. No network except `supabase.js`. |
| `services/` | Data access and business operations. One file per domain. Returns plain objects. | Only layer that calls Supabase or `fetch` to Edge Functions. Normalises errors. |
| `components/` | Reusable UI behaviour bound to markup (`data-component="bag-drawer"`). | Take a root element and options. Emit events, never reach into other components. |
| `pages/` | Compose services and components for one route. | Thin. No SQL knowledge. |
| `admin/` | Admin-only modules and the permission guard. | Never imported by public pages. |

### 4.3 State

- Small event-driven store (`state.js`) with `get`, `set`, `subscribe`. Keys: `session`, `profile`, `permissions`, `bag`, `wishlist`, `locale`, `ui`.
- **Bag** is the source of truth in `localStorage` (`khaya.bag.v1`), versioned, schema-validated on read. Contains only `{ variant_id, qty }` plus a display snapshot. **Prices in the bag are display-only**; the server recomputes.
- **Wishlist** is `localStorage` for guests, `wishlist_items` for signed-in customers; merged on sign-in.
- Cross-tab sync through the `storage` event.

### 4.4 Routing and URLs

Static files with clean folder URLs and query parameters (`/product/?slug=wrap-midi-dress`). Netlify redirects can map `/p/:slug` → `/product/?slug=:slug` using a 200 rewrite. Language is held in `localStorage` and `?lang=ml`; `<html lang>` is updated on load.

### 4.5 Rendering strategy

- First paint: static HTML shell, critical CSS inline for the landing page, hero image preloaded with `fetchpriority="high"`.
- Product data fetched client-side from PostgREST with narrow `select` lists and range pagination.
- Skeleton loaders reserve final dimensions to protect CLS.
- Images: AVIF/WebP with `srcset` and explicit `width`/`height`; Supabase Storage image transformations if enabled on the plan, otherwise pre-generated sizes at upload time.

### 4.6 Animation architecture

| Tool | Use |
|---|---|
| CSS transitions | Hover, focus, selection feedback, drawer transforms, skeleton shimmer. |
| GSAP + ScrollTrigger | Hero text reveal, scroll-linked photography transitions, section reveals. Loaded only on pages that need them. |
| Swiper.js | Product galleries, lookbook, mobile carousels. |
| Reduced motion | Every GSAP timeline checks `matchMedia('(prefers-reduced-motion: reduce)')` and falls back to final state. |

Details in `ANIMATION-SYSTEM.md`.

### 4.7 Responsive and accessibility

- Mobile-first CSS. Breakpoints are defined in `DESIGN-SYSTEM.md`. Verification range 320–1920 px (to be tested, not yet tested).
- Mobile bottom navigation, animated drawer, full-screen search, filter bottom sheets, sticky purchase bar, safe-area insets via `env(safe-area-inset-*)`.
- WCAG 2.2 AA target: visible focus, focus trapping in drawers and modals, `aria-live` toasts, labels on every control.

### 4.8 Internationalisation

- `i18n/en.json`, `i18n/ml.json`. Static strings use `data-i18n` attributes.
- Dynamic content (product names, descriptions, banners) stored as `jsonb` `{ "en": "...", "ml": "..." }`, read through `pick(obj)` with English fallback.
- Malayalam font stack includes a system Malayalam fallback; a subset web font is evaluated in Phase 15.

---

## 5. Backend architecture

### 5.1 Responsibility split

| Concern | Where it runs | Why |
|---|---|---|
| Reading public catalogue | PostgREST with RLS (anon role) | Cheap, cacheable, no code. |
| Customer reads own data | PostgREST with RLS (`auth.uid()`) | Row ownership is a policy. |
| Staff CRUD (products, content) | PostgREST with RLS (`has_permission`) | Policy per permission. |
| Anything requiring validation across rows, trusted pricing, stock, idempotency, rate limits, or secrets | Edge Function or `SECURITY DEFINER` SQL function | Client must not decide it. |
| Scheduled work | `pg_cron` calling SQL functions, or cron-triggered Edge Function | Reservation expiry, enquiry expiry. |

### 5.2 Edge Functions

All are Deno/TypeScript, share `_shared/` helpers, return JSON with a stable error envelope `{ error: { code, message, field? } }`.

| Function | Caller | Auth | Purpose |
|---|---|---|---|
| `validate-bag` | Public | anon + optional JWT | Re-price bag, check stock, return authoritative totals and per-line issues. No writes. |
| `create-enquiry` | Public | anon + optional JWT | Validate, write `sales_enquiries` + `enquiry_items` with price snapshot, enforce idempotency and rate limit, return `public_ref` and `wa.me` URL. |
| `reserve-stock` | Staff | JWT + `enquiries.manage` | Create `stock_reservations` for an enquiry when it moves to `awaiting_payment`. |
| `convert-enquiry-to-order` | Staff | JWT + `orders.create` | Atomic: lock variants, deduct stock, create order and items, write movements. |
| `verify-payment` | Staff | JWT + `payments.verify` | Mark payment verified/rejected, write audit, advance order. |
| `release-expired-reservations` | Cron | shared secret header | Release expired reservations, expire stale enquiries. |
| `signed-upload-url` | Customer/Staff | JWT | Issue short-lived signed upload URLs for `payment-proofs`, `customer-docs`, `product-media`. Validates MIME, size, path prefix. |
| `whatsapp-webhook` | Meta | HMAC signature | Disabled by default. Receives delivery and inbound messages when Cloud API is enabled. |
| `export-report` | Staff | JWT + `reports.export` | Generate CSV for orders, enquiries, stock, sales. |
| `admin-user-management` | Admin | JWT + `users.manage` | Create staff accounts, assign roles, disable users. Only place the service-role key can create auth users. |

### 5.3 SQL functions (database-side business logic)

| Function | Type | Purpose |
|---|---|---|
| `has_permission(text)` | `SECURITY DEFINER`, `STABLE`, `search_path=''` | True only if the caller is signed in, `profiles.is_active`, and (for staff roles) the JWT is `aal2`. `super_admin` goes through the same gates. Never returns NULL. Not executable by `anon`. |
| `fn_adjust_stock(variant, delta, reason, note)` | `SECURITY DEFINER` | Only manual stock path; requires `inventory.adjust`; delegates to `private.apply_stock_movement` (owned by `khaya_inventory`, unreachable from the API). |
| `next_public_ref(prefix)` | `SECURITY DEFINER` | Generates `KH-2026-000123` from a yearly sequence. |
| `fn_reserve_stock(enquiry_id)` | `SECURITY DEFINER` | Row-locks variants, checks `stock_on_hand - reserved`, inserts reservations. |
| `fn_release_reservation(enquiry_id)` | `SECURITY DEFINER` | Releases reservations. |
| `fn_convert_enquiry(enquiry_id, payload)` | `SECURITY DEFINER` | Atomic order creation with `SELECT … FOR UPDATE` on variants. |
| `fn_adjust_stock(variant_id, delta, reason, ref)` | `SECURITY DEFINER` | Only way to change stock; writes `inventory_movements`. |
| `fn_wishlist_merge(items jsonb)` | `SECURITY INVOKER` | Merge guest wishlist on sign-in. |

Full DDL: `DATABASE-DESIGN.md`.

---

## 6. Database architecture (summary)

- PostgreSQL 15+ on Supabase. UUID primary keys, `timestamptz`, money in **integer paise**.
- Catalogue: `categories` → `products` → `product_colors` → `product_variants` (SKU per colour+size).
- Sales: `sales_enquiries` → `enquiry_items`, `enquiry_events`; CRM: `crm_leads`, `crm_notes`, `crm_tasks`; WhatsApp: `whatsapp_threads`, `whatsapp_messages`.
- Fulfilment: `orders`, `order_items`, `payments`, `shipments`, `return_requests`, `return_items`.
- Governance: `roles`, `permissions`, `role_permissions`, `user_roles`, `audit_logs`, `idempotency_keys`, `settings`.

```
categories ─< products ─< product_colors ─< product_variants >─ inventory_movements
                │              └─< product_images
                ├─< product_videos
                └─< collection_products >─ collections

profiles ─< wishlists ─< wishlist_items >─ product_variants/products
sales_enquiries ─< enquiry_items >─ product_variants
        ├─< enquiry_events
        ├─ crm_leads ─< crm_notes, crm_tasks
        └─ orders ─< order_items, payments, shipments, return_requests ─< return_items
```

---

## 7. Authentication architecture (summary)

Full detail in `SECURITY-ARCHITECTURE.md`.

- Supabase Auth: email + password, magic link, optional phone OTP (requires an SMS provider; decide in Phase 02).
- Guests can browse, wishlist (local), bag (local) and submit enquiries without registering.
- `profiles` row auto-created by trigger on `auth.users` insert.
- Roles live in `user_roles`; permissions resolved in the database. The browser reads its permission list (`get_my_permissions()`) only to show or hide UI. The UI gate is cosmetic; RLS is authoritative.
- Admin pages call `guard.js`, which redirects unauthenticated users to `/admin/login.html` and hides sections the user lacks permission for.

---

## 8. Roles and permissions (summary)

| Role | Intent |
|---|---|
| `guest` | Unauthenticated (anon). Browse and enquire. |
| `customer` | Own profile, wishlist, enquiries, orders, returns, reviews. |
| `sales_agent` | Enquiries, CRM, customers (limited), create orders. |
| `catalog_manager` | Categories, collections, products, variants, media, size charts. |
| `inventory_manager` | Stock levels, movements, reservations. |
| `fulfillment_staff` | Orders (status), shipments, returns processing. |
| `content_editor` | Banners, homepage content, lookbook, policies. |
| `admin` | All operational permissions, coupons, reports, settings, staff roles except super_admin. |
| `super_admin` | Everything, including role definitions and audit-log access. At least two accounts recommended. |

Permission matrix: `SECURITY-ARCHITECTURE.md` §4.

---

## 9. WhatsApp sales architecture

### 9.1 Principles

1. The enquiry is created and validated **before** WhatsApp opens.
2. Opening WhatsApp is **not** a confirmed sale and does **not** prove the customer's message was sent. The enquiry moves to `handoff_initiated`; it only reaches a `customer_message_verified_*` status when an agent records it (manual, note required) or the optional official Meta webhook delivers it.
3. Official `https://wa.me/<number>?text=<urlencoded>` links only.
4. Message template is configurable in `settings`, bilingual, with placeholders.
5. Guest ordering is supported. Registration is optional.
6. Meta WhatsApp Cloud API integration is prepared but disabled by default (`settings.whatsapp.cloud_api_enabled = false`).

### 9.2 Sequence

```
Customer          Browser                 Edge Fn create-enquiry         Postgres
   │  tap "Order on WhatsApp"                      │                         │
   │──────────────►│ validate local bag             │                         │
   │               │ POST {items, contact, idem-key}│                         │
   │               │───────────────────────────────►│ rate-limit, honeypot    │
   │               │                                │ read variants/prices ──►│
   │               │                                │◄── authoritative data ──│
   │               │                                │ check stock, qty caps   │
   │               │                                │ upsert idempotency key ►│
   │               │                                │ insert enquiry+items ──►│ (status=created; later handoff_initiated)
   │               │◄───────────────────────────────│ {public_ref, wa_url, totals}
   │               │ show review modal (KH-2026-000123)
   │◄──────────────│ window.open(wa_url)            │                         │
   │ sends message to KHAYA WhatsApp                │                         │
   │                                                                          │
Sales agent (admin CRM) sees new enquiry in realtime → contacts → negotiates
   → reserves stock (awaiting_payment) → customer pays by UPI/bank/COD
   → staff verify payment → convert-enquiry-to-order → order confirmed
```

### 9.3 Message template (configurable)

```
Hello KHAYA 👋
I'd like to order via enquiry {public_ref}.

{items_block}

Total (indicative): {total_inr}
Name: {customer_name}
City / PIN: {city} {pincode}

Please confirm availability and payment details.
```

`{items_block}` lines: `• {title} — {colour}, {size} × {qty} — {line_total}`.

The message is built **server-side** in `create-enquiry` from stored data so the text cannot be altered by tampering with client state, and the `public_ref` in the text lets staff match the chat to the enquiry.

### 9.4 Enquiry statuses

```
created → handoff_initiated → awaiting_customer_message
        → customer_message_verified_manual | customer_message_verified_webhook
        → contacted → negotiating → awaiting_payment → converted_to_order
any non-terminal → lost | expired      (created/handoff/awaiting_customer_message → contacted is allowed: agent reaches out first)
```

Transitions are enforced by `fn_enquiry_transition(id, to_status, note)` (allowed-transition table + permission + audit event). The two `customer_message_verified_*` states and `converted_to_order` can **not** be set through it: they have dedicated functions (`fn_enquiry_verify_manual`, service-only `fn_enquiry_verify_webhook`, `fn_convert_enquiry`). Payment verification is recorded on `payments`, not as an enquiry status. Enquiry counts, confirmed orders, verified payments and revenue are reported separately.

### 9.5 CRM

- Enquiry → `crm_leads` row (one lead per customer phone; later enquiries attach to the same lead).
- Kanban board in admin with realtime updates (Supabase Realtime on `sales_enquiries`, `crm_tasks`).
- Notes, follow-up tasks with due dates, assignment to `sales_agent`, source tracking, lost-reason capture.
- Optional Cloud API mode adds `whatsapp_threads`/`whatsapp_messages` so inbound/outbound messages appear inside the CRM. Without it, agents log notes manually.

---

## 10. Inventory management

- Stock lives on `product_variants.stock_on_hand`. It is **never** updated directly by clients.
- Every change goes through `fn_adjust_stock`, writing `inventory_movements` (`purchase`, `sale`, `return`, `adjustment`, `damage`, `reservation_release`).
- Available = `stock_on_hand − active reservations`. Exposed by the view `v_variant_availability`.
- Reservation created when an enquiry reaches `awaiting_payment`, with `expires_at` (default 24 h, configurable). `release-expired-reservations` runs every 15 minutes via `pg_cron`.
- Deduction occurs on `fn_convert_enquiry`, inside one transaction, with `SELECT … FOR UPDATE` on the variant rows ordered by id to avoid deadlocks. If available < qty the function raises `insufficient_stock` and nothing is written.
- Low-stock threshold per variant drives admin alerts (`notifications`).
- Public site shows availability bands ("In stock", "Only 2 left", "Sold out") derived from the view, not exact counts, to limit scraping of stock data.

---

## 11. Order management

```
confirmed → packed → shipped → delivered
     │         │         │         └→ return_requested → returned
     └─────────┴─────────┴→ cancelled (stock restored via fn_adjust_stock)
```

- An order is only created from a converted enquiry or a staff-created manual order. There is no "cart checkout" that creates orders directly from the browser.
- Prices on `order_items` are snapshots. Later catalogue edits never change old orders.
- Payments: one or more `payments` rows per order. Methods `upi_manual`, `bank_transfer`, `cod`. Proof screenshot uploaded to private `payment-proofs`. State: `pending → submitted → verified | rejected`. COD: `pending` until delivery, then marked collected by fulfilment staff.
- Shipments: carrier, tracking number, tracking URL, dispatched/delivered timestamps. Customers see timeline in dashboard.
- Returns: request by customer within the policy window (setting), staff approve/reject, receive items, optionally restock via `fn_adjust_stock`.
- Every status change writes `audit_logs`.

---

## 12. Storage architecture

| Bucket | Access | Contents | Notes |
|---|---|---|---|
| `product-media` | Public read, staff write | Product images/videos | Path `products/{product_id}/{uuid}.webp`. Size and MIME limits. |
| `site-media` | Public read, content_editor write | Banners, lookbook, brand assets | |
| `payment-proofs` | Private | Customer payment screenshots | Path `{enquiry_or_order_id}/{uuid}`. Signed URL, 60 s expiry for staff view. |
| `customer-docs` | Private | Return photos, other documents | Owner + authorised staff only. |

---

## 13. Deployment architecture

```
Developer ─► GitHub (main, feature branches, PRs)
               │
               ├─ PR opened ──► Netlify Deploy Preview ──► Supabase DEV project
               │               └─ GitHub Actions: lint + tests
               ├─ merge main ──► Netlify Production ──► Supabase PROD project
               └─ migrations/functions ─► supabase CLI (staging auto, prod manual approval)
```

| Environment | Frontend | Supabase project | Data |
|---|---|---|---|
| Local | `npx serve public` or `netlify dev` | `supabase start` (Docker) | Seed + demo |
| Dev / Preview | Netlify deploy previews | `khaya-dev` | Demo only |
| Staging | Netlify branch deploy `staging` | `khaya-staging` | Anonymised copy |
| Production | Netlify `main` | `khaya-prod` | Real |

- Browser config (`config.js`) contains only Supabase URL and anon key per environment, injected by a Netlify build snippet or committed per environment file. **No service-role key, DB password, Meta token or webhook secret is ever in the repo or the browser.**
- Supabase secrets set with `supabase secrets set`: `SERVICE_ROLE_KEY` (provided automatically in functions), `CRON_SECRET`, `META_WHATSAPP_TOKEN`, `META_APP_SECRET`, `META_VERIFY_TOKEN`, `TURNSTILE_SECRET` (optional).
- Rollback: Netlify instant rollback for frontend; forward-fix migrations for the database (no down migrations in production); function versions redeployed from git tag.
- Custom domain and TLS via Netlify; HSTS enabled after verification.

---

## 14. Cross-cutting concerns

| Concern | Approach |
|---|---|
| Errors | Services map Supabase/Edge errors to `{code, message}`; UI shows toasts, inline field errors, or error states per `DESIGN-SYSTEM.md`. |
| Logging | Edge Functions log structured JSON (no PII beyond ids). Supabase logs retained per plan. Admin actions to `audit_logs`. |
| Monitoring | Supabase dashboard, Netlify analytics, optional uptime ping on a `/health` function. To be wired in Phase 16. |
| Caching | Netlify immutable caching for hashed assets, short cache for HTML; PostgREST responses for the public catalogue may use `Cache-Control` via Netlify edge rewrite in Phase 15 if needed. |
| Feature flags | Rows in `settings` (e.g. `whatsapp.cloud_api_enabled`, `reviews.enabled`, `coupons.enabled`). |
| Time | Stored UTC, displayed Asia/Kolkata with `Intl.DateTimeFormat`. |
| Money | Integer paise in DB and logic; formatted `₹1,299` with `Intl.NumberFormat('en-IN')`. |

---

## 15. Known open decisions (to settle in early phases)

1. Phone OTP provider (needed only if phone login is wanted).
2. Whether Supabase image transformations are available on the chosen plan; otherwise pre-generate sizes.
3. Single warehouse assumed. Multi-location stock is out of scope.
4. Tax: GST handling on invoices (inclusive prices assumed). Confirm with an accountant before Phase 10.
5. Turnstile/hCaptcha for enquiry spam: enable only if abuse appears.
