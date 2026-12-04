/* Admin view: Orders list (#orders). Mutates the in-memory ADM.data.orders only. DEMONSTRATION DATA. */
(function ($) {
  'use strict';
  var S = { tab: 'all', q: '', pay: '', method: '', sort: 'placed', dir: -1, page: 1, sel: {} }, PER = 8;
  var TABS = [['all', 'All'], ['confirmed', 'Confirmed'], ['packed', 'Packed'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['return_requested', 'Returns'], ['cancelled', 'Cancelled']];
  function D() { return ADM.data; }
  function list() {
    var q = S.q.toLowerCase(), r = D().orders.filter(function (o) {
      var c = D().cust(o.customer); if (S.tab !== 'all' && o.status !== S.tab) return false; if (S.pay && o.payStatus !== S.pay) return false; if (S.method && o.method !== S.method) return false;
      return !q || (o.id + ' ' + c.name + ' ' + o.city).toLowerCase().indexOf(q) > -1;
    });
    r.sort(function (a, b) { var x = a[S.sort], y = b[S.sort]; if (S.sort === 'customer') { x = D().cust(a.customer).name; y = D().cust(b.customer).name; } return (x > y ? 1 : x < y ? -1 : 0) * S.dir; });
    return r;
  }
  function thumbs(o) { var n = o.items.length; return '<div class="od-thumbs">' + o.items.slice(0, 3).map(function (it) { return '<span>' + ADM.thumb(D().prod(it.pid), it.ci) + '</span>'; }).join('') + (n > 3 ? '<em>+' + (n - 3) + '</em>' : '') + '</div>'; }
  function th(k, l, cls) { return '<th class="' + (cls || '') + '" aria-sort="' + (S.sort === k ? (S.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button data-sort="' + k + '">' + l + (S.sort === k ? ' <i class="fa-solid fa-arrow-' + (S.dir > 0 ? 'up' : 'down') + '" style="font-size:.65rem"></i>' : '') + '</button></th>'; }
  function body() {
    var r = list(), pages = Math.max(1, Math.ceil(r.length / PER)); S.page = Math.min(S.page, pages); var pg = r.slice((S.page - 1) * PER, S.page * PER), nsel = Object.keys(S.sel).length;
    $('#odBulk').toggleClass('is-on', nsel > 0).find('.n').text(nsel + ' selected');
    if (!r.length) { $('#odTable').html('<div class="ad-empty"><h3>No orders match</h3><p>Try another status, payment filter or search term.</p><button class="kh-btn kh-btn--outline" id="odClear">Clear filters</button></div>'); $('#odFoot').empty(); return; }
    $('#odTable').html('<div class="ad-tablewrap"><table class="ad-table"><thead><tr><th style="width:40px"><input type="checkbox" id="odAll" aria-label="Select all on this page"' + (pg.every(function (o) { return S.sel[o.id]; }) ? ' checked' : '') + '></th>' + th('id', 'Order') + th('customer', 'Customer') + '<th>Items</th>' + th('total', 'Total', 'num') + '<th>Payment</th><th>Status</th>' + th('placed', 'Placed') + '<th>AWB</th></tr></thead><tbody>' + pg.map(function (o) {
      var c = D().cust(o.customer);
      return '<tr class="' + (S.sel[o.id] ? 'is-sel' : '') + '"><td><input type="checkbox" data-sel="' + o.id + '" aria-label="Select ' + o.id + '"' + (S.sel[o.id] ? ' checked' : '') + '></td><td><a class="od-id" href="#order-' + o.id + '">' + o.id + '</a></td><td>' + ADM.esc(c.name) + '<span class="od-sub">' + o.city + '</span></td><td>' + thumbs(o) + '</td><td class="num">' + ADM.INR(o.total) + '</td><td>' + ADM.pill(o.payStatus) + '<span class="od-sub">' + o.method + '</span></td><td>' + ADM.pill(o.status) + '</td><td>' + ADM.date(o.placed) + '<span class="od-sub">' + ADM.rel(o.placed) + '</span></td><td>' + (o.awb || '<span class="text-muted">None</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>');
    var btns = ''; for (var i = 1; i <= pages; i++) btns += '<button data-pg="' + i + '"' + (i === S.page ? ' aria-current="true"' : '') + ' aria-label="Page ' + i + '">' + i + '</button>';
    $('#odFoot').html('<span>Showing ' + ((S.page - 1) * PER + 1) + ' to ' + Math.min(S.page * PER, r.length) + ' of ' + r.length + ' orders</span><div class="od-pager">' + btns + '</div>');
  }
  function tabs() { $('#odTabs').html(TABS.map(function (t) { var n = t[0] === 'all' ? D().orders.length : D().orders.filter(function (o) { return o.status === t[0]; }).length; return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '<span class="c">' + n + '</span></button>'; }).join('')); }
  function kpis() {
    var o = D().orders, rev = o.filter(function (x) { return x.payStatus === 'verified'; }).reduce(function (a, x) { return a + x.total; }, 0), pend = o.filter(function (x) { return x.payStatus === 'pending' && x.status !== 'cancelled'; }), toShip = o.filter(function (x) { return x.status === 'confirmed' || x.status === 'packed'; });
    $('#odKpi').html([['Verified revenue', ADM.INR(rev), 'From verified payments'], ['Orders', o.length, 'All statuses'], ['To pack or ship', toShip.length, 'Confirmed or packed'], ['Payments to verify', pend.length, ADM.INR(pend.reduce(function (a, x) { return a + x.total; }, 0)) + ' pending']].map(function (k) { return '<div class="ad-kpi"><span>' + k[0] + '</span><b>' + k[1] + '</b><small style="font-weight:400;color:var(--kh-muted)">' + k[2] + '</small></div>'; }).join(''));
  }
  function refresh(skel) {
    tabs(); kpis(); if (skel) { $('#odTable').html('<div class="ad-card__b">' + [1, 2, 3, 4, 5].map(function () { return '<div class="ad-sk" style="height:44px;margin-bottom:8px"></div>'; }).join('') + '</div>'); setTimeout(body, 350); } else body();
  }
  KHV.register('orders', {
    render: function ($r) {
      S.page = 1; S.sel = {};
      $r.html('<div class="ad-head"><div><h1>Orders</h1><p>Orders created from verified WhatsApp enquiries. Demonstration data.</p></div><div class="ad-actions"><button class="kh-btn kh-btn--outline" id="odExport"><i class="fa-solid fa-file-csv"></i> Export CSV</button></div></div><div class="ad-kpis" id="odKpi"></div>' +
        '<div class="ad-card"><div class="ad-tabs" role="tablist" id="odTabs"></div><div class="ad-toolbar"><input class="form-control grow" id="odQ" type="search" placeholder="Search order, customer or city" aria-label="Search orders"><select class="form-select" id="odPay" aria-label="Payment status"><option value="">Any payment</option><option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select><select class="form-select" id="odMeth" aria-label="Payment method"><option value="">Any method</option><option>UPI</option><option>Bank transfer</option><option>Cash on Delivery</option></select></div>' +
        '<div class="ad-bulk" id="odBulk"><span class="n"></span><button class="kh-btn kh-btn--ivory" data-bulk="pack">Mark packed</button><button class="kh-btn kh-btn--outline-light" data-bulk="pick">Print pick list</button><button class="kh-btn kh-btn--outline-light" data-bulk="clear">Clear</button></div><div id="odTable"></div><div class="ad-foot" id="odFoot"></div></div>');
      refresh(true);
      $r.on('click.view', '[data-tab]', function () { S.tab = $(this).data('tab'); S.page = 1; S.sel = {}; refresh(true); });
      $r.on('input.view', '#odQ', function () { S.q = this.value; S.page = 1; body(); });
      $r.on('change.view', '#odPay', function () { S.pay = this.value; S.page = 1; body(); }); $r.on('change.view', '#odMeth', function () { S.method = this.value; S.page = 1; body(); });
      $r.on('click.view', '[data-sort]', function () { var k = $(this).data('sort'); S.dir = S.sort === k ? -S.dir : 1; S.sort = k; body(); });
      $r.on('click.view', '[data-pg]', function () { S.page = +$(this).data('pg'); body(); });
      $r.on('change.view', '[data-sel]', function () { if (this.checked) S.sel[$(this).data('sel')] = 1; else delete S.sel[$(this).data('sel')]; body(); });
      $r.on('change.view', '#odAll', function () { var on = this.checked; list().slice((S.page - 1) * PER, S.page * PER).forEach(function (o) { if (on) S.sel[o.id] = 1; else delete S.sel[o.id]; }); body(); });
      $r.on('click.view', '#odClear', function () { S.q = S.pay = S.method = ''; S.tab = 'all'; $('#odQ').val(''); $('#odPay,#odMeth').val(''); refresh(); });
      $r.on('click.view', '#odExport', function () { ADM.toast('CSV export is a Phase 13 feature (demo)', 'fa-file-csv'); });
      $r.on('click.view', '[data-bulk]', function () {
        var k = $(this).data('bulk'), ids = Object.keys(S.sel);
        if (k === 'clear') { S.sel = {}; body(); return; } if (k === 'pick') { ADM.toast('Pick list for ' + ids.length + ' orders (demo, nothing printed)', 'fa-print'); return; }
        var ok = 0, skip = 0; ids.forEach(function (id) { var o = D().orders.filter(function (x) { return x.id === id; })[0]; if (o.status === 'confirmed') { o.status = 'packed'; ok++; } else skip++; });
        S.sel = {}; refresh(); ADM.toast(ok + ' marked packed' + (skip ? ', ' + skip + ' skipped (only confirmed orders can be packed)' : ''), skip ? 'fa-triangle-exclamation' : 'fa-circle-check');
      });
    }
  });
})(jQuery);
