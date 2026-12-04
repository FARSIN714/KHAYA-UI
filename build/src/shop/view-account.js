/* Shop view: CUSTOMER DASHBOARD (route #account[-tab]). Demonstration data only; the customer is fictional. */
(function ($) {
  'use strict';
  var INR = KHS.INR, esc = function (s) { return $('<i>').text(s).html(); };
  var me = { name: 'Anjali M.', email: 'anjali.demo@example.com', phone: '+91 98xxx xx210', lang: 'en', marketing: true };
  var orders = [
    { id: 'KH-ORD-2026-0212', enq: 'KH-2026-000091', status: 'shipped', placed: '29 Nov 2026', pay: 'UPI', payS: 'Verified', awb: 'DEMO4410411', items: [{ id: 'p1', ci: 0, size: 'M', qty: 1 }, { id: 'p6', ci: 0, size: 'S', qty: 1 }], dates: { confirmed: '29 Nov', packed: '30 Nov', shipped: '1 Dec', delivered: '' } },
    { id: 'KH-ORD-2026-0187', enq: 'KH-2026-000072', status: 'delivered', placed: '14 Nov 2026', pay: 'Cash on Delivery', payS: 'Collected', awb: 'DEMO4410222', items: [{ id: 'p4', ci: 0, size: 'S', qty: 1 }, { id: 'p5', ci: 0, size: 'M', qty: 1 }], dates: { confirmed: '14 Nov', packed: '15 Nov', shipped: '16 Nov', delivered: '19 Nov' } },
    { id: 'KH-ORD-2026-0143', enq: 'KH-2026-000044', status: 'delivered', placed: '28 Oct 2026', pay: 'Bank transfer', payS: 'Verified', awb: 'DEMO4409876', items: [{ id: 'p10', ci: 1, size: 'L', qty: 1 }], dates: { confirmed: '28 Oct', packed: '29 Oct', shipped: '30 Oct', delivered: '2 Nov' } }
  ];
  var enquiries = [
    { id: 'KH-2026-000119', status: 'opened', sent: '2 Dec, 08:40', items: [{ id: 'p3', ci: 0, size: 'M', qty: 1 }], note: 'Saved. We have not seen your WhatsApp message yet. Send the pre-filled message to us on WhatsApp.' },
    { id: 'KH-2026-000104', status: 'awaiting', sent: '30 Nov, 18:05', items: [{ id: 'p9', ci: 0, size: 'S', qty: 1 }], note: 'Stock is held for you while we wait for your payment.' },
    { id: 'KH-2026-000098', status: 'contacted', sent: '29 Nov, 12:20', items: [{ id: 'p11', ci: 0, size: 'M', qty: 1 }, { id: 'p2', ci: 0, size: 'S', qty: 1 }], note: 'We replied on WhatsApp. Please confirm your size.' },
    { id: 'KH-2026-000091', status: 'converted', sent: '27 Nov, 20:11', items: [{ id: 'p1', ci: 0, size: 'M', qty: 1 }, { id: 'p6', ci: 0, size: 'S', qty: 1 }], note: 'Confirmed as order KH-ORD-2026-0212.', order: 'KH-ORD-2026-0212' }
  ];
  var ESTAT = { opened: ['Waiting for your message', 'warn'], contacted: ['We have replied', 'info'], awaiting: ['Awaiting your payment', 'warn'], converted: ['Order confirmed', 'ok'] };
  var OSTAT = { confirmed: ['Confirmed', 'info'], packed: ['Packed', 'info'], shipped: ['Shipped', 'info'], delivered: ['Delivered', 'ok'], cancelled: ['Cancelled', 'bad'] };
  var returns = [{ id: 'RT-0009', order: 'KH-ORD-2026-0143', item: 'Rib-Knit Polo Top (Ivory, L)', reason: 'Size runs small', status: 'Under review', date: '5 Nov' }];
  var addresses = [
    { id: 1, label: 'Home', name: 'Anjali M.', line: 'Flat 4B, Demo Heights, Example Road', city: 'Kochi', state: 'Kerala', pin: '682001', phone: '+91 98xxx xx210', def: true },
    { id: 2, label: 'Work', name: 'Anjali M.', line: 'Demo Business Park, 3rd Floor', city: 'Bengaluru', state: 'Karnataka', pin: '560001', phone: '+91 98xxx xx210', def: false }
  ];
  var STEPS = ['confirmed', 'packed', 'shipped', 'delivered'];
  var TABS = [['', 'Overview', 'fa-house'], ['orders', 'Orders', 'fa-receipt'], ['enquiries', 'Enquiries', 'fa-brands fa-whatsapp'], ['returns', 'Returns', 'fa-rotate-left'], ['addresses', 'Addresses', 'fa-location-dot'], ['profile', 'Profile', 'fa-user']];
  var $root = null, modal = null, retFor = null, retDone = null;

  function pill(map, k) { var m = map[k] || [k, 'bad']; return '<span class="ac-pill" data-t="' + m[1] + '">' + m[0] + '</span>'; }
  function total(o) { return o.items.reduce(function (a, l) { return a + KHS.byId(l.id).price * l.qty; }, 0); }
  function thumb(l) { var p = KHS.byId(l.id); return '<span class="ac-thumb">' + KHS.art(p.type, p.colors[l.ci][1], p.bg, +p.id.slice(1), p.name, false) + '</span>'; }
  function thumbs(o) { return '<span class="ac-thumbs">' + o.items.map(thumb).join('') + '</span>'; }
  function orderById(id) { return orders.filter(function (o) { return o.id === id; })[0]; }
  function itemName(l) { var p = KHS.byId(l.id); return p.name + ' (' + p.colors[l.ci][0] + ', ' + l.size + ')'; }

  function tracker(o) {
    var idx = STEPS.indexOf(o.status);
    return '<ol class="ac-track" aria-label="Order progress">' + STEPS.map(function (s, i) {
      var st = i < idx ? 'done' : (i === idx ? (s === 'delivered' ? 'done' : 'now') : 'todo');
      return '<li class="is-' + st + '"' + (st === 'now' ? ' aria-current="step"' : '') + '><i class="ac-dot"></i><b>' + OSTAT[s][0] + '</b><span>' + (o.dates[s] || (st === 'now' ? 'In progress' : 'Pending')) + '</span></li>';
    }).join('') + '</ol>';
  }

  /* ---------- tabs ---------- */
  function overview() {
    var act = orders[0], enq = enquiries[0];
    return '<section class="ac-sec"><div class="ac-card ac-active"><div class="ac-card__h"><h2>Order on its way</h2>' + pill(OSTAT, act.status) + '</div>' +
      '<p class="ac-muted">' + act.id + ' &middot; placed ' + act.placed + ' &middot; courier reference ' + act.awb + ' (demo)</p>' + tracker(act) +
      '<a class="kh-btn kh-btn--outline" href="#account-orders-' + act.id + '">View order</a></div></section>' +
      '<section class="ac-sec ac-two"><div class="ac-card"><div class="ac-card__h"><h2>Latest enquiry</h2>' + pill(ESTAT, enq.status) + '</div><p><b>' + enq.id + '</b><br><span class="ac-muted">' + enq.note + '</span></p>' + thumbs(enq) + '<p class="ac-fine">Opening WhatsApp does not confirm an order. We confirm after replying and verifying payment.</p><a class="kh-link" href="#account-enquiries">All enquiries</a></div>' +
      '<div class="ac-card"><div class="ac-card__h"><h2>Quick links</h2></div><ul class="ac-links"><li><a href="#wishlist"><i class="fa-regular fa-heart"></i>Wishlist<small>' + Object.keys(KHS.st.wish).length + ' saved</small></a></li><li><a href="#bag"><i class="fa-solid fa-bag-shopping"></i>Shopping bag<small>' + KHS.totals().n + ' items</small></a></li><li><a href="#account-returns"><i class="fa-solid fa-rotate-left"></i>Returns<small>' + returns.length + ' open</small></a></li><li><a href="#account-addresses"><i class="fa-solid fa-location-dot"></i>Addresses<small>' + addresses.length + ' saved</small></a></li></ul></div></section>';
  }
  function ordersList() {
    return '<section class="ac-sec"><h2 class="ac-h2">Orders</h2><ul class="ac-list">' + orders.map(function (o) {
      return '<li><a class="ac-row" href="#account-orders-' + o.id + '">' + thumbs(o) + '<span class="ac-row__m"><b>' + o.id + '</b><small>Placed ' + o.placed + ' &middot; ' + o.items.length + (o.items.length === 1 ? ' item' : ' items') + '</small></span><span class="ac-row__r">' + pill(OSTAT, o.status) + '<b>' + INR(total(o)) + '</b></span></a></li>';
    }).join('') + '</ul></section>';
  }
  function orderDetail(id) {
    var o = orderById(id);
    if (!o) return '<div class="ac-empty"><h2>We could not find that order</h2><p>Check the order number in your confirmation message on WhatsApp.</p><a class="kh-btn kh-btn--primary" href="#account-orders">Back to orders</a></div>';
    var rows = o.items.map(function (l, i) {
      var p = KHS.byId(l.id), asked = returns.some(function (r) { return r.order === o.id && r.item === itemName(l); });
      var act = o.status !== 'delivered' ? '' : (asked ? '<span class="ac-pill" data-t="warn">Return requested</span>' : '<button class="kh-btn kh-btn--outline ac-sm" data-act="return" data-i="' + i + '">Request return</button>');
      return '<li class="ac-line">' + thumb(l) + '<span class="ac-line__m"><b>' + p.name + '</b><small>' + p.colors[l.ci][0] + ' &middot; Size ' + l.size + ' &middot; Qty ' + l.qty + '</small>' + act + '</span><b class="ac-num">' + INR(p.price * l.qty) + '</b></li>';
    }).join('');
    return '<section class="ac-sec"><a class="kh-link ac-back" href="#account-orders"><i class="fa-solid fa-arrow-left"></i> Orders</a>' +
      '<div class="ac-head2"><div><h2 class="ac-h2">' + o.id + '</h2><p class="ac-muted">Placed ' + o.placed + ' &middot; from enquiry ' + o.enq + '</p></div>' + pill(OSTAT, o.status) + '</div>' +
      '<div class="ac-card">' + tracker(o) + (o.awb ? '<p class="ac-fine">Courier reference ' + o.awb + ' (demo value)</p>' : '') + '</div>' +
      '<div class="ac-card"><div class="ac-card__h"><h2>Items</h2></div><ul class="ac-lines">' + rows + '</ul><div class="ac-sum"><span>Total</span><b>' + INR(total(o)) + '</b></div></div>' +
      '<div class="ac-card ac-two2"><div><h3>Payment</h3><p>' + o.pay + '<br><span class="ac-muted">' + o.payS + '</span></p></div><div><h3>Delivering to</h3><p>' + addresses[0].name + '<br><span class="ac-muted">' + addresses[0].line + ', ' + addresses[0].city + ' ' + addresses[0].pin + '</span></p></div></div>' +
      '<div id="ac-ret">' + (retFor !== null ? retForm(o) : '') + (retDone ? '<div class="ac-ok" role="status"><i class="fa-solid fa-circle-check"></i><div><b>Return request ' + retDone + ' submitted</b><br><span>Our team will reply on WhatsApp to arrange the next step. This does not guarantee approval.</span></div></div>' : '') + '</div></section>';
  }
  function retForm(o) {
    var l = o.items[retFor], reasons = ['Size too small', 'Size too large', 'Colour differs from the photos', 'Quality issue', 'Received a different item', 'Changed my mind'];
    return '<form class="ac-card ac-ret" id="retForm" novalidate aria-label="Request a return"><div class="ac-card__h"><h2>Request a return</h2><button type="button" class="ac-x" data-act="retcancel" aria-label="Close return form"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<p class="ac-muted">' + esc(itemName(l)) + '</p>' +
      '<div class="ac-field"><label class="form-label" for="retReason">Reason</label><select id="retReason" class="form-select"><option value="">Choose a reason</option>' + reasons.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select><div class="ac-err" id="retErr" role="alert"></div></div>' +
      '<div class="ac-field"><label class="form-label" for="retNote">Note (optional)</label><textarea id="retNote" class="form-control" rows="3" maxlength="300"></textarea></div>' +
      '<p class="ac-fine">Policy and return window are set by KHAYA in settings. The real site checks eligibility on the server.</p>' +
      '<div class="ac-btns"><button class="kh-btn kh-btn--primary" type="submit">Submit request</button><button type="button" class="kh-btn kh-btn--outline" data-act="retcancel">Cancel</button></div></form>';
  }
  function enquiriesList() {
    return '<section class="ac-sec"><h2 class="ac-h2">Enquiries</h2><p class="ac-muted">Every bag is saved here before WhatsApp opens. Saving is not an order.</p><ul class="ac-list">' + (window.KHDEMO ? KHDEMO.get().enquiries.map(function (d) { return { id: d.id, status: 'opened', sent: new Date(d.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), items: d.items.map(function (i) { return { id: i.pid, ci: i.ci, size: i.size, qty: i.qty }; }), note: 'Saved from this browser. We have not seen your WhatsApp message yet.' }; }) : []).concat(enquiries).map(function (e) {
      return '<li class="ac-row ac-row--static">' + thumbs(e) + '<span class="ac-row__m"><b>' + e.id + '</b><small>Saved ' + e.sent + '</small><small>' + e.note + '</small></span><span class="ac-row__r">' + pill(ESTAT, e.status) + (e.order ? '<a class="kh-link" href="#account-orders-' + e.order + '">View order</a>' : '') + '</span></li>';
    }).join('') + '</ul></section>';
  }
  function returnsList() {
    return '<section class="ac-sec"><h2 class="ac-h2">Returns</h2>' + (returns.length ? '<ul class="ac-list">' + returns.map(function (r) {
      return '<li class="ac-row ac-row--static"><span class="ac-row__m"><b>' + r.id + '</b><small>' + esc(r.item) + '</small><small>' + esc(r.reason) + ' &middot; ' + r.date + ' &middot; order ' + r.order + '</small></span><span class="ac-row__r"><span class="ac-pill" data-t="warn">' + r.status + '</span></span></li>';
    }).join('') + '</ul>' : '<div class="ac-empty"><h2>No return requests</h2><p>Open a delivered order to request a return.</p><a class="kh-btn kh-btn--outline" href="#account-orders">View orders</a></div>') + '</section>';
  }
  function addressList() {
    return '<section class="ac-sec"><div class="ac-head2"><h2 class="ac-h2">Addresses</h2><button class="kh-btn kh-btn--primary ac-sm" data-act="addr-new"><i class="fa-solid fa-plus"></i> Add address</button></div>' +
      (addresses.length ? '<div class="ac-addrs">' + addresses.map(function (a) {
        return '<article class="ac-card ac-addr"><div class="ac-card__h"><h3>' + esc(a.label) + (a.def ? ' <span class="ac-pill" data-t="ok">Default</span>' : '') + '</h3></div><p>' + esc(a.name) + '<br>' + esc(a.line) + '<br>' + esc(a.city) + ', ' + esc(a.state) + ' ' + esc(a.pin) + '<br><span class="ac-muted">' + a.phone + '</span></p><div class="ac-btns"><button class="kh-btn kh-btn--outline ac-sm" data-act="addr-edit" data-id="' + a.id + '">Edit</button><button class="ac-linkbtn" data-act="addr-del" data-id="' + a.id + '">Delete</button></div></article>';
      }).join('') + '</div>' : '<div class="ac-empty"><h2>No saved addresses</h2><p>Add one to speed up your next enquiry.</p></div>') + '</section>';
  }
  function profile() {
    return '<section class="ac-sec"><h2 class="ac-h2">Profile</h2><form class="ac-card ac-prof" id="profForm" novalidate>' +
      '<div class="ac-field"><label class="form-label" for="pfName">Name</label><input id="pfName" class="form-control" value="' + esc(me.name) + '" autocomplete="name"><div class="ac-err" id="pfErr" role="alert"></div></div>' +
      '<div class="ac-field"><label class="form-label" for="pfMail">Email</label><input id="pfMail" class="form-control" value="' + esc(me.email) + '" type="email" autocomplete="email"></div>' +
      '<div class="ac-field"><label class="form-label" for="pfPhone">WhatsApp number</label><input id="pfPhone" class="form-control" value="' + me.phone + '" readonly aria-describedby="pfPh"><div class="ac-fine" id="pfPh">Masked in this demo. Changing it needs a one-time code.</div></div>' +
      '<fieldset class="ac-field"><legend class="form-label">Language</legend><div class="ac-seg" role="radiogroup" aria-label="Language"><label><input type="radio" name="lang" value="en"' + (me.lang === 'en' ? ' checked' : '') + '><span>English</span></label><label><input type="radio" name="lang" value="ml"' + (me.lang === 'ml' ? ' checked' : '') + '><span>മലയാളം</span></label></div></fieldset>' +
      '<div class="form-check form-switch ac-sw"><input class="form-check-input" type="checkbox" role="switch" id="pfMk"' + (me.marketing ? ' checked' : '') + '><label class="form-check-label" for="pfMk">WhatsApp updates about new arrivals</label></div>' +
      '<div class="ac-btns"><button class="kh-btn kh-btn--primary" type="submit">Save changes</button></div></form>' +
      '<div class="ac-card ac-out"><div><h3>Signed in as ' + esc(me.name) + '</h3><p class="ac-muted">Demo session. Guest ordering never needs an account.</p></div><button class="kh-btn kh-btn--outline" data-act="signout">Sign out</button></div></section>';
  }

  /* ---------- address modal ---------- */
  function ensureModal() {
    if ($('#acModal').length) return;
    $('body').append('<div class="modal fade" id="acModal" tabindex="-1" aria-labelledby="acmT" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down"><form class="modal-content" id="addrForm" novalidate>' +
      '<div class="modal-header"><h2 class="modal-title" id="acmT">Add address</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><input type="hidden" id="aId">' +
      '<div class="row g-3"><div class="col-12 col-sm-5"><label class="form-label" for="aLabel">Label</label><input id="aLabel" class="form-control" placeholder="Home" maxlength="20"></div><div class="col-12 col-sm-7"><label class="form-label" for="aName">Full name</label><input id="aName" class="form-control" autocomplete="name"></div>' +
      '<div class="col-12"><label class="form-label" for="aLine">Address</label><input id="aLine" class="form-control" autocomplete="street-address"></div><div class="col-6"><label class="form-label" for="aCity">City</label><input id="aCity" class="form-control"></div><div class="col-6"><label class="form-label" for="aState">State</label><input id="aState" class="form-control"></div>' +
      '<div class="col-6"><label class="form-label" for="aPin">Pincode</label><input id="aPin" class="form-control" inputmode="numeric" maxlength="6" autocomplete="postal-code"></div>' +
      '<div class="col-12"><div class="form-check"><input class="form-check-input" type="checkbox" id="aDef"><label class="form-check-label" for="aDef">Use as default address</label></div></div></div><div class="ac-err mt-2" id="aErr" role="alert"></div></div>' +
      '<div class="modal-footer" style="border-top:1px solid var(--kh-line)"><button type="button" class="kh-btn kh-btn--outline" data-bs-dismiss="modal">Cancel</button><button class="kh-btn kh-btn--primary" type="submit">Save address</button></div></form></div></div>');
    $('#addrForm').on('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return $.trim($('#' + id).val()); }, miss = [];
      if (!v('aName')) miss.push('name'); if (!v('aLine')) miss.push('address'); if (!v('aCity')) miss.push('city'); if (!v('aState')) miss.push('state'); if (!/^\d{6}$/.test(v('aPin'))) miss.push('a 6-digit pincode');
      if (miss.length) { $('#aErr').text('Please enter ' + miss.join(', ') + '.'); return; }
      var id = +$('#aId').val(), rec = { label: v('aLabel') || 'Address', name: v('aName'), line: v('aLine'), city: v('aCity'), state: v('aState'), pin: v('aPin'), phone: me.phone, def: $('#aDef').prop('checked') };
      if (rec.def) addresses.forEach(function (a) { a.def = false; });
      if (id) { addresses.forEach(function (a) { if (a.id === id) $.extend(a, rec); }); } else { rec.id = Date.now(); if (!addresses.length) rec.def = true; addresses.push(rec); }
      modal.hide(); KHS.toast(id ? 'Address updated' : 'Address added'); draw('addresses');
    });
  }
  function openAddr(id) {
    ensureModal(); var a = id ? addresses.filter(function (x) { return x.id === id; })[0] : { id: '', label: '', name: me.name, line: '', city: '', state: '', pin: '', def: false };
    $('#acmT').text(id ? 'Edit address' : 'Add address'); $('#aId').val(a.id); $('#aLabel').val(a.label); $('#aName').val(a.name); $('#aLine').val(a.line); $('#aCity').val(a.city); $('#aState').val(a.state); $('#aPin').val(a.pin); $('#aDef').prop('checked', a.def); $('#aErr').text('');
    modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('acModal')); modal.show();
  }

  /* ---------- shell ---------- */
  function draw(param) {
    var parts = (param || '').split('-'), tab = parts[0] || '', rest = parts.slice(1).join('-'), body;
    if (tab === 'orders') body = rest ? orderDetail(rest) : ordersList();
    else if (tab === 'enquiries') body = enquiriesList(); else if (tab === 'returns') body = returnsList(); else if (tab === 'addresses') body = addressList(); else if (tab === 'profile') body = profile(); else { tab = ''; body = overview(); }
    var nav = TABS.map(function (t) { return '<a href="#account' + (t[0] ? '-' + t[0] : '') + '"' + (t[0] === tab ? ' class="is-on" aria-current="page"' : '') + '><i class="fa-solid ' + t[2] + '"></i><span>' + t[1] + '</span></a>'; }).join('');
    $root.html('<div class="wrap ac"><nav class="sh-crumbs" aria-label="Breadcrumb"><a href="#shop">Shop</a><span aria-current="page">My account</span></nav>' +
      '<div class="sh-pagehead"><h1>Hello, ' + esc(me.name.split(' ')[0]) + '</h1><p>Signed in as ' + esc(me.name) + '. Demonstration account with fictional orders.</p></div>' +
      '<div class="ac-layout"><nav class="ac-nav" aria-label="Account sections">' + nav + '</nav><div class="ac-body" id="acBody">' + body + '</div></div></div>');
    var cur = $root.find('.ac-nav a.is-on')[0]; if (cur && cur.scrollIntoView && window.innerWidth < 992) { var n = $root.find('.ac-nav')[0]; n.scrollLeft = cur.offsetLeft - 16; }
  }
  KHV.register('account', {
    render: function ($r, param) {
      $root = $r; retFor = null; retDone = null; draw(param);
      $r.on('click.view', '[data-act]', function () {
        var a = $(this).data('act'), id = +$(this).data('id'), p = (KHV.cur && KHV.cur.param) || '';
        if (a === 'return') { retFor = +$(this).data('i'); retDone = null; draw(p); $('#retReason').trigger('focus'); document.getElementById('ac-ret').scrollIntoView({ block: 'center', behavior: KH.REDUCED ? 'auto' : 'smooth' }); }
        else if (a === 'retcancel') { retFor = null; draw(p); }
        else if (a === 'addr-new') openAddr(0); else if (a === 'addr-edit') openAddr(id);
        else if (a === 'addr-del') { addresses = addresses.filter(function (x) { return x.id !== id; }); if (addresses.length && !addresses.some(function (x) { return x.def; })) addresses[0].def = true; KHS.toast('Address deleted', 'fa-trash'); draw('addresses'); }
        else if (a === 'signout') KHS.toast('Demo only: you stay signed in here', 'fa-circle-info');
      });
      $r.on('submit.view', '#retForm', function (e) {
        e.preventDefault(); var p = (KHV.cur && KHV.cur.param) || '', o = orderById(p.replace(/^orders-/, '')), reason = $('#retReason').val();
        if (!reason) { $('#retErr').text('Choose a reason so we can help faster.'); $('#retReason').addClass('is-invalid').trigger('focus'); return; }
        var rid = 'RT-' + ('0000' + (10 + returns.length)).slice(-4); returns.unshift({ id: rid, order: o.id, item: itemName(o.items[retFor]), reason: reason, status: 'Submitted', date: '2 Dec' });
        retFor = null; retDone = rid; draw(p); KHS.toast('Return request submitted');
      });
      $r.on('input.view change.view', '#retReason', function () { $(this).removeClass('is-invalid'); $('#retErr').text(''); });
      $r.on('submit.view', '#profForm', function (e) {
        e.preventDefault(); var n = $.trim($('#pfName').val()); if (!n) { $('#pfErr').text('Enter your name.'); $('#pfName').trigger('focus'); return; }
        me.name = n; me.email = $.trim($('#pfMail').val()); me.marketing = $('#pfMk').prop('checked'); var l = $('input[name=lang]:checked').val();
        if (l !== me.lang) { me.lang = l; $('.kh-lang button[data-lang=' + l + ']').first().trigger('click'); }
        KHS.toast('Profile saved'); draw('profile');
      });
      $r.on('change.view', 'input[name=lang]', function () { $(this).closest('.ac-seg').find('label').removeClass('is-on'); $(this).parent().addClass('is-on'); });
    }
  });
  $(document).on('khv:route.acct', function (e, name) { if (name !== 'account') { $('#acModal').remove(); $('.modal-backdrop').remove(); $('body').removeClass('modal-open').css({ overflow: '', paddingRight: '' }); } });
})(jQuery);
