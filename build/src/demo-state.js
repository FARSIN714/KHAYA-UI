/* KHAYA DEMO STATE (window.KHDEMO). Shared bag, wishlist and enquiries between Landing, Shop and Admin previews
   when they are served from the SAME ORIGIN (e.g. one local web server). Stored in localStorage under khaya.demo.v1.
   THIS IS NOT A DATABASE AND NOT AUTHORISATION: anyone with the browser can read or edit it. The production build never
   uses it: enquiries are saved by Supabase and checked server-side. Falls back to memory if storage is unavailable. */
(function (w) {
  'use strict';
  var K = 'khaya.demo.v1', mem = null, subs = [];
  function blank() { return { v: 1, bag: [{ id: 'p1', ci: 0, size: 'M', qty: 1 }, { id: 'p6', ci: 0, size: 'S', qty: 1 }], wish: { p3: 1, p9: 1 }, enquiries: [], seq: 125, resetAt: null }; }
  function load() { try { var s = w.localStorage.getItem(K); if (s) { var d = JSON.parse(s); if (d && d.v === 1) return d; } } catch (e) {} return mem || (mem = blank()); }
  function save(d, silent) { mem = d; try { w.localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} if (!silent) subs.forEach(function (f) { try { f(d); } catch (e) {} }); }
  function persistent() { try { w.localStorage.setItem(K + '.t', '1'); w.localStorage.removeItem(K + '.t'); return true; } catch (e) { return false; } }
  w.KHDEMO = {
    key: K, persistent: persistent,
    get: load, save: save,
    patch: function (fn) { var d = load(); fn(d); save(d); return d; },
    addEnquiry: function (e) { var d = load(); e.id = 'KH-2026-' + ('000000' + (++d.seq)).slice(-6); e.createdAt = Date.now(); e.status = 'handoff_initiated'; d.enquiries.unshift(e); save(d); return e; },
    reset: function () { var d = blank(); d.resetAt = Date.now(); try { w.localStorage.removeItem(K); } catch (e) {} mem = d; save(d); return d; },
    onChange: function (f) { subs.push(f); }
  };
  w.addEventListener('storage', function (ev) { if (ev.key === K) { mem = null; subs.forEach(function (f) { try { f(load(), true); } catch (e) {} }); } });
})(window);
