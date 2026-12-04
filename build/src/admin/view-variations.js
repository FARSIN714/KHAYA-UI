/* Admin view: Variation management (#variations-<productId>). Edits a working copy; Save writes to the in-memory store only. DEMONSTRATION DATA. */
(function ($) {
  'use strict';
  var ALL = ['XS', 'S', 'M', 'L', 'XL', 'XXL'], W, P0, dirty, $r;
  function store() { return ADM.f3 ? ADM.f3.products : ADM.data.products; }
  function clone(p) { var s = {}; for (var c in p.stock) s[c] = $.extend({}, p.stock[c]); return { colors: p.colors.map(function (x) { return x.slice(); }), sizes: p.sizes.slice(), stock: s, sku: p.sku, price: p.price, over: $.extend(true, {}, p.over || {}) }; }
  function n(ci, s) { return (W.stock[ci] && W.stock[ci][s]) || 0; }
  function skuOf(ci, s) { var o = W.over[ci + '_' + s]; return (o && o.sku) || (W.sku + '-' + W.colors[ci][0].slice(0, 3).toUpperCase() + '-' + s); }
  function setDirty(d) { dirty = d; $('#vrDirty').html(d ? '<span class="dot"></span>Unsaved changes' : '<i class="fa-solid fa-check"></i> All changes saved'); $('#vrSave').prop('disabled', !d); }
  function stats() {
    var v = 0, u = 0, o = 0, low = 0; W.colors.forEach(function (c, ci) { W.sizes.forEach(function (s) { v++; var x = n(ci, s); u += x; if (x === 0) o++; else if (x <= 3) low++; }); });
    $('#vrSum').html([['Variants', v], ['Total units', u], ['Out of stock', o], ['Low stock (3 or fewer)', low]].map(function (k) { return '<div class="ad-kpi"><span>' + k[0] + '</span><b>' + k[1] + '</b></div>'; }).join(''));
  }
  function cls(x) { return x === 0 ? 'out' : (x <= 3 ? 'low' : ''); }
  function matrix() {
    var h = '<div class="ad-tablewrap"><table class="vr-mx"><caption class="visually-hidden">Stock by colour and size</caption><thead><tr><th scope="col">Colour</th>' + W.sizes.map(function (s) { return '<th scope="col">' + s + '<br><button class="kh-link" style="background:none;border:0;font-size:.72rem;cursor:pointer" data-colrm="' + s + '" aria-label="Remove size ' + s + '">remove</button></th>'; }).join('') + '<th scope="col">Total</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr></thead><tbody>';
    W.colors.forEach(function (c, ci) {
      var tot = 0; W.sizes.forEach(function (s) { tot += n(ci, s); });
      h += '<tr data-ci="' + ci + '"><th scope="row"><span class="vr-sw" style="background:' + c[1] + '"></span>' + ADM.esc(c[0]) + '<small class="d-block text-muted" style="margin-left:1.6rem">' + c[1] + '</small></th>' + W.sizes.map(function (s) { var x = n(ci, s); return '<td><input class="vr-in ' + cls(x) + '" inputmode="numeric" data-ci="' + ci + '" data-s="' + s + '" value="' + x + '" aria-label="' + ADM.esc(c[0]) + ' size ' + s + ' stock"></td>'; }).join('') + '<td class="vr-tot">' + tot + '</td><td><div class="vr-row-act"><button data-add="' + ci + '" title="Add units to row" aria-label="Add units to ' + ADM.esc(c[0]) + ' row"><i class="fa-solid fa-plus"></i></button><button data-dup="' + ci + '" title="Duplicate colour" aria-label="Duplicate ' + ADM.esc(c[0]) + '"><i class="fa-regular fa-clone"></i></button><button data-del="' + ci + '" title="Remove colour" aria-label="Remove ' + ADM.esc(c[0]) + '"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>';
    });
    h += '</tbody><tfoot><tr><th scope="row">Total</th>' + W.sizes.map(function (s) { var t = 0; W.colors.forEach(function (c, ci) { t += n(ci, s); }); return '<td class="vr-tot">' + t + '</td>'; }).join('') + '<td></td><td></td></tr></tfoot></table></div>';
    $('#vrMx').html(W.colors.length ? h : '<div class="ad-empty"><h3>No colours yet</h3><p>Add a colour to start entering stock.</p></div>'); stats();
  }
  function details() {
    var rows = ''; W.colors.forEach(function (c, ci) { W.sizes.forEach(function (s) { var o = W.over[ci + '_' + s] || {}; rows += '<tr><td>' + ADM.esc(c[0]) + ' / ' + s + '</td><td><input class="form-control vr-sku" data-k="' + ci + '_' + s + '" value="' + ADM.esc(skuOf(ci, s)) + '" aria-label="SKU for ' + ADM.esc(c[0]) + ' ' + s + '"></td><td><input class="form-control vr-ov" data-k="' + ci + '_' + s + '" inputmode="numeric" placeholder="' + ADM.INR(W.price) + '" value="' + (o.price || '') + '" aria-label="Price override"></td><td><input class="form-control vr-bc" data-k="' + ci + '_' + s + '" value="' + (o.barcode || '') + '" placeholder="Optional" aria-label="Barcode"></td></tr>'; }); });
    $('#vrDet').html('<div class="ad-tablewrap"><table class="ad-table" style="min-width:560px"><thead><tr><th>Variant</th><th>SKU</th><th>Price override (INR)</th><th>Barcode</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
  }
  function validate() {
    var errs = [], seen = {}; $('.vr-in').removeClass('bad'); $('.vr-sku').removeClass('is-invalid');
    $('.vr-in').each(function () { var v = $.trim(this.value); if (!/^\d+$/.test(v)) { $(this).addClass('bad'); errs.push('Stock for ' + W.colors[$(this).data('ci')][0] + ' / ' + $(this).data('s') + ' must be a whole number, 0 or more.'); } });
    W.colors.forEach(function (c, ci) { W.sizes.forEach(function (s) { var k = skuOf(ci, s).toUpperCase(); if (seen[k]) errs.push('SKU ' + k + ' is used twice.'); seen[k] = 1; }); });
    return errs;
  }
  function page(p) {
    return '<div class="ad-head"><div><a class="kh-link" href="#productedit-' + p.id + '"><i class="fa-solid fa-arrow-left"></i> ' + ADM.esc(p.name) + '</a><h1 style="margin-top:.4rem">Variations</h1><p>Colours, sizes and stock for ' + p.sku + '.</p></div></div>' +
      '<div class="vr-bar"><span class="vr-dirty" id="vrDirty" role="status" aria-live="polite"></span><div class="ad-actions"><button class="kh-btn kh-btn--outline" id="vrReset">Discard</button><button class="kh-btn kh-btn--primary" id="vrSave" disabled>Save variations</button></div></div><div id="vrErr"></div><div class="vr-sum" id="vrSum"></div>' +
      '<div class="ad-card"><div class="ad-card__h"><h2>Stock</h2><div class="ad-actions"><button class="kh-btn kh-btn--outline" id="vrAll">Set all stock</button></div></div><div id="vrMx"></div></div>' +
      '<div class="ad-grid ad-g2" style="margin-top:1rem"><section class="ad-card"><div class="ad-card__h"><h2>Add a colour</h2></div><div class="ad-card__b"><div class="row g-2 align-items-end"><div class="col-7"><label class="form-label" for="vcN">Name</label><input class="form-control" id="vcN" placeholder="For example Olive"></div><div class="col-3"><label class="form-label" for="vcH">Colour</label><input class="form-control form-control-color w-100" id="vcH" type="color" value="#8C252D"></div><div class="col-2"><button class="kh-btn kh-btn--primary" id="vcA" style="padding:0;width:100%" aria-label="Add colour"><i class="fa-solid fa-plus"></i></button></div></div><div class="invalid-feedback d-block" id="vcE" role="alert"></div></div></section>' +
      '<section class="ad-card"><div class="ad-card__h"><h2>Sizes</h2></div><div class="ad-card__b"><div class="d-flex flex-wrap gap-2" id="vrSizes"></div><p class="text-muted mt-3 mb-0" style="font-size:.82rem">Remove a size with the link under its heading in the matrix.</p></div></section></div>' +
      '<section class="ad-card" style="margin-top:1rem"><div class="ad-card__h"><h2>SKU, price and barcode</h2></div><div id="vrDet"></div></section>' +
      '<p class="text-muted" style="margin-top:1rem;font-size:.82rem">Live system: stock changes after launch go through the inventory ledger (inventory_movements) with a reason, not direct edits. This screen is the initial set-up view.</p>';
  }
  function sizeChips() { $('#vrSizes').html(ALL.map(function (s) { return '<button class="vr-chip" data-sz="' + s + '" aria-pressed="' + (W.sizes.indexOf(s) > -1) + '">' + s + '</button>'; }).join('')); }
  function redraw() { matrix(); details(); sizeChips(); }
  function readInputs() { $('.vr-in').each(function () { var ci = $(this).data('ci'), s = $(this).data('s'), v = $.trim(this.value); (W.stock[ci] = W.stock[ci] || {})[s] = /^\d+$/.test(v) ? +v : v; }); }
  KHV.register('variations', {
    render: function ($root, id) {
      $r = $root; P0 = store().filter(function (p) { return p.id === id; })[0];
      if (!P0) { $r.html('<div class="ad-empty"><h3>Product not found</h3><p>No product has the id “' + ADM.esc(id) + '”.</p><a class="kh-btn kh-btn--primary" href="#products">Back to products</a></div>'); return; }
      W = clone(P0); $r.html(page(P0)); redraw(); setDirty(false);
      $r.on('input.view', '.vr-in', function () { var ci = $(this).data('ci'), s = $(this).data('s'), v = $.trim(this.value); $(this).removeClass('bad'); if (/^\d+$/.test(v)) { W.stock[ci][s] = +v; $(this).removeClass('low out').addClass(cls(+v)); var t = 0; W.sizes.forEach(function (z) { t += n(ci, z); }); $(this).closest('tr').find('td.vr-tot').text(t); stats(); } setDirty(true); });
      $r.on('input.view', '.vr-sku', function () { var k = $(this).data('k'); (W.over[k] = W.over[k] || {}).sku = this.value; setDirty(true); });
      $r.on('input.view', '.vr-ov', function () { var k = $(this).data('k'); (W.over[k] = W.over[k] || {}).price = this.value; setDirty(true); });
      $r.on('input.view', '.vr-bc', function () { var k = $(this).data('k'); (W.over[k] = W.over[k] || {}).barcode = this.value; setDirty(true); });
      $r.on('click.view', '#vcA', function () { var nm = $.trim($('#vcN').val()); if (!nm) { $('#vcE').text('Enter a colour name.'); return; } if (W.colors.some(function (c) { return c[0].toLowerCase() === nm.toLowerCase(); })) { $('#vcE').text('That colour already exists.'); return; } $('#vcE').text(''); readInputs(); var ci = W.colors.length; W.colors.push([nm, $('#vcH').val()]); W.stock[ci] = {}; W.sizes.forEach(function (s) { W.stock[ci][s] = 0; }); $('#vcN').val(''); redraw(); setDirty(true); ADM.toast(nm + ' added with 0 stock'); });
      $r.on('click.view', '[data-del]', function () { readInputs(); var ci = +$(this).data('del'); W.colors.splice(ci, 1); var ns = {}; Object.keys(W.stock).map(Number).filter(function (k) { return k !== ci; }).forEach(function (k) { ns[k > ci ? k - 1 : k] = W.stock[k]; }); W.stock = ns; W.over = {}; redraw(); setDirty(true); });
      $r.on('click.view', '[data-dup]', function () { readInputs(); var ci = +$(this).data('dup'), c = W.colors[ci], k = W.colors.length; W.colors.push([c[0] + ' copy', c[1]]); W.stock[k] = $.extend({}, W.stock[ci]); redraw(); setDirty(true); });
      $r.on('click.view', '[data-add]', function () { readInputs(); var ci = +$(this).data('add'); W.sizes.forEach(function (s) { W.stock[ci][s] = (+W.stock[ci][s] || 0) + 5; }); redraw(); setDirty(true); ADM.toast('Added 5 units to every size in ' + W.colors[ci][0]); });
      $r.on('click.view', '#vrAll', function () { readInputs(); W.colors.forEach(function (c, ci) { W.sizes.forEach(function (s) { W.stock[ci][s] = 10; }); }); redraw(); setDirty(true); ADM.toast('Every variant set to 10 units (demo value)'); });
      $r.on('click.view', '[data-sz]', function () { readInputs(); var s = $(this).data('sz'), i = W.sizes.indexOf(s); if (i > -1) { if (W.sizes.length === 1) { ADM.toast('Keep at least one size', 'fa-triangle-exclamation'); return; } W.sizes.splice(i, 1); } else { W.sizes.push(s); W.sizes.sort(function (a, b) { return ALL.indexOf(a) - ALL.indexOf(b); }); W.colors.forEach(function (c, ci) { W.stock[ci][s] = 0; }); } redraw(); setDirty(true); });
      $r.on('click.view', '[data-colrm]', function () { $('[data-sz="' + $(this).data('colrm') + '"]').trigger('click'); });
      $r.on('click.view', '#vrReset', function () { W = clone(P0); redraw(); setDirty(false); $('#vrErr').empty(); ADM.toast('Changes discarded', 'fa-rotate-left'); });
      $r.on('click.view', '#vrSave', function () { var e = validate(); if (e.length) { $('#vrErr').html('<div class="vr-err" role="alert"><b>Fix ' + e.length + ' problem' + (e.length > 1 ? 's' : '') + ' before saving.</b><ul class="mb-0">' + e.slice(0, 5).map(function (x) { return '<li>' + ADM.esc(x) + '</li>'; }).join('') + '</ul></div>'); $('.vr-in.bad').first().trigger('focus'); return; } $('#vrErr').empty(); P0.colors = W.colors.map(function (x) { return x.slice(); }); P0.sizes = W.sizes.slice(); P0.stock = W.stock; P0.over = W.over; W = clone(P0); setDirty(false); ADM.toast('Variations saved (demo, not stored)'); });
    }, after: function () { window.onbeforeunload = null; }
  });
})(jQuery);
