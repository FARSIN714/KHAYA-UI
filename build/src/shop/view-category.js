/* Shop view: category page (route #category-<id>). DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict';
  var K = window.KHS, P = K.P, INR = K.INR;
  var CAT = {
    dresses: { name: 'Dresses', intro: 'Slip, shirt and bodycon cuts in wine, ivory and ink. Choose a colour, pick your size and send your bag on WhatsApp.', types: ['dress', 'dress', 'dress'], fills: ['#65090F', '#ECDDD9', '#242020'], bg: '#ECDDD9',
      subs: [['Slip dresses', /slip/i], ['Shirt dresses', /shirt dress/i], ['Bodycon', /bodycon/i], ['Midi', /midi dress/i]] },
    tops: { name: 'Tops and shirts', intro: 'Blouses and knits that move from desk to dinner. Neckline and sleeve details are listed on each style.', types: ['top', 'top', 'top'], fills: ['#E7CDC8', '#EADFD0', '#242020'], bg: '#F1EBE2',
      subs: [['Blouses', /blouse/i], ['Knit tops', /knit|polo/i], ['Shirts', /shirt(?! dress)/i], ['Tees', /tee/i]] },
    coords: { name: 'Co-ords', intro: 'Matching sets styled to wear together or apart. Top and bottom are chosen in the same size or you can ask us on WhatsApp about mixing.', types: ['coord', 'coord', 'coord'], fills: ['#65090F', '#D9B8B2', '#EADFD0'], bg: '#8C252D',
      subs: [['Two-piece sets', /set/i], ['Skirt sets', /skirt set/i], ['Trouser sets', /trouser set/i]] },
    denim: { name: 'Denim', intro: 'High-rise cuts in indigo and a washed blue. Each style has a size guide with measurements in cm and inches.', types: ['trouser', 'trouser', 'trouser'], fills: ['#3B4A63', '#8DA0B8', '#3B4A63'], bg: '#E3D8CF',
      subs: [['Straight', /straight/i], ['Wide-leg', /wide/i], ['Skinny', /skinny/i], ['Shorts', /short/i]] },
    trousers: { name: 'Trousers and skirts', intro: 'Wide-leg trousers and pleated skirts that pair with the tops and layers in this edit.', types: ['trouser', 'skirt', 'trouser'], fills: ['#3A3535', '#EADFD0', '#B89F8E'], bg: '#430609',
      subs: [['Wide-leg trousers', /wide-leg/i], ['Tailored trousers', /tailored/i], ['Skirts', /skirt/i]] },
    outerwear: { name: 'Outerwear', intro: 'Blazers, a belted trench and a cropped jacket to finish a look. Sizes marked unavailable are out of stock in this demo.', types: ['jacket', 'coat', 'jacket'], fills: ['#65090F', '#B89F8E', '#D9B8B2'], bg: '#F1EBE2',
      subs: [['Blazers', /blazer/i], ['Trench coats', /trench/i], ['Jackets', /jacket/i], ['Cardigans', /cardigan/i]] }
  };
  var COLL = { dresses: 'The Autumn Edit', tops: 'Workday Tailoring', coords: 'The Autumn Edit', denim: 'Everyday Denim', trousers: 'Workday Tailoring', outerwear: 'Evening Edit' };
  var st = { sub: 'all', sort: 'featured' };

  function banner(c) {
    var xs = [190, 480, 770], o = '<svg viewBox="0 0 960 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Placeholder illustration of ' + c.name.toLowerCase() + ' on a rail"><rect width="960" height="400" fill="' + c.bg + '"/>' + K.folds(c.bg, 11) +
      '<line x1="0" y1="30" x2="960" y2="30" stroke="' + (K.lum(c.bg) > .5 ? 'rgba(36,32,32,.6)' : 'rgba(250,247,242,.7)') + '" stroke-width="3"/>';
    xs.forEach(function (x, i) { o += '<g transform="translate(' + x + ',30) scale(.78)">' + K.hung(c.types[i], c.fills[i], K.lum(c.bg) > .5 ? 'rgba(36,32,32,.8)' : 'rgba(250,247,242,.9)') + '</g>'; });
    return o + '<text x="14" y="388" font-family="DM Sans,sans-serif" font-size="11" fill="' + (K.lum(c.bg) > .5 ? 'rgba(36,32,32,.55)' : 'rgba(250,247,242,.6)') + '">Photography placeholder · demo</text></svg>';
  }
  function subOf(c, p) { for (var i = 0; i < c.subs.length; i++) if (c.subs[i][1].test(p.name)) return c.subs[i][0]; return null; }
  function items(id, c) {
    var r = P.filter(function (p) { return p.cat === id && (st.sub === 'all' || subOf(c, p) === st.sub); });
    if (st.sort === 'low') r.sort(function (a, b) { return a.price - b.price; });
    if (st.sort === 'high') r.sort(function (a, b) { return b.price - a.price; });
    return r;
  }
  function renderGrid(id, c, skel) {
    var r = items(id, c), n = r.length;
    $('#ctCount').text(n + (n === 1 ? ' style' : ' styles'));
    if (skel) { $('#ctGrid').attr('aria-busy', 'true').html(r.concat([]).slice(0, 4).map(function () { return '<div class="ls-sk" aria-hidden="true"><div class="ls-sk__m"></div><div class="ls-sk__l"></div><div class="ls-sk__l ls-sk__l--s"></div></div>'; }).join('')); return; }
    $('#ctGrid').attr('aria-busy', 'false').html(n ? r.map(function (p) { return K.cardHTML(p); }).join('') : '<div class="kh-empty"><h3>No styles here yet</h3><p>This sub-category has no styles in the demo catalogue. <a href="#shop" class="kh-link">See all styles</a></p></div>');
    $('#ctGrid .kh-card').each(function (i) { $(this).addClass('ls-in').css('animation-delay', Math.min(i, 8) * 45 + 'ms'); });
  }

  KHV.register('category', {
    render: function ($r, id) {
      if (!CAT[id]) id = 'dresses'; var c = CAT[id]; st = { sub: 'all', sort: 'featured' };
      var total = P.filter(function (p) { return p.cat === id; }).length;
      var chips = '<button type="button" class="kh-chip" data-sub="all" aria-pressed="true">All <span>' + total + '</span></button>' + c.subs.map(function (x) {
        var n = P.filter(function (p) { return p.cat === id && subOf(c, p) === x[0]; }).length;
        return '<button type="button" class="kh-chip" data-sub="' + x[0] + '" aria-pressed="false"' + (n ? '' : ' disabled title="No styles yet in the demo catalogue"') + '>' + x[0] + ' <span>' + n + '</span></button>';
      }).join('');
      var others = Object.keys(CAT).filter(function (k) { return k !== id; }).map(function (k) { return '<a href="#category-' + k + '">' + CAT[k].name + '</a>'; }).join('');
      $r.html('<section class="ct-banner" style="--bg:' + c.bg + '"><div class="wrap ct-banner__in"><div class="ct-banner__t">' +
        '<nav class="sh-crumbs" aria-label="Breadcrumb"><a href="#shop">Home</a><a href="#shop">Shop</a><span aria-current="page">' + c.name + '</span></nav>' +
        '<h1>' + c.name + '</h1><p>' + c.intro + '</p><p class="ct-banner__n">' + total + ' styles in this demonstration catalogue</p></div><div class="ct-banner__art">' + banner(c) + '</div></div></section>' +
        '<div class="wrap ct-body"><div class="ct-bar"><div class="kh-chips ct-chips" id="ctChips" role="group" aria-label="Sub-category">' + chips + '</div>' +
        '<div class="ct-bar__r"><p class="ls-count" id="ctCount" aria-live="polite" role="status"></p><label class="ls-sort"><span>Sort</span><select id="ctSort" class="form-select"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div></div>' +
        '<div class="kh-grid ct-grid" id="ctGrid"></div>' +
        '<a class="ct-coll" href="#shop"><span class="ct-coll__art" aria-hidden="true">' + K.art('coat', '#B89F8E', '#430609', 31, COLL[id], false) + '</span><span class="ct-coll__t"><span class="kh-tag kh-tag--dark">Collection</span><b>' + COLL[id] + '</b><span>Shop the collection <i class="fa-solid fa-arrow-right"></i></span></span></a>' +
        '<div class="ct-fit"><div><h2>Size and fit</h2><p>Every style has a size guide with measurements in cm and inches. If you are between sizes, send us your measurements on WhatsApp and we will confirm the best size before you pay.</p></div><a class="kh-btn kh-btn--outline" href="#product-' + (P.filter(function (p) { return p.cat === id; })[0] || P[0]).id + '">See a size guide</a></div>' +
        '<nav class="ct-other" aria-label="Other categories"><h2>More categories</h2><div>' + others + '</div></nav></div>');
      renderGrid(id, c);
      $r.on('click.view', '#ctChips [data-sub]', function () { st.sub = $(this).data('sub'); $('#ctChips .kh-chip').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); renderGrid(id, c, true); setTimeout(function () { renderGrid(id, c); }, 400); });
      $r.on('change.view', '#ctSort', function () { st.sort = this.value; renderGrid(id, c, true); setTimeout(function () { renderGrid(id, c); }, 400); });
    }
  });
})(jQuery);
