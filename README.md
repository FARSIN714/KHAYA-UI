# KHAYA Phase 00 package
- `docs/` the 10 documents.
- `previews/khaya-landing.html`, `khaya-shop.html`, `khaya-admin.html`: standalone previews (open in a browser; need internet for fonts and CDN scripts). Shop and Admin use hash routes, see docs/PROJECT-STATUS.md.
- `previews/screens/` screenshots from the headless test runs.
- `previews/assets/` original logo and generated ivory and burgundy versions.
- `build/` source for the preview (`src/khaya.css`, `src/khaya.js`, `src/landing.html`) and `build.py` (`python3 build.py landing|shop|admin [local|cdn]`; run `npm i bootstrap@5.3.3 jquery@3.7.1 gsap@3.12.5 @fortawesome/fontawesome-free@6.5.1 chart.js@4.4.1` in `build/` first for local mode).
Everything is demonstration data. No backend exists yet.

## Final Phase 00 additions
- `tests/ui/` Playwright and axe-core scripts, `results.json`, `axe-results.json`, Lighthouse JSON.
- `supabase/design/` executed security design SQL and tests (`tests/run.sh`, needs PostgreSQL).
- `docs/UI-PREVIEW-INDEX.md` lists every preview route. `docs/RESPONSIVE-TEST-REPORT.md` and `docs/PROJECT-STATUS.md` state what was and was not tested.
- Run UI tests: `cd build && npm i`, `python3 build.py landing local` (and shop, admin), then `node ../tests/ui/responsive.js` with Playwright installed.
