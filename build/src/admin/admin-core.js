/* Admin shell behaviour + helpers shared by all admin views. DEMONSTRATION DATA ONLY. */
(function ($) {
  'use strict'; var A = window.ADM = window.ADM || {};
  A.INR = KH.INR;
  A.pill = function (s, label) { return '<span class="ad-pill" data-s="' + s + '">' + (label || s.replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); })) + '</span>'; };
  A.date = function (d) { return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }); };
  A.rel = function (d) { var h = Math.round((ADM.data.today - d) / 36e5); if (h < 1) return 'just now'; if (h < 24) return h + 'h ago'; var dd = Math.round(h / 24); return dd + 'd ago'; };
  A.toast = function (msg, icon) { var $t = $('<div class="kh-toast" role="status"><i class="fa-solid ' + (icon || 'fa-circle-check') + '"></i><span></span></div>'); $t.find('span').text(msg); $('#toasts').append($t); setTimeout(function () { $t.addClass('out'); setTimeout(function () { $t.remove(); }, 450); }, 2600); };
  A.thumb = function (p, ci) { return KH.art(p.type, p.colors[ci || 0][1], p.bg, +p.id.slice(1), p.name, false); };
  A.esc = function (s) { return $('<i>').text(s).html(); };
  A.chart = function () { if (!window.Chart) return; var C = Chart.defaults; C.font.family = "'DM Sans',system-ui,sans-serif"; C.font.size = 12; C.color = '#6B5F5C'; C.borderColor = '#E3D8CF'; C.plugins.legend.labels.boxWidth = 10; C.plugins.tooltip.backgroundColor = '#242020'; C.plugins.tooltip.cornerRadius = 2; C.animation.duration = KH.REDUCED ? 0 : 700; };
  A.colors = { burgundy: '#65090F', rose: '#8C252D', blush: '#D9B8B2', wine: '#430609', ink: '#242020', sand: '#B89F8E', wa: '#187D45' };
  $(function () {
    A.chart();
    $(document).on('click', '[data-soon]', function (e) { e.preventDefault(); A.toast($(this).data('soon') + ' is designed in a later preview batch', 'fa-hourglass-half'); closeSide(); });
    function openSide() { $('#adSide').addClass('is-open'); $('#adScrim').addClass('is-on'); }
    function closeSide() { $('#adSide').removeClass('is-open'); $('#adScrim').removeClass('is-on'); }
    $('#adBurger').on('click', openSide); $('#adScrim').on('click', closeSide); $(document).on('click', '.ad-side a[href^="#"]', closeSide);
    $(document).on('keydown', function (e) { if (e.key === 'Escape') closeSide(); });
    $(document).on('khv:route', function (e, name) { var t = { dashboard: 'Dashboard', products: 'Products', productedit: 'Products', variations: 'Products', orders: 'Orders', order: 'Orders', crm: 'WhatsApp CRM', categories: 'Categories', collections: 'Collections', inventory: 'Inventory', payments: 'Payments', shipping: 'Shipping', returns: 'Returns', customers: 'Customers', coupons: 'Coupons', reviews: 'Reviews', homepage: 'Homepage content', settings: 'Settings', roles: 'Roles and permissions', reports: 'Reports', audit: 'Audit log' }[name] || ''; $('#adCrumb').text(t); document.getElementById('view').focus({ preventScroll: true }); });
    $('#adRole').on('change', function () { A.toast('Role preview: ' + this.value + '. Real permissions are enforced by RLS, not the interface.', 'fa-user-shield'); });
    $('#adBell').on('click', function () { A.toast('3 enquiries are waiting for a first reply (demo)', 'fa-bell'); });
  });
})(jQuery);

/* Keyboard access for horizontally scrollable tables (WCAG 2.1.1). Applies to tables drawn now or by later filtering. */
(function ($) {
  function fix() { $('.ad-tablewrap').not('[tabindex]').attr({ tabindex: 0, role: 'region', 'aria-label': 'Scrollable table' }); }
  $(function () { var v = document.getElementById('view'); if (v && window.MutationObserver) new MutationObserver(fix).observe(v, { childList: true, subtree: true }); fix(); });
})(jQuery);
