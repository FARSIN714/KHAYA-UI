/* KHAYA Phase 00 landing preview — jQuery + GSAP + Bootstrap. DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INR = function (n) { return '₹' + n.toLocaleString('en-IN'); };

  /* ---------- demonstration catalogue ---------- */
  var CATS = [
    { id: 'dresses', name: 'Dresses', type: 'dress', bg: '#ECDDD9', fill: '#65090F' },
    { id: 'tops', name: 'Tops & shirts', type: 'top', bg: '#F1EBE2', fill: '#EADFD0' },
    { id: 'coords', name: 'Co-ords', type: 'coord', bg: '#8C252D', fill: '#ECDDD9' },
    { id: 'denim', name: 'Denim', type: 'trouser', bg: '#E3D8CF', fill: '#3B4A63' },
    { id: 'trousers', name: 'Trousers & skirts', type: 'trouser', bg: '#430609', fill: '#242020' },
    { id: 'outerwear', name: 'Outerwear', type: 'coat', bg: '#ECDDD9', fill: '#B89F8E' }
  ];
  var S = ['XS', 'S', 'M', 'L', 'XL'];
  var P = [
    { id: 'p1', name: 'Ember Satin Slip Dress', cat: 'dresses', price: 3490, tag: 'New', type: 'dress', bg: '#ECDDD9', colors: [['Wine', '#65090F'], ['Ivory', '#EADFD0'], ['Ink', '#242020']], sizes: S, oos: ['XL'] },
    { id: 'p2', name: 'Ivory Pleated Midi Skirt', cat: 'trousers', price: 2290, tag: 'New', type: 'skirt', bg: '#8C252D', colors: [['Ivory', '#EADFD0'], ['Blush', '#D9B8B2']], sizes: S, oos: [] },
    { id: 'p3', name: 'Wine Structured Blazer', cat: 'outerwear', price: 5990, tag: 'New', type: 'jacket', bg: '#F1EBE2', colors: [['Wine', '#65090F'], ['Charcoal', '#242020']], sizes: S, oos: ['XS', 'XL'] },
    { id: 'p4', name: 'Blush Tie-Neck Blouse', cat: 'tops', price: 1790, tag: '', type: 'top', bg: '#65090F', colors: [['Blush', '#E7CDC8'], ['Ivory', '#EADFD0']], sizes: S, oos: [] },
    { id: 'p5', name: 'Charcoal Wide-Leg Trousers', cat: 'trousers', price: 2990, tag: '', type: 'trouser', bg: '#ECDDD9', colors: [['Charcoal', '#3A3535'], ['Camel', '#B89F8E']], sizes: S, oos: ['XS'] },
    { id: 'p6', name: 'Burgundy Co-ord Set', cat: 'coords', price: 4490, tag: 'New', type: 'coord', bg: '#F1EBE2', colors: [['Burgundy', '#65090F'], ['Blush', '#D9B8B2']], sizes: S, oos: [] },
    { id: 'p7', name: 'High-Rise Straight Jeans', cat: 'denim', price: 2490, tag: '', type: 'trouser', bg: '#E3D8CF', colors: [['Indigo', '#3B4A63'], ['Washed', '#8DA0B8']], sizes: S, oos: ['XL'] },
    { id: 'p8', name: 'Camel Belted Trench', cat: 'outerwear', price: 6490, tag: '', type: 'coat', bg: '#430609', colors: [['Camel', '#B89F8E'], ['Ink', '#242020']], sizes: S, oos: [] },
    { id: 'p9', name: 'Rosewood Bodycon Dress', cat: 'dresses', price: 2890, tag: '', type: 'dress', bg: '#F1EBE2', colors: [['Rosewood', '#8C252D'], ['Ink', '#242020']], sizes: S, oos: ['XS'] },
    { id: 'p10', name: 'Rib-Knit Polo Top', cat: 'tops', price: 1590, tag: '', type: 'top', bg: '#ECDDD9', colors: [['Ink', '#242020'], ['Ivory', '#EADFD0']], sizes: S, oos: [] },
    { id: 'p11', name: 'Linen Shirt Dress', cat: 'dresses', price: 3290, tag: 'New', type: 'dress', bg: '#8C252D', colors: [['Sand', '#D8C7B1'], ['Wine', '#65090F']], sizes: S, oos: [] },
    { id: 'p12', name: 'Cropped Tweed Jacket', cat: 'outerwear', price: 4990, tag: '', type: 'jacket', bg: '#E3D8CF', colors: [['Blush', '#D9B8B2'], ['Charcoal', '#3A3535']], sizes: S, oos: ['S'] }
  ];
  if (window.KHP) KHP.setCatalogue(P);
  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };

  /* ---------- garment-on-hanger placeholder illustration ---------- */
  var uid = 0;
  var SHAPES = {
    dress: { d: ['M168 98 L180 98 Q200 128 220 98 L232 98 L246 170 L232 215 L292 452 Q200 472 108 452 L168 215 L154 170 Z'] },
    top: { d: ['M150 100 L180 98 Q200 125 220 98 L250 100 L305 180 L272 205 L250 175 L250 335 L150 335 L150 175 L128 205 L95 180 Z'] },
    trouser: { d: ['M148 100 L252 100 L268 458 L214 458 L200 225 L186 458 L132 458 Z'], line: 'M148 122 L252 122' },
    skirt: { d: ['M152 100 L248 100 L296 440 L104 440 Z'], line: 'M152 124 L248 124' },
    coord: { d: ['M156 100 L180 98 Q200 120 220 98 L244 100 L256 232 L144 232 Z', 'M150 246 L250 246 L292 440 L108 440 Z'] },
    jacket: { d: ['M150 100 L180 98 Q200 125 220 98 L250 100 L305 185 L272 210 L252 180 L252 360 L148 360 L148 180 L128 210 L95 185 Z'], line: 'M182 100 L200 215 L218 100 M200 215 V360' },
    coat: { d: ['M150 100 L180 98 Q200 125 220 98 L250 100 L302 192 L272 212 L258 192 L278 472 L122 472 L142 192 L128 212 L98 192 Z'], line: 'M146 262 H254 M182 100 L200 262 L218 100' }
  };
  function lum(hex) { var h = hex.replace('#', ''); return (0.299 * parseInt(h.substr(0, 2), 16) + 0.587 * parseInt(h.substr(2, 2), 16) + 0.114 * parseInt(h.substr(4, 2), 16)) / 255; }
  function folds(bg, seed) {
    var l = lum(bg), a = l > .5 ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.05)', b = l > .5 ? 'rgba(0,0,0,.035)' : 'rgba(0,0,0,.16)', o = '';
    for (var i = 0; i < 6; i++) {
      var x = -40 + i * 88 + ((seed * 37 + i * 19) % 30), w = 36 + ((seed * 13 + i * 11) % 40);
      o += '<path d="M' + x + ' 0 C' + (x + 50) + ' 160 ' + (x - 40) + ' 340 ' + (x + 26) + ' 500 L' + (x + 26 + w) + ' 500 C' + (x - 14 + w) + ' 340 ' + (x + 90 + w) + ' 160 ' + (x + w) + ' 0Z" fill="' + (i % 2 ? a : b) + '"/>';
    }
    return o;
  }
  function garment(type, fill) {
    var id = 'g' + (++uid), s = SHAPES[type], paths = s.d.map(function (d) { return '<path d="' + d + '"/>'; }).join(''), dark = lum(fill) < .35;
    var hi = dark ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.38)', lo = 'rgba(0,0,0,.14)';
    return '<clipPath id="' + id + '">' + paths + '</clipPath><g fill="' + fill + '">' + paths + '</g>' +
      '<g clip-path="url(#' + id + ')"><rect x="150" y="90" width="12" height="400" fill="' + hi + '"/><rect x="178" y="90" width="5" height="400" fill="' + lo + '"/><rect x="226" y="90" width="22" height="400" fill="' + lo + '"/><rect x="262" y="90" width="70" height="400" fill="' + lo + '"/></g>' +
      (s.line ? '<path d="' + s.line + '" fill="none" stroke="' + (dark ? 'rgba(250,247,242,.5)' : 'rgba(36,32,32,.45)') + '" stroke-width="1.5"/>' : '');
  }
  function hanger(stroke) {
    return '<g fill="none" stroke="' + stroke + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M200 76 V62 C200 46 214 38 224 44 C234 50 230 64 218 62"/><path d="M200 76 L112 101 M200 76 L288 101"/></g>';
  }
  /* returns inner markup whose pivot (hook top) is at local 0,0 */
  function hung(type, fill, stroke) { return '<g class="hang"><g transform="translate(-200,-40)">' + hanger(stroke) + garment(type, fill) + '</g></g>'; }
  function art(type, fill, bg, seed, name, label) {
    var stroke = lum(bg) > .5 ? 'rgba(36,32,32,.8)' : 'rgba(250,247,242,.85)';
    var svg = (function () {
    return '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder illustration: ' + name + '"><rect width="400" height="500" fill="' + bg + '"/>' + folds(bg, seed) +
      '<g transform="translate(200,40)">' + hung(type, fill, stroke) + '</g>' +
      (label === false ? '' : '<text x="12" y="488" font-family="DM Sans,sans-serif" font-size="10" fill="' + (lum(bg) > .5 ? 'rgba(36,32,32,.55)' : 'rgba(250,247,242,.6)') + '">Photography placeholder · demo</text>') + '</svg>';
    })();
    return window.KHP ? KHP.wrap(svg, KHP.productKey(name, fill, 'front'), name) : svg;
  }
  function sway(el, amp) {
    if (REDUCED || !el || !el.animate) return;
    amp = amp || 5;
    el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + amp + 'deg)' }, { transform: 'rotate(' + (-amp * .7) + 'deg)' }, { transform: 'rotate(' + amp * .42 + 'deg)' }, { transform: 'rotate(' + (-amp * .2) + 'deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 2400, easing: 'ease-in-out' });
  }

  /* ---------- state ---------- */
  var DS = window.KHDEMO ? KHDEMO.get() : null;
  var st = { bag: DS ? DS.bag : [{ id: 'p1', ci: 0, size: 'M', qty: 1 }, { id: 'p6', ci: 0, size: 'S', qty: 1 }], wish: DS ? DS.wish : { p3: 1, p9: 1 }, lang: 'en', f: { cat: 'all', sizes: [], price: 'any', sort: 'featured' }, quick: null };

  /* ---------- i18n (Malayalam strings need native-speaker review) ---------- */
  var ML = { 'nav.new': 'പുതിയത്', 'nav.dresses': 'ഡ്രസ്സുകൾ', 'nav.tops': 'ടോപ്പുകൾ', 'nav.coords': 'കോ-ഓർഡ്സ്', 'nav.denim': 'ഡെനിം', 'nav.collections': 'കളക്ഷനുകൾ', 'nav.lookbook': 'ലുക്ക്ബുക്ക്', 'cta.shop': 'പുതിയ വരവുകൾ കാണുക', 'cta.wa': 'വാട്സ്ആപ്പിൽ ഓർഡർ ചെയ്യൂ', 'bag': 'ബാഗ്', 'wish': 'ഇഷ്ടപ്പെട്ടവ', 'search': 'തിരയുക' };
  function applyLang() {
    $('[data-i18n]').each(function () { var k = $(this).data('i18n'); if (!$(this).data('en')) $(this).data('en', $(this).text()); $(this).text(st.lang === 'ml' && ML[k] ? ML[k] : $(this).data('en')); });
    $('html').attr('lang', st.lang);
    $('.kh-lang button').each(function () { $(this).attr('aria-pressed', $(this).data('lang') === st.lang); });
  }

  /* ---------- toast ---------- */
  function toast(msg, icon) {
    var $t = $('<div class="kh-toast" role="status"><i class="fa-solid ' + (icon || 'fa-circle-check') + '"></i><span></span></div>');
    $t.find('span').text(msg); $('#toasts').append($t);
    setTimeout(function () { $t.addClass('out'); setTimeout(function () { $t.remove(); }, 450); }, 2600);
  }

  /* ---------- panels ---------- */
  var openId = null, lastFocus = null;
  function openPanel(id) {
    closePanel(true); lastFocus = document.activeElement; openId = id;
    var $p = $('#' + id); $p.addClass('is-open').attr('aria-hidden', 'false');
    if (id !== 'searchPanel') $('#scrim').addClass('is-on');
    $('body').addClass('is-locked');
    setTimeout(function () { $p.find('input,button,a').filter(':visible').first().trigger('focus'); }, 60);
  }
  function closePanel(silent) {
    if (!openId) return; $('#' + openId).removeClass('is-open').attr('aria-hidden', 'true'); $('#scrim').removeClass('is-on'); $('body').removeClass('is-locked'); openId = null;
    if (!silent && lastFocus) { try { lastFocus.focus(); } catch (e) { } }
  }
  $(document).on('click', '[data-open]', function (e) { e.preventDefault(); openPanel($(this).data('open')); if ($(this).data('open') === 'bagPanel') renderBag(); });
  $(document).on('click', '[data-close],#scrim', function () { closePanel(); });
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') closePanel();
    if (e.key === 'Tab' && openId) {
      var $f = $('#' + openId).find('a[href],button:not([disabled]),input:not([disabled]),select').filter(':visible');
      if (!$f.length) return; var first = $f[0], last = $f[$f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- product cards ---------- */
  function cardHTML(p, ci) {
    ci = ci || 0;
    var wished = !!st.wish[p.id];
    var sw = p.colors.map(function (c, i) { return '<button class="kh-sw" style="--c:' + c[1] + '" data-ci="' + i + '" aria-pressed="' + (i === ci) + '" aria-label="' + c[0] + '"></button>'; }).join('');
    return '<article class="kh-card" data-id="' + p.id + '" data-ci="' + ci + '"><div class="kh-card__media">' + (p.tag ? '<span class="kh-tag">' + p.tag + '</span>' : '') +
      '<button class="kh-heart" aria-pressed="' + wished + '" aria-label="Save ' + p.name + ' to wishlist"><i class="fa-regular fa-heart"></i><i class="fa-solid fa-heart"></i></button>' +
      '<div class="kh-card__art">' + art(p.type, p.colors[ci][1], p.bg, +p.id.slice(1), p.name) + '</div>' +
      '<button class="kh-card__quick" data-quick="' + p.id + '" aria-label="Quick add ' + p.name + '"><i class="fa-solid fa-plus"></i><span>Quick add</span></button></div>' +
      '<div class="kh-card__body"><h3 class="kh-card__name"><a href="' + (window.KHV ? '#product-' + p.id : '#') + '"' + (window.KHV ? '' : ' data-quick="' + p.id + '"') + '>' + p.name + '</a></h3><div class="kh-card__price">' + INR(p.price) + '</div><div class="kh-swatches" role="group" aria-label="Colour">' + sw + '</div></div></article>';
  }
  function renderRail() { $('#railNew').html(P.filter(function (p) { return p.tag === 'New'; }).concat(P.filter(function (p) { return p.tag !== 'New'; }).slice(0, 3)).map(function (p) { return cardHTML(p); }).join('')); }
  function renderGrid(animate) {
    var f = st.f, list = P.filter(function (p) {
      if (f.cat !== 'all' && p.cat !== f.cat) return false;
      if (f.price === 'u2500' && p.price > 2500) return false; if (f.price === 'm' && (p.price <= 2500 || p.price > 4500)) return false; if (f.price === 'o4500' && p.price <= 4500) return false;
      if (f.sizes.length && !f.sizes.some(function (s) { return p.sizes.indexOf(s) > -1 && p.oos.indexOf(s) < 0; })) return false; return true;
    });
    if (f.sort === 'low') list.sort(function (a, b) { return a.price - b.price; }); if (f.sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    $('#resultCount').text(list.length + (list.length === 1 ? ' style' : ' styles'));
    $('#grid').html(list.length ? list.map(function (p) { return cardHTML(p); }).join('') : '<div class="kh-empty"><h3>Nothing in that size and price yet</h3><p>Try another size or clear the filters. New styles are added every week.</p><button class="kh-btn kh-btn--outline" id="clearF">Clear filters</button></div>');
    if (animate && window.gsap && !REDUCED) gsap.from('#grid .kh-card', { opacity: 0, y: 16, duration: .5, stagger: .04, ease: 'power2.out', clearProps: 'all' });
  }
  $(document).on('click', '.kh-sw', function () {
    var $c = $(this).closest('.kh-card'), p = $c.length && byId($c.data('id')), i = +$(this).data('ci');
    if (!p) return; /* swatches inside the quick-view dialog have their own handler */
    $c.data('ci', i).find('.kh-sw').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true');
    $c.find('.kh-card__art').html(art(p.type, p.colors[i][1], p.bg, +p.id.slice(1), p.name)); sway($c.find('.hang')[0], 3);
  });
  $(document).on('mouseenter', '.kh-card', function () { if (!$(this).data('sw')) { $(this).data('sw', 1); sway($(this).find('.hang')[0], 3); var el = this; setTimeout(function () { $(el).data('sw', 0); }, 2600); } });
  $(document).on('click', '.kh-heart', function () {
    var id = $(this).closest('.kh-card').data('id'), on = $(this).attr('aria-pressed') !== 'true';
    $(this).attr('aria-pressed', on); if (on) st.wish[id] = 1; else delete st.wish[id]; persist();
    setCount('#wishCount, .js-wish-count', Object.keys(st.wish).length); toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist', on ? 'fa-heart' : 'fa-heart-crack');
  });
  function setCount(sel, n) { var $c = $(sel).attr('data-n', n).text(n); $c.addClass('pop'); setTimeout(function () { $c.removeClass('pop'); }, 260); }

  /* ---------- quick add ---------- */
  var q = { p: null, ci: 0, size: null, qty: 1 };
  function openQuick(id, ci) {
    q = { p: byId(id), ci: ci || 0, size: null, qty: 1 }; renderQuick(); openPanel('quickPanel');
  }
  function renderQuick() {
    var p = q.p, sizes = p.sizes.map(function (s) { var out = p.oos.indexOf(s) > -1; return '<button class="kh-size" data-size="' + s + '" aria-pressed="' + (q.size === s) + '"' + (out ? ' disabled title="Out of stock"' : '') + '>' + s + '</button>'; }).join('');
    var sw = p.colors.map(function (c, i) { return '<button class="kh-sw kh-sw--lg" style="--c:' + c[1] + '" data-qci="' + i + '" aria-pressed="' + (i === q.ci) + '" aria-label="' + c[0] + '"></button>'; }).join('');
    $('#quickBody').html('<div class="kh-quick"><div class="kh-quick__img">' + art(p.type, p.colors[q.ci][1], p.bg, +p.id.slice(1), p.name, false) + '</div><div><h3>' + p.name + '</h3><div style="font-weight:500">' + INR(p.price) + '</div><div class="kh-label" style="margin-top:.6rem"><span>Colour: ' + p.colors[q.ci][0] + '</span></div><div class="kh-swatches">' + sw + '</div></div></div>' +
      '<div class="kh-label"><span>Size</span><a href="#" class="kh-link" style="font-size:.82rem;font-weight:500" id="sizeGuide">Size guide</a></div><div class="kh-sizes" role="group" aria-label="Size">' + sizes + '</div><div class="kh-err" id="qErr" role="alert"></div>' +
      '<div class="kh-label"><span>Quantity</span></div><div class="kh-step"><button id="qMinus" aria-label="Decrease">−</button><output id="qQty">' + q.qty + '</output><button id="qPlus" aria-label="Increase">+</button></div>');
  }
  $(document).on('click', '[data-quick]', function (e) { e.preventDefault(); var $c = $(this).closest('.kh-card'); openQuick($(this).data('quick'), +($c.data('ci') || 0)); });
  $(document).on('click', '[data-qci]', function () { q.ci = +$(this).data('qci'); renderQuick(); });
  $(document).on('click', '#quickBody .kh-size', function () { q.size = $(this).data('size'); $('#quickBody .kh-size').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); $('#qErr').text(''); });
  $(document).on('click', '#qMinus', function () { q.qty = Math.max(1, q.qty - 1); $('#qQty').text(q.qty); });
  $(document).on('click', '#qPlus', function () { q.qty = Math.min(5, q.qty + 1); $('#qQty').text(q.qty); });
  $(document).on('click', '#sizeGuide', function (e) { e.preventDefault(); toast('Size guide opens here (Phase 07)', 'fa-ruler'); });
  $('#qAdd').on('click', function () {
    if (!q.size) { $('#qErr').text('Choose a size to add this to your bag.'); return; }
    var ex = st.bag.filter(function (l) { return l.id === q.p.id && l.ci === q.ci && l.size === q.size; })[0];
    if (ex) ex.qty = Math.min(5, ex.qty + q.qty); else st.bag.push({ id: q.p.id, ci: q.ci, size: q.size, qty: q.qty });
    syncBag(); closePanel(true); toast('Added to your bag'); setTimeout(function () { openPanel('bagPanel'); renderBag(); }, 180);
  });

  /* ---------- bag ---------- */
  function totals() { var n = 0, t = 0; st.bag.forEach(function (l) { n += l.qty; t += byId(l.id).price * l.qty; }); return { n: n, t: t }; }
  function persist() { if (window.KHDEMO) KHDEMO.patch(function (d) { d.bag = st.bag; d.wish = st.wish; }); }
  function syncBag() { persist(); var T = totals(); setCount('#bagCount, .js-bag-count', T.n); $('#bagBar').toggleClass('is-on', T.n > 0).find('.js-bar-total').text(INR(T.t)); $('#bagBar .js-bar-n').text(T.n + (T.n === 1 ? ' item' : ' items')); }
  function renderBag() {
    var T = totals();
    if (!st.bag.length) { $('#bagBody').html('<div class="kh-empty"><h3>Your bag is empty</h3><p>Add a style you love and send it to us on WhatsApp.</p><button class="kh-btn kh-btn--primary" data-close>Continue shopping</button></div>'); $('#bagFoot').hide(); return; }
    $('#bagFoot').show();
    $('#bagBody').html(st.bag.map(function (l, i) {
      var p = byId(l.id), c = p.colors[l.ci];
      return '<div class="kh-line" data-i="' + i + '"><div class="kh-line__img">' + art(p.type, c[1], p.bg, +p.id.slice(1), p.name, false) + '</div><div><h3>' + p.name + '</h3><div class="meta">' + c[0] + ' · Size ' + l.size + '</div><div class="kh-line__row"><div class="kh-step"><button data-l="-" aria-label="Decrease quantity">−</button><output>' + l.qty + '</output><button data-l="+" aria-label="Increase quantity">+</button></div><b style="font-variant-numeric:tabular-nums">' + INR(p.price * l.qty) + '</b></div><button class="kh-rm" data-rm>Remove</button></div></div>';
    }).join(''));
    $('#bagTotal').text(INR(T.t)); $('#bagN').text(T.n + (T.n === 1 ? ' item' : ' items'));
  }
  $(document).on('click', '[data-l]', function () { var i = +$(this).closest('.kh-line').data('i'), l = st.bag[i]; l.qty = Math.max(1, Math.min(5, l.qty + ($(this).data('l') === '+' ? 1 : -1))); syncBag(); renderBag(); });
  $(document).on('click', '[data-rm]', function () { var i = +$(this).closest('.kh-line').data('i'); st.bag.splice(i, 1); syncBag(); renderBag(); toast('Removed from your bag', 'fa-trash'); });

  /* ---------- WhatsApp order review (demo: no server call) ---------- */
  var enqSeq = 124;
  function buildMsg(ref, name, pay) {
    var lines = st.bag.map(function (l) { var p = byId(l.id); return l.qty + ' × ' + p.name + ' — ' + p.colors[l.ci][0] + ', ' + l.size + ' — ' + INR(p.price * l.qty); });
    return 'Hi KHAYA, I would like to order:\n' + lines.join('\n') + '\n\nTotal: ' + INR(totals().t) + '\nPayment: ' + pay + '\nName: ' + name + '\nEnquiry: ' + ref;
  }
  function renderReview() {
    $('#rvList').html(st.bag.map(function (l) { var p = byId(l.id); return '<li><span>' + l.qty + ' × ' + p.name + ' <small class="text-muted">(' + p.colors[l.ci][0] + ', ' + l.size + ')</small></span><b>' + INR(p.price * l.qty) + '</b></li>'; }).join(''));
    $('#rvTotal').text(INR(totals().t)); $('#rvForm').show(); $('#rvDone').hide(); $('#rvSubmit').show();
  }
  $(document).on('click', '#toReview', function () {
    if (!st.bag.length) return; closePanel(true); renderReview();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('reviewModal')).show();
  });
  $('#rvSubmit').on('click', function () {
    var name = $.trim($('#rvName').val()), ph = $.trim($('#rvPhone').val()).replace(/\D/g, ''), ok = true;
    $('#rvName').toggleClass('is-invalid', !name); $('#rvPhone').toggleClass('is-invalid', ph.length !== 10); $('#rvConsent').toggleClass('is-invalid', !$('#rvConsent').prop('checked'));
    ok = name && ph.length === 10 && $('#rvConsent').prop('checked'); if (!ok) { toast('Check the highlighted fields', 'fa-triangle-exclamation'); return; }
    var pay = $('input[name=pay]:checked').data('label'), ref = 'KH-DEMO-' + ('000000' + (enqSeq++)).slice(-6), msg = buildMsg(ref, name, pay);
    $('#rvForm').hide(); $('#rvSubmit').hide(); $('#rvRef').text(ref); $('#rvMsg').text(msg); $('#rvDone').show();
  });
  $(document).on('click', '#rvCopy', function () { var t = $('#rvMsg').text(), ok = function () { toast('Message copied'); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { toast('Select the message and copy it', 'fa-circle-info'); }); else toast('Select the message and copy it', 'fa-circle-info'); });
  $(document).on('click', '#rvReset', function () { st.bag = []; syncBag(); renderBag(); bootstrap.Modal.getInstance(document.getElementById('reviewModal')).hide(); toast('Demo bag cleared'); });

  /* ---------- search ---------- */
  function renderSearch(term) {
    term = $.trim(term).toLowerCase();
    if (!term) { $('#searchBody').html('<h4>Popular searches</h4><div class="kh-chips" style="flex-wrap:wrap;overflow:visible">' + ['Satin dress', 'Blazer', 'Co-ord set', 'Wide-leg trousers', 'Denim'].map(function (s) { return '<button class="kh-chip js-term">' + s + '</button>'; }).join('') + '</div><h4 style="margin-top:2rem">New in</h4>' + P.filter(function (p) { return p.tag; }).slice(0, 4).map(function (p) { return hit(p); }).join('')); return; }
    var r = P.filter(function (p) { return (p.name + ' ' + p.cat).toLowerCase().indexOf(term) > -1; });
    $('#searchBody').html(r.length ? '<h4>' + r.length + (r.length === 1 ? ' style' : ' styles') + ' for “' + $('<i>').text(term).html() + '”</h4>' + r.map(function (p) { return hit(p, term); }).join('') : '<div class="kh-empty"><h3>No match for “' + $('<i>').text(term).html() + '”</h3><p>Check the spelling or try a category such as dresses or denim.</p></div>');
  }
  function hit(p, term) { var n = p.name; if (term) n = n.replace(new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); return '<button class="kh-hit" data-quick="' + p.id + '"><span class="kh-hit__img">' + art(p.type, p.colors[0][1], p.bg, +p.id.slice(1), p.name, false) + '</span><span><b>' + n + '</b><small class="text-muted">' + p.cat + '</small></span><span>' + INR(p.price) + '</span></button>'; }
  $('#searchInput').on('input', function () { renderSearch(this.value); });
  $(document).on('click', '.js-term', function () { $('#searchInput').val($(this).text()).trigger('input'); });
  $(document).on('click', '.kh-hit', function () { closePanel(true); });

  /* ---------- filters ---------- */
  $(document).on('click', '#catChips .kh-chip', function () { $('#catChips .kh-chip').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); st.f.cat = $(this).data('cat'); renderGrid(true); });
  $(document).on('click', '#fSizes .kh-size', function () { var on = $(this).attr('aria-pressed') !== 'true'; $(this).attr('aria-pressed', on); });
  $('#fApply').on('click', function () {
    st.f.sizes = $('#fSizes .kh-size[aria-pressed=true]').map(function () { return $(this).data('size'); }).get(); st.f.price = $('#fPrice').val(); st.f.sort = $('#fSort').val();
    $('#filterDot').toggle(st.f.sizes.length > 0 || st.f.price !== 'any'); closePanel(); renderGrid(true);
  });
  $(document).on('click', '#fClear,#clearF', function () { st.f = { cat: 'all', sizes: [], price: 'any', sort: 'featured' }; $('#fSizes .kh-size').attr('aria-pressed', 'false'); $('#fPrice').val('any'); $('#fSort').val('featured'); $('#catChips .kh-chip').attr('aria-pressed', 'false').first().attr('aria-pressed', 'true'); $('#filterDot').hide(); renderGrid(true); });

  /* ---------- nav: mega menu, drawer accordion, language, rail controls ---------- */
  var megaT; function megaOpen(o) { clearTimeout(megaT); $('#mega').toggleClass('is-open', o); $('#megaBtn').attr('aria-expanded', o).toggleClass('is-on', o); }
  $('#megaBtn').on('mouseenter focus', function () { megaOpen(true); }).on('click', function () { megaOpen(!$('#mega').hasClass('is-open')); });
  $('#megaWrap').on('mouseleave', function () { megaT = setTimeout(function () { megaOpen(false); }, 160); }).on('mouseenter', function () { clearTimeout(megaT); });
  $(document).on('keydown', function (e) { if (e.key === 'Escape') megaOpen(false); });
  $(document).on('click', '.kh-navlist button', function () { var $s = $('#' + $(this).attr('aria-controls')), open = $(this).attr('aria-expanded') !== 'true'; $(this).attr('aria-expanded', open); bootstrap.Collapse.getOrCreateInstance($s[0], { toggle: false })[open ? 'show' : 'hide'](); });
  $(document).on('click', '.kh-lang button, .js-lang', function () { st.lang = $(this).data('lang'); applyLang(); toast(st.lang === 'ml' ? 'Language: Malayalam (preview strings)' : 'Language: English', 'fa-language'); });
  $('#railPrev,#railNext').on('click', function () { var r = document.getElementById('railNew'); r.scrollBy({ left: (this.id === 'railNext' ? 1 : -1) * Math.min(r.clientWidth * .8, 640), behavior: REDUCED ? 'auto' : 'smooth' }); });
  $(document).on('click', '.js-go', function (e) { var id = $(this).attr('href'); if (id && id.charAt(0) === '#' && $(id).length) { e.preventDefault(); closePanel(true); megaOpen(false); $(id)[0].scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); } });
  $(document).on('click', 'a[href="#"]', function (e) { if (!$(this).data('quick')) e.preventDefault(); });

  /* ---------- hero scene + category art + lookbook ---------- */
  function heroScene() {
    var looks = [{ x: 190, p: 'p9', t: 'dress', f: '#ECDDD9', s: 1.12 }, { x: 480, p: 'p3', t: 'jacket', f: '#EADFD0', s: 1.18 }, { x: 770, p: 'p5', t: 'trouser', f: '#242020', s: 1.12 }];
    var o = '<svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMax meet" role="group" aria-label="Autumn Edit: three looks on a rail. Placeholder illustration."><line x1="0" y1="46" x2="960" y2="46" stroke="rgba(250,247,242,.7)" stroke-width="3"/>';
    looks.forEach(function (l, i) {
      var p = byId(l.p), c = l.f;
      o += '<g class="hero-look" tabindex="0" role="button" aria-label="Quick add ' + p.name + '" data-quick="' + p.id + '" transform="translate(' + l.x + ',46) scale(' + l.s + ')">' + hung(l.t, c, 'rgba(250,247,242,.9)') +
        '<g transform="translate(60,380)"><g class="tagswing"><path d="M0 0 L-8 22 H8Z" fill="none"/></g></g></g>';
    });
    return o + '</svg>';
  }
  function lookStage() {
    return '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder illustration of a two-piece look"><rect width="400" height="500" fill="#ECDDD9"/>' + folds('#ECDDD9', 5) +
      '<line x1="0" y1="40" x2="400" y2="40" stroke="rgba(36,32,32,.6)" stroke-width="2"/>' +
      '<g transform="translate(112,40) scale(.62)">' + hung('top', '#EADFD0', 'rgba(36,32,32,.8)') + '</g><g transform="translate(290,40) scale(.62)">' + hung('trouser', '#65090F', 'rgba(36,32,32,.8)') + '</g>' +
      '<text x="12" y="488" font-family="DM Sans,sans-serif" font-size="10" fill="rgba(36,32,32,.55)">Photography placeholder · demo</text></svg>';
  }
  var lookItems = { a: { id: 'p4', x: 28, y: 30 }, b: { id: 'p5', x: 72, y: 38 } };
  function selectLook(k) {
    var it = lookItems[k], p = byId(it.id); $('.kh-hot').attr('aria-pressed', 'false'); $('.kh-hot[data-k=' + k + ']').attr('aria-pressed', 'true');
    $('#lookSel').html('<h3>' + p.name + '</h3><div class="meta">' + INR(p.price) + ' · ' + p.colors.length + ' colours · XS–XL</div><button class="kh-btn kh-btn--primary" data-quick="' + p.id + '"><i class="fa-solid fa-plus"></i> Choose size</button>');
    sway($('#lookStage .hang')[k === 'a' ? 0 : 1], 4);
  }
  $(document).on('click', '.kh-hot', function () { selectLook($(this).data('k')); });
  $(document).on('click keydown', '.hero-look', function (e) { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); openQuick($(this).data('quick'), 0); });

  /* ---------- WhatsApp preview bubble ---------- */
  function waBubble() { var l = [P[0], P[5]]; $('#waBub').text('Hi KHAYA, I would like to order:\n1 × ' + l[0].name + ' — Wine, M — ' + INR(l[0].price) + '\n1 × ' + l[1].name + ' — Burgundy, S — ' + INR(l[1].price) + '\n\nTotal: ' + INR(l[0].price + l[1].price) + '\nEnquiry: KH-DEMO-000123'); }

  /* ---------- init ---------- */
  $(function () {
    $('#heroScene').html(heroScene()); $('#catArt').length;
    CATS.forEach(function (c, i) { $('#cat-' + c.id).html(art(c.type, c.fill, c.bg, i + 20, c.name)); });
    $('#lookStage .kh-art').html(lookStage()); $('.kh-hot').each(function () { var it = lookItems[$(this).data('k')]; $(this).css({ left: it.x + '%', top: it.y + '%' }); });
    $('#megaArt').html(art('dress', '#ECDDD9', '#65090F', 3, 'Autumn Edit', false));
    $('#col-1').html(art('coat', '#B89F8E', '#430609', 31, 'The Autumn Edit')); $('#col-2').html(art('jacket', '#EADFD0', '#8C252D', 32, 'Workday Tailoring')); $('#col-3').html(art('dress', '#242020', '#ECDDD9', 33, 'Evening Edit'));
    renderRail(); renderGrid(false); selectLook('a'); waBubble(); syncBag(); setCount('#wishCount, .js-wish-count', Object.keys(st.wish).length); renderSearch(''); applyLang();
    $('#fSizes').html(S.map(function (s) { return '<button class="kh-size" data-size="' + s + '" aria-pressed="false">' + s + '</button>'; }).join(''));

    if (window.gsap && !REDUCED) {
      if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      gsap.from('.kh-hero h1 .ln>span', { yPercent: 105, duration: 1, stagger: .14, ease: 'power3.out', delay: .1 });
      gsap.from('.kh-hero__copy p, .kh-hero__cta', { opacity: 0, y: 14, duration: .8, stagger: .12, delay: .55, ease: 'power2.out' });
      $('#heroScene .hang').each(function (i, el) {
        el.animate([{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 700, delay: 250 + i * 170, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
        setTimeout(function () { sway(el, 4.5 - i * .6); }, 950 + i * 170);
      });
      if (window.ScrollTrigger) {
        ScrollTrigger.batch('.kh-cat', { once: true, start: 'top 92%', onEnter: function (b) { gsap.from(b, { opacity: 0, y: 24, duration: .7, stagger: .08, ease: 'power2.out', clearProps: 'all' }); } });
        ScrollTrigger.batch('.kh-steps li', { once: true, start: 'top 92%', onEnter: function (b) { gsap.from(b, { opacity: 0, x: -16, duration: .6, stagger: .12, ease: 'power2.out', clearProps: 'all' }); } });
      }
    } else { $('#heroScene .hang').each(function () { }); }
    /* hero hover sway */
    $('#heroScene').on('mouseenter', '.hero-look', function () { sway($(this).find('.hang')[0], 5); });
  });
  window.KHS = { st: st, P: P, CATS: CATS, byId: byId, INR: INR, art: art, hung: hung, folds: folds, lum: lum, sway: sway, toast: toast, openPanel: openPanel, closePanel: closePanel, openQuick: openQuick, cardHTML: cardHTML, syncBag: syncBag, renderBag: renderBag, totals: totals, setCount: setCount, buildMsg: buildMsg, renderReview: renderReview };
})(jQuery);
