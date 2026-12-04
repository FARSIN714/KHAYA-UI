/* Shop view: product listing (route #shop). DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict';
  var K = window.KHS, P = K.P, INR = K.INR;
  var FAM = { Wine: 'burgundy', Burgundy: 'burgundy', Rosewood: 'burgundy', Ivory: 'ivory', Sand: 'ivory', Blush: 'blush', Ink: 'dark', Charcoal: 'dark', Indigo: 'blue', Washed: 'blue', Camel: 'camel' };
  var FAMS = [['burgundy', 'Burgundy tones', '#65090F'], ['blush', 'Blush', '#D9B8B2'], ['ivory', 'Ivory and sand', '#EADFD0'], ['camel', 'Camel', '#B89F8E'], ['blue', 'Denim blue', '#3B4A63'], ['dark', 'Ink and charcoal', '#242020']];
  var CATN = { dresses: 'Dresses', tops: 'Tops and shirts', coords: 'Co-ords', denim: 'Denim', trousers: 'Trousers and skirts', outerwear: 'Outerwear' };
  var PRICES = [['any', 'Any price'], ['u2500', 'Under ' + INR(2500)], ['m', INR(2500) + ' to ' + INR(4500)], ['o4500', 'Over ' + INR(4500)]];
  var SIZES = ['XS', 'S', 'M', 'L', 'XL'];
  var PAGE = 8;
  var HANGER = '<svg class="ls-hanger" viewBox="100 28 200 80" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M200 76 V62 C200 46 214 38 224 44 C234 50 230 64 218 62"/><path d="M200 76 L112 101 M200 76 L288 101"/></g></svg>';
  var s, timer, $root;

  function fresh() { return { cat: 'all', sizes: [], fam: [], price: 'any', avail: [], sort: 'featured', cols: window.innerWidth >= 1200 ? 4 : 3, shown: PAGE }; }
  function list() {
    var r = P.filter(function (p) {
      if (s.cat !== 'all' && p.cat !== s.cat) return false;
      if (s.sizes.length && !s.sizes.some(function (z) { return p.sizes.indexOf(z) > -1 && p.oos.indexOf(z) < 0; })) return false;
      if (s.fam.length && !p.colors.some(function (c) { return s.fam.indexOf(FAM[c[0]]) > -1; })) return false;
      if (s.price === 'u2500' && p.price > 2500) return false;
      if (s.price === 'm' && (p.price <= 2500 || p.price > 4500)) return false;
      if (s.price === 'o4500' && p.price <= 4500) return false;
      if (s.avail.indexOf('new') > -1 && p.tag !== 'New') return false;
      if (s.avail.indexOf('full') > -1 && p.oos.length) return false;
      return true;
    });
    if (s.sort === 'new') r.sort(function (a, b) { return (b.tag === 'New') - (a.tag === 'New'); });
    if (s.sort === 'low') r.sort(function (a, b) { return a.price - b.price; });
    if (s.sort === 'high') r.sort(function (a, b) { return b.price - a.price; });
    return r;
  }
  function chips() {
    var c = [];
    if (s.cat !== 'all') c.push(['cat', s.cat, CATN[s.cat]]);
    s.sizes.forEach(function (z) { c.push(['sizes', z, 'Size ' + z]); });
    s.fam.forEach(function (f) { c.push(['fam', f, FAMS.filter(function (x) { return x[0] === f; })[0][1]]); });
    if (s.price !== 'any') c.push(['price', s.price, PRICES.filter(function (x) { return x[0] === s.price; })[0][1]]);
    s.avail.forEach(function (a) { c.push(['avail', a, a === 'new' ? 'New arrivals' : 'All sizes in stock']); });
    return c;
  }
  function filtersHTML(pfx) {
    var cnt = function (id) { return P.filter(function (p) { return id === 'all' || p.cat === id; }).length; };
    var h = '<div class="ls-f"><fieldset class="ls-g"><legend>Category</legend>';
    ['all'].concat(Object.keys(CATN)).forEach(function (id) {
      h += '<label class="ls-opt"><input type="radio" name="' + pfx + 'cat" data-k="cat" value="' + id + '"' + (s.cat === id ? ' checked' : '') + '><span>' + (id === 'all' ? 'All styles' : CATN[id]) + '</span><em>' + cnt(id) + '</em></label>';
    });
    h += '</fieldset><fieldset class="ls-g"><legend>Size <small>in stock only</small></legend><div class="ls-sizes">';
    SIZES.forEach(function (z) { h += '<button type="button" class="kh-size" data-k="sizes" data-v="' + z + '" aria-pressed="' + (s.sizes.indexOf(z) > -1) + '">' + z + '</button>'; });
    h += '</div></fieldset><fieldset class="ls-g"><legend>Colour</legend>';
    FAMS.forEach(function (f) { h += '<label class="ls-opt"><input type="checkbox" data-k="fam" value="' + f[0] + '"' + (s.fam.indexOf(f[0]) > -1 ? ' checked' : '') + '><i class="ls-dot" style="--c:' + f[2] + '"></i><span>' + f[1] + '</span></label>'; });
    h += '</fieldset><fieldset class="ls-g"><legend>Price</legend>';
    PRICES.forEach(function (x) { h += '<label class="ls-opt"><input type="radio" name="' + pfx + 'price" data-k="price" value="' + x[0] + '"' + (s.price === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; });
    h += '</fieldset><fieldset class="ls-g"><legend>Availability</legend>';
    h += '<label class="ls-opt"><input type="checkbox" data-k="avail" value="new"' + (s.avail.indexOf('new') > -1 ? ' checked' : '') + '><span>New arrivals</span></label>';
    h += '<label class="ls-opt"><input type="checkbox" data-k="avail" value="full"' + (s.avail.indexOf('full') > -1 ? ' checked' : '') + '><span>All sizes in stock</span></label></fieldset></div>';
    return h;
  }
  function renderFilters() {
    $('#lsSide').html('<div class="ls-sidehead"><h2>Filters</h2><button type="button" class="ls-clear" data-clear>Clear all</button></div>' + filtersHTML('d'));
    $('#lsSheetBody').html(filtersHTML('m'));
    var n = chips().length, c = list().length;
    $('#lsFilterN').text(n).prop('hidden', n === 0);
    $('#lsSheetShow').text('Show ' + c + (c === 1 ? ' style' : ' styles'));
    $('#lsSide .ls-clear').prop('hidden', !n);
  }
  function renderActive() {
    var c = chips();
    $('#lsActive').html(c.length ? c.map(function (x) { return '<button type="button" class="ls-chip" data-rm="' + x[0] + '" data-v="' + x[1] + '" aria-label="Remove filter ' + x[2] + '">' + x[2] + ' <i class="fa-solid fa-xmark"></i></button>'; }).join('') + '<button type="button" class="ls-chip ls-chip--clear" data-clear>Clear all</button>' : '');
  }
  function skeleton() {
    var h = '';
    for (var i = 0; i < Math.min(8, Math.max(4, list().length)); i++) h += '<div class="ls-sk" aria-hidden="true"><div class="ls-sk__m"></div><div class="ls-sk__l"></div><div class="ls-sk__l ls-sk__l--s"></div></div>';
    $('#lsGrid').attr('aria-busy', 'true').html(h); $('#lsMore').empty();
  }
  function renderGrid(prev) {
    var all = list(), shown = all.slice(0, s.shown), n = all.length;
    $('#lsCount').text(n + (n === 1 ? ' style' : ' styles'));
    $('#lsGrid').attr('aria-busy', 'false').attr('data-cols', s.cols);
    if (!n) {
      $('#lsGrid').html('<div class="kh-empty ls-empty">' + HANGER + '<h3>No styles match these filters</h3><p>Try a different size or colour, or clear the filters to see all ' + P.length + ' demo styles.</p><button type="button" class="kh-btn kh-btn--outline" data-clear>Clear filters</button></div>');
      $('#lsMore').empty(); return;
    }
    $('#lsGrid').html(shown.map(function (p) { return K.cardHTML(p); }).join(''));
    $('#lsGrid .kh-card').each(function (i) { if (i >= (prev || 0)) $(this).addClass('ls-in').css('animation-delay', Math.min(i - (prev || 0), 8) * 45 + 'ms'); });
    $('#lsMore').html('<p class="ls-more__t">Showing ' + shown.length + ' of ' + n + (n === 1 ? ' style' : ' styles') + '</p><div class="ls-more__bar" aria-hidden="true"><i style="width:' + Math.round(shown.length / n * 100) + '%"></i></div>' +
      (shown.length < n ? '<button type="button" class="kh-btn kh-btn--outline" id="lsLoad">Show ' + (n - shown.length) + ' more</button>' : ''));
  }
  function refresh(skel) {
    s.shown = PAGE; renderFilters(); renderActive(); clearTimeout(timer);
    var c = list().length; $('#lsCount').text(c + (c === 1 ? ' style' : ' styles'));
    if (skel) { skeleton(); timer = setTimeout(function () { renderGrid(0); }, 500); } else renderGrid(0);
  }
  function setFilter(k, v, on) {
    if (k === 'cat' || k === 'price') s[k] = v;
    else { var a = s[k], i = a.indexOf(v); if (on === undefined) on = i < 0; if (on && i < 0) a.push(v); if (!on && i > -1) a.splice(i, 1); }
  }

  KHV.register('shop', {
    render: function ($r) {
      $root = $r; s = fresh();
      $r.html('<div class="wrap ls-page">' +
        '<nav class="sh-crumbs" aria-label="Breadcrumb"><a href="#shop">Home</a><span aria-current="page">All styles</span></nav>' +
        '<header class="sh-pagehead"><h1>All styles</h1><p>The Autumn Edit and everyday essentials. This is a demonstration catalogue of ' + P.length + ' styles with illustrated placeholders instead of photography.</p></header>' +
        '<div class="ls"><aside class="ls-side" id="lsSide" aria-label="Filters"></aside><section class="ls-main" aria-label="Products">' +
        '<div class="ls-bar"><div class="ls-bar__l"><button type="button" class="ls-fbtn" data-open="lsSheet"><i class="fa-solid fa-sliders"></i> Filters <b id="lsFilterN" hidden>0</b></button><p class="ls-count" id="lsCount" aria-live="polite" role="status"></p></div>' +
        '<div class="ls-bar__r"><div class="ls-dens" role="group" aria-label="Grid density"><button type="button" data-cols="2" aria-label="2 columns">2</button><button type="button" data-cols="3" aria-label="3 columns">3</button><button type="button" data-cols="4" aria-label="4 columns">4</button></div>' +
        '<label class="ls-sort"><span>Sort</span><select id="lsSort" class="form-select" aria-label="Sort products"><option value="featured">Featured</option><option value="new">New first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div></div>' +
        '<div class="ls-active" id="lsActive"></div><div class="kh-grid ls-grid" id="lsGrid"></div><div class="ls-more" id="lsMore"></div></section></div>' +
        '<aside class="kh-drawer kh-drawer--adapt" id="lsSheet" role="dialog" aria-modal="true" aria-labelledby="lsSheetT" aria-hidden="true"><span class="kh-grab"></span>' +
        '<div class="kh-drawer__head"><h2 id="lsSheetT">Filters</h2><button class="kh-iconbtn" data-close aria-label="Close filters"><i class="fa-solid fa-xmark"></i></button></div>' +
        '<div class="kh-drawer__body" id="lsSheetBody"></div><div class="kh-drawer__foot ls-sheetfoot"><button type="button" class="kh-btn kh-btn--outline" data-clear>Clear</button><button type="button" class="kh-btn kh-btn--primary" id="lsSheetShow" data-close>Show styles</button></div></aside></div>');
      $('#lsGrid').attr('data-cols', s.cols); $('.ls-dens button[data-cols=' + s.cols + ']').attr('aria-pressed', 'true');
      $r.on('change.view', '.ls-f input', function () { var $i = $(this); setFilter($i.data('k'), $i.val(), $i.is(':checkbox') ? $i.prop('checked') : undefined); refresh(true); });
      $r.on('click.view', '.ls-f .kh-size', function () { setFilter('sizes', $(this).data('v')); refresh(true); });
      $r.on('click.view', '.ls-chip[data-rm]', function () { var k = $(this).data('rm'), v = String($(this).data('v')); if (k === 'cat') s.cat = 'all'; else if (k === 'price') s.price = 'any'; else setFilter(k, v, false); refresh(true); });
      $r.on('click.view', '[data-clear]', function () { var c = s.cols, so = s.sort; s = fresh(); s.cols = c; s.sort = so; refresh(true); });
      $r.on('change.view', '#lsSort', function () { s.sort = this.value; refresh(true); });
      $r.on('click.view', '.ls-dens button', function () { s.cols = +$(this).data('cols'); $('.ls-dens button').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); $('#lsGrid').attr('data-cols', s.cols); });
      $r.on('click.view', '#lsLoad', function () { var prev = s.shown; s.shown = 99; renderGrid(prev); $('#lsGrid .kh-card').eq(prev).find('a').first().trigger('focus'); });
      refresh(false);
    }
  });
})(jQuery);
