/* Shop view: WISHLIST (route #wishlist). Demonstration data only. */
(function ($) {
  'use strict';
  var KHX = window.KHX = window.KHX || {}; KHX.oos = KHX.oos || {};
  var S = KHS.st, INR = KHS.INR;
  var esc = function (s) { return $('<i>').text(s).html(); };
  var sort = 'recent', picking = null, pickSize = null, pickErr = false, shareOpen = false, $root = null;

  function sorted() {
    var items = Object.keys(S.wish).map(KHS.byId).filter(Boolean).reverse();
    if (sort === 'low') items.sort(function (a, b) { return a.price - b.price; });
    if (sort === 'high') items.sort(function (a, b) { return b.price - a.price; });
    if (sort === 'name') items.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return items;
  }
  function counts() { KHS.setCount('#wishCount, .js-wish-count', Object.keys(S.wish).length); }
  function stockLine(p) {
    if (p.oos.length >= p.sizes.length) return '<div class="wl-stock is-out"><i class="fa-solid fa-circle-xmark"></i> Sold out</div>';
    if (p.oos.length) return '<div class="wl-stock"><i class="fa-solid fa-triangle-exclamation"></i> Sold out in ' + p.oos.join(', ') + '</div>';
    return '<div class="wl-stock is-in"><i class="fa-solid fa-circle-check"></i> All sizes available</div>';
  }
  function picker(p) {
    var sizes = p.sizes.map(function (s) {
      var out = p.oos.indexOf(s) > -1;
      return '<button class="kh-size" data-size="' + s + '" aria-pressed="' + (pickSize === s) + '"' + (out ? ' disabled title="Sold out"' : '') + '>' + s + '</button>';
    }).join('');
    return '<div class="wl-pick" role="group" aria-label="Choose a size for ' + esc(p.name) + '"><div class="kh-sizes">' + sizes + '</div>' +
      '<div class="kh-err" role="alert">' + (pickErr ? 'Choose a size first.' : '') + '</div>' +
      '<div class="wl-pick__row"><button class="kh-btn kh-btn--primary" data-act="confirm">Add to bag</button><button class="kh-btn kh-btn--outline" data-act="cancel">Cancel</button></div></div>';
  }
  function card(p) {
    var sw = p.colors.map(function (c, i) { return '<button class="kh-sw" style="--c:' + c[1] + '" data-ci="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + c[0] + '"></button>'; }).join('');
    var out = p.oos.length >= p.sizes.length;
    return '<article class="kh-card wl-card" data-id="' + p.id + '" data-ci="0"><div class="kh-card__media">' + (p.tag ? '<span class="kh-tag">' + p.tag + '</span>' : '') +
      '<button class="wl-x" data-act="remove" aria-label="Remove ' + esc(p.name) + ' from wishlist"><i class="fa-solid fa-xmark"></i></button>' +
      '<div class="kh-card__art">' + KHS.art(p.type, p.colors[0][1], p.bg, +p.id.slice(1), p.name) + '</div></div>' +
      '<div class="kh-card__body"><h3 class="kh-card__name"><a href="#product-' + p.id + '">' + p.name + '</a></h3><div class="kh-card__price">' + INR(p.price) + '</div>' +
      '<div class="kh-swatches" role="group" aria-label="Colour">' + sw + '</div>' + stockLine(p) +
      (picking === p.id ? picker(p) : '<button class="kh-btn kh-btn--outline wl-move" data-act="move"' + (out ? ' disabled' : '') + '><i class="fa-solid fa-bag-shopping"></i> Move to bag</button>') + '</div></article>';
  }
  function shareText() {
    var l = sorted().map(function (p) { return '- ' + p.name + ' — ' + INR(p.price); });
    return 'Hi, these are the KHAYA styles I saved:\n' + l.join('\n') + '\n\nCould you tell me which sizes are available?';
  }
  function empty() {
    var sug = KHS.P.filter(function (p) { return p.tag === 'New'; }).slice(0, 4).map(function (p) { return KHS.cardHTML(p); }).join('');
    return '<div class="wl-empty"><svg class="wl-empty__hook" viewBox="0 0 80 80" width="64" height="64" aria-hidden="true"><path d="M40 52V40c0-10 8-15 14-11s4 12-4 11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M40 52 L8 66 M40 52 L72 66" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>' +
      '<h2>Nothing saved yet</h2><p>Tap the heart on any style to keep it here. Saved styles stay in your wishlist while you decide on sizes.</p><a class="kh-btn kh-btn--primary" href="#shop">Browse new arrivals</a></div>' +
      '<h2 class="wl-sug">Styles to start with</h2><div class="kh-grid">' + sug + '</div>';
  }
  function draw() {
    var items = sorted(), n = items.length;
    var h = '<div class="wrap wl"><nav class="sh-crumbs" aria-label="Breadcrumb"><a href="#shop">Shop</a><span aria-current="page">Wishlist</span></nav>' +
      '<div class="sh-pagehead wl-head"><div><h1>Wishlist</h1><p>' + (n ? n + (n === 1 ? ' style' : ' styles') + ' saved on this device (demo)' : 'Your saved styles appear here.') + '</p></div>' +
      (n ? '<div class="wl-tools"><label class="visually-hidden" for="wlSort">Sort wishlist</label><select id="wlSort" class="form-select"><option value="recent">Recently saved</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A to Z</option></select>' +
        '<button class="kh-btn kh-btn--wa" data-act="share" aria-expanded="' + shareOpen + '" aria-controls="wlShare"><i class="fa-brands fa-whatsapp"></i> Share on WhatsApp</button></div>' : '') + '</div>';
    if (n) {
      h += '<div class="wl-share" id="wlShare"' + (shareOpen ? '' : ' hidden') + '><label for="wlMsg" class="form-label">Message to send</label><textarea id="wlMsg" class="form-control" rows="' + (n + 4) + '" readonly>' + esc(shareText()) + '</textarea>' +
        '<div class="wl-share__row"><button class="kh-btn kh-btn--outline" data-act="copy"><i class="fa-regular fa-copy"></i> Copy message</button><span class="kh-fine" style="margin:0">Demo: nothing is sent. The real site opens WhatsApp with this text.</span></div></div>';
      h += '<div class="kh-grid wl-grid">' + items.map(card).join('') + '</div>';
    } else h += empty();
    $root.html(h + '</div>'); $('#wlSort').val(sort);
    if (picking) $root.find('.wl-pick .kh-size:not([disabled])').first().trigger('focus');
  }
  function undoToast(msg, cb) {
    var $t = $('<div class="kh-toast" role="status"><i class="fa-solid fa-heart-crack"></i><span></span><button class="wl-undo">Undo</button></div>');
    $t.find('span').text(msg); $('#toasts').append($t);
    var done = function () { $t.addClass('out'); setTimeout(function () { $t.remove(); }, 450); };
    $t.find('button').on('click', function () { cb(); done(); }); setTimeout(done, 5000);
  }
  KHV.register('wishlist', {
    render: function ($r) {
      $root = $r; picking = null; pickSize = null; pickErr = false; draw();
      $r.on('change.view', '#wlSort', function () { sort = this.value; draw(); });
      $r.on('click.view', '[data-act]', function () {
        var act = $(this).data('act'), $c = $(this).closest('.kh-card'), id = $c.data('id'), p = id && KHS.byId(id);
        if (act === 'remove') {
          var order = Object.keys(S.wish); delete S.wish[id]; counts(); draw();
          undoToast('Removed from your wishlist', function () { S.wish[id] = 1; counts(); draw(); });
        } else if (act === 'move') { picking = id; pickSize = null; pickErr = false; draw(); }
        else if (act === 'cancel') { picking = null; draw(); }
        else if (act === 'confirm') {
          if (!pickSize) { pickErr = true; draw(); return; }
          var ci = +($c.data('ci') || 0), ex = S.bag.filter(function (l) { return l.id === id && l.ci === ci && l.size === pickSize; })[0];
          if (ex) ex.qty = Math.min(5, ex.qty + 1); else S.bag.push({ id: id, ci: ci, size: pickSize, qty: 1 });
          delete S.wish[id]; picking = null; pickSize = null; KHS.syncBag(); counts(); draw();
          var $t = $('<div class="kh-toast" role="status"><i class="fa-solid fa-circle-check"></i><span>Moved to your bag</span><a class="wl-undo" href="#bag">View bag</a></div>'); $('#toasts').append($t);
          setTimeout(function () { $t.addClass('out'); setTimeout(function () { $t.remove(); }, 450); }, 4000);
        } else if (act === 'share') { shareOpen = !shareOpen; $('#wlShare').prop('hidden', !shareOpen); $(this).attr('aria-expanded', shareOpen); if (shareOpen) $('#wlMsg').trigger('focus').select(); }
        else if (act === 'copy') {
          var t = $('#wlMsg').val(), ok = function () { KHS.toast('Message copied'); }, fb = function () { $('#wlMsg').trigger('focus').select(); KHS.toast('Press Ctrl+C or long-press to copy', 'fa-circle-info'); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
        }
      });
      $r.on('click.view', '.wl-pick .kh-size', function () { pickSize = $(this).data('size'); pickErr = false; $r.find('.wl-pick .kh-size').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); $r.find('.wl-pick .kh-err').text(''); });
      /* hearts in the suggestion grid: wishlist appears once something is saved */
      $r.on('click.view', '.kh-heart', function () { setTimeout(function () { if (Object.keys(S.wish).length) draw(); }, 0); });
    }
  });
})(jQuery);
