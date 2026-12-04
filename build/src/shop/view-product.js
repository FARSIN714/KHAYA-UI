/* Shop view: PRODUCT DETAILS (route #product-pN). Demonstration data and placeholder illustrations only. */
(function ($) {
  'use strict';
  var KHX = window.KHX = window.KHX || {}; KHX.recent = KHX.recent || ['p2', 'p7'];
  var S = KHS.st, INR = KHS.INR, esc = function (s) { return $('<i>').text(s).html(); };
  var p, ci, size, qty, $root;
  var CHART = { XS: [80, 62, 86], S: [84, 66, 90], M: [88, 70, 94], L: [93, 75, 99], XL: [98, 80, 104] };
  function left(pr, c, s) { if (pr.oos.indexOf(s) > -1) return 0; var n = (pr.id.charCodeAt(1) + c * 3 + s.charCodeAt(0)) % 9; return n < 4 ? n + 1 : n + 6; }

  /* ----- illustrated placeholder slides (front, other colour, detail crop, flat lay, video) ----- */
  function stroke(bg) { return KH.lum(bg) > .5 ? 'rgba(36,32,32,.8)' : 'rgba(250,247,242,.85)'; }
  function lbl(bg, t) { return '<text x="12" y="488" font-family="DM Sans,sans-serif" font-size="10" fill="' + (KH.lum(bg) > .5 ? 'rgba(36,32,32,.55)' : 'rgba(250,247,242,.6)') + '">' + t + '</text>'; }
  function svg(vb, inner, name) { return '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(name) + '">' + inner + '</svg>'; }
  function slide(i, c, lab) {
    var fill = p.colors[c][1], bg = p.bg, seed = +p.id.slice(1), name = p.name + ', ' + p.colors[c][0], L = lab === false ? '' : null;
    if (i === 0) return KH.art(p.type, fill, bg, seed, 'Placeholder illustration: ' + name + ', front', lab);
    if (i === 1) { var c2 = (c + 1) % p.colors.length; return KH.art(p.type, p.colors[c2][1], bg, seed + 3, 'Placeholder illustration: ' + p.name + ', ' + p.colors[c2][0], lab); }
    if (i === 2) return svg('105 62 190 238', '<rect x="0" y="0" width="400" height="500" fill="' + bg + '"/>' + KH.folds(bg, seed) + '<g transform="translate(200,40)">' + KH.hung(p.type, fill, stroke(bg)) + '</g>', 'Placeholder illustration: ' + name + ', neckline and shoulder detail');
    if (i === 3) { var fb = '#F1EBE2'; return svg('0 0 400 500', '<rect width="400" height="500" fill="' + fb + '"/>' + KH.folds(fb, seed + 5) + '<g transform="translate(0,-10) rotate(-4 200 280)">' + KH.garment(p.type, fill) + '</g>' + (L === '' ? '' : lbl(fb, 'Photography placeholder · demo')), 'Placeholder illustration: ' + name + ', flat lay'); }
    return svg('0 0 400 500', '<rect width="400" height="500" fill="#430609"/>' + KH.folds('#430609', seed + 8) + '<circle cx="200" cy="250" r="38" fill="none" stroke="#FAF7F2" stroke-width="2"/><path d="M190 232 L222 250 L190 268Z" fill="#FAF7F2"/>' + (L === '' ? '' : '<text x="200" y="320" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="12" fill="rgba(250,247,242,.75)">Product video placeholder</text>'), 'Product video placeholder');
  }
  var NS = 5, cur = 0;
  function gallery() {
    var sl = '', th = '', dots = '';
    for (var i = 0; i < NS; i++) {
      sl += '<div class="pd-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + NS + '" data-i="' + i + '">' + slide(i, ci) + '</div>';
      th += '<button class="pd-th" data-th="' + i + '" aria-label="Show view ' + (i + 1) + '" aria-current="' + (i === cur) + '">' + slide(i, ci, false) + '</button>';
      dots += '<button class="pd-dot" data-th="' + i + '" aria-label="Go to view ' + (i + 1) + '" aria-current="' + (i === cur) + '"></button>';
    }
    return '<div class="pd-gal"><div class="pd-ths" role="group" aria-label="Product views">' + th + '</div><div class="pd-main"><div class="pd-strip" id="pdStrip" tabindex="0" role="region" aria-roledescription="carousel" aria-label="' + esc(p.name) + ' photos">' + sl + '</div>' +
      '<button class="pd-arr pd-arr--l" data-arr="-1" aria-label="Previous view"><i class="fa-solid fa-arrow-left"></i></button><button class="pd-arr pd-arr--r" data-arr="1" aria-label="Next view"><i class="fa-solid fa-arrow-right"></i></button>' +
      '<span class="pd-count" id="pdCount" aria-hidden="true">1 / ' + NS + '</span></div><div class="pd-dots" role="group" aria-label="Choose view">' + dots + '</div></div>';
  }
  function go(i) { i = Math.max(0, Math.min(NS - 1, i)); var s = document.getElementById('pdStrip'); if (!s) return; s.scrollTo({ left: i * s.clientWidth, behavior: KH.REDUCED ? 'auto' : 'smooth' }); mark(i); }
  function mark(i) { cur = i; $('.pd-th,.pd-dot').attr('aria-current', 'false'); $('.pd-th[data-th=' + i + '],.pd-dot[data-th=' + i + ']').attr('aria-current', 'true'); $('#pdCount').text((i + 1) + ' / ' + NS); }

  /* ----- info column ----- */
  function sizes() {
    return p.sizes.map(function (s) { var out = left(p, ci, s) === 0; return '<button class="kh-size" data-size="' + s + '" aria-pressed="' + (size === s) + '"' + (out ? ' disabled title="Sold out"' : '') + '>' + s + '</button>'; }).join('');
  }
  function stockNote() { if (!size) return ''; var n = left(p, ci, size); return n <= 3 ? '<span class="pd-low"><i class="fa-solid fa-circle-exclamation"></i> Only ' + n + ' left in ' + size + ' (demo stock)</span>' : '<span class="pd-ok"><i class="fa-solid fa-check"></i> In stock in ' + size + '</span>'; }
  function info() {
    var sw = p.colors.map(function (c, i) { return '<button class="kh-sw kh-sw--lg" style="--c:' + c[1] + '" data-ci="' + i + '" aria-pressed="' + (i === ci) + '" aria-label="' + c[0] + '"></button>'; }).join('');
    var w = !!S.wish[p.id];
    return '<div class="pd-info">' + (p.tag ? '<span class="kh-tag kh-tag--dark">' + p.tag + '</span>' : '') +
      '<h1 class="pd-name">' + p.name + '</h1><div class="pd-price">' + INR(p.price) + '</div>' +
      '<a class="pd-rate" href="#pdReviews" data-jump="pdReviews" aria-label="Rated 4.6 out of 5 from 28 demo reviews"><span class="pd-stars" aria-hidden="true">' + '<i class="fa-solid fa-star"></i>'.repeat(5) + '</span> 4.6 <span>(28 demo reviews)</span></a>' +
      '<div class="kh-label"><span id="pdColL">Colour: ' + p.colors[ci][0] + '</span></div><div class="kh-swatches" role="group" aria-labelledby="pdColL">' + sw + '</div>' +
      '<div class="kh-label"><span>Size</span><a href="#" class="kh-link" id="pdGuide" style="font-size:.82rem;font-weight:500">Size guide</a></div><div class="kh-sizes" id="pdSizes" role="group" aria-label="Size">' + sizes() + '</div>' +
      '<div class="pd-stock" id="pdStock" aria-live="polite">' + stockNote() + '</div><div class="kh-err" id="pdErr" role="alert"></div>' +
      '<div class="pd-buy"><div class="kh-step" role="group" aria-label="Quantity"><button data-q="-1" aria-label="Decrease quantity">−</button><output id="pdQty" aria-live="polite">' + qty + '</output><button data-q="1" aria-label="Increase quantity">+</button></div>' +
      '<button class="kh-btn kh-btn--primary" id="pdAdd" style="flex:1">Add to bag</button>' +
      '<button class="pd-heart" id="pdHeart" aria-pressed="' + w + '" aria-label="Save to wishlist"><i class="fa-regular fa-heart"></i><i class="fa-solid fa-heart"></i></button></div>' +
      '<button class="kh-btn kh-btn--wa kh-btn--block" id="pdWa" style="margin-top:.6rem"><i class="fa-brands fa-whatsapp"></i> Order this on WhatsApp</button>' +
      '<p class="kh-fine" style="margin:.6rem 0 0">Opening WhatsApp does not confirm an order. KHAYA confirms stock, delivery and payment with you.</p>' +
      '<div class="pd-acc">' +
      '<details name="pdacc" open><summary>Details and fabric</summary><p>' + p.name + ' in ' + p.colors[ci][0].toLowerCase() + '. Fabric, fit and model measurements are added to each product page with the real photography. <em>Demo copy.</em></p></details>' +
      '<details name="pdacc"><summary>Care</summary><p>Follow the care label sewn into the garment. Detailed washing guidance is added per product.</p></details>' +
      '<details name="pdacc"><summary>Delivery and payment</summary><p>Delivery charges and timing are confirmed by KHAYA on WhatsApp. Pay by UPI, bank transfer or Cash on Delivery. Cash on Delivery availability depends on your pincode.</p></details>' +
      '<details name="pdacc"><summary>Returns</summary><p>Raise a return request from your account. KHAYA confirms eligibility and next steps on WhatsApp.</p></details></div></div>';
  }
  function reviews() {
    var bars = [[5, 19], [4, 6], [3, 2], [2, 1], [1, 0]].map(function (r) { return '<div class="pd-bar"><span>' + r[0] + '</span><i style="--w:' + Math.round(r[1] / 28 * 100) + '%"></i><span>' + r[1] + '</span></div>'; }).join('');
    var rv = [['Riya K.', 'Size M', 'True to size. The drape is lovely and it travelled well.'], ['Sana P.', 'Size S', 'Colour matches the photos. I sized up for a relaxed fit.'], ['Divya N.', 'Size L', 'Good for work and dinners. The team on WhatsApp helped me pick the size.']];
    return '<section class="pd-sec" id="pdReviews" aria-labelledby="rvH"><h2 id="rvH">Reviews <small>demo reviews, fictional customers</small></h2><div class="pd-rv"><div class="pd-sumry"><b>4.6</b><span class="pd-stars" aria-hidden="true">' + '<i class="fa-solid fa-star"></i>'.repeat(5) + '</span><span>28 reviews</span></div><div class="pd-bars" aria-label="Rating breakdown">' + bars + '</div>' +
      '<ul class="pd-list">' + rv.map(function (r) { return '<li><div><b>' + r[0] + '</b> <span>' + r[1] + ' · Verified buyer (demo)</span></div><p>' + r[2] + '</p></li>'; }).join('') + '</ul></div></section>';
  }
  function rail(title, ids, id) { return '<section class="pd-sec" aria-labelledby="' + id + '"><h2 id="' + id + '">' + title + '</h2><div class="kh-rail" tabindex="0" aria-label="' + title + '">' + ids.map(function (i) { return KHS.cardHTML(KHS.byId(i)); }).join('') + '</div></section>'; }
  function sizeModal() {
    $('#pdSizeModal').remove();
    $('body').append('<div class="modal fade" id="pdSizeModal" tabindex="-1" aria-labelledby="sgT" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down"><div class="modal-content"><div class="modal-header"><h2 class="modal-title" id="sgT">Size guide</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><div class="pd-unit" role="group" aria-label="Units"><button class="kh-chip" data-u="cm" aria-pressed="true">cm</button><button class="kh-chip" data-u="in" aria-pressed="false">inches</button></div><div style="overflow-x:auto"><table class="pd-sg" id="pdSg"></table></div><p class="kh-fine">Demo measurements. Real size charts are managed per product in the admin.</p><h3 class="pd-sgh">How to measure</h3><ol class="pd-how"><li><b>Bust.</b> Measure around the fullest part, keeping the tape level.</li><li><b>Waist.</b> Measure around the narrowest part of your torso.</li><li><b>Hip.</b> Measure around the fullest part of your hips.</li></ol></div></div></div></div>');
    fillSg('cm');
  }
  function fillSg(u) { var f = u === 'cm' ? function (n) { return n; } : function (n) { return (n / 2.54).toFixed(1); }; $('#pdSg').html('<thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th></tr></thead><tbody>' + p.sizes.map(function (s) { var c = CHART[s]; return '<tr' + (s === size ? ' class="is-on"' : '') + '><th>' + s + '</th><td>' + f(c[0]) + '</td><td>' + f(c[1]) + '</td><td>' + f(c[2]) + '</td></tr>'; }).join('') + '</tbody>'); $('#pdSizeModal [data-u]').attr('aria-pressed', 'false').filter('[data-u=' + u + ']').attr('aria-pressed', 'true'); }

  function bagAdd() {
    if (!size) { $('#pdErr').text('Choose a size to continue.'); $('#pdSizes').addClass('is-shake'); setTimeout(function () { $('#pdSizes').removeClass('is-shake'); }, 500); var el = document.getElementById('pdSizes'); if (el) el.scrollIntoView({ block: 'center', behavior: KH.REDUCED ? 'auto' : 'smooth' }); return false; }
    var ex = S.bag.filter(function (l) { return l.id === p.id && l.ci === ci && l.size === size; })[0];
    if (ex) ex.qty = Math.min(5, ex.qty + qty); else S.bag.push({ id: p.id, ci: ci, size: size, qty: qty });
    KHS.syncBag(); return true;
  }
  function bar() {
    return '<div class="pd-bar-m" id="pdBarM"><div><b>' + INR(p.price) + '</b><span id="pdBarS">' + (size ? 'Size ' + size : 'Choose a size') + '</span></div><button class="kh-btn kh-btn--primary" id="pdAddM">Add to bag</button></div>';
  }
  KHV.register('product', {
    render: function ($r, param) {
      $root = $r; p = KHS.byId(param);
      if (!p) { $r.html('<div class="wrap pd"><div class="pd-nf"><h1>We couldn’t find that style</h1><p>It may have been removed or the link is wrong.</p><a class="kh-btn kh-btn--primary" href="#shop">Back to the shop</a></div></div>'); return; }
      ci = 0; size = null; qty = 1; cur = 0; sizeModal();
      var cat = KHS.CATS.filter(function (c) { return c.id === p.cat; })[0];
      var look = KHS.P.filter(function (q) { return q.cat !== p.cat; }).slice(0, 4).map(function (q) { return q.id; });
      var rec = KHX.recent.filter(function (i) { return i !== p.id; }).slice(0, 4);
      $r.html('<div class="wrap pd"><nav class="sh-crumbs" aria-label="Breadcrumb"><a href="#shop">Shop</a><a href="#category-' + p.cat + '" style="margin-left:0"><span style="display:contents"></span>' + cat.name + '</a><span aria-current="page">' + p.name + '</span></nav>' +
        '<div class="pd-top">' + '<div id="pdGalW">' + gallery() + '</div><div id="pdInfoW">' + info() + '</div></div>' + reviews() + rail('Complete the look', look, 'ctlH') + (rec.length ? rail('Recently viewed', rec, 'rvwH') : '') + '</div>' + bar());
      KHX.recent = [p.id].concat(KHX.recent.filter(function (i) { return i !== p.id; })).slice(0, 6);
      var raf; $r.on('scroll.view', '#pdStrip', function () { }); document.getElementById('pdStrip').addEventListener('scroll', function () { cancelAnimationFrame(raf); var s = this; raf = requestAnimationFrame(function () { var i = Math.round(s.scrollLeft / s.clientWidth); if (i !== cur) mark(i); }); }, { passive: true });
      $r.on('keydown.view', '#pdStrip', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
      $r.on('click.view', '[data-th]', function () { go(+$(this).data('th')); });
      $r.on('click.view', '[data-arr]', function () { go(cur + (+$(this).data('arr'))); });
      $r.on('click.view', '.pd-info .kh-sw', function () {
        ci = +$(this).data('ci'); $('.pd-info .kh-sw').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); $('#pdColL').text('Colour: ' + p.colors[ci][0]);
        if (size && left(p, ci, size) === 0) { size = null; $('#pdBarS').text('Choose a size'); }
        $('#pdSizes').html(sizes()); $('#pdStock').html(stockNote());
        for (var i = 0; i < NS; i++) { $('.pd-slide[data-i=' + i + ']').html(slide(i, ci)); $('.pd-th[data-th=' + i + ']').html(slide(i, ci, false)); }
        KHS.sway($('.pd-slide[data-i=0] .hang')[0], 3);
      });
      $r.on('click.view', '#pdSizes .kh-size', function () { size = $(this).data('size'); $('#pdSizes .kh-size').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); $('#pdErr').text(''); $('#pdStock').html(stockNote()); $('#pdBarS').text('Size ' + size); });
      $r.on('click.view', '[data-q]', function () { qty = Math.max(1, Math.min(5, qty + (+$(this).data('q')))); $('#pdQty').text(qty); });
      $r.on('click.view', '#pdHeart', function () { var on = $(this).attr('aria-pressed') !== 'true'; $(this).attr('aria-pressed', on); if (on) S.wish[p.id] = 1; else delete S.wish[p.id]; KHS.setCount('#wishCount, .js-wish-count', Object.keys(S.wish).length); KHS.toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist', on ? 'fa-heart' : 'fa-heart-crack'); });
      $r.on('click.view', '#pdAdd,#pdAddM', function () { if (bagAdd()) { KHS.toast('Added to your bag'); KHS.openPanel('bagPanel'); KHS.renderBag(); } });
      $r.on('click.view', '#pdWa', function () { if (bagAdd()) { KHS.renderBag(); $('#toReview').trigger('click'); } });
      $r.on('click.view', '[data-jump]', function (e) { e.preventDefault(); var el = document.getElementById($(this).data('jump')); if (el) el.scrollIntoView({ behavior: KH.REDUCED ? 'auto' : 'smooth' }); });
      $r.on('click.view', '#pdGuide', function (e) { e.preventDefault(); fillSg('cm'); bootstrap.Modal.getOrCreateInstance(document.getElementById('pdSizeModal')).show(); });
      $(document).off('click.pdu').on('click.pdu', '#pdSizeModal [data-u]', function () { fillSg($(this).data('u')); });
      $(document).one('khv:route.pdclean', function () { var m = document.getElementById('pdSizeModal'); if (m) { var inst = bootstrap.Modal.getInstance(m); if (inst) inst.dispose(); $('.modal-backdrop').remove(); $('body').removeClass('modal-open').css({ overflow: '', paddingRight: '' }); $(m).remove(); } });
    }
  });
})(jQuery);
