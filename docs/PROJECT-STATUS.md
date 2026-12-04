# KHAYA Project Status

Updated: 2026-12-04. Current phase: **00, final completion pass finished; awaiting owner acceptance.** Phase 01 has not been started.

## Completed (built and checked)
- Architecture, master specification, design system, component library, animation system, security architecture, database design, roadmap (16 phases preserved), page inventory.
- Three standalone previews (Landing, Shop, Admin) built from one codebase (`build/`): 11 shop routes and 20 admin routes, all previously "coming soon" admin screens implemented as previews, plus customer sign in, register, password reset, secure order tracking and return request screens. Index: `UI-PREVIEW-INDEX.md`.
- Security corrections to the database design, **executed on real PostgreSQL 16.15** (see `SECURITY-DESIGN-REVIEW.md`): 151 assertions, 0 failed; two-session concurrency test passed; the original flaw was reproduced first.
- WhatsApp status model (replaces `sent_to_whatsapp`): enquiries are never treated as sales; verification, conversion and payment verification are separate, permissioned steps. Dashboard shows enquiry stats apart from orders, payments and revenue.
- Shared demo state across Landing, Shop and Admin on the same origin, with reset (not secure).
- Photography system: manifest, prompts, empty asset tree, responsive `KHP` component with illustration fallback, replacement guide.

## Verified (executed, this pass)
- Playwright, headless Chromium: **590 checks, 590 passed** (9 widths, no horizontal overflow, no fixed-element overlap, 31 routes, drawer, search, filters, colour and size selection, wishlist, bag quantity, WhatsApp message preview, product edit validation, variation edit, order actions, accessible dialogs, CRM drag, illegal CRM drop refused, keyboard move menu opens, reduced motion). Three real defects were found and fixed along the way. Details: `RESPONSIVE-TEST-REPORT.md`.
- axe-core WCAG A/AA: 62 scans, 0 violations after fixes.
- PostgreSQL tests as above.

## Simulated (works in the preview, not real)
- WhatsApp enquiry creation and the wa.me hand-off: no network call, nothing is sent or saved on a server.
- Authentication, registration, reset, order tracking, return requests, payments, shipping, coupons, roles, audit log, reports: in-memory demo data.
- Admin edits live in memory (lost on reload). Only bag, wishlist, enquiries and CRM state persist, through `localStorage` on a shared origin.
- Carousels use native scroll-snap (production: Swiper). Toasts are custom (production: SweetAlert2).

## Not executed / not met
- **Lighthouse targets are not met.** Mobile performance scored 67 (landing), 55 (shop, after CLS fix) and 49 (admin); LCP 5 to 14 s under default throttling. Accessibility 98 to 100. See report for causes. Production fixes are planned in Phases 01, 05 and 15.
- Real pgTAP and real Supabase (Auth, PostgREST, Storage, Edge Functions, hosted role rules): not run. Tests used pgTAP syntax under a local shim and stub schema.
- Real devices, Firefox, WebKit, screen readers, INP measurement, manual contrast audit: not done.
- The Netlify deployment, Supabase project and Meta WhatsApp Cloud API: nothing exists yet.
- The published Artifacts were not opened by me in the Claude viewer after this pass.

## Not delivered
- **No photographs.** Illustrated placeholders only. Hero, category and collection slots are not yet wired to `KHP` (product cards are).
- Malayalam copy needs native review.
- The hanger-line graphics are new shapes inspired by the logo and need owner approval.

## Remaining dependencies (owner)
1. Photography (shoot or licence) per `PHOTOGRAPHY-ASSET-MANIFEST.md`.
2. Supabase and Netlify accounts, WhatsApp Business number, UPI and bank details.
3. Native Malayalam reviewer.
4. Approval of Phase 00.

## Next
See `NEXT-PHASE.md`.
