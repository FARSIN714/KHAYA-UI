# KHAYA Master Specification

Status: DESIGN (Phase 00). Nothing in this document is implemented except the landing-page preview in `/previews`.

## 1. Product
KHAYA is a ladies' western fashion store for India. All sales are made through **WhatsApp Business**. The website is a catalogue, bag and enquiry builder. It is not a checkout with an online payment gateway.

| Item | Decision |
|---|---|
| Country / currency / timezone | India / INR (stored as integer paise) / Asia/Kolkata |
| Languages | English and Malayalam (`site_content` is bilingual jsonb) |
| Primary channel | WhatsApp Business via official `wa.me` links; Meta Cloud API prepared, disabled by default |
| Payments | Manual UPI, bank transfer, Cash on Delivery, verified by staff. No gateway |
| Guest ordering | Supported. No mandatory registration |
| Hosting | GitHub, Netlify (frontend), Supabase (Postgres, Auth, Storage, Edge Functions, Realtime) |

## 2. Stack (fixed)
HTML5, CSS3, JavaScript ES6+, jQuery, Bootstrap 5, Font Awesome Free, GSAP + ScrollTrigger, Swiper.js, Chart.js, SweetAlert2, Supabase. Not used: React, Angular, Vue, Tailwind, Laravel, PHP, paid templates.

## 3. Users and roles
guest, customer, sales_agent, catalog_manager, inventory_manager, fulfillment_staff, content_editor, admin, super_admin. Authorisation is permission based and enforced by Row Level Security. See SECURITY-ARCHITECTURE.md.

## 4. Core business rules
1. **Opening WhatsApp is not a sale.** An enquiry is created and validated on the server first (Edge Function `create-enquiry`), then the browser opens `wa.me` with the reference number in the message.
2. **Prices, quantities and stock are never trusted from the browser.** Prices are snapshotted into `enquiry_items` at creation.
3. **Enquiry states:** created, handoff_initiated, awaiting_customer_message, customer_message_verified_manual, customer_message_verified_webhook, contacted, negotiating, awaiting_payment, converted_to_order, lost, expired. Opening a wa.me link only means `handoff_initiated`; it never confirms that a message was sent. Payment verification is a property of `payments`.
4. **Order states:** confirmed, packed, shipped, delivered, cancelled, return_requested, returned.
5. **Stock** is reserved when an enquiry reaches awaiting_payment, released by a scheduled function on expiry, and deducted atomically on conversion to an order. Overselling is prevented by row locking in SQL.
6. **Duplicates** are prevented with idempotency keys and rate limits.
7. Payment proofs and customer documents live in private storage and are served by short-lived signed URLs.

## 5. Modules
**Customer site:** landing, categories and subcategories, collections, listing with search and filters, product detail with colour and size variations, galleries and video, size guides, wishlist, bag, WhatsApp order review, enquiry confirmation, order tracking, account and dashboard, returns, lookbook, outfit recommendations, contact and policy pages.

**Administration:** dashboard, categories, collections, products, variations, images, size charts, inventory, WhatsApp enquiries, sales CRM, customers, orders, payment verification, shipping, returns, coupons, reviews, banners and homepage content, branding, business and WhatsApp settings, roles and permissions, reports, audit logs.

Full page list with routes, roles and phases: UI-PAGE-INVENTORY.md.

## 6. Brand and design
Original KHAYA logo is used unaltered in typography and hanger symbol. Only the background is removed to produce ivory and burgundy versions for light and dark grounds. Tokens, type, motifs and components: DESIGN-SYSTEM.md, COMPONENT-LIBRARY.md, ANIMATION-SYSTEM.md.

Rules: no unnecessary gradients, no glassmorphism, sharp tailored radii (0/2/4px), no generic Bootstrap look, no filler marketing copy, no meaningless animation, reduced-motion respected.

## 7. Non-functional targets
Lighthouse mobile performance at least 90, accessibility at least 95, LCP at most 2.5s, INP at most 200ms, CLS at most 0.1. Widths 320 to 1920px, no horizontal scroll. **These are targets. No measurement has been taken.**

## 8. Security summary
RLS on every table, SECURITY DEFINER functions with fixed search_path, service-role key and Meta credentials only in Supabase secrets, strict CSP and security headers, MFA for staff, audit log for privileged actions, private buckets for sensitive files.

## 9. Documents
ARCHITECTURE, DESIGN-SYSTEM, DATABASE-DESIGN, UI-PAGE-INVENTORY, COMPONENT-LIBRARY, ANIMATION-SYSTEM, SECURITY-ARCHITECTURE, DEVELOPMENT-ROADMAP, PROJECT-STATUS.

## 10. Decisions needed from the owner
1. Approve the hanger-line motif and garment-tag shape (new graphics inspired by the logo).
2. Supply or commission photography (none is available; previews use labelled illustrated placeholders).
3. WhatsApp Business number, UPI ID, bank details, COD pincode rules, return policy, delivery charges.
4. Native Malayalam review of all `ml` strings.
5. Whether staff MFA is mandatory for sales agents or only admins.
6. Legal review of privacy policy and consent text (India DPDP Act 2023).
