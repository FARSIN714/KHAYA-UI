# Changelog

## Phase 00 final completion (2026-12-04)
### Security
- Removed the `khaya.internal` permission bypass and the `khaya.allow_stock_write` GUC trust. Stock changes now pass only through `private.apply_stock_movement`, owned by role `khaya_inventory`.
- `has_permission` requires a signed-in, active profile and, for staff roles, `aal2`. Search path fixed on all `SECURITY DEFINER` functions; PUBLIC and `anon` execute revoked; RLS on every table; stock counts hidden from customers.
- Tests: 151 assertions on PostgreSQL 16.15 (pgTAP syntax under a shim), concurrency scenarios, baseline exploit demo.
### WhatsApp status model
- Replaced `sent_to_whatsapp` with explicit statuses and transitions; verify and convert functions; payment verification lives on payments. CRM board, dashboard and shop copy updated.
### Previews
- Added 14 admin screens and 5 customer screens (sign in, register, reset, track, returns flow) and a shared demo state with reset.
- UI refinement: breadcrumb and pager overflow, pills, status copy, empty and error states.
### Photography
- Manifest, prompts, asset tree, `KHP` responsive component (disabled by default), replacement guide. Pipeline and representative photography moved to Phase 01; full set to Phase 05.
### Fixes found by testing
- Overflow at 320 to 360 px (mega menu, listing sort); JS error on quick-view colour swatch; shop layout shift (CLS 0.79 to 0); accessibility fixes from axe (lang, names, contrast, focusable scroll regions).
### Documentation
- New: UI-PREVIEW-INDEX, UI-QUALITY-CHECKLIST, RESPONSIVE-TEST-REPORT, SECURITY-DESIGN-REVIEW, PHOTOGRAPHY-REPLACEMENT-GUIDE, NEXT-PHASE. Updated: PROJECT-STATUS, DEVELOPMENT-ROADMAP, DATABASE-DESIGN, ARCHITECTURE.

## Earlier Phase 00 work
- Documents, design system, landing, shop and admin previews (batches 1 to 6).
