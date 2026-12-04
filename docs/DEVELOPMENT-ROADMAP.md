# KHAYA Development Roadmap

Status: PLAN. Effort is relative (S, M, L, XL), not a calendar estimate. Each phase ends with: source ZIP, incremental SQL migrations, added/modified file list, configuration steps, local test steps, **actual** test results, known limitations, PROJECT-STATUS.md, CHANGELOG.md, NEXT-PHASE.md.

| # | Phase | Effort | Depends on |
|---|---|---|---|
| 00 | Architecture, design system, previews | L | none (this phase) |
| 01 | Project foundation | M | 00 |
| 02 | Authentication and security | L | 01 |
| 03 | Categories and collections | M | 02 |
| 04 | Products and variations | XL | 03 |
| 05 | Premium animated landing page | L | 03, 04 |
| 06 | Product discovery | L | 04 |
| 07 | Product details and wishlist | L | 04, 06 |
| 08 | Shopping bag and WhatsApp integration | XL | 07 |
| 09 | WhatsApp sales CRM | XL | 08 |
| 10 | Orders and payments | XL | 09 |
| 11 | Inventory and fulfilment | L | 10 |
| 12 | Customer dashboard | M | 10 |
| 13 | Admin dashboard and reports | L | 10, 11 |
| 14 | Content management and settings | L | 05 |
| 15 | UI refinement and performance | L | all feature phases |
| 16 | Testing, security and deployment | XL | all |

## Phase 01 Project foundation
Scope: repo, folder structure, Netlify config and security headers, Supabase project (dev), CLI and migrations setup, token CSS, base layout (header, footer, drawers), JS core (config, supabase client, router helpers, toast), CI lint, `.env` handling. **Image pipeline and representative photography:** `sharp` derivative script (AVIF/WebP/JPEG, 320 to 1920), Supabase Storage buckets, `KHP` component enabled and tested with real files, manifest validation script, and the first representative shots (one hero, one category tile, one product with all angles) to prove the pipeline end to end. Port `supabase/design/migrations/0002a_security_corrections.sql` and `tests/security_tests.sql` into the real migration set and run them against a real Supabase/pgTAP.
Exit: site deploys to Netlify preview, header and footer match preview, migration 0001 applies cleanly to an empty database.

## Phase 02 Authentication and security
Scope: profiles, roles, permissions, `has_permission()`, RLS baseline, email and phone sign-in, password reset, staff MFA, admin shell with route guard, audit log trigger, rate-limit helper.
Exit: RLS tests (pgTAP) pass for every role; a guest cannot read any staff table.

## Phase 03 Categories and collections
Scope: tables, admin CRUD with drag-order, bilingual names, image upload to storage, public read views.
Exit: nested subcategories, collection membership, slug uniqueness.

## Phase 04 Products and variations
Scope: products, colours, SKU variants, images and video, size charts, admin list, create/edit, variation matrix editor, bulk actions, draft/publish.
Exit: a product with 3 colours x 5 sizes can be created, edited, published, archived.

## Phase 05 Premium animated landing page
Scope: production version of the Phase 00 preview wired to Supabase content, GSAP hero and reveals, Swiper rails, responsive images (WebP/AVIF), bilingual. **Full photography set** from `PHOTOGRAPHY-ASSET-MANIFEST.md` (hero, categories, collections, lookbook) delivered through `KHP`, every slot wired, LCP image preloaded with `fetchpriority=high`.
Exit: matches preview at 320, 390, 768, 1024, 1440, 1920.

## Phase 06 Product discovery
Scope: listing, category and collection pages, search, filters, sort, filter bottom sheet, pagination, URL state, skeleton and empty states.

## Phase 07 Product details and wishlist
Scope: gallery with swipe and zoom, colour and size selection, size guide, stock states, sticky purchase bar, related and outfit recommendations, wishlist (guest local, account synced).

## Phase 08 Shopping bag and WhatsApp integration
Scope: bag drawer, bag persistence, `validate-bag`, `create-enquiry`, order review, `wa.me` message templates from settings, enquiry confirmation page, idempotency, rate limit, honeypot.
Exit: tampered price or quantity in the browser is rejected; double-click creates one enquiry.

## Phase 09 WhatsApp sales CRM
Scope: enquiry inbox, kanban by status, assignment, notes, tasks, follow-up reminders, quick replies, customer timeline, Realtime updates. Cloud API receiver built but disabled.

## Phase 10 Orders and payments
Scope: `convert-enquiry-to-order`, order list and detail, manual payment recording and proof upload (private), verification workflow, coupons, invoices.

## Phase 11 Inventory and fulfilment
Scope: stock ledger, reservations and expiry job, low-stock alerts, packing, shipments and tracking, returns.

## Phase 12 Customer dashboard
Scope: orders, tracking, return requests, addresses, profile, wishlist, enquiries.

## Phase 13 Admin dashboard and reports
Scope: KPIs, Chart.js charts, sales, enquiry funnel, agent performance, stock, exports (CSV), role-aware widgets.

## Phase 14 Content management and settings
Scope: banners, homepage sections, lookbook, policies, branding, business settings, WhatsApp settings, bilingual editor, roles and permissions UI.

## Phase 15 UI refinement and performance
Scope: photography gaps left after Phases 01 and 05, bundle and font budget, animation polish, accessibility fixes from audits, Lighthouse runs.

## Phase 16 Testing, security and deployment
Scope: unit, integration and end-to-end tests, RLS regression suite, dependency audit, penetration checklist, backup and restore drill, production Supabase and Netlify, runbook.
Exit: documented results for every target in the master specification. No target is claimed without a recorded measurement.

## Preview batches (Phase 00)
All completed: landing; shop (listing, category, product, wishlist, bag, review, account, login, register, reset, track); admin (dashboard, products, product edit, variations, orders, order detail, CRM and the 14 former placeholder screens). See `UI-PREVIEW-INDEX.md`. The sixteen phases above are unchanged in number and order.
