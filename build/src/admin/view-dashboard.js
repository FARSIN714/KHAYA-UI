/* Admin dashboard view. DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict';
  var A = window.ADM, D = A.data, C = A.colors;
  function store() { if (!A.f3) { A.f3 = { seq: 100, products: D.products.map(function (p) { var s = {}; for (var c in p.stock) s[c] = $.extend({}, p.stock[c]); return $.extend({}, p, { stock: s, colors: p.colors.map(function (x) { return x.slice(); }), sizes: p.sizes.slice() }); }) }; } return A.f3; }
  A.f3 = store();
  A.f3.metrics = A.f3.metrics || function (p) { var t = 0, low = 0, out = 0, cells = 0; p.colors.forEach(function (c, ci) { p.sizes.forEach(function (s) { var n = (p.stock[ci] && p.stock[ci][s]) || 0; t += n; cells++; if (n === 0) out++; else if (n <= 3) low++; }); }); return { total: t, low: low, out: out, cells: cells }; };
  var CN = { dresses: 'Dresses', tops: 'Tops & shirts', coords: 'Co-ords', denim: 'Denim', trousers: 'Trousers & skirts', outerwear: 'Outerwear' };
  var charts = [], range = 30, DAY = 864e5;
  function killCharts() { charts.forEach(function (c) { try { c.destroy(); } catch (e) { } }); charts = []; }
  function inRange(d, days, off) { var age = (D.today - d) / DAY; return age >= (off || 0) && age < days + (off || 0); }
  function pct(a, b) { return b ? Math.round((a - b) / b * 100) : null; }
  function delta(cur, prev, unit) { if (prev === 0 || prev == null) return '<small class="db-nd">No earlier data in this demo</small>'; var d = unit === 'pt' ? Math.round(cur - prev) : pct(cur, prev); return '<small class="' + (d >= 0 ? 'up' : 'down') + '"><i class="fa-solid ' + (d >= 0 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down') + '"></i> ' + (d >= 0 ? '+' : '') + d + (unit === 'pt' ? ' pts' : '%') + ' vs previous ' + range + ' days</small>'; }
  function kpis() {
    var rev = function (off) { return D.orders.filter(function (o) { return inRange(o.placed, range, off) && o.payStatus === 'verified' && o.status !== 'cancelled'; }).reduce(function (a, o) { return a + o.total; }, 0); };
    var ord = function (off) { return D.orders.filter(function (o) { return inRange(o.placed, range, off); }).length; };
    var conv = function (off) { var e = D.enquiries.filter(function (x) { return inRange(x.created, range, off); }), c = e.filter(function (x) { return x.status === 'converted_to_order'; }).length; return { c: c, n: e.length, p: e.length ? Math.round(c / e.length * 100) : 0 }; };
    var aw = D.enquiries.filter(function (e) { return e.status === 'awaiting_payment'; }), awv = aw.reduce(function (a, e) { return a + e.value; }, 0);
    var cv = conv(0), cp = conv(range);
    return '<div class="ad-kpis">' +
      '<div class="ad-kpi"><span>Revenue (verified payments)</span><b>' + A.INR(rev(0)) + '</b>' + delta(rev(0), rev(range)) + '</div>' +
      '<div class="ad-kpi"><span>Orders</span><b>' + ord(0) + '</b>' + delta(ord(0), ord(range)) + '</div>' +
      '<div class="ad-kpi"><span>Enquiries that became orders</span><b>' + cv.p + '%</b><small class="db-nd">' + cv.c + ' of ' + cv.n + ' enquiries' + (cp.n ? '' : ' &middot; no earlier data') + '</small></div>' +
      '<div class="ad-kpi"><span>Waiting for payment</span><b>' + A.INR(awv) + '</b><small class="db-nd">' + aw.length + ' enquiries right now</small></div></div>';
  }
  function salesSeries() {
    var L = [], V = [];
    for (var i = range - 1; i >= 0; i--) {
      var d = new Date(D.today.getTime() - i * DAY), n = 1000 + i;
      var v = 15000 + 6000 * Math.sin(n / 2.3) + 4000 * Math.cos(n / 5.1) + ((n * 7919) % 3500); if (d.getDay() === 0 || d.getDay() === 6) v *= 1.25;
      L.push(A.date(d)); V.push(Math.round(v / 100) * 100);
    }
    return { L: L, V: V };
  }
  function funnel() {
    var s = function () { var a = [].slice.call(arguments); return D.enquiries.filter(function (e) { return a.indexOf(e.status) > -1; }).length; };
    return { L: ['Created or WhatsApp opened', 'Message verified', 'Contacted', 'Negotiating', 'Awaiting payment', 'Converted to order', 'Lost'], V: [s('created', 'handoff_initiated', 'awaiting_customer_message'), s('customer_message_verified_manual', 'customer_message_verified_webhook'), s('contacted'), s('negotiating'), s('awaiting_payment'), s('converted_to_order'), s('lost')] };
  }
  function byStatus() { var m = {}; D.orders.forEach(function (o) { m[o.status] = (m[o.status] || 0) + 1; }); var k = Object.keys(m); return { L: k.map(function (x) { return x.replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }); }), V: k.map(function (x) { return m[x]; }) }; }
  function top() { var p = store().products.slice().sort(function (a, b) { return b.sold30 - a.sold30; }).slice(0, 6); return { L: p.map(function (x) { return x.name; }), V: p.map(function (x) { return x.sold30; }) }; }
  function tableHTML(h1, h2, L, V, fmt) { return '<div class="ad-tablewrap"><table class="ad-table" style="min-width:0"><thead><tr><th>' + h1 + '</th><th class="num">' + h2 + '</th></tr></thead><tbody>' + L.map(function (l, i) { return '<tr><td>' + A.esc(l) + '</td><td class="num">' + (fmt ? fmt(V[i]) : V[i]) + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
  function chartCard(id, title, sub, summary) {
    return '<section class="ad-card db-chart" aria-labelledby="h-' + id + '"><div class="ad-card__h"><div><h2 id="h-' + id + '">' + title + '</h2><div class="db-sub">' + sub + '</div></div><button class="kh-btn kh-btn--outline db-tgl" data-for="' + id + '" aria-pressed="false" aria-controls="t-' + id + '"><i class="fa-solid fa-table-list"></i> Table</button></div>' +
      '<div class="ad-card__b"><div class="ad-chartbox" id="c-' + id + '"><canvas id="cv-' + id + '" role="img" aria-label="' + A.esc(summary) + '"></canvas></div><div id="t-' + id + '" hidden></div><p class="db-sum">' + A.esc(summary) + '</p></div></section>';
  }
  function attention() {
    var S = store().products, h = '';
    var first = D.enquiries.filter(function (e) { return e.status === 'customer_message_verified_manual' || e.status === 'customer_message_verified_webhook'; }).sort(function (a, b) { return a.created - b.created; });
    var pay = D.orders.filter(function (o) { return o.payStatus === 'pending' && o.method !== 'Cash on Delivery' && o.status !== 'cancelled'; });
    var low = []; S.forEach(function (p, i) { p.colors.forEach(function (c, ci) { p.sizes.forEach(function (s) { var n = (p.stock[ci] && p.stock[ci][s]) || 0; if (n > 0 && n <= 3) low.push({ p: p, c: c[0], s: s, n: n }); }); }); });
    low.sort(function (a, b) { return a.n - b.n; });
    var ret = D.orders.filter(function (o) { return o.status === 'return_requested'; });
    function card(title, icon, count, href, link, rows, empty) { return '<section class="ad-card"><div class="ad-card__h"><h2><i class="fa-solid ' + icon + ' db-ic"></i>' + title + ' <span class="db-n">' + count + '</span></h2><a class="kh-link" href="' + href + '">' + link + '</a></div>' + (rows.length ? '<ul class="db-list">' + rows.join('') + '</ul>' : '<div class="ad-empty" style="padding:1.5rem 1rem"><p style="margin:0"><i class="fa-regular fa-circle-check" style="color:var(--kh-success)"></i> ' + empty + '</p></div>') + '</section>'; }
    function li(a, main, meta, right) { return '<li><a href="' + a + '"><span class="db-li__m"><b>' + main + '</b><small>' + meta + '</small></span><span class="db-li__r">' + right + '</span></a></li>'; }
    h += card('Waiting for a first reply', 'fa-whatsapp fa-brands', first.length, '#crm', 'Open CRM', first.slice(0, 4).map(function (e) { return li('#crm', A.esc(D.cust(e.customer).name), e.id, '<b>' + A.INR(e.value) + '</b><small>' + A.rel(e.created) + '</small>'); }), 'Every new enquiry has had a first reply.');
    h += card('Payments to verify', 'fa-indian-rupee-sign', pay.length, '#orders', 'Open orders', pay.slice(0, 4).map(function (o) { return li('#order-' + o.id, A.esc(D.cust(o.customer).name), o.id + ' &middot; ' + o.method, '<b>' + A.INR(o.total) + '</b><small>' + A.rel(o.placed) + '</small>'); }), 'No UPI or bank payments are waiting for verification.');
    h += card('Low stock variants', 'fa-boxes-stacked', low.length, '#products', 'Open products', low.slice(0, 5).map(function (x) { return li('#variations-' + x.p.id, A.esc(x.p.name), x.c + ' &middot; size ' + x.s, '<b>' + x.n + ' left</b>'); }), 'No variant is at 3 units or fewer.');
    h += card('Return requests', 'fa-rotate-left', ret.length, '#orders', 'Open orders', ret.slice(0, 4).map(function (o) { return li('#order-' + o.id, A.esc(D.cust(o.customer).name), o.id, A.pill('return_requested', 'Review')); }), 'No return requests to review.');
    return h;
  }
  function draw() {
    killCharts(); if (!window.Chart) { $('.ad-chartbox').html('<div class="ad-empty">Charts could not load. Check your connection and reload.</div>'); return; }
    var s = salesSeries(), f = funnel(), o = byStatus(), t = top(), sum = s.V.reduce(function (a, b) { return a + b; }, 0), best = s.V.indexOf(Math.max.apply(null, s.V));
    var pal = [C.burgundy, C.rose, C.blush, C.wine, C.ink, C.sand, C.wa];
    charts.push(new Chart(document.getElementById('cv-sales'), { type: 'line', data: { labels: s.L, datasets: [{ label: 'Sales', data: s.V, borderColor: C.burgundy, backgroundColor: C.burgundy + '1A', fill: true, tension: .3, pointRadius: range > 30 ? 0 : 2, pointHoverRadius: 5, borderWidth: 2 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return ' ' + A.INR(c.parsed.y); } } } }, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } }, y: { beginAtZero: true, ticks: { callback: function (v) { return '₹' + (v / 1000) + 'k'; } } } } } }));
    charts.push(new Chart(document.getElementById('cv-funnel'), { type: 'bar', data: { labels: f.L, datasets: [{ data: f.V, backgroundColor: f.V.map(function (v, i) { return i === 5 ? C.ink : C.burgundy; }), borderRadius: 2, barThickness: 18 }] }, options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } }, y: { grid: { display: false } } } } }));
    charts.push(new Chart(document.getElementById('cv-status'), { type: 'doughnut', data: { labels: o.L, datasets: [{ data: o.V, backgroundColor: pal.slice(0, o.V.length), borderColor: '#fff', borderWidth: 2 }] }, options: { maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'right' } } } }));
    charts.push(new Chart(document.getElementById('cv-top'), { type: 'bar', data: { labels: t.L, datasets: [{ data: t.V, backgroundColor: C.burgundy, borderRadius: 2, barThickness: 16 }] }, options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true }, y: { grid: { display: false } } } } }));
    $('#t-sales').html(tableHTML('Day', 'Sales', s.L, s.V, A.INR)); $('#t-funnel').html(tableHTML('Stage', 'Enquiries', f.L, f.V)); $('#t-status').html(tableHTML('Status', 'Orders', o.L, o.V)); $('#t-top').html(tableHTML('Product', 'Units sold (30 days)', t.L, t.V));
    $('.db-sum[data-k=sales]').text('');
  }
  function sumTexts() {
    var s = salesSeries(), f = funnel(), o = byStatus(), t = top(), tot = s.V.reduce(function (a, b) { return a + b; }, 0), bi = s.V.indexOf(Math.max.apply(null, s.V));
    return { sales: 'Demonstration series: ' + A.INR(tot) + ' over ' + range + ' days, best day ' + s.L[bi] + ' at ' + A.INR(s.V[bi]) + '.', funnel: f.L.map(function (l, i) { return l + ' ' + f.V[i]; }).join(', ') + '.', status: o.L.map(function (l, i) { return l + ' ' + o.V[i]; }).join(', ') + '.', top: 'Best seller: ' + t.L[0] + ' with ' + t.V[0] + ' units in 30 days.' };
  }
  function shell() {
    var d = D.today, tx = sumTexts();
    return '<div class="ad-head"><div><h1>Good morning, Kavya</h1><p>' + d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' &middot; Asia/Kolkata</p></div>' +
      '<div class="ad-actions"><div class="db-seg" role="group" aria-label="Date range">' + [7, 30, 90].map(function (n) { return '<button data-r="' + n + '" aria-pressed="' + (n === range) + '">' + n + ' days</button>'; }).join('') + '</div><a class="kh-btn kh-btn--primary" href="#productedit-new"><i class="fa-solid fa-plus"></i> Add product</a></div></div>' +
      '<div id="dbK">' + kpis() + '</div>' +
      '<p class="db-demo"><i class="fa-solid fa-circle-info"></i> Demonstration data. Counts come from the fictional orders and enquiries; the sales chart is a generated series and does not add up to the revenue figure.</p>' +
      '<div class="ad-grid ad-g2 db-row">' + chartCard('sales', 'Sales', 'Daily, last ' + range + ' days', tx.sales) + chartCard('funnel', 'Enquiry funnel', 'All enquiries by stage', tx.funnel) + '</div>' +
      '<h2 class="db-h">Needs attention</h2><div class="ad-grid db-att">' + attention() + '</div>' +
      '<div class="ad-grid ad-g2 db-row" style="margin-top:1rem">' + chartCard('status', 'Orders by status', 'All orders', tx.status) + chartCard('top', 'Top products', 'Units sold in the last 30 days', tx.top) + '</div>';
  }
  KHV.register('dashboard', {
    render: function ($r) {
      killCharts(); $r.html(shell());
      $r.on('click.view', '.db-seg button', function () { range = +$(this).data('r'); killCharts(); $r.html(shell()); draw(); $r.find('.db-seg button[aria-pressed=true]').trigger('focus'); });
      $r.on('click.view', '.db-tgl', function () { var id = $(this).data('for'), on = $(this).attr('aria-pressed') !== 'true'; $(this).attr('aria-pressed', on).html(on ? '<i class="fa-solid fa-chart-column"></i> Chart' : '<i class="fa-solid fa-table-list"></i> Table'); $('#c-' + id).prop('hidden', on); $('#t-' + id).prop('hidden', !on); if (!on && charts.length) charts.forEach(function (c) { c.resize(); }); });
    },
    after: function () { draw(); }
  });
})(jQuery);
