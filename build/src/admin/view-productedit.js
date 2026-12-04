/* Admin product create/edit. DEMONSTRATION DATA ONLY: nothing is saved outside this browser tab. */
(function ($) {
  'use strict';
  var A = window.ADM, D = A.data;
  function store() { if (!A.f3) { A.f3 = { seq: 100, products: D.products.map(function (p) { var s = {}; for (var c in p.stock) s[c] = $.extend({}, p.stock[c]); return $.extend({}, p, { stock: s, colors: p.colors.map(function (x) { return x.slice(); }), sizes: p.sizes.slice() }); }) }; } return A.f3; }
  store();
  var CN = { dresses: 'Dresses', tops: 'Tops & shirts', coords: 'Co-ords', denim: 'Denim', trousers: 'Trousers & skirts', outerwear: 'Outerwear' };
  var SUB = { dresses: ['Mini', 'Midi', 'Maxi', 'Bodycon', 'Shirt dresses'], tops: ['Blouses', 'Shirts', 'Knit tops', 'T-shirts'], coords: ['Two-piece sets', 'Matching sets'], denim: ['Jeans', 'Denim jackets', 'Denim skirts'], trousers: ['Wide-leg', 'Tailored', 'Skirts'], outerwear: ['Blazers', 'Trench coats', 'Jackets'] };
  var TYPE = { dresses: 'dress', tops: 'top', coords: 'coord', denim: 'trouser', trousers: 'trouser', outerwear: 'coat' };
  var COLL = ['The Autumn Edit', 'Workday Tailoring', 'Evening Edit'];
  var CHARTS = ['Women’s tops (XS–XL)', 'Women’s dresses (XS–XL)', 'Women’s bottoms (XS–XL)', 'Outerwear (XS–XL)'];
  var $r, p0, w, isNew, dirty, errs = [], lang = 'en';
  function slugify(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function find(id) { return store().products.filter(function (p) { return p.id === id; })[0]; }
  function fresh() { return { name: '', nameMl: '', desc: '', descMl: '', slug: '', slugEdited: false, cat: '', sub: '', collections: [], price: '', compare: '', tag: '', status: 'draft', sizeChart: CHARTS[0], fabric: '', care: '', seoTitle: '', seoDesc: '', video: '', images: [] }; }
  function toWork(p) {
    var cn = CN[p.cat] || '';
    return { name: p.name, nameMl: p.nameMl || '', desc: p.desc != null ? p.desc : p.name + ' in a soft, well-draped fabric. Demonstration description.', descMl: p.descMl || '', slug: p.slug || slugify(p.name), slugEdited: true, cat: p.cat, sub: p.sub || (SUB[p.cat] || [''])[0],
      collections: (p.collections || []).slice(), price: String(p.price), compare: p.compare ? String(p.compare) : '', tag: p.tag || '', status: p.status, sizeChart: p.sizeChart || (p.cat === 'outerwear' ? CHARTS[3] : (p.cat === 'dresses' ? CHARTS[1] : (p.cat === 'tops' ? CHARTS[0] : CHARTS[2]))),
      fabric: p.fabric != null ? p.fabric : 'Fabric details to be confirmed (demo).', care: p.care != null ? p.care : 'Care instructions to be confirmed (demo).', seoTitle: p.seoTitle || (p.name + ' | KHAYA'), seoDesc: p.seoDesc || ('Shop the ' + p.name.toLowerCase() + ' at KHAYA. Order on WhatsApp.'), video: p.video || '',
      images: (p.images || p.colors.map(function (c, i) { return { ci: i, alt: p.name + ' in ' + c[0] }; })).map(function (x) { return $.extend({}, x); }) };
  }
  function pv() { var fill = p0 && p0.colors[0] ? p0.colors[0][1] : '#65090F', t = (p0 && p0.type) || TYPE[w.cat] || 'dress'; return { type: TYPE[w.cat] || t, fill: fill, bg: (p0 && p0.bg) || '#ECDDD9' }; }
  function artFor(ci) { var v = pv(), c = p0 && p0.colors[ci] ? p0.colors[ci][1] : v.fill; return KH.art(v.type, c, v.bg, 4 + (ci || 0), w.name || 'New product', false); }
  function fld(id, label, input, hint) { return '<div class="ad-field"><label class="form-label" for="' + id + '">' + label + '</label>' + input + '<div class="pe-err" id="' + id + 'Err" role="alert"></div>' + (hint ? '<div class="hint" id="' + id + 'Hint">' + hint + '</div>' : '') + '</div>'; }
  function imgTile(im, i) {
    var n = w.images.length;
    return '<li class="pe-img" data-i="' + i + '"><div class="pe-img__m">' + (im.src ? '<img src="' + im.src + '" alt="' + A.esc(im.alt || '') + '">' : artFor(im.ci)) + (i === 0 ? '<span class="kh-tag kh-tag--dark pe-cover">Cover</span>' : '') + '</div>' +
      '<input class="form-control pe-alt" aria-label="Alt text for image ' + (i + 1) + '" placeholder="Describe this image" value="' + A.esc(im.alt || '') + '">' +
      '<div class="pe-img__a"><button type="button" data-img="left" aria-label="Move image ' + (i + 1) + ' earlier"' + (i === 0 ? ' disabled' : '') + '><i class="fa-solid fa-arrow-left"></i></button><button type="button" data-img="right" aria-label="Move image ' + (i + 1) + ' later"' + (i === n - 1 ? ' disabled' : '') + '><i class="fa-solid fa-arrow-right"></i></button>' + (i ? '<button type="button" data-img="cover">Make cover</button>' : '') + '<button type="button" data-img="del" aria-label="Remove image ' + (i + 1) + '"><i class="fa-regular fa-trash-can"></i></button></div></li>';
  }
  function images() { return w.images.length ? '<ul class="pe-imgs">' + w.images.map(imgTile).join('') + '</ul>' : '<p class="pe-noimg">No images yet. Add at least one to publish.</p>'; }
  function previewCard() {
    var pr = parseInt(w.price, 10), v = pv();
    return '<div class="pe-pv"><div class="pe-pv__m">' + KH.art(v.type, v.fill, v.bg, 6, w.name || 'Product', false) + (w.tag ? '<span class="kh-tag" style="position:absolute;left:0;top:.7rem">' + A.esc(w.tag) + '</span>' : '') + '</div><div class="pe-pv__t">' + (w.name ? A.esc(w.name) : '<span class="pe-ph">Product name</span>') + '</div><div class="pe-pv__p">' + (pr > 0 ? A.INR(pr) : '<span class="pe-ph">Price</span>') + (parseInt(w.compare, 10) > pr ? ' <s>' + A.INR(parseInt(w.compare, 10)) + '</s>' : '') + '</div></div>';
  }
  function seoPrev() { return '<div class="pe-serp"><div class="pe-serp__u">khaya.example › product › ' + A.esc(w.slug || 'product-name') + '</div><div class="pe-serp__t">' + A.esc(w.seoTitle || w.name || 'Page title') + '</div><div class="pe-serp__d">' + A.esc(w.seoDesc || 'Search description appears here.') + '</div></div>'; }
  function cnt(id, max) { var n = (w[id] || '').length; return '<span class="pe-cnt' + (n > max ? ' over' : '') + '" id="' + id + 'Cnt">' + n + ' / ' + max + '</span>'; }
  function page() {
    var h = '<div class="pe-bar" id="peBar"><div class="pe-bar__t"><a class="pe-back" href="#products"><i class="fa-solid fa-arrow-left"></i> Products</a><h1>' + (isNew ? 'New product' : A.esc(p0.name)) + '</h1></div>' +
      '<div class="pe-bar__s" id="peDirty" role="status" aria-live="polite"></div><div class="pe-bar__a"><button class="kh-btn kh-btn--outline" id="peDiscard">Discard</button><button class="kh-btn kh-btn--outline" id="peDraft">Save as draft</button><button class="kh-btn kh-btn--primary" id="peSave">Save</button></div></div>' +
      '<div class="pe-errs" id="peErrs" role="alert" tabindex="-1" hidden></div><div class="pe-grid"><div class="pe-main">';
    h += '<section class="ad-card"><div class="ad-card__h"><h2>Basics</h2><div class="pe-tabs" role="tablist" aria-label="Language"><button role="tab" data-lang="en" aria-selected="true" type="button">English</button><button role="tab" data-lang="ml" aria-selected="false" type="button">മലയാളം</button></div></div><div class="ad-card__b">' +
      '<div data-pane="en">' + fld('fName', 'Product name', '<input id="fName" class="form-control" maxlength="90" autocomplete="off" value="' + A.esc(w.name) + '" aria-describedby="fNameErr">') + fld('fDesc', 'Description', '<textarea id="fDesc" class="form-control" rows="4">' + A.esc(w.desc) + '</textarea>') + '</div>' +
      '<div data-pane="ml" hidden>' + fld('fNameMl', 'Product name in Malayalam', '<input id="fNameMl" class="form-control" lang="ml" value="' + A.esc(w.nameMl) + '">', 'Optional. Needs review by a native speaker before publishing.') + fld('fDescMl', 'Description in Malayalam', '<textarea id="fDescMl" class="form-control" lang="ml" rows="4">' + A.esc(w.descMl) + '</textarea>') + '</div>' +
      fld('fSlug', 'URL slug', '<div class="input-group"><span class="input-group-text">/product/</span><input id="fSlug" class="form-control" value="' + A.esc(w.slug) + '"></div>', 'Generated from the name until you edit it.') +
      '<div class="row g-3"><div class="col-sm-6">' + fld('fCat', 'Category', '<select id="fCat" class="form-select"><option value="">Choose a category</option>' + Object.keys(CN).map(function (k) { return '<option value="' + k + '"' + (w.cat === k ? ' selected' : '') + '>' + CN[k] + '</option>'; }).join('') + '</select>') + '</div><div class="col-sm-6">' + fld('fSub', 'Subcategory', '<select id="fSub" class="form-select"></select>') + '</div></div>' +
      '<fieldset class="ad-field"><legend class="form-label">Collections</legend><div class="pe-chips" id="peColl">' + COLL.map(function (c, i) { return '<label class="pe-chip"><input type="checkbox" value="' + c + '"' + (w.collections.indexOf(c) > -1 ? ' checked' : '') + '><span>' + c + '</span></label>'; }).join('') + '</div></fieldset></div></section>';
    h += '<section class="ad-card"><div class="ad-card__h"><h2>Pricing</h2></div><div class="ad-card__b"><div class="row g-3"><div class="col-sm-6">' + fld('fPrice', 'Price (₹)', '<div class="input-group"><span class="input-group-text">₹</span><input id="fPrice" class="form-control" inputmode="numeric" value="' + A.esc(w.price) + '"></div>', '<span id="peNote"></span>') + '</div><div class="col-sm-6">' + fld('fCompare', 'Compare-at price (₹)', '<div class="input-group"><span class="input-group-text">₹</span><input id="fCompare" class="form-control" inputmode="numeric" value="' + A.esc(w.compare) + '"></div>', 'Optional. Shown struck through. Must be higher than the price.') + '</div></div>' +
      fld('fTag', 'Label on product card', '<select id="fTag" class="form-select"><option value="">None</option><option value="New"' + (w.tag === 'New' ? ' selected' : '') + '>New</option></select>') + '</div></section>';
    h += '<section class="ad-card"><div class="ad-card__h"><h2>Images and video</h2><span class="pe-cnt" id="peImgN"></span></div><div class="ad-card__b"><div class="pe-drop" id="peDrop" tabindex="0" role="button"><i class="fa-regular fa-image"></i><b>Drop images here or choose files</b><span>JPG, PNG or WebP, up to 5 MB each, 8 images. In the live system images are processed to WebP and AVIF.</span><input id="peFile" type="file" accept="image/*" multiple hidden></div><div class="pe-err" id="peImgErr" role="alert"></div><div id="peImgs">' + images() + '</div>' +
      fld('fVideo', 'Product video link', '<input id="fVideo" class="form-control" type="url" placeholder="https://" value="' + A.esc(w.video) + '">', 'Optional. A link to a hosted video. It must start with https://.') + '</div></section>';
    h += '<section class="ad-card"><div class="ad-card__h"><h2>Fabric and care</h2></div><div class="ad-card__b">' + fld('fFabric', 'Fabric', '<textarea id="fFabric" class="form-control" rows="2">' + A.esc(w.fabric) + '</textarea>') + fld('fCare', 'Care', '<textarea id="fCare" class="form-control" rows="2">' + A.esc(w.care) + '</textarea>') + '</div></section>';
    h += '<section class="ad-card"><div class="ad-card__h"><h2>Search listing</h2></div><div class="ad-card__b">' + fld('seoTitle', 'Page title ' + cnt('seoTitle', 60), '<input id="fSeoTitle" class="form-control" value="' + A.esc(w.seoTitle) + '">').replace('for="seoTitle"', 'for="fSeoTitle"') + fld('seoDesc', 'Description ' + cnt('seoDesc', 160), '<textarea id="fSeoDesc" class="form-control" rows="3">' + A.esc(w.seoDesc) + '</textarea>').replace('for="seoDesc"', 'for="fSeoDesc"') + '<div id="peSerp">' + seoPrev() + '</div></div></section>';
    h += '</div><aside class="pe-side"><section class="ad-card"><div class="ad-card__h"><h2>Visibility</h2></div><div class="ad-card__b">' + fld('fStatus', 'Status', '<select id="fStatus" class="form-select"><option value="draft">Draft (hidden)</option><option value="published">Published (visible)</option><option value="archived">Archived (hidden)</option></select>', 'Publishing needs a name, category, price and at least one image.') + fld('fChart', 'Size chart', '<select id="fChart" class="form-select">' + CHARTS.map(function (c) { return '<option' + (w.sizeChart === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>') + '</div></section>' +
      '<section class="ad-card"><div class="ad-card__h"><h2>Card preview</h2></div><div class="ad-card__b" id="pePv">' + previewCard() + '</div></section>' +
      '<section class="ad-card"><div class="ad-card__h"><h2>Variations</h2></div><div class="ad-card__b">' + (isNew ? '<p class="pe-mute">Save this product first. Colours, sizes and stock are managed after the product exists.</p><button class="kh-btn kh-btn--outline kh-btn--block" disabled aria-disabled="true">Manage variations</button>' : '<p class="pe-mute" id="peVarSum"></p><a class="kh-btn kh-btn--outline kh-btn--block" href="#variations-' + p0.id + '">Manage variations</a>') + '</div></section></aside></div>';
    return h;
  }
  function setDirty(d) { dirty = d; $('#peDirty').html(d ? '<span class="dot"></span> Unsaved changes' : '<i class="fa-solid fa-check"></i> ' + (isNew ? 'Not saved yet' : 'All changes saved')).toggleClass('is-dirty', d); }
  function subs() { var l = SUB[w.cat] || []; $('#fSub').html(l.length ? l.map(function (s) { return '<option' + (w.sub === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') : '<option value="">Choose a category first</option>').prop('disabled', !l.length); if (l.length && l.indexOf(w.sub) < 0) w.sub = l[0]; }
  function note() { var n = parseInt(w.price, 10); $('#peNote').text(n > 0 && /^\d+$/.test(w.price) ? 'Stored as ' + (n * 100).toLocaleString('en-IN') + ' paise (integer, no rounding errors).' : 'Whole rupees only.'); }
  function live() { $('#pePv').html(previewCard()); $('#peSerp').html(seoPrev()); $('#seoTitleCnt').replaceWith(cnt('seoTitle', 60)); $('#seoDescCnt').replaceWith(cnt('seoDesc', 160)); $('#peImgN').text(w.images.length + ' / 8'); note(); }
  function clearErr(id) { $('#' + id).removeClass('is-invalid'); $('#' + id + 'Err').text(''); }
  function validate(mode) {
    var e = [], st = mode === 'draft' ? 'draft' : w.status, pr = w.price === '' ? NaN : (/^\d+$/.test(w.price) ? parseInt(w.price, 10) : NaN), cp = w.compare === '' ? null : (/^\d+$/.test(w.compare) ? parseInt(w.compare, 10) : NaN);
    if (!$.trim(w.name)) e.push(['fName', 'Enter a product name.']);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.slug)) e.push(['fSlug', 'Use lowercase letters, numbers and single hyphens in the URL slug.']);
    else if (store().products.some(function (p) { return p.slug === w.slug && (!p0 || p.id !== p0.id); })) e.push(['fSlug', 'Another product already uses this slug.']);
    if (!w.cat) e.push(['fCat', 'Choose a category.']);
    if (!(pr > 0)) e.push(['fPrice', 'Enter a price above ₹0, in whole rupees.']);
    if (cp !== null && (isNaN(cp) || (pr > 0 && cp <= pr))) e.push(['fCompare', 'Compare-at price must be a whole number higher than the price.']);
    if (w.video && !/^https:\/\/[^\s]+\.[^\s]+$/.test(w.video)) e.push(['fVideo', 'Enter a link that starts with https://.']);
    if (st === 'published' && !w.images.length) e.push(['peFile', 'Add at least one image to publish. You can save as a draft without one.']);
    return e;
  }
  function showErrs(e) {
    $('.pe-err').text(''); $('.is-invalid').removeClass('is-invalid');
    if (!e.length) { $('#peErrs').prop('hidden', true).empty(); return; }
    e.forEach(function (x) { var id = x[0] === 'peFile' ? 'peImg' : x[0]; $('#' + id + 'Err').text(x[1]); $('#' + x[0]).addClass('is-invalid').attr('aria-invalid', 'true'); });
    $('#peErrs').prop('hidden', false).html('<b>Fix ' + e.length + (e.length === 1 ? ' problem' : ' problems') + ' before saving</b><ul>' + e.map(function (x) { return '<li><a href="#" data-focus="' + x[0] + '">' + x[1] + '</a></li>'; }).join('') + '</ul>');
    $('#peErrs').trigger('focus'); window.scrollTo({ top: 0 });
  }
  function save(mode) {
    var e = validate(mode); errs = e; showErrs(e); if (e.length) return;
    var st = mode === 'draft' ? 'draft' : w.status, p;
    if (isNew) { var n = ++store().seq; p = { id: 'p' + n, cat: w.cat, type: TYPE[w.cat], bg: '#ECDDD9', colors: [['Wine', '#65090F']], sizes: ['S', 'M', 'L'], stock: { 0: { S: 0, M: 0, L: 0 } }, sku: 'KH-' + w.cat.slice(0, 3).toUpperCase() + '-' + (100 + n), sold30: 0, oos: [] }; store().products.unshift(p); } else p = p0;
    $.extend(p, { name: $.trim(w.name), nameMl: w.nameMl, desc: w.desc, descMl: w.descMl, slug: w.slug, cat: w.cat, sub: w.sub, collections: w.collections.slice(), price: parseInt(w.price, 10), compare: w.compare === '' ? 0 : parseInt(w.compare, 10), tag: w.tag, status: st, sizeChart: w.sizeChart, fabric: w.fabric, care: w.care, seoTitle: w.seoTitle, seoDesc: w.seoDesc, video: w.video, images: w.images.map(function (x) { return $.extend({}, x); }), updated: new Date(D.today) });
    if (!isNew) p.type = p.type || TYPE[p.cat]; w.status = st; $('#fStatus').val(st);
    A.toast(isNew ? 'Product created as ' + st : (st === 'published' ? 'Product saved and published' : 'Product saved as ' + st));
    if (isNew) { dirty = false; location.hash = 'productedit-' + p.id; } else { p0 = p; setDirty(false); }
  }
  function addFiles(files) {
    var left = 8 - w.images.length, msg = [];
    Array.prototype.slice.call(files).forEach(function (f) {
      if (!/^image\//.test(f.type)) { msg.push(f.name + ' is not an image.'); return; } if (f.size > 5 * 1048576) { msg.push(f.name + ' is larger than 5 MB.'); return; }
      if (left <= 0) { msg.push('You can add up to 8 images.'); return; } left--;
      var rd = new FileReader(); rd.onload = function () { w.images.push({ src: rd.result, alt: f.name.replace(/\.[^.]+$/, '') }); $('#peImgs').html(images()); live(); setDirty(true); }; rd.readAsDataURL(f);
    });
    $('#peImgErr').text(msg.filter(function (m, i, a) { return a.indexOf(m) === i; }).join(' '));
  }
  KHV.register('productedit', {
    render: function ($root, param) {
      $r = $root; isNew = param === 'new'; p0 = isNew ? null : find(param);
      if (!isNew && !p0) { $r.html('<div class="ad-card"><div class="ad-empty"><i class="fa-regular fa-face-frown" style="font-size:1.6rem"></i><h3>Product not found</h3><p>It may have been deleted. Go back to the product list.</p><a class="kh-btn kh-btn--primary" href="#products">Back to products</a></div></div>'); return; }
      w = isNew ? fresh() : toWork(p0); dirty = false; lang = 'en'; $r.html(page()); $('#fStatus').val(w.status); subs(); live(); setDirty(false);
      if (!isNew) { var m = 0, o = 0, cells = 0; for (var c in p0.stock) for (var s in p0.stock[c]) { cells++; m += p0.stock[c][s]; if (!p0.stock[c][s]) o++; } $('#peVarSum').text(cells + ' variants, ' + m + ' units' + (o ? ', ' + o + ' out of stock' : '') + '.'); }
      var map = { fName: 'name', fNameMl: 'nameMl', fDesc: 'desc', fDescMl: 'descMl', fPrice: 'price', fCompare: 'compare', fFabric: 'fabric', fCare: 'care', fSeoTitle: 'seoTitle', fSeoDesc: 'seoDesc', fVideo: 'video', fSlug: 'slug' };
      $r.on('input.view', 'input.form-control,textarea.form-control', function () {
        var k = map[this.id]; if (!k) return; w[k] = this.value; clearErr(this.id); setDirty(true);
        if (k === 'name' && !w.slugEdited) { w.slug = slugify(w.name); $('#fSlug').val(w.slug); }
        if (k === 'slug') w.slugEdited = true; live();
      });
      $r.on('change.view', '#fCat', function () { w.cat = this.value; w.sub = (SUB[w.cat] || [''])[0]; clearErr('fCat'); subs(); setDirty(true); live(); });
      $r.on('change.view', '#fSub', function () { w.sub = this.value; setDirty(true); }).on('change.view', '#fTag', function () { w.tag = this.value; setDirty(true); live(); }).on('change.view', '#fStatus', function () { w.status = this.value; setDirty(true); }).on('change.view', '#fChart', function () { w.sizeChart = this.value; setDirty(true); });
      $r.on('change.view', '#peColl input', function () { w.collections = $('#peColl input:checked').map(function () { return this.value; }).get(); setDirty(true); });
      $r.on('click.view', '[data-lang]', function () { lang = $(this).data('lang'); $('[data-lang]').attr('aria-selected', 'false'); $(this).attr('aria-selected', 'true'); $('[data-pane]').each(function () { $(this).prop('hidden', $(this).data('pane') !== lang); }); });
      $r.on('click.view', '#peDrop', function (e) { if (e.target.id !== 'peFile') $('#peFile').trigger('click'); }).on('keydown.view', '#peDrop', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#peFile').trigger('click'); } });
      $r.on('change.view', '#peFile', function () { addFiles(this.files); this.value = ''; });
      $r.on('dragover.view dragenter.view', '#peDrop', function (e) { e.preventDefault(); $(this).addClass('is-over'); }).on('dragleave.view drop.view', '#peDrop', function (e) { e.preventDefault(); $(this).removeClass('is-over'); if (e.type === 'drop') addFiles(e.originalEvent.dataTransfer.files); });
      $r.on('input.view', '.pe-alt', function () { w.images[$(this).closest('.pe-img').data('i')].alt = this.value; setDirty(true); });
      $r.on('click.view', '[data-img]', function () {
        var i = $(this).closest('.pe-img').data('i'), a = $(this).data('img'), L = w.images, t;
        if (a === 'del') L.splice(i, 1); else if (a === 'cover') { t = L.splice(i, 1)[0]; L.unshift(t); } else { var j = a === 'left' ? i - 1 : i + 1; t = L[i]; L[i] = L[j]; L[j] = t; }
        $('#peImgs').html(images()); live(); setDirty(true); if (a === 'del') A.toast('Image removed', 'fa-trash');
      });
      $r.on('click.view', '#peSave', function () { save('save'); }).on('click.view', '#peDraft', function () { save('draft'); });
      $r.on('click.view', '#peDiscard', function () { if (isNew) { location.hash = 'products'; return; } w = toWork(p0); $r.html(page()); $('#fStatus').val(w.status); subs(); live(); setDirty(false); A.toast('Changes discarded', 'fa-rotate-left'); });
      $r.on('click.view', '[data-focus]', function (e) { e.preventDefault(); var el = document.getElementById($(this).data('focus')); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); } });
    }
  });
})(jQuery);
