# KHAYA Animation System

> **Status: DESIGN (not yet implemented).** Nothing here has been measured on a device. Performance figures are budgets to verify in Phase 15/16, not results.
> Libraries: GSAP 3 + ScrollTrigger, Swiper.js, CSS transitions/keyframes, SweetAlert2 for toasts. jQuery is used only for DOM wiring and state classes, never for animating.

---

## 1. Principles

| # | Principle | Consequence |
|---|---|---|
| 1 | **Motion explains change** | Animate what the user did (open, add, select, save). No decorative looping. |
| 2 | **One orchestrated moment per page** | Landing: hero reveal. Lookbook: pinned sequence. Product: gallery. Everything else is quiet. |
| 3 | **Fabric, not bounce** | Eases are smooth drapes: gentle acceleration, soft landing. No elastic or spring overshoot except a 4% heart pop. |
| 4 | **Cheap properties only** | Animate `transform` and `opacity`. Never `top/left/width/height/margin` on visible layouts. |
| 5 | **Content first** | Everything readable at rest; no section left at `opacity:0` waiting for JS. Animations enhance a visible baseline. |
| 6 | **Respect the user** | `prefers-reduced-motion` has a defined fallback for every animation (section 9). |

Avoid: fade-and-slide-up on every section, hover transitions on every card, parallax on every image, auto-playing carousels, scroll-jacking outside the lookbook.

---

## 2. Tokens

| Token | Value | Use |
|---|---|---|
| `--dur-1` | 120ms | Hover colour, press, checkbox, focus |
| `--dur-2` | 240ms | Button states, wishlist heart, tab underline, toast in |
| `--dur-3` | 420ms | Drawers, modals, dropdowns, image swap, accordions |
| `--dur-4` | 720ms | Hero text reveal, section statement reveal, page transition |
| `--dur-5` | 1100ms | Hanger-line loader loop, hero image settle, lookbook step |
| `--ease-drape` | `cubic-bezier(.22,.61,.36,1)` | Default enter/move easing |
| `--ease-snap` | `cubic-bezier(.65,0,.35,1)` | Exits, toggles, quick state changes |
| `--stagger-sm` | 40ms | List items, product cards in a row |
| `--stagger-md` | 80ms | Headline lines |

GSAP equivalents (single source):

```js
// assets/js/motion/tokens.js
export const MOTION = {
  dur: { 1: .12, 2: .24, 3: .42, 4: .72, 5: 1.1 },
  ease: { drape: "cubic-bezier(.22,.61,.36,1)", snap: "cubic-bezier(.65,0,.35,1)" },
  stagger: { sm: .04, md: .08 }
};
// With CustomEase loaded: CustomEase.create("drape", ".22,.61,.36,1"); CustomEase.create("snap", ".65,0,.35,1");
```

Note: GSAP's core does not parse `cubic-bezier()` strings. Either include **CustomEase** (free since GSAP 3.13) and create `CustomEase.create("drape", ".22,.61,.36,1")`, or use `power3.out` (close to drape) and `power2.inOut` (close to snap). Decision for Phase 01: use CustomEase so CSS and GSAP match exactly.

---

## 3. Library responsibilities

| Concern | Tool | Reason |
|---|---|---|
| Hero reveal, scroll reveals, parallax, pinned lookbook, number counters | GSAP + ScrollTrigger | Timeline control, scrub, pinning |
| Product galleries, category/collection carousels, testimonial strip, lookbook thumbnails | Swiper.js | Touch physics, a11y module, lazy support |
| Hover, focus, press, heart, swatch, size select, accordion, skeleton shimmer, loader | CSS | Zero JS cost, compositor-friendly |
| Drawers, modals, dropdowns | Bootstrap 5 Offcanvas/Modal/Dropdown + CSS transitions on KHAYA classes | Focus trap and a11y are built in |
| Toasts, confirmations | SweetAlert2 themed to KHAYA | Consistent notification queue |
| Charts | Chart.js `animation` option (see 7) | Built in |

Loading: GSAP and ScrollTrigger are loaded **only** on pages that need them (landing, lookbook, collection hero). Product listing and admin pages use CSS only plus Chart.js on dashboards. Libraries load with `defer` from a pinned CDN version or are self-hosted in Phase 15.

---

## 4. Choreography: signature moments

### 4.1 Landing hero (Phase 05)

Total ≈ 1.8s, plays once per session visit (`sessionStorage` flag; repeat visits start settled).

```
t=0.00  Page visible, hero image at scale 1.08, burgundy field behind
t=0.00  Logo + nav fade in (opacity 0→1, 240ms)
t=0.15  Headline line 1 slides up from 100% inside overflow-hidden mask (720ms, drape)
t=0.23  Headline line 2 (stagger 80ms)
t=0.40  Sub-copy + CTA row fade/translate 12px (420ms)
t=0.30  Hero image scales 1.08→1.00 (1100ms, drape) + clip-path inset(0 0 0 12%)→inset(0)
t=1.20  Hanger-line scroll indicator fades in, loop begins
```

```js
const tl = gsap.timeline({ defaults: { ease: "drape" } });
tl.from(".hero__nav", { autoAlpha: 0, duration: .24 })
  .from(".hero__line > span", { yPercent: 110, duration: .72, stagger: .08 }, .15)
  .from(".hero__cta, .hero__sub", { autoAlpha: 0, y: 12, duration: .42, stagger: .06 }, .4)
  .fromTo(".hero__img", { scale: 1.08 }, { scale: 1, duration: 1.1 }, .3)
  .from(".hero__scroll", { autoAlpha: 0, duration: .42 }, 1.2);
```

Baseline without JS: all elements visible; masks use `overflow:hidden` only once `.js-motion` is on `<html>`.

### 4.2 Hero parallax (subtle)

Hero image translateY from 0 to −6% over the first viewport of scroll, scrubbed. Disabled below 768px width and under reduced motion (mobile GPU budget).

```js
gsap.to(".hero__img", { yPercent: -6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
```

### 4.3 Section statements

Large display statements (e.g. "Clothes that stay with you.") reveal line by line, once, when 25% in view (`once: true`). Used on at most **three** sections per page.

### 4.4 Pinned lookbook (landing + /lookbook, desktop ≥ 992 only)

Pinned for 300vh: three editorial frames cross-fade with a 2% scale; a garment tag lists shoppable items for the active frame. On mobile it becomes a plain Swiper (no pin).

```js
ScrollTrigger.matchMedia({
  "(min-width: 992px) and (prefers-reduced-motion: no-preference)": () => {
    const frames = gsap.utils.toArray(".lookbook__frame");
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".lookbook", start: "top top", end: "+=300%", scrub: .6, pin: true, anticipatePin: 1 } });
    frames.forEach((f, i) => { if (i) tl.fromTo(f, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 1 }, i); });
  }
});
```

### 4.5 Collection/category tiles

On first entry into view, tiles in a row reveal with `clip-path: inset(0 0 100% 0)` → `inset(0)` (420ms, stagger 40ms). Hover: image scales 1.00→1.03 over 420ms (desktop pointer devices only: `@media (hover:hover)`).

---

## 5. Micro-interactions (CSS)

All CSS interactions use the tokens above.

### 5.1 Buttons

| State | Motion |
|---|---|
| Hover | Background colour 120ms; no lift or shadow |
| Active | `transform: translateY(1px)` 120ms |
| Primary CTA arrow | Not used (no "→" decoration) |
| Loading | Label fades to 0, hanger-line loader (16px) fades in, width locked via `min-width` set from JS before swap |
| Success (Send enquiry) | Check icon replaces label for 1s, then reverts |

### 5.2 Wishlist heart (feedback)

```css
.kh-heart i { transition: transform var(--dur-2) var(--ease-drape), color var(--dur-1); }
.kh-heart[aria-pressed="true"] i { color: var(--kh-burgundy); animation: heart-pop var(--dur-2) var(--ease-drape); }
@keyframes heart-pop { 0%{transform:scale(1)} 45%{transform:scale(1.18)} 100%{transform:scale(1)} }
```

Plus a one-off 6-particle blush ring (CSS pseudo-element scale 0.6→1.4, opacity 1→0, 420ms). A toast "Saved to wishlist" follows with Undo.

### 5.3 Variation selection

| Control | Feedback |
|---|---|
| Colour swatch | Selected ring (2px burgundy, 3px ivory gap) scales in 240ms; product image crossfades to that colour's first image (420ms, opacity only); colour name text swaps with 120ms fade |
| Size button | Border + background to burgundy, text white, 120ms; unavailable sizes show a diagonal hairline and tooltip "Out of stock"; shake (translateX ±4px, 240ms) when user taps Add to bag with no size chosen, and size row is focused |
| Quantity stepper | Number tick: old value translates −8px/fade, new from +8px/fade (120ms) |

### 5.4 Add to bag

1. Button shows loader (≤ 400ms typical).
2. Product thumbnail clones and flies to the bag icon along a short arc (transform only, 600ms, drape) on pointer devices ≥ 768px; on mobile the bag icon in the bottom nav pulses (scale 1→1.15→1, 240ms) and the badge count ticks.
3. Toast with "View bag" action. Bag drawer is **not** forced open (avoids interrupting browsing).

### 5.5 Skeleton and shimmer

Skeletons are ivory-deep blocks with a 1.4s `transform: translateX(-100%→100%)` highlight (blush at 40% opacity) on a pseudo-element, clipped by the block. No gradient on the block itself; the highlight is a flat low-opacity bar with soft edge via `mask`. Paused under reduced motion (static blocks).

### 5.6 Hanger-line loader

```css
.kh-hanger__hook { stroke-dasharray: 60; stroke-dashoffset: 60; animation: hook-draw var(--dur-5) var(--ease-drape) infinite; }
@keyframes hook-draw { 0%{stroke-dashoffset:60} 55%{stroke-dashoffset:0} 100%{stroke-dashoffset:-60} }
```

Sizes: 16px inline (buttons), 40px section loader, 64px full-page. Reduced motion: static hook with a 1s opacity pulse (0.5↔1) only if loading exceeds 400ms.

### 5.7 Tabs, accordions, inputs

- Tab underline: `transform: translateX()` + `scaleX()` on one absolutely positioned bar, 240ms.
- Accordion (size guide, FAQs): use `grid-template-rows: 0fr → 1fr` (420ms) so height animates without JS layout reads.
- Input label float: not used; labels sit above fields. Focus: border colour 120ms.
- Validation error: field border to danger 120ms; message slides 4px/fades 240ms.

---

## 6. Navigation and overlay motion

| Surface | Enter | Exit | Notes |
|---|---|---|---|
| Mobile nav drawer (left) | translateX(−100%→0) 420ms drape; scrim opacity 240ms; menu items stagger 40ms fade/translate 8px after open | translateX 240ms snap | Max 3 levels; submenu slides in from right (420ms) |
| Bag drawer (right, 420px desktop / full on mobile) | translateX(100%→0) 420ms drape | 240ms snap | Line items stagger 40ms on first open only |
| Filter bottom sheet (mobile) | translateY(100%→0) 420ms drape; drag handle supports swipe-down to close (velocity > 0.5px/ms or > 30% height) | 240ms snap | Tablet: left panel instead |
| Full-screen search | opacity 0→1 + translateY(−8px→0) 240ms; suggestions stagger 40ms | opacity 120ms | Input focused after 240ms |
| Mega menu (desktop) | opacity + translateY(8px→0) 240ms, 120ms hover-intent delay | 120ms | Closes on Esc and focus-out |
| Modal | opacity + scale .98→1 240ms; scrim 240ms | 120ms | Size guide, quick view, confirm |
| Page transition | Content opacity 0→1 over 240ms on load; no cross-page animation framework | – | Multi-page site; no SPA router |
| Bottom nav | Active item: icon scale 1→1.08, label weight 500 → 700 (120ms); hides on scroll down 80px, shows on scroll up (translateY 240ms) | – | Never hides when drawer open |

Overlay rules: lock body scroll (`overflow:hidden` + `padding-right` compensation), trap focus, `aria-modal`, return focus. Animations must not delay focus management.

---

## 7. Data and admin motion

| Element | Motion |
|---|---|
| Chart.js | `animation: { duration: 720, easing: 'easeOutQuart' }` on first render only; updates 240ms; disabled under reduced motion |
| KPI numbers | Count-up 720ms on first view (GSAP `snap`), final value shown immediately in markup for no-JS/reduced motion |
| Table row insert/remove | Highlight blush → transparent 1100ms; removal collapses via opacity 120ms then DOM removal |
| Kanban (CRM) card drag | Pickup: `scale(1.02)` + `--elev-lift`, 120ms; placeholder slot outlined with dashed `--kh-line-strong`; drop: settles 240ms drape; column counts tick |
| Realtime new enquiry | Card slides into "New" column (420ms) with a blush flash (1100ms) and a bell icon pulse; also a polite `aria-live` announcement |
| Status pill change | Cross-fade 240ms |
| Save bar (product edit) | Slides up from bottom 240ms when form becomes dirty |
| Image upload | Progress bar `transform: scaleX()` (not width), thumbnail fades in 240ms on complete |

---

## 8. Toast system (SweetAlert2)

```js
const Toast = Swal.mixin({
  toast: true, position: window.innerWidth < 768 ? "top" : "bottom-end",
  showConfirmButton: false, timer: 3500, timerProgressBar: true,
  customClass: { popup: "kh-toast", title: "kh-toast__title", timerProgressBar: "kh-toast__bar" },
  showClass: { popup: "kh-toast--in" }, hideClass: { popup: "kh-toast--out" },
  didOpen: t => { t.addEventListener("mouseenter", Swal.stopTimer); t.addEventListener("mouseleave", Swal.resumeTimer); }
});
```

Enter: translateY(12px)+opacity 240ms drape. Exit: opacity 120ms. Max 2 visible; errors persist until dismissed. Position clears the bottom nav and sticky purchase bar on mobile (top placement).

---

## 9. Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

The blanket rule is the safety net; explicit fallbacks below keep the experience designed rather than broken.

| Feature | Reduced-motion behaviour |
|---|---|
| Hero reveal | Final state rendered immediately; opacity 120ms fade only |
| Parallax | Off |
| Pinned lookbook | Off; frames stack vertically as normal images |
| Section reveals | Off (content visible) |
| Swiper autoplay | Off; no autoplay is used by default anyway; transition speed 0 |
| Fly-to-bag | Replaced by badge count change + toast |
| Skeleton shimmer | Static blocks |
| Hanger loader | Static hook, slow opacity pulse after 400ms |
| Kanban/table flashes | Static blush outline for 1s |
| Chart.js | `animation: false` |
| Drawers | Appear with 120ms opacity fade (no slide) |

JS check:

```js
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
document.documentElement.classList.toggle("js-motion", !REDUCED.matches);
REDUCED.addEventListener("change", e => { document.documentElement.classList.toggle("js-motion", !e.matches); ScrollTrigger.getAll().forEach(t => e.matches ? t.kill() : t.refresh()); });
```

---

## 10. Performance rules

| Rule | Detail |
|---|---|
| Properties | Only `transform`, `opacity` (and `clip-path` on small elements for reveals). Never animate layout properties or `filter: blur` on large areas. |
| `will-change` | Set just before an animation starts and remove on complete. Permanent `will-change` is allowed only on the pinned lookbook frames and the open drawer. |
| Layout thrash | Batch DOM reads before writes; use `ScrollTrigger.batch()` for repeated reveals instead of per-element triggers; no `offsetHeight` reads in scroll handlers. |
| Scroll handlers | Passive listeners; use IntersectionObserver for visibility; `requestAnimationFrame` for custom work. |
| Budget | Target INP ≤ 200ms and CLS ≤ 0.1 (targets to verify). Animations must not cause layout shift: reserve space with `aspect-ratio` and fixed heights. |
| Mobile | Max 1 concurrent ScrollTrigger-scrubbed animation; no parallax; no pinned sections. |
| Load order | GSAP deferred; hero animation starts after fonts ready (`document.fonts.ready`, 800ms max wait) to avoid a text jump. |
| LCP | The hero image must not wait on animation: it renders at scale 1.08 in CSS, is `fetchpriority="high"`, and the reveal is purely visual. |
| Frame budget | Keep each frame under ~10ms scripting on mid-range Android; verify with Chrome Performance panel in Phase 15 (not yet done). |
| Cleanup | Kill ScrollTriggers/Swipers on destroy; remove event listeners when drawers close. |
| Kill switch | `localStorage['kh-motion'] = 'off'` (and an admin setting) disables all non-essential motion for debugging. |

---

## 11. Swiper configuration standards

| Instance | Config |
|---|---|
| Product gallery (mobile) | `slidesPerView:1, spaceBetween:0, pagination:{type:'fraction'}, a11y:true, keyboard:true`; pinch-zoom via `zoom:true`; thumbnails on ≥ 768 with `Thumbs` |
| Product carousel (related, recently viewed) | `slidesPerView:2.2` (xs) → `3.2` (md) → `4` (xl), `spaceBetween:12/16/24`, `freeMode` on touch, `navigation` ≥ 992 |
| Hero (optional rotating campaign) | Off by default: single static hero; admin may enable up to 3 slides, no autoplay, `effect:'fade'`, 420ms |
| Lookbook (mobile) | `slidesPerView:1.1, centeredSlides:true, spaceBetween:12` |
| Testimonials / press | `slidesPerView:1` → `3`, no autoplay |

All Swipers: `a11y` module with labelled controls, `watchOverflow:true`, `lazy` handled with native `loading="lazy"`, destroy on `pagehide`.

---

## 12. Testing checklist (to run in Phase 15/16)

- [ ] Every animation has a reduced-motion path (section 9).
- [ ] No animation blocks input or hides content when JS fails.
- [ ] 60fps check on a mid-range Android device for hero, drawer, gallery swipe (not yet measured).
- [ ] CLS ≤ 0.1 with animations on (not yet measured).
- [ ] Focus is never lost during overlay transitions.
- [ ] Hero text readable at first paint (no flash of invisible text beyond 800ms).
- [ ] Pinned lookbook scroll does not trap keyboard users (all content reachable by Tab).
- [ ] Low-power mode and `Save-Data` header: disable parallax and video.

Results of these checks will be recorded in PROJECT-STATUS.md when actually run; until then they are unchecked.
