/* Shop view: WhatsApp order review (route #review). Demo only: no network call, nothing is sent. */
(function ($) {
  'use strict';
  var S = { step: 1, mode: 'success', f: {}, busy: false, ref: null, seq: 125 };
  var STATES = ['Kerala', 'Tamil Nadu', 'Karnataka', 'Maharashtra', 'Telangana', 'Delhi', 'Other'];
  function sumHTML() {
    var T = KHS.totals();
    return '<aside class="rv-sum" aria-label="Order summary"><h2>Your bag</h2><ul>' + KHS.st.bag.map(function (l) {
      var p = KHS.byId(l.id), c = p.colors[l.ci];
      return '<li><span class="th">' + KHS.art(p.type, c[1], p.bg, +p.id.slice(1), p.name, false) + '</span><span>' + p.name + '<small>' + c[0] + ' · ' + l.size + ' · ×' + l.qty + '</small></span><b>' + KHS.INR(p.price * l.qty) + '</b></li>';
    }).join('') + '</ul><div class="kh-sum" style="margin-top:1rem"><span>Subtotal</span><b>' + KHS.INR(T.t) + '</b></div><p class="kh-fine">Delivery charges are confirmed with you on WhatsApp. Prices are re-checked when your enquiry is saved.</p><a class="kh-link" href="#bag">Edit bag</a></aside>';
  }
  function steps() {
    var n = ['Your details', 'Review', 'Send enquiry'];
    return '<ol class="rv-steps" aria-label="Progress">' + n.map(function (t, i) { return '<li class="' + (S.step === i + 1 ? 'is-on' : (S.step > i + 1 ? 'is-done' : '')) + '"' + (S.step === i + 1 ? ' aria-current="step"' : '') + '><span>' + t + '</span></li>'; }).join('') + '</ol>';
  }
  function demoStrip() {
    var m = [['success', 'Success'], ['stock', 'Item sold out'], ['network', 'Network error'], ['dupe', 'Double submit']];
    return '<div class="rv-demo" role="group" aria-label="Demo controls"><b>Demo controls</b> Force the outcome of the next save:' + m.map(function (x) { return '<button class="kh-chip" data-mode="' + x[0] + '" aria-pressed="' + (S.mode === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function field(id, label, extra, err) { return '<div class="col-12 col-md-6"><label class="form-label" for="' + id + '">' + label + '</label><input id="' + id + '" class="form-control" value="' + $('<i>').text(S.f[id] || '').html() + '" ' + extra + ' aria-describedby="' + id + 'E"><div class="invalid-feedback" id="' + id + 'E" role="alert">' + err + '</div></div>'; }
  function formHTML() {
    return '<h2>Your details</h2><div class="row g-3">' + field('f_name', 'Full name', 'autocomplete="name"', 'Enter your name.') +
      '<div class="col-12 col-md-6"><label class="form-label" for="f_phone">WhatsApp number</label><div class="input-group"><span class="input-group-text">+91</span><input id="f_phone" class="form-control" inputmode="numeric" maxlength="10" autocomplete="tel-national" value="' + (S.f.f_phone || '') + '" aria-describedby="f_phoneE"><div class="invalid-feedback" id="f_phoneE" role="alert">Enter a 10-digit mobile number.</div></div></div>' +
      '<div class="col-12"><label class="form-label" for="f_addr">Address</label><textarea id="f_addr" class="form-control" rows="2" autocomplete="street-address" aria-describedby="f_addrE">' + (S.f.f_addr || '') + '</textarea><div class="invalid-feedback" id="f_addrE" role="alert">Enter your delivery address.</div></div>' +
      field('f_pin', 'Pincode', 'inputmode="numeric" maxlength="6" autocomplete="postal-code"', 'Enter a 6-digit pincode.') + field('f_city', 'City', 'autocomplete="address-level2"', 'Enter your city.') +
      '<div class="col-12 col-md-6"><label class="form-label" for="f_state">State</label><select id="f_state" class="form-select">' + STATES.map(function (s) { return '<option' + (S.f.f_state === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="col-12"><label class="form-label" for="f_note">Note for our team <span class="text-muted fw-normal">(optional)</span></label><textarea id="f_note" class="form-control" rows="2">' + (S.f.f_note || '') + '</textarea></div>' +
      '<div class="col-12"><div class="form-label">How would you like to pay?</div><div class="kh-pay">' + [['UPI', 'We share our UPI ID on WhatsApp'], ['Bank transfer', 'Account details shared on WhatsApp'], ['Cash on Delivery', 'Availability depends on your pincode']].map(function (x, i) { return '<label><input type="radio" name="f_pay" value="' + x[0] + '"' + ((S.f.pay || 'UPI') === x[0] ? ' checked' : '') + '><span>' + x[0] + '<small>' + x[1] + '</small></span></label>'; }).join('') + '</div></div>' +
      '<div class="col-12"><div class="form-check"><input class="form-check-input" type="checkbox" id="f_consent"' + (S.f.consent ? ' checked' : '') + '><label class="form-check-label" for="f_consent" style="font-size:.9rem">I agree that KHAYA may contact me on WhatsApp about this enquiry.</label><div class="invalid-feedback" id="f_consentE" role="alert">Please tick this to continue.</div></div></div></div>';
  }
  function save() { $('#view .rv [id^=f_]').each(function () { var $e = $(this); if ($e.is(':checkbox')) S.f.consent = $e.prop('checked'); else S.f[this.id] = $e.val(); }); S.f.pay = $('input[name=f_pay]:checked').val() || S.f.pay; }
  function validate() {
    save(); var bad = [];
    function chk(id, ok) { $('#' + id).toggleClass('is-invalid', !ok); if (!ok) bad.push(id); }
    chk('f_name', $.trim(S.f.f_name || '').length > 1); chk('f_phone', /^\d{10}$/.test(S.f.f_phone || '')); chk('f_addr', $.trim(S.f.f_addr || '').length > 5); chk('f_pin', /^\d{6}$/.test(S.f.f_pin || '')); chk('f_city', $.trim(S.f.f_city || '').length > 1); chk('f_consent', !!S.f.consent);
    if (bad.length) { $('#' + bad[0]).trigger('focus'); KHS.toast('Check the highlighted fields', 'fa-triangle-exclamation'); }
    return !bad.length;
  }
  function msg() { var ref = S.ref || 'KH-DEMO-000125'; return KHS.buildMsg(ref, S.f.f_name || 'Customer', S.f.pay || 'UPI') + '\nDeliver to: ' + (S.f.f_city || '') + ' ' + (S.f.f_pin || ''); }
  function render() {
    var $v = $('#view .rv'); if (!KHS.st.bag.length) { $v.html('<div class="kh-empty"><h3>Your bag is empty</h3><p>Add a style before you send an enquiry.</p><a class="kh-btn kh-btn--primary" href="#shop">Browse styles</a></div>'); return; }
    var h = '<h1>Review your order</h1><p style="color:var(--kh-muted);max-width:52ch">We save your enquiry first, then open WhatsApp with your bag written out. Your order is confirmed only after our team replies and payment is verified.</p>' + steps() + demoStrip();
    h += '<div class="rv-err" id="rvErr" role="alert"><i class="fa-solid fa-circle-exclamation"></i><div id="rvErrT"></div></div>';
    if (S.step === 1) h += '<div class="rv-grid"><form id="rvF" novalidate>' + formHTML() + '<div class="rv-foot"><a class="kh-btn kh-btn--outline" href="#bag">Back to bag</a><button type="submit" class="kh-btn kh-btn--primary" style="flex:1">Continue to review</button></div></form>' + sumHTML() + '</div>';
    if (S.step === 2) h += '<div class="rv-grid"><div><h2>Check and save</h2><div class="rv-sum" style="margin-bottom:1rem"><b>Deliver to</b><p style="margin:.3rem 0 .8rem">' + $('<i>').text(S.f.f_name).html() + ', ' + $('<i>').text(S.f.f_addr).html() + ', ' + $('<i>').text(S.f.f_city).html() + ' ' + S.f.f_pin + ', ' + S.f.f_state + '<br>+91 ' + S.f.f_phone.slice(0, 2) + 'xxxxxx' + S.f.f_phone.slice(-2) + '</p><b>Payment preference</b><p style="margin:.3rem 0 0">' + S.f.pay + '</p></div><div class="rv-msg" aria-label="Message preview">' + $('<i>').text(msg()).html() + '</div><p class="kh-fine mt-2">This is the message WhatsApp will open with. Demo only: nothing is sent from this preview.</p>' +
      '<div class="rv-foot"><button class="kh-btn kh-btn--outline" id="rvBack">Edit details</button><button class="kh-btn kh-btn--wa" id="rvSend" style="flex:1"><i class="fa-brands fa-whatsapp"></i> Save enquiry &amp; open WhatsApp</button></div></div>' + sumHTML() + '</div>';
    if (S.step === 3 && S.busy) h += '<div class="rv-ok" aria-live="polite"><div class="rv-spin"></div><h2>Saving your enquiry…</h2><p style="color:var(--kh-muted)">Checking prices and stock. Please keep this page open.</p></div>';
    if (S.step === 3 && !S.busy) h += '<div class="rv-ok"><i class="fa-solid fa-circle-check" style="font-size:2.2rem;color:var(--kh-success)"></i><h2 style="margin-top:.5rem">Enquiry saved</h2><div class="rv-ref">' + S.ref + '</div><p style="color:var(--kh-muted)">Your enquiry is saved with this reference. Next, the real site opens WhatsApp with this message. <b>Send it there</b>: opening WhatsApp does not send anything, and nothing is an order until we confirm it with you.</p><div class="rv-msg">' + $('<i>').text(msg()).html() + '</div><div class="d-grid gap-2 mt-3"><button class="kh-btn kh-btn--wa" id="rvCopy"><i class="fa-regular fa-copy"></i> Copy message</button><a class="kh-btn kh-btn--outline" href="#account-enquiries">View my enquiries</a></div><ol class="rv-time"><li><b>You send the message in WhatsApp</b><br><span class="text-muted">We see it in WhatsApp Business and reply.</span></li><li><b>Stock and delivery confirmed</b></li><li><b>You pay</b> by UPI, bank transfer or Cash on Delivery</li><li><b>We pack and dispatch</b> once payment is verified</li></ol></div>';
    $v.html(h); $('[data-mode]').on('click', function () { S.mode = $(this).data('mode'); $('[data-mode]').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true'); });
    if (S.error) showErr(S.error);
  }
  function showErr(e) { $('#rvErr').addClass('is-on'); $('#rvErrT').html(e); }
  function submit() {
    if (S.busy) { KHS.toast('Already saving. Your enquiry was not duplicated.', 'fa-circle-info'); return; }
    S.error = null; S.busy = true; S.step = 3; render();
    setTimeout(function () {
      S.busy = false;
      if (S.mode === 'stock') { var p = KHS.byId(KHS.st.bag[0].id); S.step = 2; S.error = '<b>' + p.name + ' just sold out in size ' + KHS.st.bag[0].size + '.</b><div class="acts"><a class="kh-btn kh-btn--outline" style="min-height:40px" href="#bag">Change size in bag</a></div>'; }
      else if (S.mode === 'network') { S.step = 2; S.error = '<b>We could not save your enquiry.</b> Check your connection and try again. Nothing was sent and no enquiry was created.'; }
      else { var T = KHS.totals(), en = window.KHDEMO ? KHDEMO.addEnquiry({ items: KHS.st.bag.map(function (b) { return { pid: b.id, ci: b.ci, size: b.size, qty: b.qty }; }), name: S.f.f_name, phone: S.f.f_phone, city: S.f.f_city, pay: S.f.pay, value: T.t }) : null; S.ref = en ? en.id : 'KH-DEMO-' + ('000000' + (S.seq++)).slice(-6); if (S.mode === 'dupe') KHS.toast('Second tap ignored: one enquiry created', 'fa-shield-halved'); }
      render(); window.scrollTo(0, 0);
    }, 950);
  }
  KHV.register('review', {
    render: function ($r) {
      S.step = 1; S.error = null; S.busy = false; $r.html('<div class="wrap rv"></div>'); render();
      $r.on('submit.view', '#rvF', function (e) { e.preventDefault(); if (validate()) { S.step = 2; render(); window.scrollTo(0, 0); } });
      $r.on('click.view', '#rvBack', function () { S.step = 1; S.error = null; render(); });
      $r.on('click.view', '#rvSend', submit);
      $r.on('click.view', '#rvCopy', function () { var t = msg(), ok = function () { KHS.toast('Message copied'); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { KHS.toast('Select the message and copy it', 'fa-circle-info'); }); else KHS.toast('Select the message and copy it', 'fa-circle-info'); });
    }
  });
})(jQuery);
