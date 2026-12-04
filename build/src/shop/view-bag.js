/* Shop view: SHOPPING BAG (route #bag). Demonstration data only. */
(function ($) {
  'use strict';
  var KHX = window.KHX = window.KHX || {}; KHX.oos = KHX.oos || {}; KHX.coupon = KHX.coupon || null; KHX.pin = KHX.pin || '';
  var S = KHS.st, INR = KHS.INR, MAXQ = 5;
  var esc = function (s) { return $('<i>').text(s).html(); };
  var saved = [{ id: 'p10', ci: 0, size: 'S', qty: 1 }], editing = null, firstPaint = true, couponErr = '', pinMsg = null, $root = null;
  var key = function (l) { return l.id + '|' + l.ci + '|' + l.size; };
  var isOos = function (l) { return !!KHX.oos[key(l)] || KHS.byId(l.id).oos.indexOf(l.size) > -1; };
  var thumb = function (l) { var p = KHS.byId(l.id); return KHS.art(p.type, p.colors[l.ci][1], p.bg, +p.id.slice(1), p.name, false); };
  function calc() {
    var sub = 0, n = 0; S.bag.forEach(function (l) { sub += KHS.byId(l.id).price * l.qty; n += l.qty; });
    var disc = KHX.coupon ? Math.round(sub * KHX.coupon.pct / 100) : 0;
    return { sub: sub, n: n, disc: disc, total: sub - disc, oos: S.bag.filter(isOos).length };
  }
  function skeleton() {
    var l = '<div class="bg-line"><div class="bg-sk" style="aspect-ratio:4/5;width:100%"></div><div><div class="bg-sk" style="height:24px;width:60%;margin-bottom:.6rem"></div><div class="bg-sk" style="height:14px;width:35%;margin-bottom:1rem"></div><div class="bg-sk" style="height:40px;width:120px"></div></div></div>';
    return '<div class="wrap bg"><div class="sh-pagehead"><h1>Bag</h1></div><div class="bg-cols"><div role="status" aria-label="Loading your bag">' + l + l + '</div><div class="bg-sk" style="height:320px"></div></div></div>';
  }
  function editor(l, i) {
    var p = KHS.byId(l.id), e = editing;
    var sw = p.colors.map(function (c, ci) { return '<button class="kh-sw kh-sw--lg" style="--c:' + c[1] + '" data-ec="' + ci + '" aria-pressed="' + (ci === e.ci) + '" aria-label="' + c[0] + '"></button>'; }).join('');
    var sz = p.sizes.map(function (s) { var out = p.oos.indexOf(s) > -1; return '<button class="kh-size" data-es="' + s + '" aria-pressed="' + (e.size === s) + '"' + (out ? ' disabled title="Sold out"' : '') + '>' + s + '</button>'; }).join('');
    return '<div class="bg-edit"><div class="kh-label" style="margin-top:0"><span>Colour: ' + p.colors[e.ci][0] + '</span></div><div class="kh-swatches">' + sw + '</div><div class="kh-label"><span>Size</span></div><div class="kh-sizes">' + sz + '</div>' +
      '<div class="bg-edit__row"><button class="kh-btn kh-btn--primary" data-a="upd">Update</button><button class="kh-btn kh-btn--outline" data-a="cancel">Cancel</button></div></div>';
  }
  function line(l, i) {
    var p = KHS.byId(l.id), c = p.colors[l.ci], out = isOos(l), ed = editing && editing.i === i;
    return '<li class="bg-line' + (out ? ' is-oos' : '') + '" data-i="' + i + '"><a class="bg-line__img" href="#product-' + p.id + '" aria-label="View ' + esc(p.name) + '">' + thumb(l) + '</a><div class="bg-line__main">' +
      '<div class="bg-line__top"><h2><a href="#product-' + p.id + '">' + p.name + '</a></h2><b class="bg-price">' + INR(p.price * l.qty) + '</b></div>' +
      '<div class="meta"><span class="bg-dot" style="--c:' + c[1] + '"></span>' + c[0] + ' · Size ' + l.size + ' · ' + INR(p.price) + ' each</div>' +
      (out ? '<p class="bg-warn" role="alert"><i class="fa-solid fa-triangle-exclamation"></i> Size ' + l.size + ' just sold out. Choose another size or remove this style to continue.</p>' : '') +
      '<div class="bg-line__row"><div class="kh-step" role="group" aria-label="Quantity"><button data-a="minus" aria-label="Decrease quantity"' + (l.qty <= 1 ? ' disabled' : '') + '>−</button><output aria-live="polite">' + l.qty + '</output><button data-a="plus" aria-label="Increase quantity"' + (l.qty >= MAXQ ? ' disabled title="Up to ' + MAXQ + ' per style"' : '') + '>+</button></div>' +
      '<div class="bg-acts"><button class="kh-rm" data-a="edit" aria-expanded="' + !!ed + '">Edit</button><button class="kh-rm" data-a="save">Save for later</button><button class="kh-rm" data-a="rm">Remove</button></div></div>' +
      (l.qty >= MAXQ ? '<div class="kh-fine" style="margin:.4rem 0 0">Up to ' + MAXQ + ' per style on one enquiry. Message us on WhatsApp for more.</div>' : '') + (ed ? editor(l, i) : '') + '</div></li>';
  }
  function summary(T) {
    var dis = !T.n || T.oos;
    return '<div class="bg-sum"><h2>Order summary</h2><dl><div><dt>Subtotal (' + T.n + (T.n === 1 ? ' item' : ' items') + ')</dt><dd>' + INR(T.sub) + '</dd></div>' +
      (KHX.coupon ? '<div class="is-disc"><dt>Coupon ' + KHX.coupon.code + '</dt><dd>−' + INR(T.disc) + '</dd></div>' : '') +
      '<div><dt>Delivery</dt><dd class="soft">Confirmed on WhatsApp</dd></div><div class="tot"><dt>Estimated total</dt><dd>' + INR(T.total) + '</dd></div></dl>' +
      '<p class="kh-fine">Final amount, delivery charge and payment details are confirmed by KHAYA on WhatsApp.</p>' +
      '<a class="kh-btn kh-btn--wa kh-btn--block" href="#review"' + (dis ? ' aria-disabled="true" tabindex="-1" data-blocked="1"' : '') + '><i class="fa-brands fa-whatsapp"></i> Continue to WhatsApp order</a>' +
      (T.oos ? '<p class="bg-warn" style="margin-top:.7rem"><i class="fa-solid fa-triangle-exclamation"></i> Fix the sold-out item to continue.</p>' : '') +
      '<p class="kh-fine" style="margin:.8rem 0 0">Opening WhatsApp does not confirm an order.</p></div>';
  }
  function extras() {
    var pin = '<form class="bg-box" id="pinF" novalidate><label class="form-label" for="bgPin">Delivery pincode</label><div class="bg-inline"><input id="bgPin" class="form-control" inputmode="numeric" maxlength="6" autocomplete="postal-code" value="' + esc(KHX.pin) + '" aria-describedby="pinMsg"><button class="kh-btn kh-btn--outline" type="submit">Check</button></div>' +
      '<div id="pinMsg" class="bg-msg' + (pinMsg && pinMsg.err ? ' is-err' : '') + '" role="status">' + (pinMsg ? esc(pinMsg.t) : '') + '</div></form>';
    var cp = '<form class="bg-box" id="cpF" novalidate><label class="form-label" for="bgCp">Coupon code</label>' + (KHX.coupon ?
      '<div class="bg-applied"><span class="kh-tag kh-tag--dark">' + KHX.coupon.code + '</span><span>' + KHX.coupon.pct + '% off applied</span><button type="button" class="kh-rm" data-a="cprm">Remove</button></div><div class="bg-msg">Validated by the server in the real build.</div>' :
      '<div class="bg-inline"><input id="bgCp" class="form-control" autocomplete="off" autocapitalize="characters" placeholder="Try KHAYA10" aria-describedby="cpMsg"><button class="kh-btn kh-btn--outline" type="submit">Apply</button></div><div id="cpMsg" class="bg-msg' + (couponErr ? ' is-err' : '') + '" role="alert">' + esc(couponErr) + '</div>') + '</form>';
    return '<div class="bg-extras">' + pin + cp + '</div>';
  }
  function savedList() {
    if (!saved.length) return '';
    return '<section class="bg-saved" aria-labelledby="svT"><h2 id="svT">Saved for later <small>(demo)</small></h2><ul class="bg-list">' + saved.map(function (l, i) {
      var p = KHS.byId(l.id); return '<li class="bg-line" data-s="' + i + '"><div class="bg-line__img">' + thumb(l) + '</div><div class="bg-line__main"><div class="bg-line__top"><h2><a href="#product-' + p.id + '">' + p.name + '</a></h2><b class="bg-price">' + INR(p.price) + '</b></div><div class="meta">' + p.colors[l.ci][0] + ' · Size ' + l.size + '</div><div class="bg-acts" style="margin-top:.4rem"><button class="kh-btn kh-btn--outline" data-a="back" style="min-height:42px">Move to bag</button><button class="kh-rm" data-a="srm">Remove</button></div></div></li>';
    }).join('') + '</ul></section>';
  }
  function draw() {
    if (firstPaint) { $root.html(skeleton()); return; }
    var T = calc(), n = S.bag.length;
    var h = '<div class="wrap bg"><nav class="sh-crumbs" aria-label="Breadcrumb"><a href="#shop">Shop</a><span aria-current="page">Bag</span></nav><div class="sh-pagehead"><h1>Bag <small>' + (T.n ? T.n + (T.n === 1 ? ' item' : ' items') : '') + '</small></h1></div>';
    if (!n) {
      h += '<div class="bg-empty"><svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true"><path d="M40 52V40c0-10 8-15 14-11s4 12-4 11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M40 52 L8 66 M40 52 L72 66" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><h2>Your bag is empty</h2><p>Add a style you love, pick a size, and send your bag to us on WhatsApp.</p><a class="kh-btn kh-btn--primary" href="#shop">Browse new arrivals</a></div>' + savedList();
      $root.html(h + '</div>'); return;
    }
    h += '<div class="bg-demo"><span>Demo control</span><button class="kh-chip" id="bgSim" aria-pressed="' + (T.oos > 0 && !!KHX.oos[key(S.bag[S.bag.length - 1])]) + '">Simulate a sold-out size</button></div>';
    h += '<div class="bg-cols"><div><ul class="bg-list">' + S.bag.map(line).join('') + '</ul>' + extras() + savedList() + '</div><aside class="bg-aside" aria-label="Order summary">' + summary(T) + '</aside></div></div>';
    h += '<div class="bg-bar"><div><span>Estimated total</span><b>' + INR(T.total) + '</b></div><a class="kh-btn kh-btn--wa" href="#review"' + ((!T.n || T.oos) ? ' aria-disabled="true" tabindex="-1" data-blocked="1"' : '') + '><i class="fa-brands fa-whatsapp"></i> Order on WhatsApp</a></div>';
    $root.html(h);
  }
  function commit(focusSel) { KHS.syncBag(); draw(); if (focusSel) $root.find(focusSel).first().trigger('focus'); }
  KHV.register('bag', {
    render: function ($r) {
      $root = $r; editing = null; draw();
      if (firstPaint) setTimeout(function () { firstPaint = false; if ($('#view .bg').length) draw(); }, 420);
      $r.on('click.view', '[data-a]', function (e) {
        var a = $(this).data('a'), $l = $(this).closest('[data-i]'), i = +$l.data('i'), l = S.bag[i];
        if (a === 'plus') { l.qty = Math.min(MAXQ, l.qty + 1); commit('[data-i="' + i + '"] [data-a=plus]:not([disabled]),[data-i="' + i + '"] [data-a=minus]'); }
        else if (a === 'minus') { l.qty = Math.max(1, l.qty - 1); commit('[data-i="' + i + '"] [data-a=minus]:not([disabled]),[data-i="' + i + '"] [data-a=plus]'); }
        else if (a === 'rm') { var nm = KHS.byId(l.id).name; S.bag.splice(i, 1); editing = null; commit(); KHS.toast(nm + ' removed from your bag', 'fa-trash'); }
        else if (a === 'save') { saved.push(S.bag.splice(i, 1)[0]); editing = null; commit(); KHS.toast('Saved for later', 'fa-bookmark'); }
        else if (a === 'edit') { editing = (editing && editing.i === i) ? null : { i: i, ci: l.ci, size: l.size }; draw(); }
        else if (a === 'cancel') { editing = null; draw(); }
        else if (a === 'upd') {
          var e2 = editing; if (!e2) return; var o = S.bag[e2.i];
          if (KHS.byId(o.id).oos.indexOf(e2.size) > -1) return;
          var dup = S.bag.filter(function (q, k) { return k !== e2.i && q.id === o.id && q.ci === e2.ci && q.size === e2.size; })[0];
          delete KHX.oos[key(o)];
          if (dup) { dup.qty = Math.min(MAXQ, dup.qty + o.qty); S.bag.splice(e2.i, 1); KHS.toast('Merged with the matching line', 'fa-code-merge'); } else { o.ci = e2.ci; o.size = e2.size; KHS.toast('Bag updated'); }
          editing = null; commit();
        }
        else if (a === 'back') { var s = saved.splice(+$(this).closest('[data-s]').data('s'), 1)[0]; var ex = S.bag.filter(function (q) { return key(q) === key(s); })[0]; if (ex) ex.qty = Math.min(MAXQ, ex.qty + s.qty); else S.bag.push(s); commit(); KHS.toast('Moved back to your bag'); }
        else if (a === 'srm') { saved.splice(+$(this).closest('[data-s]').data('s'), 1); draw(); }
        else if (a === 'cprm') { KHX.coupon = null; couponErr = ''; draw(); }
      });
      $r.on('click.view', '[data-ec]', function () { editing.ci = +$(this).data('ec'); var f = $(this).data('ec'); draw(); $r.find('[data-ec="' + f + '"]').trigger('focus'); });
      $r.on('click.view', '[data-es]', function () { editing.size = $(this).data('es'); var f = editing.size; draw(); $r.find('[data-es="' + f + '"]').trigger('focus'); });
      $r.on('click.view', '#bgSim', function () { var last = S.bag[S.bag.length - 1], k = key(last); if (KHX.oos[k]) delete KHX.oos[k]; else KHX.oos[k] = 1; draw(); });
      $r.on('click.view', '[data-blocked]', function (e) { e.preventDefault(); KHS.toast('Resolve the sold-out item first', 'fa-triangle-exclamation'); });
      $r.on('submit.view', '#cpF', function (e) {
        e.preventDefault(); var v = $.trim($('#bgCp').val()).toUpperCase();
        if (!v) couponErr = 'Enter a code to apply.'; else if (v === 'KHAYA10') { KHX.coupon = { code: 'KHAYA10', pct: 10 }; couponErr = ''; KHS.toast('Coupon KHAYA10 applied (demo)'); } else couponErr = 'That code is not valid. Check the spelling or remove it.';
        draw(); if (couponErr) $('#bgCp').val(v).trigger('focus');
      });
      $r.on('submit.view', '#pinF', function (e) {
        e.preventDefault(); var v = $.trim($('#bgPin').val());
        if (!/^[1-9]\d{5}$/.test(v)) pinMsg = { err: true, t: 'Enter a 6-digit pincode.' }; else { KHX.pin = v; pinMsg = { t: 'Delivery and Cash on Delivery availability are confirmed by KHAYA on WhatsApp.' }; }
        draw(); $('#bgPin').trigger('focus');
      });
    }
  });
})(jQuery);
