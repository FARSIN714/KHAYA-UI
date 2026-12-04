/* Tiny hash router shared by the Shop and Admin preview apps.
   Contract:  KHV.register('name', { render: function ($root, param) {...}, after: function(param){...} })
   URL form:  #name  or  #name-param   (param = everything after the first hyphen, e.g. #product-p3, #category-dresses)
   Views render into #view. Link between views with plain <a href="#name-param">.   */
(function ($) {
  'use strict';
  var KHV = window.KHV = { views: {}, home: 'shop', navMap: {}, cur: null,
    register: function (n, d) { this.views[n] = d; },
    go: function (h) { location.hash = h; },
    start: function (home) { this.home = home || this.home; $(window).on('hashchange', route); route(); } };
  function route() {
    var h = (location.hash || '').replace(/^#/, ''), i = h.indexOf('-'), name = i < 0 ? h : h.slice(0, i), param = i < 0 ? '' : h.slice(i + 1);
    if (!KHV.views[name]) { name = KHV.home; param = ''; }
    var v = KHV.views[name], $v = $('#view');
    if (window.KHS) KHS.closePanel(true);
    $v.off('.view').empty(); KHV.cur = { name: name, param: param };
    $('body').attr('data-route', name);
    var key = KHV.navMap[name] || name;
    $('[data-r]').removeClass('is-on').removeAttr('aria-current').filter('[data-r="' + key + '"]').addClass('is-on').attr('aria-current', 'page');
    try { v.render($v, param); if (v.after) v.after(param); }
    catch (e) { $v.html('<div class="wrap" style="padding-block:3rem"><h2>This view failed to render</h2><p>' + $('<i>').text(e.message).html() + '</p></div>'); if (window.console) console.error(e); }
    window.scrollTo(0, 0); $(document).trigger('khv:route', [name, param]);
  }
})(jQuery);
