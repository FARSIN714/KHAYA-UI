/* F4: shared in-memory store + helpers (ADM.F4) and the WhatsApp sales CRM view (#crm).
   Loaded first among the F4 files (alphabetical), orders views use ADM.F4 at render time. DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict';
  var D = ADM.data, esc = ADM.esc, INR = ADM.INR, F = ADM.F4 = ADM.F4 || {};
  var t0 = Date.now(), H = 36e5, DAY = 864e5;
  F.now = function () { return new Date(D.today.getTime() + (Date.now() - t0)); };
  F.fmtT = function (d) { return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }); };
  F.fmtDT = function (d) { return ADM.date(d) + ', ' + F.fmtT(d); };
  F.hours = function (d) { return (F.now() - d) / H; };
  F.initials = function (n) { var p = n.replace(/\(.*\)/, '').trim().split(/\s+/); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
  /* Status model mirrors supabase/design/migrations/0002a (sales_enquiries.status + enquiry_transitions).
     Opening wa.me proves nothing about delivery: only the two customer_message_verified_* states mean a message was seen. */
  F.LABEL = { created: 'Enquiry created', handoff_initiated: 'WhatsApp opened', awaiting_customer_message: 'Awaiting message', customer_message_verified_manual: 'Message verified (manual)', customer_message_verified_webhook: 'Message verified (webhook)', contacted: 'Contacted', negotiating: 'Negotiating', awaiting_payment: 'Awaiting payment', converted_to_order: 'Converted to order', lost: 'Lost', expired: 'Expired' };
  var FLOW = ['created', 'handoff_initiated', 'awaiting_customer_message', 'customer_message_verified_manual', 'contacted', 'negotiating', 'awaiting_payment', 'converted_to_order'];
  var VER = ['customer_message_verified_manual', 'customer_message_verified_webhook'];
  var ORD = { created: 0, handoff_initiated: 1, awaiting_customer_message: 2, customer_message_verified_manual: 3, customer_message_verified_webhook: 3, contacted: 4, negotiating: 5, awaiting_payment: 6, converted_to_order: 7 };
  F.ORD = ORD; F.isVerified = function (e) { return VER.indexOf(e.status) > -1 || (ORD[e.status] >= 4 && !!e.verified); };
  F.unconfirmed = function (e) { return ORD[e.status] !== undefined && ORD[e.status] < 3; };
  var OPENST = ['created', 'handoff_initiated', 'awaiting_customer_message', 'customer_message_verified_manual', 'customer_message_verified_webhook', 'contacted', 'negotiating', 'awaiting_payment'];
  F.isOpen = function (e) { return OPENST.indexOf(e.status) > -1; };
  var T = { created: ['handoff_initiated', 'customer_message_verified_manual', 'customer_message_verified_webhook', 'contacted', 'expired', 'lost'], handoff_initiated: ['awaiting_customer_message', 'customer_message_verified_manual', 'customer_message_verified_webhook', 'contacted', 'expired', 'lost'], awaiting_customer_message: ['customer_message_verified_manual', 'customer_message_verified_webhook', 'contacted', 'expired', 'lost'], customer_message_verified_manual: ['contacted', 'negotiating', 'lost'], customer_message_verified_webhook: ['contacted', 'negotiating', 'lost'], contacted: ['negotiating', 'awaiting_payment', 'converted_to_order', 'lost'], negotiating: ['awaiting_payment', 'converted_to_order', 'lost'], awaiting_payment: ['converted_to_order', 'lost'], lost: ['contacted'], expired: ['contacted'] };
  var UI_STEPS = ['awaiting_customer_message', 'customer_message_verified_manual', 'contacted', 'negotiating', 'awaiting_payment', 'converted_to_order', 'lost'];
  var AGCOL = { a1: '#65090F', a2: '#3B4A63', a3: '#7A5C4F' };
  F.avatar = function (id, cls) { if (!id) return '<span class="f4-av f4-av--none ' + (cls || '') + '" role="img" title="Unassigned" aria-label="Unassigned"><i class="fa-regular fa-user"></i></span>'; var a = D.agent(id); return '<span class="f4-av ' + (cls || '') + '" style="background:' + AGCOL[id] + '" title="' + esc(a.name) + '" aria-label="' + esc(a.name) + '">' + F.initials(a.name) + '</span>'; };
  F.thumbs = function (items, max) { max = max || 3; var h = items.slice(0, max).map(function (it) { var p = D.prod(it.pid); return '<span class="f4-th" title="' + esc(p.name) + '">' + ADM.thumb(p, it.ci) + '</span>'; }).join(''); if (items.length > max) h += '<span class="f4-th f4-th--more">+' + (items.length - max) + '</span>'; return '<span class="f4-ths">' + h + '</span>'; };
  F.itemLine = function (it) { var p = D.prod(it.pid); return it.qty + ' × ' + p.name + ' — ' + p.colors[it.ci][0] + ', ' + it.size; };
  F.address = function (cid) { var n = +cid.slice(1), streets = ['Lakeview Residency, Flat 4B', 'House 12, Temple Road', 'Palm Court, Apt 7C', 'Rose Villa, 3rd Cross', 'Green Arcade, Flat 2A'], roads = ['MG Road', 'Beach Road', 'Church Lane', 'Station Road', 'Park Avenue']; var c = D.cust(cid); return [streets[n % 5], roads[(n * 3) % 5] + ', ' + c.city, 'PIN ' + (600000 + (n * 7919) % 99999)]; };

  /* ----- small accessible modal (removed on route change) ----- */
  F.modal = function (o) {
    var prev = document.activeElement;
    var $m = $('<div class="f4-modal" role="dialog" aria-modal="true"><div class="f4-modal__scrim"></div><div class="f4-modal__box"><div class="f4-modal__h"><h2></h2><button class="kh-iconbtn" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="f4-modal__b"></div><div class="f4-modal__f"></div></div></div>');
    var id = 'f4m' + Math.floor(Math.random() * 1e6); $m.attr('aria-labelledby', id).find('h2').attr('id', id).text(o.title); $m.find('.f4-modal__b').html(o.body);
    function close() { $m.remove(); $(document).off('keydown.f4m'); if (prev && prev.focus) try { prev.focus(); } catch (e) { } }
    var $f = $m.find('.f4-modal__f');
    (o.actions || []).concat([{ label: 'Cancel', cls: 'kh-btn--outline', cancel: true }]).reverse().forEach(function (a) {
      $('<button class="kh-btn ' + (a.cls || 'kh-btn--primary') + '"></button>').text(a.label).appendTo($f).on('click', function () { if (a.cancel) return close(); if (a.fn && a.fn($m) === false) return; close(); });
    });
    $m.find('.kh-iconbtn, .f4-modal__scrim').on('click', close);
    $(document).on('keydown.f4m', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') { var $x = $m.find('button,input,select,textarea,a[href]').filter(':visible:not([disabled])'); if (!$x.length) return; var a = $x[0], z = $x[$x.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    $('body').append($m); setTimeout(function () { ($m.find('textarea,input,select').first()[0] || $m.find('.f4-modal__f button').last()[0]).focus(); }, 30);
    $m.close = close; return $m;
  };
  $(document).on('khv:route.f4', function () { $('.f4-modal,.f4-menu,.f4-panel,.f4-scrim').remove(); $(document).off('keydown.f4m keydown.f4p'); $('body').removeClass('f4-lock'); });

  /* ----- order store ----- */
  F.orders = D.orders.map(function (o) { return $.extend({}, o, { items: o.items.slice() }); });
  var methods = ['UPI', 'Bank transfer', 'Cash on Delivery', 'UPI', 'UPI', 'Bank transfer'], st14 = ['delivered', 'delivered', 'delivered', 'delivered', 'cancelled', 'returned', 'delivered'];
  for (var i = 0; i < 14; i++) {
    var e = D.enquiries[(i * 5 + 2) % D.enquiries.length], st = st14[i % 7], m = methods[i % 6];
    F.orders.push({ id: 'KH-ORD-2026-' + ('0000' + (206 - i)).slice(-4), enquiry: 'KH-2026-' + ('000000' + (90 - i)).slice(-6), customer: e.customer, items: e.items.slice(), total: e.value, method: m, payStatus: st === 'cancelled' ? 'rejected' : 'verified', status: st, placed: new Date(D.today - (8 + i * 2.3) * DAY), city: D.cust(e.customer).city, awb: st === 'cancelled' ? null : 'DEMO' + (4400000 + i * 91) });
  }
  F.orders.forEach(function (o) {
    o.notes = []; o.ship = { courier: o.awb ? 'Courier (demo)' : '', awb: o.awb || '' }; o.proof = o.method !== 'Cash on Delivery';
    var cap = function (ms) { return new Date(Math.min(o.placed.getTime() + ms, D.today.getTime() - 60000)); };
    o.log = [{ t: o.placed, who: 'System', txt: 'Order created from enquiry ' + o.enquiry }];
    if (o.payStatus === 'verified' && o.method !== 'Cash on Delivery') o.log.push({ t: cap(2 * H), who: 'Asha (Sales)', txt: 'Payment verified (' + o.method + ')' });
    if (['packed', 'shipped', 'delivered', 'return_requested', 'returned'].indexOf(o.status) > -1) o.log.push({ t: cap(DAY), who: 'Admin (demo)', txt: 'Marked packed' });
    if (['shipped', 'delivered', 'return_requested', 'returned'].indexOf(o.status) > -1) o.log.push({ t: cap(2 * DAY), who: 'Admin (demo)', txt: 'Marked shipped, AWB ' + o.awb });
    if (['delivered', 'return_requested', 'returned'].indexOf(o.status) > -1) o.log.push({ t: cap(4 * DAY), who: 'System', txt: 'Delivered' });
    if (o.status === 'cancelled') o.log.push({ t: cap(DAY), who: 'Admin (demo)', txt: 'Cancelled. Reason: customer changed their mind' });
    if (o.status === 'return_requested') { o.ret = { state: 'requested', reason: 'Size runs small', item: o.items[0], at: cap(5 * DAY) }; o.log.push({ t: o.ret.at, who: 'Customer', txt: 'Return requested: size runs small' }); }
    if (o.status === 'returned') o.log.push({ t: cap(6 * DAY), who: 'Admin (demo)', txt: 'Return approved and received' });
  });
  F.order = function (id) { return F.orders.filter(function (o) { return o.id === id; })[0]; };
  F.addLog = function (o, txt, who) { o.log.push({ t: F.now(), who: who || 'Admin (demo)', txt: txt }); };
  F.advance = function (o, to) {
    var cod = o.method === 'Cash on Delivery';
    if (o.status === 'cancelled' || o.status === 'returned') return { ok: false, msg: 'This order is ' + o.status + ' and can no longer move forward.' };
    if (to === 'packed') { if (o.status !== 'confirmed') return { ok: false, msg: 'Only confirmed orders can be marked packed.' }; o.status = 'packed'; F.addLog(o, 'Marked packed'); return { ok: true, msg: 'Marked packed' }; }
    if (to === 'shipped') {
      if (o.status !== 'packed') return { ok: false, msg: o.status === 'confirmed' ? 'Pack the order before shipping it.' : 'This order has already left the warehouse.' };
      if (!cod && o.payStatus !== 'verified') return { ok: false, msg: 'Can’t ship yet: the ' + o.method + ' payment hasn’t been verified. Verify the payment first.' };
      if (!o.ship.courier || !o.ship.awb) return { ok: false, msg: 'Add a courier and AWB number in the Shipment panel first.', needShip: true };
      o.status = 'shipped'; o.awb = o.ship.awb; F.addLog(o, 'Marked shipped via ' + o.ship.courier + ', AWB ' + o.awb); return { ok: true, msg: 'Marked shipped' };
    }
    if (to === 'delivered') {
      if (o.status !== 'shipped') return { ok: false, msg: 'Only shipped orders can be marked delivered.' };
      o.status = 'delivered'; F.addLog(o, 'Marked delivered'); if (cod && o.payStatus !== 'verified') { o.payStatus = 'verified'; F.addLog(o, 'Cash collected on delivery, payment marked verified'); } return { ok: true, msg: 'Marked delivered' };
    }
    return { ok: false, msg: 'Unknown step.' };
  };
  F.nextStep = function (o) { return { confirmed: 'packed', packed: 'shipped', shipped: 'delivered' }[o.status] || null; };
  F.convert = function (e) {
    var max = Math.max.apply(null, F.orders.map(function (o) { return +o.id.slice(-4); }));
    var o = { id: 'KH-ORD-2026-' + ('0000' + (max + 1)).slice(-4), enquiry: e.id, customer: e.customer, items: e.items.slice(), total: e.value, method: e.pay, payStatus: 'pending', status: 'confirmed', placed: F.now(), city: D.cust(e.customer).city, awb: null, notes: [], ship: { courier: '', awb: '' }, proof: false };   /* payment is verified later, on the order */
    o.log = [{ t: o.placed, who: 'Admin (demo)', txt: 'Order created from enquiry ' + e.id + '. Stock deducted.' }]; F.orders.unshift(o); return o;
  };

  /* ----- enquiry store ----- */
  F.enq = D.enquiries.map(function (e) { return $.extend({}, e, { items: e.items.slice() }); });
  F.enqById = function (id) { return F.enq.filter(function (e) { return e.id === id; })[0]; };
  F.elog = function (e, txt, who) { e.log.push({ t: F.now(), who: who || 'Admin (demo)', txt: txt }); };
  F.seed = function (e) {
    if (e.msgs) return; var c = D.cust(e.customer), nm = c.name.split(' ')[0], ag = e.agent ? D.agent(e.agent).name.split(' ')[0] : 'Asha', t = e.created.getTime(), idx = ORD[e.status] === undefined ? 4 : ORD[e.status], msgs = [];
    var T = function (h) { return new Date(Math.min(t + h * H, D.today.getTime() - 120000)); };
    if (e.status === 'lost') idx = 5; if (e.status === 'expired') idx = 2;
    if (idx < 3) {
      msgs.push({ f: 'sys', t: new Date(t), x: idx === 0 ? 'Enquiry created on the website. WhatsApp has not been opened yet.' : 'WhatsApp was opened on the customer’s device. No message from the customer has been confirmed.' });
    } else {
      msgs.push({ f: 'c', t: new Date(t + 0.1 * H), x: 'Hi KHAYA, I would like to order:\n' + e.items.map(F.itemLine).join('\n') + '\n\nTotal: ' + INR(e.value) + '\nPayment: ' + e.pay + '\nEnquiry: ' + e.id });
      e.verified = e.verified || { src: e.status === 'customer_message_verified_webhook' ? 'webhook' : 'manual', by: e.status === 'customer_message_verified_webhook' ? 'Official WhatsApp webhook' : ag + ' (agent)', at: new Date(t + 0.1 * H), note: 'Message with enquiry ' + e.id + ' seen in WhatsApp Business' };
      msgs.push({ f: 'sys', t: new Date(t + 0.1 * H), x: 'Customer message verified (' + e.verified.src + ')' });
    }
    if (idx >= 4) { msgs.push({ f: 'a', t: T(.4), x: 'Hi ' + nm + '! This is ' + ag + ' from KHAYA. Thanks for enquiry ' + e.id + '. Checking stock for your sizes now.' }); msgs.push({ f: 'a', t: T(.6), x: 'Everything is available in your sizes.' }); msgs.push({ f: 'c', t: T(1), x: 'Great, thank you!' }); }
    if (idx >= 5) { msgs.push({ f: 'c', t: T(3), x: 'Can you deliver to ' + c.city + ' by next week?' }); msgs.push({ f: 'a', t: T(3.4), x: 'Usually 3 to 5 days to ' + c.city + '. I’ll confirm the delivery charge for your pincode.' }); }
    if (idx >= 6) { msgs.push({ f: 'a', t: T(6), x: 'Your bag is reserved for 24 hours. You can pay by ' + e.pay + '. Sharing the details here.' }); msgs.push({ f: 'c', t: T(7), x: 'Will pay today.' }); msgs.push({ f: 'sys', t: T(6), x: 'Stock reserved for 24 hours' }); }
    if (idx >= 7) { msgs.push({ f: 'c', t: T(9), x: 'Paid, sent the screenshot.' }); msgs.push({ f: 'sys', t: T(10), x: 'Order created. Payment is verified separately on the order.' }); }
    if (e.status === 'lost') msgs.push({ f: 'c', t: T(20), x: 'Thanks, I’ll pass for now.' });
    if (e.status === 'expired') msgs.push({ f: 'sys', t: T(30), x: 'Enquiry expired without a customer message.' });
    msgs.sort(function (a, b) { return a.t - b.t; }); e.msgs = msgs;
    e.notes = e.value > 12000 ? [{ t: T(2), who: ag, x: 'Large bag. Offer to hold two sizes if unsure.' }] : [];
    e.tasks = idx >= 4 && idx < 6 ? [{ id: 1, x: 'Follow up on delivery question', due: new Date(D.today.getTime() + DAY), done: false }] : [];
    e.log = [{ t: e.created, who: 'System', txt: 'Enquiry created from ' + e.source }]; if (e.agent) e.log.push({ t: T(.3), who: 'System', txt: 'Assigned to ' + D.agent(e.agent).name }); if (e.verified) e.log.push({ t: e.verified.at, who: e.verified.by, txt: 'Customer message verified (' + e.verified.src + ')' }); if (idx >= 4) e.log.push({ t: T(.4), who: ag, txt: 'First reply sent' });
  };
  F.canMove = function (e, to) {
    var from = e.status, L = F.LABEL; if (from === to) return { ok: false, reason: 'Already in this stage.' };
    if (from === 'converted_to_order') return { ok: false, reason: 'Converted enquiries are locked. Manage the order instead.' };
    if (to === 'created') return { ok: false, reason: 'An enquiry can’t go back to Created.' };
    if (to === 'handoff_initiated') return { ok: false, reason: 'Set automatically when the customer opens WhatsApp. It is not proof that a message was sent.' };
    if (to === 'expired') return { ok: false, reason: 'Enquiries expire automatically when nothing arrives in time.' };
    if (to === 'customer_message_verified_webhook') return { ok: false, reason: 'Only the official WhatsApp webhook can set this. Use Message verified (manual) after checking WhatsApp Business.' };
    if (from === 'lost' || from === 'expired') return to === 'contacted' ? { ok: true, ask: 'reopen' } : { ok: false, reason: 'Reopen it to Contacted first.' };
    if ((T[from] || []).indexOf(to) < 0) {
      if (to === 'converted_to_order') return { ok: false, reason: 'Contact the customer first. Only enquiries at Contacted or later can become orders.' };
      var nx = (T[from] || []).filter(function (x) { return UI_STEPS.indexOf(x) > -1 && x !== 'lost'; }).map(function (x) { return L[x]; });
      return { ok: false, reason: 'Not an allowed step: ' + L[from] + ' to ' + L[to] + '.' + (nx.length ? ' From here you can go to ' + nx.join(' or ') + '.' : '') };
    }
    if (to === 'lost') return { ok: true, ask: 'lost' };
    if (to === 'customer_message_verified_manual') return { ok: true, ask: 'verify' };
    if (to === 'converted_to_order') return { ok: true, ask: 'convert' };
    return { ok: true, ask: to === 'awaiting_payment' ? 'reserve' : '' };
  };
  /* performs the move, opening a confirmation modal when the rule asks for one. cb(updated) after success */
  F.move = function (e, to, cb) {
    var r = F.canMove(e, to), L = F.LABEL; F.seed(e);
    if (!r.ok) { ADM.toast(r.reason, 'fa-triangle-exclamation'); return false; }
    var apply = function (note) {
      if (!e.agent && to === 'contacted') { e.agent = 'a1'; F.elog(e, 'Auto-assigned to ' + D.agent('a1').name); }
      e.status = to; e.last = F.now(); F.elog(e, 'Moved to ' + L[to] + (note ? '. ' + note : '')); ADM.toast(e.id + ' moved to ' + L[to]); cb && cb(e);
    };
    if (r.ask === 'lost') F.modal({ title: 'Mark ' + e.id + ' as lost', body: '<div class="ad-field"><label class="form-label" for="f4lr">Reason (required)</label><select id="f4lr" class="form-select"><option value="">Choose a reason</option><option>Price too high</option><option>Chose another brand</option><option>No reply after follow-ups</option><option>Size not available</option><option>Changed mind</option></select><div class="invalid-feedback">Choose a reason so reports stay useful.</div></div>', actions: [{ label: 'Mark as lost', cls: 'kh-btn--primary', fn: function ($m) { var v = $m.find('#f4lr').val(); $m.find('#f4lr').toggleClass('is-invalid', !v); if (!v) return false; apply('Reason: ' + v); } }] });
    else if (r.ask === 'reopen') F.modal({ title: 'Reopen enquiry', body: '<p class="mb-0">Move ' + esc(e.id) + ' back to Contacted? Stock is not reserved until it reaches Awaiting payment. Message verification stays as it was.</p>', actions: [{ label: 'Reopen', fn: function () { apply('Reopened'); } }] });
    else if (r.ask === 'reserve') F.modal({ title: 'Move to Awaiting payment', body: '<p><i class="fa-solid fa-lock" aria-hidden="true"></i> <b>Stock will be reserved</b> for the items in this enquiry for 24 hours. A scheduled job releases it if payment is not verified in time.</p><p class="mb-0 text-muted">Out-of-stock lines block the reservation.</p>', actions: [{ label: 'Reserve stock', fn: function () { var bad = e.items.filter(function (it) { return D.prod(it.pid).stock[it.ci][it.size] < it.qty; }); if (bad.length) { ADM.toast('Can’t reserve: ' + D.prod(bad[0].pid).name + ' (' + bad[0].size + ') is out of stock.', 'fa-triangle-exclamation'); return; } apply('Stock reserved for 24 hours'); } }] });
    else if (r.ask === 'verify') F.modal({ title: 'Record customer message', body: '<p>Confirm you can see this customer’s message in the <b>WhatsApp Business</b> app. Opening the WhatsApp link on their phone does not prove a message arrived.</p><label class="form-label" for="f4vn">What did you see? (required)</label><textarea id="f4vn" class="form-control" rows="2" placeholder="e.g. Message with ' + esc(e.id) + ' received 11:02 from ' + esc(D.cust(e.customer).phone) + '"></textarea><div class="f4-err" id="f4ve" role="alert"></div>', actions: [{ label: 'Record as verified', fn: function ($m) { var v = $.trim($m.find('#f4vn').val()); if (v.length < 3) { $m.find('#f4ve').text('Add a short note describing the message you saw.'); return false; } e.verified = { src: 'manual', by: 'Admin (demo)', at: F.now(), note: v }; apply('Verified manually. ' + v); } }] });
    else if (r.ask === 'convert') F.modal({ title: 'Create order', body: '<p>Create an order from <b>' + esc(e.id) + '</b> for ' + INR(e.value) + '?</p><label class="form-label" for="f4cm">Payment method</label><select id="f4cm" class="form-select"><option' + (e.pay === 'UPI' ? ' selected' : '') + '>UPI</option><option' + (e.pay === 'Bank transfer' ? ' selected' : '') + '>Bank transfer</option><option' + (e.pay === 'Cash on Delivery' ? ' selected' : '') + '>Cash on Delivery</option></select><div class="f4-err" id="f4ce" role="alert"></div><p class="mt-2 mb-0 text-muted">Prices come from the enquiry snapshot. Stock is deducted once, in one step. The order starts with payment <b>pending</b>; verify the payment on the order. UPI and bank transfer orders can only be created from Awaiting payment.</p>', actions: [{ label: 'Create order', fn: function ($m) { var pm = $m.find('#f4cm').val(); if (pm !== 'Cash on Delivery' && e.status !== 'awaiting_payment') { $m.find('#f4ce').text('This enquiry is at ' + L[e.status] + '. Move it to Awaiting payment first, or choose Cash on Delivery.'); return false; } e.pay = pm; var o = F.convert(e); e.status = 'converted_to_order'; e.last = F.now(); F.elog(e, 'Converted to order ' + o.id); ADM.toast('Order ' + o.id + ' created'); cb && cb(e); location.hash = 'order-' + o.id; } }] });
    else apply('');
    return true;
  };

  /* ----- CRM view ----- */
  var COLS = ['created', 'handoff_initiated', 'awaiting_customer_message', 'verified', 'contacted', 'negotiating', 'awaiting_payment', 'converted_to_order'];
  var COLLABEL = { verified: 'Message verified', handoff_initiated: 'WhatsApp opened', awaiting_customer_message: 'Awaiting message' };
  var COLHINT = { created: 'Not opened in WhatsApp yet', handoff_initiated: 'Link opened. Message not confirmed', awaiting_customer_message: 'Waiting for the customer to send', verified: 'Message seen in WhatsApp Business', awaiting_payment: 'Stock reserved. Not revenue' };
  function colOf(e) { return VER.indexOf(e.status) > -1 ? 'verified' : e.status; }
  function toStatus(col) { return col === 'verified' ? 'customer_message_verified_manual' : col; }
  var S = F.crm = { view: 'board', agent: '', source: '', value: '', q: '', lane: false }, timer = null, dragId = null;
  function visible() {
    return F.enq.filter(function (e) {
      if (S.agent === 'none' ? e.agent : (S.agent && e.agent !== S.agent)) return false; if (S.source && e.source !== S.source) return false;
      if (S.value === 'lo' && e.value >= 5000) return false; if (S.value === 'mid' && (e.value < 5000 || e.value > 10000)) return false; if (S.value === 'hi' && e.value <= 10000) return false;
      if (S.q) { var c = D.cust(e.customer), s = (e.id + ' ' + c.name + ' ' + c.city).toLowerCase(); if (s.indexOf(S.q.toLowerCase()) < 0) return false; } return true;
    });
  }
  function age(e) {
    var o = ORD[e.status];
    if (o !== undefined && o < 3) return '<span class="f4-age" title="No customer message has been confirmed yet"><i class="fa-regular fa-hourglass-half" aria-hidden="true"></i> Not confirmed · ' + ADM.rel(e.created) + '</span>';
    if (o === 3) { var h = F.hours(e.verified ? e.verified.at : e.created), od = h > 2; return '<span class="f4-age' + (od ? ' is-late' : '') + '" title="' + (od ? 'First reply overdue (2 hour target in this demo)' : 'Within the 2 hour first-reply target') + '"><i class="fa-regular fa-clock" aria-hidden="true"></i> ' + (od ? 'Reply overdue · ' : '') + ADM.rel(e.verified ? e.verified.at : e.created) + '</span>'; }
    return '<span class="f4-age"><i class="fa-regular fa-clock" aria-hidden="true"></i> ' + ADM.rel(e.last) + '</span>';
  }
  function card(e) {
    var c = D.cust(e.customer);
    return '<article class="f4-card' + (e._fresh ? ' is-new' : '') + '" draggable="true" tabindex="0" data-id="' + e.id + '" aria-label="Enquiry ' + e.id + ' from ' + esc(c.name) + ', ' + INR(e.value) + '. Press Enter to open.">' +
      '<div class="f4-card__top"><b>' + e.id + '</b><button class="f4-more" aria-haspopup="menu" aria-label="Move ' + e.id + ' to another stage"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button></div>' +
      '<div class="f4-card__who">' + esc(c.name) + '<span>' + esc(c.city) + '</span></div><div class="f4-card__mid">' + F.thumbs(e.items) + '<b>' + INR(e.value) + '</b></div>' +
      '<div class="f4-card__foot">' + F.avatar(e.agent) + age(e) + '<span class="f4-src">' + esc(e.source) + '</span></div></article>';
  }
  function colHtml(s, list) {
    var items = list.filter(function (e) { return colOf(e) === s; }), sum = items.reduce(function (a, e) { return a + e.value; }, 0), lb = COLLABEL[s] || F.LABEL[s];
    return '<section class="f4-col" data-s="' + s + '" aria-label="' + lb + ', ' + items.length + ' enquiries"><header><h2>' + lb + '</h2><span class="n">' + items.length + '</span><small>' + INR(sum) + '</small></header>' + (COLHINT[s] ? '<p class="f4-col__hint">' + COLHINT[s] + '</p>' : '') + '<div class="f4-col__b">' +
      (items.length ? items.map(card).join('') : '<div class="f4-col__empty">' + (s === 'created' ? 'No new enquiries. They appear here when a customer submits their bag.' : 'Drop an enquiry here') + '</div>') + '</div></section>';
  }
  function summary() {
    var all = F.enq, open = all.filter(F.isOpen), unc = all.filter(F.unconfirmed), ap = all.filter(function (e) { return e.status === 'awaiting_payment'; }), cv = all.filter(function (e) { return e.status === 'converted_to_order'; }), closed = all.filter(function (e) { return ['converted_to_order', 'lost', 'expired'].indexOf(e.status) > -1; });
    var k = function (l, v, s) { return '<div class="ad-kpi"><span>' + l + '</span><b>' + v + '</b><small style="color:var(--kh-muted);font-weight:400">' + s + '</small></div>'; };
    return k('Open enquiries', open.length, 'enquiries, not orders or revenue') + k('Message not confirmed', unc.length, 'WhatsApp opened or not yet, nothing verified') + k('Awaiting payment', INR(ap.reduce(function (a, e) { return a + e.value; }, 0)), ap.length + ' enquiries, stock reserved. Not revenue') + k('Enquiry to order (demo)', closed.length ? Math.round(cv.length / closed.length * 100) + '%' : '0%', cv.length + ' of ' + closed.length + ' closed enquiries became orders');
  }
  function draw() {
    var list = visible(), $b = $('#f4Board'); $('#f4Sum').html(summary());
    $('#f4Count').text(list.length + (list.length === 1 ? ' enquiry' : ' enquiries') + (list.length !== F.enq.length ? ' shown of ' + F.enq.length : ''));
    if (S.view === 'board') {
      var cols = COLS.concat(S.lane ? ['lost', 'expired'] : []);
      $b.attr('class', 'f4-board').html(cols.map(function (s) { return colHtml(s, list); }).join(''));
      var lost = list.filter(function (e) { return e.status === 'lost'; }).length, exp = list.filter(function (e) { return e.status === 'expired'; }).length;
      $('#f4Lane').show().attr('aria-expanded', S.lane).html('<i class="fa-solid fa-chevron-' + (S.lane ? 'up' : 'down') + '" aria-hidden="true"></i> Lost (' + lost + ') and expired (' + exp + ')');
    } else {
      $('#f4Lane').hide();
      $b.attr('class', 'ad-card').html(list.length ? '<div class="ad-tablewrap"><table class="ad-table f4-ltable"><thead><tr><th>Enquiry</th><th>Customer</th><th>Stage</th><th>Items</th><th class="num">Value</th><th>Agent</th><th>Last activity</th><th>Source</th></tr></thead><tbody>' + list.map(function (e) { var c = D.cust(e.customer); return '<tr class="f4-lrow" tabindex="0" data-id="' + e.id + '"><td><b>' + e.id + '</b></td><td>' + esc(c.name) + '<br><small class="text-muted">' + esc(c.city) + '</small></td><td>' + ADM.pill(e.status, F.LABEL[e.status]) + '</td><td>' + F.thumbs(e.items) + '</td><td class="num">' + INR(e.value) + '</td><td>' + F.avatar(e.agent) + '</td><td>' + age(e) + '</td><td>' + esc(e.source) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="ad-empty"><h3>No enquiries match these filters</h3><p>Clear a filter or search for a different reference or name.</p><button class="kh-btn kh-btn--outline" id="f4Clear">Clear filters</button></div>');
    }
    if (S.view === 'board' && !list.length) $b.prepend('<div class="ad-empty" style="width:100%"><h3>No enquiries match these filters</h3><button class="kh-btn kh-btn--outline" id="f4Clear">Clear filters</button></div>');
    F.enq.forEach(function (e) { delete e._fresh; });
  }

  /* move menu */
  function openMenu($btn, e) {
    $('.f4-menu').remove(); var r = $btn[0].getBoundingClientRect(), $m = $('<div class="f4-menu" role="menu" aria-label="Move ' + e.id + ' to"></div>');
    var order = ['awaiting_customer_message', 'customer_message_verified_manual', 'contacted', 'negotiating', 'awaiting_payment', 'converted_to_order', 'lost']; if (order.indexOf(e.status) < 0) order.unshift(e.status);
    order.forEach(function (s) { var c = F.canMove(e, s), cur = e.status === s; $('<button role="menuitem" class="' + (c.ok ? '' : 'is-off') + '" ' + (c.ok || cur ? '' : 'aria-disabled="true"') + '></button>').html('<span>' + F.LABEL[s] + '</span>' + (cur ? '<small>Current</small>' : (c.ok ? '' : '<small>' + esc(c.reason.split('.')[0]) + '</small>'))).on('click', function () { $m.remove(); if (cur) return; F.move(e, s, draw); }).appendTo($m); });
    $('body').append($m); var w = $m.outerWidth(), h = $m.outerHeight(), x = Math.min(Math.max(8, r.right - w), window.innerWidth - w - 8), y = r.bottom + 4; if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 4); $m.css({ left: x, top: y });
    $m.find('button').first().focus(); $m.on('keydown', function (ev) { var $i = $m.find('button'), i = $i.index(document.activeElement); if (ev.key === 'ArrowDown') { ev.preventDefault(); $i.eq((i + 1) % $i.length).focus(); } if (ev.key === 'ArrowUp') { ev.preventDefault(); $i.eq((i - 1 + $i.length) % $i.length).focus(); } if (ev.key === 'Escape') { ev.stopPropagation(); $m.remove(); $btn.focus(); } if (ev.key === 'Tab') { $m.remove(); } });
  }

  /* detail panel */
  var P = { e: null, tab: 'chat' };
  var QUICK = { 'Confirm sizes': function (e, nm) { return 'Hi ' + nm + ', can you confirm the sizes you’d like for ' + e.items.map(function (i) { return D.prod(i.pid).name; })[0] + '? We have them in stock.'; }, 'Share payment details': function (e, nm) { return 'Hi ' + nm + ', your bag is reserved. Total is ' + INR(e.value) + '. Shall I share our ' + e.pay + ' details?'; }, 'Follow up': function (e, nm) { return 'Hi ' + nm + ', just checking in on enquiry ' + e.id + '. Happy to help with sizes or delivery.'; }, 'Delivery time': function (e, nm) { return 'Hi ' + nm + ', delivery usually takes 3 to 5 days. I’ll confirm the exact charge for your pincode.'; } };
  function openPanel(e, tab) {
    F.seed(e); P.e = e; P.tab = tab || 'chat'; var prev = document.activeElement;
    $('.f4-panel,.f4-scrim').remove(); $('body').addClass('f4-lock');
    var $s = $('<div class="f4-scrim"></div>'), $p = $('<aside class="f4-panel" role="dialog" aria-modal="true" aria-labelledby="f4pt" tabindex="-1"></aside>'); $('body').append($s, $p);
    function close() { $p.removeClass('is-in'); $s.remove(); $('body').removeClass('f4-lock'); $(document).off('keydown.f4p'); setTimeout(function () { $p.remove(); }, 260); if (prev && document.body.contains(prev)) try { prev.focus(); } catch (x) { } draw(); }
    P.close = close; $s.on('click', close);
    $(document).off('keydown.f4p').on('keydown.f4p', function (ev) { if ($('.f4-modal').length) return; if (ev.key === 'Escape') close(); if (ev.key === 'Tab') { var $x = $p.find('button,input,select,textarea,a[href]').filter(':visible:not([disabled])'); if (!$x.length) return; var a = $x[0], z = $x[$x.length - 1]; if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } } });
    drawPanel(); requestAnimationFrame(function () { $p.addClass('is-in'); $p.find('.f4-x').focus(); });
  }
  function wa(e) {
    var o = ORD[e.status];
    if (o !== undefined && o < 3) return '<div class="f4-wa is-warn" role="note"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><div><b>No customer message confirmed</b><p>' + (o === 0 ? 'WhatsApp has not been opened for this enquiry.' : 'WhatsApp was opened on the customer’s device. That does not prove a message was sent.') + ' Check the WhatsApp Business app, then record it.</p><button class="kh-btn kh-btn--outline" id="f4Verify">Record customer message</button></div></div>';
    if (e.verified) return '<div class="f4-wa is-ok" role="note"><i class="fa-solid fa-circle-check" aria-hidden="true"></i><div><b>Customer message verified (' + e.verified.src + ')</b><p>' + esc(e.verified.by) + ' · ' + F.fmtDT(e.verified.at) + '. ' + esc(e.verified.note) + '</p></div></div>';
    return '';
  }
  function drawPanel() {
    var e = P.e, c = D.cust(e.customer), $p = $('.f4-panel'), tab = P.tab, conv = e.status === 'converted_to_order', can = ['contacted', 'negotiating', 'awaiting_payment'].indexOf(e.status) > -1;
    var tasksOpen = e.tasks.filter(function (t) { return !t.done; }).length;
    var tabs = [['chat', 'Chat'], ['details', 'Details'], ['notes', 'Notes' + (e.notes.length ? ' (' + e.notes.length + ')' : '')], ['tasks', 'Tasks' + (tasksOpen ? ' (' + tasksOpen + ')' : '')]];
    var h = '<header class="f4-ph"><div><h2 id="f4pt">' + e.id + '</h2><div class="f4-ph__sub">' + esc(c.name) + ' · ' + esc(c.phone) + '</div></div>' + ADM.pill(e.status, F.LABEL[e.status]) + '<button class="kh-iconbtn f4-x" aria-label="Close panel"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header>' +
      '<div class="f4-pa"><label class="f4-sel"><span>Stage</span><select id="f4Stage" aria-label="Move to stage">' + (['awaiting_customer_message', 'customer_message_verified_manual', 'contacted', 'negotiating', 'awaiting_payment', 'converted_to_order', 'lost'].indexOf(e.status) < 0 ? [e.status] : []).concat(['awaiting_customer_message', 'customer_message_verified_manual', 'contacted', 'negotiating', 'awaiting_payment', 'converted_to_order', 'lost']).map(function (s) { return '<option value="' + s + '"' + (s === e.status ? ' selected' : '') + '>' + F.LABEL[s] + '</option>'; }).join('') + '</select></label>' +
      '<label class="f4-sel"><span>Agent</span><select id="f4Agent" aria-label="Assign agent"><option value="">Unassigned</option>' + D.agents.map(function (a) { return '<option value="' + a.id + '"' + (e.agent === a.id ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('') + '</select></label>' +
      (conv ? '<a class="kh-btn kh-btn--outline" href="#orders">View order</a>' : '<button class="kh-btn kh-btn--primary" id="f4Convert"' + (can ? '' : ' disabled aria-describedby="f4cvh"') + '>Convert to order</button>') + '</div>' + (!conv && !can ? '<p class="f4-hint" id="f4cvh">Convert to order unlocks at Contacted. Prepaid (UPI, bank) orders need Awaiting payment.</p>' : '') + wa(e) +
      '<div class="ad-tabs" role="tablist" aria-label="Enquiry sections">' + tabs.map(function (t) { return '<button role="tab" id="f4t-' + t[0] + '" aria-selected="' + (tab === t[0]) + '" data-tab="' + t[0] + '" aria-controls="f4tp">' + t[1] + '</button>'; }).join('') + '</div>';
    var body = '';
    if (tab === 'chat') {
      body = '<div class="f4-chat" id="f4Chat" role="log" aria-live="polite" aria-label="Conversation">' + e.msgs.map(function (m) { return m.f === 'sys' ? '<div class="f4-sys">' + esc(m.x) + ' · ' + F.fmtDT(m.t) + '</div>' : '<div class="f4-bub f4-bub--' + m.f + '"><span>' + esc(m.x) + '</span><time>' + F.fmtDT(m.t) + (m.demo ? ' · demo, not sent' : '') + '</time></div>'; }).join('') + '</div>' +
        '<div class="f4-comp"><div class="f4-quick" role="group" aria-label="Quick replies">' + Object.keys(QUICK).map(function (k) { return '<button class="kh-chip" data-q="' + k + '">' + k + '</button>'; }).join('') + '</div><div class="f4-comp__row"><label class="visually-hidden" for="f4Msg" style="position:absolute;left:-999px">Message</label><textarea id="f4Msg" class="form-control" rows="2" placeholder="Write a reply"></textarea><button class="kh-btn kh-btn--wa" id="f4Send" aria-label="Send reply"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i></button></div><p class="f4-hint">Demo: replies stay in this preview. Production hands you to the WhatsApp Business app (Cloud API is off).</p></div>';
    } else if (tab === 'details') {
      body = '<div class="f4-dp"><h3>Items</h3><div class="ad-tablewrap"><table class="ad-table" style="min-width:0"><thead><tr><th>Item</th><th class="num">Price</th><th>Stock now</th></tr></thead><tbody>' + e.items.map(function (it) { var p = D.prod(it.pid), n = p.stock[it.ci][it.size], s = n <= 0 ? 'out' : (n <= 3 ? 'low' : 'in'); return '<tr><td><div class="ad-prod"><span class="ad-prod__i">' + ADM.thumb(p, it.ci) + '</span><div><b>' + esc(p.name) + '</b><small>' + p.colors[it.ci][0] + ', ' + it.size + ' · qty ' + it.qty + '</small></div></div></td><td class="num">' + INR(p.price * it.qty) + '</td><td>' + ADM.pill(s, n <= 0 ? 'Out of stock' : (s === 'low' ? 'Low (' + n + ')' : 'In stock (' + n + ')')) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="f4-hint">Price snapshot taken when the enquiry was created. Total ' + INR(e.value) + '.</p>' +
        '<h3>Customer</h3><dl class="f4-dl"><dt>Name</dt><dd>' + esc(c.name) + '</dd><dt>WhatsApp</dt><dd>' + esc(c.phone) + '</dd><dt>City</dt><dd>' + esc(c.city) + '</dd><dt>Customer since</dt><dd>' + ADM.date(c.since) + '</dd><dt>Payment preference</dt><dd>' + esc(e.pay) + '</dd><dt>Source</dt><dd>' + esc(e.source) + '</dd><dt>Created</dt><dd>' + F.fmtDT(e.created) + '</dd></dl>' +
        '<h3>Activity</h3><ol class="f4-log">' + e.log.slice().reverse().map(function (l) { return '<li><b>' + esc(l.txt) + '</b><small>' + esc(l.who) + ' · ' + F.fmtDT(l.t) + '</small></li>'; }).join('') + '</ol></div>';
    } else if (tab === 'notes') {
      body = '<div class="f4-dp"><label class="form-label" for="f4Note">Internal note (never sent to the customer)</label><textarea id="f4Note" class="form-control" rows="3"></textarea><div class="f4-err" id="f4NoteE" role="alert"></div><button class="kh-btn kh-btn--primary mt-2" id="f4AddNote">Add note</button><ul class="f4-notes">' + (e.notes.length ? e.notes.slice().reverse().map(function (n) { return '<li><p>' + esc(n.x) + '</p><small>' + esc(n.who) + ' · ' + F.fmtDT(n.t) + '</small></li>'; }).join('') : '<li class="ad-empty" style="padding:1.5rem 0">No notes yet. Notes help the next agent pick up the conversation.</li>') + '</ul></div>';
    } else {
      var tmr = new Date(D.today.getTime() + DAY).toISOString().slice(0, 10);
      body = '<div class="f4-dp"><div class="f4-taskadd"><div><label class="form-label" for="f4Tt">Follow-up</label><input id="f4Tt" class="form-control" placeholder="e.g. Share UPI details"></div><div><label class="form-label" for="f4Td">Due</label><input id="f4Td" type="date" class="form-control" value="' + tmr + '"></div><button class="kh-btn kh-btn--primary" id="f4AddTask">Add</button></div><div class="f4-err" id="f4TaskE" role="alert"></div><ul class="f4-tasks">' + (e.tasks.length ? e.tasks.map(function (t) { var od = !t.done && t.due < D.today; return '<li class="' + (t.done ? 'is-done' : '') + '"><label><input type="checkbox" data-t="' + t.id + '"' + (t.done ? ' checked' : '') + '><span>' + esc(t.x) + '</span></label><small class="' + (od ? 'is-late' : '') + '">' + (od ? 'Overdue · ' : 'Due ') + ADM.date(t.due) + '</small></li>'; }).join('') : '<li class="ad-empty" style="padding:1.5rem 0">No follow-ups. Add one so this enquiry is not forgotten.</li>') + '</ul></div>';
    }
    $p.html(h + '<div class="f4-pb" id="f4tp" role="tabpanel" aria-labelledby="f4t-' + tab + '">' + body + '</div>');
    var ch = document.getElementById('f4Chat'); if (ch) ch.scrollTop = ch.scrollHeight;
  }
  function bindPanel() {
    $(document).on('click', '.f4-x', function () { P.close && P.close(); });
    $(document).on('click', '.f4-panel [data-tab]', function () { P.tab = $(this).data('tab'); drawPanel(); $('#f4t-' + P.tab).focus(); });
    $(document).on('change', '#f4Stage', function () { var to = this.value, e = P.e, self = this; if (!F.move(e, to, function () { drawPanel(); draw(); })) self.value = e.status; else if (e.status !== to) self.value = e.status; });
    $(document).on('change', '#f4Agent', function () { var e = P.e; e.agent = this.value || null; F.elog(e, e.agent ? 'Assigned to ' + D.agent(e.agent).name : 'Unassigned'); ADM.toast(e.agent ? 'Assigned to ' + D.agent(e.agent).name : 'Agent removed'); drawPanel(); });
    $(document).on('click', '#f4Verify', function () { F.move(P.e, 'customer_message_verified_manual', function () { drawPanel(); draw(); }); });
    $(document).on('click', '#f4Convert', function () { if (this.disabled) return; F.move(P.e, 'converted_to_order', function () { P.close && P.close(); }); });
    $(document).on('click', '.f4-quick [data-q]', function () { var e = P.e, nm = D.cust(e.customer).name.split(' ')[0]; $('#f4Msg').val(QUICK[$(this).data('q')](e, nm)).focus(); });
    $(document).on('click', '#f4Send', function () { var v = $.trim($('#f4Msg').val()); if (!v) { ADM.toast('Write a reply first', 'fa-triangle-exclamation'); return; } var e = P.e; e.msgs.push({ f: 'a', t: F.now(), x: v, demo: true }); e.last = F.now(); if (ORD[e.status] < 4) { if (!e.agent) e.agent = 'a1'; e.status = 'contacted'; F.elog(e, 'First reply sent (demo). Moved to Contacted'); } drawPanel(); $('#f4Msg').focus(); });
    $(document).on('keydown', '#f4Msg', function (ev) { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) $('#f4Send').click(); });
    $(document).on('click', '#f4AddNote', function () { var v = $.trim($('#f4Note').val()); if (!v) { $('#f4NoteE').text('Write a note before adding it.'); return; } P.e.notes.push({ t: F.now(), who: 'Admin (demo)', x: v }); F.elog(P.e, 'Internal note added'); drawPanel(); $('#f4Note').focus(); });
    $(document).on('click', '#f4AddTask', function () { var v = $.trim($('#f4Tt').val()), d = $('#f4Td').val(); if (!v || !d) { $('#f4TaskE').text(!v ? 'Describe the follow-up.' : 'Choose a due date.'); return; } P.e.tasks.push({ id: Date.now(), x: v, due: new Date(d + 'T09:00:00'), done: false }); F.elog(P.e, 'Follow-up added: ' + v); drawPanel(); $('#f4Tt').focus(); });
    $(document).on('change', '.f4-tasks input[data-t]', function () { var id = +$(this).data('t'); P.e.tasks.forEach(function (t) { if (t.id === id) { t.done = this.checked; } }, this); drawPanel(); });
  }

  KHV.register('crm', {
    render: function ($r) {
      var srcs = {}; F.enq.forEach(function (e) { srcs[e.source] = 1; });
      $r.html('<div class="ad-head"><div><h1>WhatsApp CRM</h1><p>Every enquiry created from the website, from first message to order. <span id="f4Count"></span></p></div><div class="ad-actions"><span class="f4-chip" title="Settings, WhatsApp: Meta Cloud API is disabled by default"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp Cloud API: off<small>Messages are handled in the WhatsApp Business app</small></span></div></div>' +
        '<div class="ad-kpis" id="f4Sum"></div>' +
        '<div class="ad-card f4-tool"><div class="ad-toolbar"><label class="visually-hidden" for="f4q" style="position:absolute;left:-999px">Search enquiries</label><input id="f4q" class="form-control grow" type="search" placeholder="Search reference, name or city" value="' + esc(S.q) + '"><select id="f4a" class="form-select" aria-label="Agent"><option value="">All agents</option><option value="none">Unassigned</option>' + D.agents.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') + '</select><select id="f4s" class="form-select" aria-label="Source"><option value="">All sources</option>' + Object.keys(srcs).map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select><select id="f4v" class="form-select" aria-label="Value"><option value="">Any value</option><option value="lo">Under ₹5,000</option><option value="mid">₹5,000 to ₹10,000</option><option value="hi">Over ₹10,000</option></select>' +
        '<div class="f4-seg" role="group" aria-label="View"><button data-v="board" aria-pressed="' + (S.view === 'board') + '"><i class="fa-solid fa-table-columns" aria-hidden="true"></i> Board</button><button data-v="list" aria-pressed="' + (S.view === 'list') + '"><i class="fa-solid fa-list" aria-hidden="true"></i> List</button></div></div></div>' +
        '<div id="f4Board" class="f4-board" aria-live="polite"></div><button class="f4-lane" id="f4Lane" aria-expanded="false"></button>');
      $('#f4a').val(S.agent); $('#f4s').val(S.source); $('#f4v').val(S.value);
      draw();
      $r.on('input.view', '#f4q', function () { S.q = this.value; draw(); $('#f4q').focus(); });
      $r.on('change.view', '#f4a', function () { S.agent = this.value; draw(); }).on('change.view', '#f4s', function () { S.source = this.value; draw(); }).on('change.view', '#f4v', function () { S.value = this.value; draw(); });
      $r.on('click.view', '.f4-seg [data-v]', function () { S.view = $(this).data('v'); $('.f4-seg button').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); draw(); });
      $r.on('click.view', '#f4Lane', function () { S.lane = !S.lane; draw(); });
      $r.on('click.view', '#f4Clear', function () { S.agent = S.source = S.value = S.q = ''; $('#f4q').val(''); $('#f4a,#f4s,#f4v').val(''); draw(); });
      $r.on('click.view', '.f4-more', function (ev) { ev.stopPropagation(); openMenu($(this), F.enqById($(this).closest('.f4-card').data('id'))); });
      $r.on('click.view', '.f4-card', function () { openPanel(F.enqById($(this).data('id'))); });
      $r.on('click.view', '.f4-lrow', function () { openPanel(F.enqById($(this).data('id'))); });
      $r.on('keydown.view', '.f4-card,.f4-lrow', function (ev) { if (ev.target !== this) return; if (ev.key === 'Enter') { ev.preventDefault(); openPanel(F.enqById($(this).data('id'))); } if (ev.key === 'm' || ev.key === 'M') { var $b = $(this).find('.f4-more'); if ($b.length) openMenu($b, F.enqById($(this).data('id'))); } });
      $r.on('dragstart.view', '.f4-card', function (ev) { dragId = $(this).data('id'); $(this).addClass('is-drag'); ev.originalEvent.dataTransfer.setData('text/plain', dragId); ev.originalEvent.dataTransfer.effectAllowed = 'move'; });
      $r.on('dragend.view', '.f4-card', function () { dragId = null; $('.f4-card').removeClass('is-drag'); $('.f4-col').removeClass('is-over is-deny'); });
      $r.on('dragover.view', '.f4-col', function (ev) { if (!dragId) return; ev.preventDefault(); var e = F.enqById(dragId), ok = F.canMove(e, toStatus($(this).data('s'))).ok; $(this).toggleClass('is-over', ok).toggleClass('is-deny', !ok); ev.originalEvent.dataTransfer.dropEffect = ok ? 'move' : 'none'; });
      $r.on('dragleave.view', '.f4-col', function (ev) { if (!this.contains(ev.originalEvent.relatedTarget)) $(this).removeClass('is-over is-deny'); });
      $r.on('drop.view', '.f4-col', function (ev) { ev.preventDefault(); var id = dragId || ev.originalEvent.dataTransfer.getData('text/plain'), to = toStatus($(this).data('s')); $('.f4-col').removeClass('is-over is-deny'); if (!id) return; F.move(F.enqById(id), to, draw); });
      F.syncDemo(false); draw();
      if (window.KHDEMO && !F.demoSub) { F.demoSub = true; KHDEMO.onChange(function (d, ext) { if (!$('#f4Board').length) return; if (!d.enquiries.length) { location.reload(); return; } if (F.syncDemo(true)) draw(); }); }
      /* simulated realtime event (once) */
      if (!F.rt) { timer = setTimeout(function () { if (!$('#f4Board').length || F.rt) return; F.rt = true; var c = D.customers[20], p1 = D.products[2], p2 = D.products[9]; var e = { id: 'KH-2026-000119', customer: c.id, status: 'handoff_initiated', agent: null, source: 'Bag review', items: [{ pid: p1.id, ci: 0, size: 'M', qty: 1 }, { pid: p2.id, ci: 1, size: 'S', qty: 1 }], value: p1.price + p2.price, created: F.now(), last: F.now(), pay: 'UPI', _fresh: true }; F.enq.unshift(e); F.seed(e); draw(); ADM.toast('New enquiry KH-2026-000119 (demo). WhatsApp opened, message not confirmed.', 'fa-bell'); }, 6000); }
    },
    after: function () { $(document).one('khv:route.f4crm', function () { clearTimeout(timer); }); }
  });
  /* enquiries created in the Shop preview (same origin, via KHDEMO) appear here */
  F.syncDemo = function (announce) {
    if (!window.KHDEMO) return 0; var n = 0;
    KHDEMO.get().enquiries.slice().reverse().forEach(function (d) {
      if (F.enqById(d.id)) return;
      var c = { id: 'g' + d.id, name: d.name || 'Guest', city: d.city || 'Kochi', phone: '+91 ' + String(d.phone || '').slice(0, 2) + 'xxx xxx' + String(d.phone || '').slice(-2), since: new Date(d.createdAt), guest: true };
      D.customers.push(c); var t = new Date(d.createdAt);
      var e = { id: d.id, customer: c.id, status: d.status, agent: null, source: 'Shop preview', items: d.items.map(function (i) { return { pid: i.pid, ci: i.ci, size: i.size, qty: i.qty }; }), value: d.value, created: t, last: t, pay: d.pay === 'Cash on Delivery' ? 'Cash on Delivery' : (d.pay === 'Bank transfer' ? 'Bank transfer' : 'UPI'), _fresh: true };
      F.enq.unshift(e); F.seed(e); n++;
    });
    if (n && announce) ADM.toast(n + ' new enquiry from the Shop preview. WhatsApp opened, message not confirmed.', 'fa-bell');
    return n;
  };
  $(bindPanel);
})(jQuery);
