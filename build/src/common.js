/* KHAYA shared demo catalogue + illustrated placeholders. DEMONSTRATION DATA ONLY. */
(function (w) {
  'use strict';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INR = function (n) { return '\u20B9' + n.toLocaleString('en-IN'); };
/* ---------- demonstration catalogue ---------- */
  var CATS = [
    { id: 'dresses', name: 'Dresses', type: 'dress', bg: '#ECDDD9', fill: '#65090F' },
    { id: 'tops', name: 'Tops & shirts', type: 'top', bg: '#F1EBE2', fill: '#EADFD0' },
    { id: 'coords', name: 'Co-ords', type: 'coord', bg: '#8C252D', fill: '#ECDDD9' },
    { id: 'denim', name: 'Denim', type: 'trouser', bg: '#E3D8CF', fill: '#3B4A63' },
    { id: 'trousers', name: 'Trousers & skirts', type: 'trouser', bg: '#430609', fill: '#242020' },
    { id: 'outerwear', name: 'Outerwear', type: 'coat', bg: '#ECDDD9', fill: '#B89F8E' }
  ];
  var S = ['XS', 'S', 'M', 'L', 'XL'];
  var P = [
    { id: 'p1', name: 'Ember Satin Slip Dress', cat: 'dresses', price: 3490, tag: 'New', type: 'dress', bg: '#ECDDD9', colors: [['Wine', '#65090F'], ['Ivory', '#EADFD0'], ['Ink', '#242020']], sizes: S, oos: ['XL'] },
    { id: 'p2', name: 'Ivory Pleated Midi Skirt', cat: 'trousers', price: 2290, tag: 'New', type: 'skirt', bg: '#8C252D', colors: [['Ivory', '#EADFD0'], ['Blush', '#D9B8B2']], sizes: S, oos: [] },
    { id: 'p3', name: 'Wine Structured Blazer', cat: 'outerwear', price: 5990, tag: 'New', type: 'jacket', bg: '#F1EBE2', colors: [['Wine', '#65090F'], ['Charcoal', '#242020']], sizes: S, oos: ['XS', 'XL'] },
    { id: 'p4', name: 'Blush Tie-Neck Blouse', cat: 'tops', price: 1790, tag: '', type: 'top', bg: '#65090F', colors: [['Blush', '#E7CDC8'], ['Ivory', '#EADFD0']], sizes: S, oos: [] },
    { id: 'p5', name: 'Charcoal Wide-Leg Trousers', cat: 'trousers', price: 2990, tag: '', type: 'trouser', bg: '#ECDDD9', colors: [['Charcoal', '#3A3535'], ['Camel', '#B89F8E']], sizes: S, oos: ['XS'] },
    { id: 'p6', name: 'Burgundy Co-ord Set', cat: 'coords', price: 4490, tag: 'New', type: 'coord', bg: '#F1EBE2', colors: [['Burgundy', '#65090F'], ['Blush', '#D9B8B2']], sizes: S, oos: [] },
    { id: 'p7', name: 'High-Rise Straight Jeans', cat: 'denim', price: 2490, tag: '', type: 'trouser', bg: '#E3D8CF', colors: [['Indigo', '#3B4A63'], ['Washed', '#8DA0B8']], sizes: S, oos: ['XL'] },
    { id: 'p8', name: 'Camel Belted Trench', cat: 'outerwear', price: 6490, tag: '', type: 'coat', bg: '#430609', colors: [['Camel', '#B89F8E'], ['Ink', '#242020']], sizes: S, oos: [] },
    { id: 'p9', name: 'Rosewood Bodycon Dress', cat: 'dresses', price: 2890, tag: '', type: 'dress', bg: '#F1EBE2', colors: [['Rosewood', '#8C252D'], ['Ink', '#242020']], sizes: S, oos: ['XS'] },
    { id: 'p10', name: 'Rib-Knit Polo Top', cat: 'tops', price: 1590, tag: '', type: 'top', bg: '#ECDDD9', colors: [['Ink', '#242020'], ['Ivory', '#EADFD0']], sizes: S, oos: [] },
    { id: 'p11', name: 'Linen Shirt Dress', cat: 'dresses', price: 3290, tag: 'New', type: 'dress', bg: '#8C252D', colors: [['Sand', '#D8C7B1'], ['Wine', '#65090F']], sizes: S, oos: [] },
    { id: 'p12', name: 'Cropped Tweed Jacket', cat: 'outerwear', price: 4990, tag: '', type: 'jacket', bg: '#E3D8CF', colors: [['Blush', '#D9B8B2'], ['Charcoal', '#3A3535']], sizes: S, oos: ['S'] }
  ];
  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };

  /* ---------- garment-on-hanger placeholder illustration ---------- */
  var uid = 0;
  var SHAPES = {
    dress: { d: ['M168 98 L180 98 Q200 128 220 98 L232 98 L246 170 L232 215 L292 452 Q200 472 108 452 L168 215 L154 170 Z'] },
    top: { d: ['M150 100 L180 98 Q200 125 220 98 L250 100 L305 180 L272 205 L250 175 L250 335 L150 335 L150 175 L128 205 L95 180 Z'] },
    trouser: { d: ['M148 100 L252 100 L268 458 L214 458 L200 225 L186 458 L132 458 Z'], line: 'M148 122 L252 122' },
    skirt: { d: ['M152 100 L248 100 L296 440 L104 440 Z'], line: 'M152 124 L248 124' },
    coord: { d: ['M156 100 L180 98 Q200 120 220 98 L244 100 L256 232 L144 232 Z', 'M150 246 L250 246 L292 440 L108 440 Z'] },
    jacket: { d: ['M150 100 L180 98 Q200 125 220 98 L250 100 L305 185 L272 210 L252 180 L252 360 L148 360 L148 180 L128 210 L95 185 Z'], line: 'M182 100 L200 215 L218 100 M200 215 V360' },
    coat: { d: ['M150 100 L180 98 Q200 125 220 98 L250 100 L302 192 L272 212 L258 192 L278 472 L122 472 L142 192 L128 212 L98 192 Z'], line: 'M146 262 H254 M182 100 L200 262 L218 100' }
  };
  function lum(hex) { var h = hex.replace('#', ''); return (0.299 * parseInt(h.substr(0, 2), 16) + 0.587 * parseInt(h.substr(2, 2), 16) + 0.114 * parseInt(h.substr(4, 2), 16)) / 255; }
  function folds(bg, seed) {
    var l = lum(bg), a = l > .5 ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.05)', b = l > .5 ? 'rgba(0,0,0,.035)' : 'rgba(0,0,0,.16)', o = '';
    for (var i = 0; i < 6; i++) {
      var x = -40 + i * 88 + ((seed * 37 + i * 19) % 30), w = 36 + ((seed * 13 + i * 11) % 40);
      o += '<path d="M' + x + ' 0 C' + (x + 50) + ' 160 ' + (x - 40) + ' 340 ' + (x + 26) + ' 500 L' + (x + 26 + w) + ' 500 C' + (x - 14 + w) + ' 340 ' + (x + 90 + w) + ' 160 ' + (x + w) + ' 0Z" fill="' + (i % 2 ? a : b) + '"/>';
    }
    return o;
  }
  function garment(type, fill) {
    var id = 'g' + (++uid), s = SHAPES[type], paths = s.d.map(function (d) { return '<path d="' + d + '"/>'; }).join(''), dark = lum(fill) < .35;
    var hi = dark ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.38)', lo = 'rgba(0,0,0,.14)';
    return '<clipPath id="' + id + '">' + paths + '</clipPath><g fill="' + fill + '">' + paths + '</g>' +
      '<g clip-path="url(#' + id + ')"><rect x="150" y="90" width="12" height="400" fill="' + hi + '"/><rect x="178" y="90" width="5" height="400" fill="' + lo + '"/><rect x="226" y="90" width="22" height="400" fill="' + lo + '"/><rect x="262" y="90" width="70" height="400" fill="' + lo + '"/></g>' +
      (s.line ? '<path d="' + s.line + '" fill="none" stroke="' + (dark ? 'rgba(250,247,242,.5)' : 'rgba(36,32,32,.45)') + '" stroke-width="1.5"/>' : '');
  }
  function hanger(stroke) {
    return '<g fill="none" stroke="' + stroke + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M200 76 V62 C200 46 214 38 224 44 C234 50 230 64 218 62"/><path d="M200 76 L112 101 M200 76 L288 101"/></g>';
  }
  /* returns inner markup whose pivot (hook top) is at local 0,0 */
  function hung(type, fill, stroke) { return '<g class="hang"><g transform="translate(-200,-40)">' + hanger(stroke) + garment(type, fill) + '</g></g>'; }
  function art(type, fill, bg, seed, name, label) {
    var stroke = lum(bg) > .5 ? 'rgba(36,32,32,.8)' : 'rgba(250,247,242,.85)';
    var svg = (function () {
    return '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder illustration: ' + name + '"><rect width="400" height="500" fill="' + bg + '"/>' + folds(bg, seed) +
      '<g transform="translate(200,40)">' + hung(type, fill, stroke) + '</g>' +
      (label === false ? '' : '<text x="12" y="488" font-family="DM Sans,sans-serif" font-size="10" fill="' + (lum(bg) > .5 ? 'rgba(36,32,32,.55)' : 'rgba(250,247,242,.6)') + '">Photography placeholder · demo</text>') + '</svg>';
    })();
    return window.KHP ? KHP.wrap(svg, KHP.productKey(name, fill, 'front'), name) : svg;
  }
  function sway(el, amp) {
    if (REDUCED || !el || !el.animate) return;
    amp = amp || 5;
    el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + amp + 'deg)' }, { transform: 'rotate(' + (-amp * .7) + 'deg)' }, { transform: 'rotate(' + amp * .42 + 'deg)' }, { transform: 'rotate(' + (-amp * .2) + 'deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 2400, easing: 'ease-in-out' });
  }

  
  if (w.KHP) KHP.setCatalogue(P);
  w.KH = { INR: INR, CATS: CATS, P: P, S: S, byId: byId, art: art, hung: hung, garment: garment, folds: folds, lum: lum, sway: sway, REDUCED: REDUCED };
})(window);
