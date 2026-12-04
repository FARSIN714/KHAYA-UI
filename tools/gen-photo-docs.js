// Generates PHOTOGRAPHY-ASSET-MANIFEST.md/.json, IMAGE-GENERATION-PROMPTS.md and the empty photography directory tree
// from the demo catalogue in build/src/common.js. Run: node tools/gen-photo-docs.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const mm = () => ({ matches: false }); const sb = { window: { matchMedia: mm }, matchMedia: mm }; sb.window.window = sb.window; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(root, 'build/src/common.js'), 'utf8'), sb); const KH = sb.window.KH;
const slug = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const STYLE = 'Premium Indian ladies’ western fashion editorial photograph, natural soft window light, neutral warm ivory (#FAF7F2) or blush (#ECDDD9) seamless backdrop, true-to-life fabric colour, sharp fabric texture, no text, no logos, no watermarks, no visible brand labels, realistic adult model (where a model is requested), natural proportions, shot on a 85mm lens, shallow but sufficient depth of field.';
const W45 = [320, 640, 960, 1280, 1920], rows = [];
const add = (o) => rows.push(Object.assign({ widths: W45, formats: ['avif', 'webp', 'jpg'], alt: '' }, o));
const views = { front: 'Full-length front view of the garment, centred, on a hanger or on a model standing straight, 4:5 portrait frame with space above and below',
  back: 'Full-length back view of the same garment, centred', detail: 'Close-up detail of fabric, stitching and neckline/closure, macro-style crop',
  model: 'Model wearing the garment, three-quarter pose, relaxed, looking slightly off camera, full outfit visible' };
KH.P.forEach(p => p.colors.forEach(([cn, hex]) => Object.keys(views).forEach(v => {
  const key = `products/${slug(p.name)}/${slug(p.name)}--${slug(cn)}--${v}`;
  add({ key, group: 'Product', usage: v === 'front' ? 'Listing card, quick view, bag, wishlist, admin thumbnail, product gallery #1' : 'Product gallery', ratio: '4:5', master: '2400x3000',
    widths: v === 'front' ? W45 : [640, 960, 1280, 1920], alt: `${p.name} in ${cn}, ${v} view`,
    prompt: `${views[v]}. Garment: ${p.name} (${p.cat}), colour ${cn} (${hex}). ${STYLE}` });
})));
KH.CATS.forEach(c => add({ key: `slots/categories/${c.id}`, group: 'Category tile', usage: `Homepage and category page tile: ${c.name}`, ratio: '4:5', master: '2400x3000', alt: `${c.name} collection`, prompt: `Editorial still-life or model shot representing ${c.name} for a premium ladies’ western store, one hero garment, background ${c.bg}. ${STYLE}` }));
[['home/hero-desktop', 'Homepage hero, desktop', '16:9', '3840x2160', [960, 1280, 1920], 'Wide editorial campaign image: one model in a wine-burgundy (#65090F) dress, large calm negative space on the left third for headline text, no text in image.'],
 ['home/hero-mobile', 'Homepage hero, mobile', '3:4', '1620x2160', [640, 960, 1280], 'Portrait crop of the same campaign: model centred, space in the upper third for headline text, no text in image.'],
 ['home/promo-banner-wide', 'Promo / sale banner', '3:1', '3600x1200', [960, 1280, 1920], 'Wide banner: folded knitwear and tailoring flat-lay on blush backdrop, space on the right for text.'],
 ['collections/autumn-edit', 'Collection cover', '4:5', '2400x3000', W45, 'Collection cover: layered autumn tailoring, camel trench and burgundy blazer, styled on a model, outdoor soft light.'],
 ['collections/evening', 'Collection cover', '4:5', '2400x3000', W45, 'Collection cover: evening dresses in wine and ink, studio, dramatic but soft light.'],
 ['collections/workwear', 'Collection cover', '4:5', '2400x3000', W45, 'Collection cover: tailored trousers, shirt and blazer for office, clean daylight.'],
 ['lookbook/look-01', 'Lookbook look 1', '4:5', '2400x3000', W45, 'Lookbook full outfit: satin slip dress with structured blazer, walking pose, urban Kochi-like street, golden hour.'],
 ['lookbook/look-02', 'Lookbook look 2', '4:5', '2400x3000', W45, 'Lookbook full outfit: wine blazer, ivory pleated midi skirt, studio.'],
 ['lookbook/look-03', 'Lookbook look 3', '4:5', '2400x3000', W45, 'Lookbook full outfit: wide-leg charcoal trousers with tie-neck blush blouse, studio.'],
 ['brand/about-atelier', 'About / contact page', '3:2', '3000x2000', [960, 1280, 1920], 'Warm interior of a small fashion studio: rail of garments, sewing table, window light, no people, no text.']
].forEach(([k, g, r, m, w, pr]) => add({ key: 'slots/' + k, group: g, usage: g, ratio: r, master: m, widths: w, alt: g, prompt: pr + ' ' + STYLE }));

// directory tree
const dirs = new Set(rows.map(r => path.dirname(r.key)));
const base = path.join(root, 'build/src/photography');
dirs.forEach(d => { fs.mkdirSync(path.join(base, d), { recursive: true }); fs.writeFileSync(path.join(base, d, '.gitkeep'), ''); });
rows.forEach(r => r.files = r.formats.flatMap(f => r.widths.map(w => `${r.key}-${w}.${f}`)));
fs.writeFileSync(path.join(root, 'docs/photography-manifest.json'), JSON.stringify({ status: 'NO PHOTOGRAPHS SUPPLIED YET', count: rows.length, entries: rows }, null, 1));
const byGroup = {}; rows.forEach(r => (byGroup[r.group] = byGroup[r.group] || []).push(r));
let md = `# KHAYA — Photography Asset Manifest\n\n**Status: no photographs exist yet.** Phase 00 uses illustrated placeholders. Nothing in this repository claims otherwise.\nThe image component (\`build/src/photo.js\`) is wired in but disabled (\`KHP.config.enabled = false\`).\n\n` +
`**Totals:** ${rows.length} master images → ${rows.reduce((a, r) => a + r.files.length, 0)} delivered files (AVIF + WebP + JPEG at the widths listed).\n\n` +
`## Rules\n- Master: sRGB, JPEG q90 or PNG at the master size; deliver AVIF (q55), WebP (q72), JPEG (q78, progressive) at each width, e.g. \`products/ember-satin-slip-dress/ember-satin-slip-dress--wine--front-640.webp\`.\n- Folder: \`build/src/photography/<key>-<width>.<ext>\` (empty tree already created). Netlify serves it as \`/photography/…\`.\n- Photo must be licensed, owner-supplied or generated with rights cleared. Do not use photographs of real public figures. Models need signed releases.\n- Hero/LCP image: preload the 1280w AVIF, never lazy-load it; all others \`loading=lazy\`.\n- Alt text is stored in Supabase (\`product_images.alt\`), not hard-coded.\n- The first-priority set for Phase 01/05 is **Hero (2)**, **Category tiles (6)**, and the \`front\` view of every product colour (${KH.P.reduce((a, p) => a + p.colors.length, 0)}).\n\n`;
for (const g of Object.keys(byGroup)) { md += `## ${g} (${byGroup[g].length})\n\n| Key (file stem) | Ratio | Master | Delivered widths | Usage |\n|---|---|---|---|---|\n` + byGroup[g].map(r => `| \`${r.key}\` | ${r.ratio} | ${r.master} | ${r.widths.join(', ')} | ${r.usage} |`).join('\n') + '\n\n'; }
md += `## How to replace placeholders\nSee \`docs/PHOTOGRAPHY-REPLACEMENT-GUIDE.md\`.\n`;
fs.writeFileSync(path.join(root, 'docs/PHOTOGRAPHY-ASSET-MANIFEST.md'), md);
let pr = `# KHAYA — Image Generation Prompts\n\nOne prompt per master image in the manifest (${rows.length}). Use with any generator or photographer brief. Review every output for: correct garment/colour, natural anatomy and hands, no text/logos/watermarks, consistent model and lighting across a product's views. **None of these images have been generated.**\n\nShared style clause appended to every prompt:\n> ${STYLE}\n\n`;
for (const g of Object.keys(byGroup)) { pr += `## ${g}\n\n`; byGroup[g].forEach(r => { pr += `### \`${r.key}\`\n- Aspect ratio: ${r.ratio} · Master: ${r.master} · Usage: ${r.usage}\n- Prompt: ${r.prompt}\n\n`; }); }
fs.writeFileSync(path.join(root, 'docs/IMAGE-GENERATION-PROMPTS.md'), pr);
console.log(rows.length, 'entries,', dirs.size, 'dirs');
