/* KHAYA admin demonstration data (deterministic). Every name, number and amount is fictional. TODAY = 2026-12-02. */
(function (w) {
  'use strict';
  var seed = 7; function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  var TODAY = new Date(2026, 11, 2, 9, 0);
  function ago(days, hrs) { return new Date(TODAY.getTime() - days * 864e5 - (hrs || 0) * 36e5); }
  var cities = ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Bengaluru', 'Chennai', 'Mumbai', 'Hyderabad', 'Kannur', 'Coimbatore'];
  var first = ['Anjali', 'Devika', 'Meera', 'Nithya', 'Sneha', 'Aparna', 'Fathima', 'Lakshmi', 'Riya', 'Sana', 'Divya', 'Hannah', 'Keerthi', 'Neha', 'Priya', 'Revathi', 'Shilpa', 'Tara', 'Uma', 'Vidya', 'Zoya', 'Amrita', 'Bindu', 'Chitra'];
  var last = ['M.', 'K.', 'S.', 'P.', 'N.', 'R.', 'V.', 'T.', 'B.', 'A.'];
  var agents = [{ id: 'a1', name: 'Asha (Sales)' }, { id: 'a2', name: 'Arun (Sales)' }, { id: 'a3', name: 'Mini (Sales)' }];
  var customers = first.map(function (f, i) { var c = pick(cities); return { id: 'c' + (i + 1), name: f + ' ' + pick(last), city: c, phone: '+91 9' + (8000 + i * 37 % 1000) + 'x xx' + (100 + i * 13 % 900), since: ago(20 + i * 11) }; });
  var products = KH.P.map(function (p, i) {
    var stock = {}; p.colors.forEach(function (c, ci) { stock[ci] = {}; p.sizes.forEach(function (s) { stock[ci][s] = p.oos.indexOf(s) > -1 ? 0 : [2, 4, 7, 9, 12, 16, 20][(i + ci + s.length + p.sizes.indexOf(s)) % 7]; }); });
    return { id: p.id, name: p.name, cat: p.cat, price: p.price, type: p.type, bg: p.bg, colors: p.colors, sizes: p.sizes, tag: p.tag, stock: stock,
      sku: 'KH-' + p.cat.slice(0, 3).toUpperCase() + '-' + (100 + i * 7), status: i === 7 ? 'draft' : (i === 11 ? 'archived' : 'published'), updated: ago(i % 9 + 1), sold30: [34, 21, 18, 27, 12, 30, 15, 9, 22, 14, 19, 6][i] };
  });
  function total(p) { var t = 0; for (var c in p.stock) for (var s in p.stock[c]) t += p.stock[c][s]; return t; }
  var eStat = ['awaiting_customer_message', 'customer_message_verified_manual', 'customer_message_verified_manual', 'customer_message_verified_webhook', 'contacted', 'contacted', 'negotiating', 'negotiating', 'awaiting_payment', 'awaiting_payment', 'converted_to_order', 'converted_to_order', 'lost', 'expired'];
  var eEarly = ['created', 'handoff_initiated', 'handoff_initiated', 'awaiting_customer_message'];   /* newest four: no customer message confirmed yet */
  var sources = ['Bag review', 'Product page', 'Quick add', 'Lookbook', 'Direct WhatsApp'];
  var enquiries = [], orders = [];
  for (var i = 0; i < 26; i++) {
    var n = 1 + Math.floor(rnd() * 3), items = [];
    for (var k = 0; k < n; k++) { var p = products[Math.floor(rnd() * products.length)], ci = Math.floor(rnd() * p.colors.length), sz = pick(p.sizes.filter(function (s) { return p.stock[ci][s] > 0; })) || 'M'; items.push({ pid: p.id, ci: ci, size: sz, qty: 1 + (rnd() > .85 ? 1 : 0) }); }
    var val = items.reduce(function (a, it) { return a + products.filter(function (q) { return q.id === it.pid; })[0].price * it.qty; }, 0);
    var st = i < 4 ? eEarly[i] : pick(eStat), cu = customers[i % customers.length];
    enquiries.push({ id: 'KH-2026-' + ('000000' + (118 - i)).slice(-6), customer: cu.id, status: st, agent: (st === 'created' || st === 'handoff_initiated' || st === 'awaiting_customer_message') ? null : pick(agents).id, source: pick(sources), items: items, value: val, created: ago(Math.floor(i / 3), (i * 5) % 20), last: ago(Math.floor(i / 4), (i * 3) % 12), pay: pick(['UPI', 'Bank transfer', 'Cash on Delivery']) });
  }
  var oStat = ['confirmed', 'confirmed', 'packed', 'packed', 'shipped', 'shipped', 'shipped', 'delivered', 'delivered', 'delivered', 'delivered', 'cancelled', 'return_requested'];
  enquiries.filter(function (e) { return e.status === 'converted_to_order'; }).concat(enquiries.filter(function (e) { return e.status === 'awaiting_payment'; }).slice(0, 2)).forEach(function (e, i) {
    var st = pick(oStat), pm = e.pay, ps = st === 'cancelled' ? 'rejected' : (pm === 'Cash on Delivery' ? (st === 'delivered' ? 'verified' : 'pending') : (rnd() > .15 ? 'verified' : 'pending'));
    orders.push({ id: 'KH-ORD-2026-' + ('0000' + (212 - i)).slice(-4), enquiry: e.id, customer: e.customer, items: e.items, total: e.value, method: pm, payStatus: ps, status: st, placed: ago(Math.floor(i * 1.7) + 1, i * 2), city: customers.filter(function (c) { return c.id === e.customer; })[0].city, awb: (st === 'shipped' || st === 'delivered') ? 'DEMO' + (4410000 + i * 137) : null });
  });
  var D = { today: TODAY, customers: customers, agents: agents, products: products, enquiries: enquiries, orders: orders, stockTotal: total,
    cust: function (id) { return customers.filter(function (c) { return c.id === id; })[0]; },
    prod: function (id) { return products.filter(function (p) { return p.id === id; })[0]; },
    agent: function (id) { return agents.filter(function (a) { return a.id === id; })[0]; } };
  w.ADM = w.ADM || {}; w.ADM.data = D;
})(window);
