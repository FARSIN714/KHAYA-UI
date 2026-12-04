# KHAYA UI Quality Checklist

Use before accepting any preview or production screen. Status column reflects Phase 00 previews. "Scripted" means checked by `tests/ui/*.js`; "Manual" means a person looked; "Open" means not yet verified.

| Area | Requirement | Status |
|---|---|---|
| Layout | No horizontal scroll 320 to 1920 px | Scripted, passing (all routes) |
| Layout | Fixed elements (header, bottom nav, bag bar, drawers) do not overlap | Scripted, passing |
| Layout | Safe-area insets on fixed bars | CSS present; not tested on a device (Open) |
| Hierarchy | One primary action per view; secondary actions outlined | Manual, reviewed in refinement pass |
| Product card | Image, name, price, colour swatches, wishlist; size info on hover/quick view | Manual |
| Mobile density | 2-column grid at 320 to 430; touch targets 44 px | CSS; targets not measured by script (Open) |
| Admin | Sticky sidebar, readable tables (scroll region keyboard-focusable), row actions in menus | Scripted (axe) and manual |
| CRM | Drag, keyboard Move menu, illegal transition refused | Scripted, passing |
| States | Loading skeletons, empty states with next action, error messages that say how to fix | Manual; empty and error states present in new admin views |
| Toasts | Announced via `aria-live`, auto-dismiss, same verb as the button | Manual |
| Motion | GSAP only on hero and listing entrance; reduced motion honoured | Scripted (landing), Manual |
| Dialogs | `role="dialog"`, `aria-modal`, labelled, focus moves in, Escape closes, focus returns | Scripted (order dialogs, drawers) |
| Accessibility | axe-core WCAG A/AA, 62 scans | Scripted, 0 violations |
| Accessibility | Screen reader, keyboard-only walkthrough, manual contrast | Open |
| Performance | Lighthouse mobile 90+, LCP 2.5 s | **Not met** (see RESPONSIVE-TEST-REPORT.md) |
| Imagery | Real photography | **Not present**; illustrated placeholders with fallback component |
| Language | Malayalam strings reviewed by a native speaker | Open |
| Brand | Original logo unchanged; palette and fonts per specification | Manual |
