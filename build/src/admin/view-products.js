/* Admin product management list. DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict';
  var A = window.ADM, D = A.data;
  function store() { if (!A.f3) { A.f3 = { seq: 100, products: D.products.map(function (p) { var s = {}; for (var c in p.stock) s[c] = $.extend({}, p.stock[c]); return $.extend({}, p, { stock: s, colors: p.colors.map(function (x) { return x.slice(); }), sizes: p.sizes.slice() }); }) }; } return A.f3; }
  store();
  A.f3.metrics = A.f3.metrics || function (p) { var t = 0, low = 0, out = 0, cells = 0; p.colors.forEach(function (c, ci) { p.sizes.forEach(function (s) { var n = (p.stock[ci] && p.stock[ci][s]) || 0; t += n; cells++; if (n === 0) out++; else if (n <= 3) low++; }); }); return { total: t, low: low, out: out, cells: cells }; };
  var CN = { dresses: 'Dresses', tops: 'Tops & shirts', coords: 'Co-ords', denim: 'Denim', trousers: 'Trousers & skirts', outerwear: 'Outerwear' };
  var st = { tab: 'all', q: '', cat: 'all', stock: 'all', sort: 'updated', dir: -1, page: 1, view: 'table', sel: {}, confirm: null }, PER = 8, tok = 0, loaded = false, $root;
  function P() { return store().products; }
  function stockState(p) { var m = A.f3.metrics(p); return m.total === 0 ? 'out' : (m.low > 0 ? 'low' : 'in'); }
  function filtered() {
    var q = st.q.toLowerCase(); var L = P().filter(function (p) {
      if (st.tab !== 'all' && p.status !== st.tab) return false; if (st.cat !== 'all' && p.cat !== st.cat) return false;
      if (st.stock !== 'all' && stockState(p) !== st.stock) return false; if (q && (p.name + ' ' + p.sku).toLowerCase().indexOf(q) < 0) return false; return true;
    });
    var k = st.sort, g = { name: function (p) { return p.name.toLowerCase(); }, price: function (p) { return p.price; }, stock: function (p) { return A.f3.metrics(p).total; }, sold: function (p) { return p.sold30; }, updated: function (p) { return +p.updated; } }[k];
    L.sort(function (a, b) { var x = g(a), y = g(b); return (x < y ? -1 : x > y ? 1 : 0) * st.dir; }); return L;
  }
  function counts() { var c = { all: 0, published: 0, draft: 0, archived: 0 }; P().forEach(function (p) { c.all++; c[p.status]++; }); return c; }
  function th(k, label, cls) { var on = st.sort === k; return '<th class="' + (cls || '') + '" scope="col" aria-sort="' + (on ? (st.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button data-sort="' + k + '">' + label + (on ? ' <i class="fa-solid fa-arrow-' + (st.dir > 0 ? 'up' : 'down') + '" style="font-size:.65rem"></i>' : '') + '</button></th>'; }
  function stockCell(p) {
    var m = A.f3.metrics(p), s = stockState(p), pctv = Math.min(100, Math.round(m.total / Math.max(1, m.cells * 15) * 100));
    return '<div class="pm-stock"><span class="pm-stock__n">' + m.total + ' units</span><div class="ad-meter" aria-hidden="true"><i style="width:' + pctv + '%"></i></div>' + (s === 'out' ? A.pill('out', 'Out of stock') : (s === 'low' ? A.pill('low', m.low + (m.low === 1 ? ' variant low' : ' variants low')) : '')) + '</div>';
  }
  function row(p) {
    var chk = !!st.sel[p.id];
    return '<tr data-id="' + p.id + '" class="' + (chk ? 'is-sel' : '') + '"><td class="pm-c"><input type="checkbox" class="pm-chk" aria-label="Select ' + A.esc(p.name) + '"' + (chk ? ' checked' : '') + '></td>' +
      '<td><a class="ad-prod" href="#productedit-' + p.id + '"><span class="ad-prod__i">' + A.thumb(p) + '</span><span style="min-width:0"><b>' + A.esc(p.name) + '</b><small>' + CN[p.cat] + '</small></span></a></td>' +
      '<td class="hide-sm">' + p.sku + '</td><td>' + A.pill(p.status) + '</td><td class="num">' + A.INR(p.price) + '</td><td class="hide-xs">' + stockCell(p) + '</td><td class="num hide-sm">' + p.sold30 + '</td><td class="hide-md">' + A.date(p.updated) + '</td>' +
      '<td class="pm-c"><button class="kh-iconbtn pm-more" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for ' + A.esc(p.name) + '"><i class="fa-solid fa-ellipsis"></i></button></td></tr>';
  }
  function card(p) {
    var chk = !!st.sel[p.id];
    return '<article class="pm-card' + (chk ? ' is-sel' : '') + '" data-id="' + p.id + '"><div class="pm-card__m"><input type="checkbox" class="pm-chk" aria-label="Select ' + A.esc(p.name) + '"' + (chk ? ' checked' : '') + '><a href="#productedit-' + p.id + '" tabindex="-1" aria-hidden="true"><span class="pm-card__i">' + A.thumb(p) + '</span></a></div>' +
      '<div class="pm-card__b"><a href="#productedit-' + p.id + '"><b>' + A.esc(p.name) + '</b></a><div class="pm-card__r"><span>' + A.INR(p.price) + '</span>' + A.pill(p.status) + '</div><div class="pm-card__r"><small>' + A.f3.metrics(p).total + ' units</small><button class="kh-iconbtn pm-more" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for ' + A.esc(p.name) + '"><i class="fa-solid fa-ellipsis"></i></button></div></div></article>';
  }
  function skeleton() { var r = ''; for (var i = 0; i < 6; i++) r += '<tr><td colspan="9" style="padding:.9rem"><div style="display:flex;gap:.8rem;align-items:center"><div class="ad-sk" style="width:40px;height:50px"></div><div style="flex:1"><div class="ad-sk" style="height:12px;width:40%;margin-bottom:.5rem"></div><div class="ad-sk" style="height:10px;width:20%"></div></div></div></td></tr>'; return '<div class="ad-tablewrap" aria-busy="true" aria-label="Loading products"><table class="ad-table pm-table"><tbody>' + r + '</tbody></table></div>'; }
  function bulkBar() {
    var n = Object.keys(st.sel).length; if (!n) return '<div class="ad-bulk" id="pmBulk"></div>';
    if (st.confirm === 'delete') return '<div class="ad-bulk is-on" id="pmBulk" role="alertdialog" aria-label="Confirm delete"><span><b>Delete ' + n + (n === 1 ? ' product' : ' products') + '?</b> In the live system, products that have orders are archived instead.</span><span class="sp"></span><button class="kh-btn kh-btn--outline-light" data-bulk="cancel">Keep</button><button class="kh-btn kh-btn--ivory" data-bulk="delete-yes"><i class="fa-regular fa-trash-can"></i> Delete</button></div>';
    return '<div class="ad-bulk is-on" id="pmBulk"><span role="status"><b>' + n + '</b> selected</span><span class="sp"></span><button class="kh-btn kh-btn--outline-light" data-bulk="published"><i class="fa-solid fa-eye"></i> Publish</button><button class="kh-btn kh-btn--outline-light" data-bulk="archived"><i class="fa-solid fa-box-archive"></i> Archive</button><button class="kh-btn kh-btn--outline-light" data-bulk="delete"><i class="fa-regular fa-trash-can"></i> Delete</button><button class="kh-btn kh-btn--outline-light" data-bulk="clear" aria-label="Clear selection"><i class="fa-solid fa-xmark"></i></button></div>';
  }
  function body() {
    var L = filtered(), pages = Math.max(1, Math.ceil(L.length / PER)); if (st.page > pages) st.page = pages;
    var from = (st.page - 1) * PER, pg = L.slice(from, from + PER), allOn = pg.length && pg.every(function (p) { return st.sel[p.id]; });
    var h = bulkBar();
    if (!L.length) {
      h += '<div class="ad-empty"><i class="fa-regular fa-folder-open" style="font-size:1.6rem"></i><h3>' + (P().length ? 'No products match' : 'No products yet') + '</h3><p>' + (P().length ? 'Try a different search or clear the filters.' : 'Add your first product to start building the catalogue.') + '</p>' + (P().length ? '<button class="kh-btn kh-btn--outline" data-bulk="reset">Clear filters</button>' : '<a class="kh-btn kh-btn--primary" href="#productedit-new">Add product</a>') + '</div>';
    } else if (st.view === 'table') {
      h += '<div class="ad-tablewrap"><table class="ad-table pm-table"><thead><tr><th class="pm-c"><input type="checkbox" id="pmAll" aria-label="Select all on this page"' + (allOn ? ' checked' : '') + '></th>' + th('name', 'Product') + '<th class="hide-sm" scope="col">SKU</th><th scope="col">Status</th>' + th('price', 'Price', 'num') + th('stock', 'Stock', 'hide-xs') + th('sold', 'Sold (30d)', 'num hide-sm') + th('updated', 'Updated', 'hide-md') + '<th class="pm-c"><span class="visually-hidden">Actions</span></th></tr></thead><tbody>' + pg.map(row).join('') + '</tbody></table></div>';
    } else { h += '<div class="pm-grid">' + pg.map(card).join('') + '</div>'; }
    h += '<div class="ad-foot"><span aria-live="polite">' + (L.length ? 'Showing ' + (from + 1) + '–' + (from + pg.length) + ' of ' + L.length : '0 products') + '</span><nav class="pm-pager" aria-label="Pagination"><button class="kh-iconbtn" data-pg="' + (st.page - 1) + '" aria-label="Previous page"' + (st.page === 1 ? ' disabled' : '') + '><i class="fa-solid fa-angle-left"></i></button>';
    for (var i = 1; i <= pages; i++) h += '<button class="pm-pg" data-pg="' + i + '"' + (i === st.page ? ' aria-current="page"' : '') + '>' + i + '</button>';
    return h + '<button class="kh-iconbtn" data-pg="' + (st.page + 1) + '" aria-label="Next page"' + (st.page === pages ? ' disabled' : '') + '><i class="fa-solid fa-angle-right"></i></button></nav></div>';
  }
  function tabs() { var c = counts(); return ['all', 'published', 'draft', 'archived'].map(function (t) { return '<button role="tab" data-tab="' + t + '" aria-selected="' + (st.tab === t) + '">' + t.replace(/^./, function (x) { return x.toUpperCase(); }) + '<span class="c">' + c[t] + '</span></button>'; }).join(''); }
  function shell() {
    return '<div class="ad-head"><div><h1>Products</h1><p>Manage the catalogue, stock and what customers can see.</p></div><div class="ad-actions"><a class="kh-btn kh-btn--primary" href="#productedit-new"><i class="fa-solid fa-plus"></i> Add product</a></div></div>' +
      '<div class="ad-card"><div class="ad-tabs" role="tablist" aria-label="Product status" id="pmTabs">' + tabs() + '</div>' +
      '<div class="ad-toolbar"><input class="form-control grow" id="pmQ" type="search" placeholder="Search by name or SKU" aria-label="Search products" value="' + A.esc(st.q) + '">' +
      '<select class="form-select" id="pmCat" aria-label="Category"><option value="all">All categories</option>' + Object.keys(CN).map(function (k) { return '<option value="' + k + '"' + (st.cat === k ? ' selected' : '') + '>' + CN[k] + '</option>'; }).join('') + '</select>' +
      '<select class="form-select" id="pmStock" aria-label="Stock"><option value="all">Any stock</option><option value="in"' + (st.stock === 'in' ? ' selected' : '') + '>In stock</option><option value="low"' + (st.stock === 'low' ? ' selected' : '') + '>Low stock</option><option value="out"' + (st.stock === 'out' ? ' selected' : '') + '>Out of stock</option></select>' +
      '<div class="pm-view" role="group" aria-label="Layout"><button data-view="table" aria-pressed="' + (st.view === 'table') + '" aria-label="Table view"><i class="fa-solid fa-table-list"></i></button><button data-view="grid" aria-pressed="' + (st.view === 'grid') + '" aria-label="Grid view"><i class="fa-solid fa-table-cells-large"></i></button></div></div>' +
      '<div id="pmBody">' + (loaded ? body() : skeleton()) + '</div></div><div class="pm-menu" id="pmMenu" role="menu" hidden></div>';
  }
  function paint() { $('#pmBody').html(body()); $('#pmTabs').html(tabs()); }
  function closeMenu() { $('#pmMenu').prop('hidden', true).empty(); $('.pm-more[aria-expanded=true]').attr('aria-expanded', 'false'); }
  function find(id) { return P().filter(function (p) { return p.id === id; })[0]; }
  function bulk(act) {
    var ids = Object.keys(st.sel), n = ids.length;
    if (act === 'clear') { st.sel = {}; st.confirm = null; } else if (act === 'cancel') st.confirm = null; else if (act === 'reset') { st.q = ''; st.cat = 'all'; st.stock = 'all'; st.tab = 'all'; $root.html(shell()); return; }
    else if (act === 'delete') st.confirm = 'delete';
    else if (act === 'delete-yes') { store().products = P().filter(function (p) { return !st.sel[p.id]; }); st.sel = {}; st.confirm = null; A.toast(n + (n === 1 ? ' product deleted' : ' products deleted'), 'fa-trash'); }
    else { P().forEach(function (p) { if (st.sel[p.id]) { p.status = act; p.updated = new Date(D.today); } }); st.sel = {}; A.toast(n + (n === 1 ? ' product ' : ' products ') + (act === 'published' ? 'published' : 'archived')); }
    paint();
  }
  function openMenu($btn) {
    var id = $btn.closest('[data-id]').data('id'), p = find(id), r = $btn[0].getBoundingClientRect(), $m = $('#pmMenu');
    if ($btn.attr('aria-expanded') === 'true') { closeMenu(); return; } closeMenu(); $btn.attr('aria-expanded', 'true');
    $m.html('<a role="menuitem" href="#productedit-' + id + '"><i class="fa-solid fa-pen"></i> Edit</a><a role="menuitem" href="#variations-' + id + '"><i class="fa-solid fa-table-cells"></i> Manage variations</a><button role="menuitem" data-act="dup" data-id="' + id + '"><i class="fa-regular fa-clone"></i> Duplicate</button><button role="menuitem" data-act="' + (p.status === 'archived' ? 'restore' : 'archive') + '" data-id="' + id + '"><i class="fa-solid fa-box-archive"></i> ' + (p.status === 'archived' ? 'Restore as draft' : 'Archive') + '</button>').prop('hidden', false);
    var w = $m.outerWidth(), h = $m.outerHeight(), left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)), top = r.bottom + 4; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 4);
    $m.css({ left: left + 'px', top: top + 'px' }); $m.find('a,button').first().trigger('focus');
  }
  KHV.register('products', {
    render: function ($r) {
      $root = $r; var my = ++tok; st.sel = {}; st.confirm = null; $r.html(shell());
      if (!loaded) setTimeout(function () { loaded = true; if (my === tok && KHV.cur.name === 'products') paint(); }, 600);
      var qT; $r.on('input.view', '#pmQ', function () { var v = this.value; clearTimeout(qT); qT = setTimeout(function () { st.q = v; st.page = 1; paint(); }, 160); });
      $r.on('change.view', '#pmCat', function () { st.cat = this.value; st.page = 1; paint(); }).on('change.view', '#pmStock', function () { st.stock = this.value; st.page = 1; paint(); });
      $r.on('click.view', '[data-tab]', function () { st.tab = $(this).data('tab'); st.page = 1; paint(); $('#pmTabs [aria-selected=true]').trigger('focus'); });
      $r.on('click.view', '[data-sort]', function () { var k = $(this).data('sort'); if (st.sort === k) st.dir *= -1; else { st.sort = k; st.dir = k === 'name' ? 1 : -1; } paint(); $('[data-sort=' + k + ']').trigger('focus'); });
      $r.on('click.view', '[data-view]', function () { st.view = $(this).data('view'); $r.find('[data-view]').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); $('#pmBody').html(body()); });
      $r.on('click.view', '[data-pg]', function () { st.page = +$(this).data('pg'); paint(); });
      $r.on('change.view', '.pm-chk', function () { var id = $(this).closest('[data-id]').data('id'); if (this.checked) st.sel[id] = 1; else delete st.sel[id]; st.confirm = null; $(this).closest('[data-id]').toggleClass('is-sel', this.checked); $('#pmBulk').replaceWith(bulkBar()); $('#pmAll').prop('checked', $('.pm-table tbody .pm-chk').length && $('.pm-table tbody .pm-chk:not(:checked)').length === 0); });
      $r.on('change.view', '#pmAll', function () { var on = this.checked; $('.pm-table tbody tr').each(function () { var id = $(this).data('id'); if (on) st.sel[id] = 1; else delete st.sel[id]; }); st.confirm = null; paint(); });
      $r.on('click.view', '[data-bulk]', function () { bulk($(this).data('bulk')); });
      $r.on('click.view', '.pm-more', function (e) { e.stopPropagation(); openMenu($(this)); });
      $r.on('click.view', '#pmMenu [data-act]', function () {
        var id = $(this).data('id'), act = $(this).data('act'), p = find(id), o = $(this).closest('#pmMenu'); closeMenu();
        if (act === 'dup') { var n = ++store().seq, c = $.extend({}, p, { id: 'p' + n, name: p.name + ' (copy)', sku: p.sku + '-C', status: 'draft', sold30: 0, updated: new Date(D.today), stock: JSON.parse(JSON.stringify(p.stock)), colors: p.colors.map(function (x) { return x.slice(); }), sizes: p.sizes.slice() }); P().unshift(c); st.sort = 'updated'; st.dir = -1; st.page = 1; A.toast('Duplicated as a draft'); }
        else { p.status = act === 'restore' ? 'draft' : 'archived'; p.updated = new Date(D.today); A.toast(act === 'restore' ? 'Restored as a draft' : 'Product archived'); }
        paint();
      });
      $(document).off('.pmx').on('click.pmx', function (e) { if (!$(e.target).closest('#pmMenu').length) closeMenu(); }).on('keydown.pmx', function (e) { if (e.key === 'Escape') { var $b = $('.pm-more[aria-expanded=true]'); closeMenu(); $b.trigger('focus'); } });
      $(window).off('scroll.pmx resize.pmx').on('scroll.pmx resize.pmx', closeMenu);
    }
  });
})(jQuery);
