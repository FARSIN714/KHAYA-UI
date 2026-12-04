# KHAYA Phase 00 Unified Preview Index

Three standalone previews. Shop and Admin are hash-routed (`file#route` or the same route on the published artifact). Landing, Shop and Admin share demo state through browser `localStorage` **only when opened from the same origin** (see "Shared demo state"). All data is demonstration data.

## Landing (`khaya-landing.html`)
Single responsive page: header with mega menu (desktop), navigation drawer, full-screen search, filter bottom sheet, product grid with quick view, bag drawer, WhatsApp review modal, bottom navigation (mobile), sticky bag bar.

## Shop (`khaya-shop.html`)
| Route | Screen |
|---|---|
| `#shop` | Listing with search, filters, sort |
| `#category-dresses` | Category page |
| `#product-p1` | Product details (colour, size, size guide, gallery, sticky buy bar) |
| `#wishlist` | Wishlist |
| `#bag` | Bag page |
| `#review` | WhatsApp order review (simulated; sends nothing) |
| `#account` | Customer dashboard, orders, returns |
| `#login` | Sign in (simulated) |
| `#register` | Create account (simulated) |
| `#reset` | Password reset (simulated) |
| `#track` | Secure order tracking: order number plus last 4 phone digits (simulated) |

## Admin (`khaya-admin.html`)
| Route | Screen |
|---|---|
| `#dashboard` | KPIs with enquiry stats kept separate from orders, payments and revenue |
| `#products`, `#productedit-p1`, `#productedit-new` | Product list and editor |
| `#variations-p1` | Colour by size stock matrix |
| `#orders`, `#order-<id>` | Orders and order detail actions |
| `#crm` | WhatsApp enquiry board (explicit status model) |
| `#categories`, `#collections` | Catalogue structure |
| `#inventory`, `#payments`, `#customers`, `#shipping`, `#returns` | Operations |
| `#coupons`, `#reviews`, `#homepage` | Marketing and content |
| `#settings`, `#roles`, `#audit`, `#reports` | Settings, permissions, audit log, reports |

The 14 screens after `#crm` were previously "coming soon" and are now implemented as previews with in-memory behaviour (create, edit, validate, toast, audit entry). Depth varies: Categories, Collections, Inventory, Payments, Coupons, Reviews, Homepage and Roles have the most interaction; Reports, Audit and Customers are mostly read-oriented.

## Shared demo state
`build/src/demo-state.js` stores bag, wishlist and enquiries in `localStorage` under the key `khaya.demo.v1` so an enquiry made in Shop appears in Admin CRM on the same origin. Admin **Settings, Demo data** tab has a **Reset demo data** action. Admin catalogue and order edits live in memory and are lost on reload; only the shared items above persist. This is not secure: any script on the origin can read or change it, and it is not a substitute for Supabase RLS. Published artifacts each run on their own origin, so state is not shared between them.
