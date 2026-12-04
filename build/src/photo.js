/* KHAYA reusable image component (window.KHP).
   Renders a responsive <picture> (AVIF > WebP > JPEG, 320..1920w) ON TOP of the illustrated SVG fallback.
   The SVG always renders first and stays visible until a real photograph has loaded, or when the file is
   missing / offline / blocked, so no card is ever blank and layout never shifts (aspect-ratio box).
   Phase 00 ships NO photographs: KHP.config.enabled is false and no image requests are made.
   To switch on once files exist (see docs/PHOTOGRAPHY-ASSET-MANIFEST.md): set enabled:true and base:'photography/'. */
(function (w) {
  'use strict';
  var KHP = w.KHP = { config: { enabled: false, base: 'photography/', widths: [320, 640, 960, 1280, 1920], formats: ['avif', 'webp', 'jpg'], ratio: '4 / 5' }, catalogue: [] };
  var slug = function (s) { return String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  KHP.slug = slug;
  KHP.setCatalogue = function (P) { KHP.catalogue = P || []; };
  /* products/<product-slug>/<product-slug>--<colour-slug>--<view>  (view: front | back | detail | model) */
  KHP.productKey = function (name, fill, view) {
    var p = KHP.catalogue.filter(function (x) { return x.name === name; })[0], col = 'default';
    if (p) { var c = p.colors.filter(function (c) { return c[1].toLowerCase() === String(fill).toLowerCase(); })[0]; if (c) col = slug(c[0]); }
    return 'products/' + slug(name) + '/' + slug(name) + '--' + col + '--' + (view || 'front');
  };
  KHP.srcset = function (key, ext) { var b = KHP.config.base + key; return KHP.config.widths.map(function (n) { return b + '-' + n + '.' + ext + ' ' + n + 'w'; }).join(', '); };
  /* wraps existing fallback markup (the SVG illustration) */
  KHP.wrap = function (fallbackHTML, key, alt, sizes) {
    if (!KHP.config.enabled || !key) return fallbackHTML;
    var f = KHP.config.formats, b = KHP.config.base + key, sz = sizes || '(min-width:992px) 25vw, 50vw';
    return '<div class="khp" data-khp="' + key + '">' + fallbackHTML +
      '<picture class="khp__pic">' + f.slice(0, -1).map(function (e) { return '<source type="image/' + e + '" srcset="' + KHP.srcset(key, e) + '" sizes="' + sz + '">'; }).join('') +
      '<img src="' + b + '-960.' + f[f.length - 1] + '" srcset="' + KHP.srcset(key, f[f.length - 1]) + '" sizes="' + sz + '" alt="' + String(alt || '').replace(/"/g, '&quot;') + '" loading="lazy" decoding="async" ' +
      'onload="this.closest(\'.khp\').classList.add(\'is-photo\')" onerror="this.closest(\'.khp\').classList.add(\'is-missing\');this.closest(\'picture\').remove()"></picture></div>';
  };
  /* hero / category / banner slots: KHP.slot('home/hero-desktop', fallbackHTML, 'alt text') */
  KHP.slot = function (id, fallbackHTML, alt, sizes) { return KHP.wrap(fallbackHTML, 'slots/' + id, alt, sizes || '100vw'); };
})(window);
