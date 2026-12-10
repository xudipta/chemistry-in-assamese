/* Animations for Class 11, Chapter 10: The s-Block Elements (s- গোষ্ঠীৰ মৌলসমূহ).
   Registered: group-explorer, flame-colours, air-oxides, water-reaction, ammonia-solution, diagonal,
               solvay, na-k-pump, g2-trends, lime-cycle, plaster-cement
   Controls are English (app UI); read-outs follow the reader's language: L("assamese", "english").
   Data: Tables 10.1 and 10.2 of the Assamese textbook unless a comment says otherwise. */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;   /* L(assamese, english) */

  function T(s, x, y, size, anchor, text, style, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function opts(list) { return list.map(function (o) { return { value: o[0], label: o[1] }; }); }
  function fmt(v) { return v === null ? '–' : (v < 0 ? '−' + String(-v) : String(v)); }

  /* names as spelt in the book (Rb, Cs, Fr, Sr, Ba, Ra are beyond window.ChemElements) */
  var NM = {
    Li: ["লিথিয়াম", 'Lithium'], Na: ["ছ'ডিয়াম", 'Sodium'], K: ["পটেছিয়াম", 'Potassium'], Rb: ["ৰুবিডিয়াম", 'Rubidium'],
    Cs: ["ছিজিয়াম", 'Caesium'], Fr: ["ফ্ৰাঞ্চিয়াম", 'Francium'], Be: ["বেৰিলিয়াম", 'Beryllium'], Mg: ["মেগনেছিয়াম", 'Magnesium'],
    Ca: ["কেলছিয়াম", 'Calcium'], Sr: ["ষ্ট্ৰনছিয়াম", 'Strontium'], Ba: ["বেৰিয়াম", 'Barium'], Ra: ["ৰেডিয়াম", 'Radium'],
    Al: ["এলুমিনিয়াম", 'Aluminium']
  };
  function nm(sym) { return L(NM[sym][0], NM[sym][1]); }

  /* ================================================================== 1. group 1 / group 2 property explorer */
  A.register('group-explorer', function (root, k) {
    var h = k.h, s = k.s;
    var G1 = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'], G2 = ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'];
    /* Table 10.1 / 10.2. Fr ionisation enthalpy is printed "-375" in the book: a misprint for ≈ 375. */
    var D = {
      ie:   { g1: [520, 496, 419, 403, 376, 375], g2: [899, 737, 590, 549, 503, 509], unit: 'kJ mol⁻¹' },
      ie2:  { g1: null, g2: [1757, 1450, 1145, 1064, 965, 979], unit: 'kJ mol⁻¹' },
      hyd:  { g1: [-506, -406, -330, -310, -276, null], g2: [-2494, -1921, -1577, -1443, -1305, null], unit: 'kJ mol⁻¹' },
      rmet: { g1: [152, 186, 227, 248, 265, null], g2: [112, 160, 197, 215, 222, null], unit: 'pm' },
      rion: { g1: [76, 102, 138, 152, 167, 180], g2: [31, 72, 100, 118, 135, 148], unit: 'pm' },
      mp:   { g1: [454, 371, 336, 312, 302, null], g2: [1560, 924, 1124, 1062, 1002, 973], unit: 'K' },
      bp:   { g1: [1615, 1156, 1032, 961, 944, null], g2: [2745, 1363, 1767, 1655, 2078, 1973], unit: 'K' },
      dens: { g1: [0.53, 0.97, 0.86, 1.53, 1.90, null], g2: [1.84, 1.74, 1.55, 2.63, 3.59, 5.5], unit: 'g cm⁻³' },
      e0:   { g1: [-3.04, -2.714, -2.925, -2.930, -2.927, null], g2: [-1.97, -2.36, -2.84, -2.89, -2.92, -2.92], unit: 'V' }
    };
    var PN = {
      ie: L("প্ৰথম আয়নীকৰণ এনথালপি", 'First ionisation enthalpy'), ie2: L("দ্বিতীয় আয়নীকৰণ এনথালপি", 'Second ionisation enthalpy'),
      hyd: L("জলযোজন এনথালপি", 'Hydration enthalpy'), rmet: L("ধাতৱ ব্যাসাৰ্ধ", 'Metallic radius'), rion: L("আয়নীয় ব্যাসাৰ্ধ", 'Ionic radius'),
      mp: L("গলনাংক", 'Melting point'), bp: L("উতলাংক", 'Boiling point'), dens: L("ঘনত্ব", 'Density'), e0: L("প্ৰমাণ বিজাৰণ বিভৱ E°", 'Standard electrode potential E°')
    };
    var WHY = {
      ie: L("তললৈ পৰমাণু ডাঙৰ হয় আৰু আৱৰণ বাঢ়ে; বাহিৰৰ ইলেক্ট্ৰন সহজে ওলায়।", "Down the group the atom grows and shielding increases, so the outer electron leaves more easily."),
      ie2: L("দ্বিতীয় ইলেক্ট্ৰনটোও তললৈ সহজে আঁতৰে। বৰ্গ 2ৰ ΔiH₂ বৰ্গ 1ৰ ΔiH₂তকৈ বহুত কম, কাৰণ M⁺ৰ পৰা এটা s ইলেক্ট্ৰনহে আঁতৰে।", "The second electron also leaves more easily down the group. Group 2 ΔiH₂ is far below group 1 ΔiH₂, because only an s electron is removed from M⁺."),
      hyd: L("আয়ন ডাঙৰ হ'লে পানীৰ অণুৰ টান কমে, সেয়েহে মান কম ঋণাত্মক হয়। বৰ্গ 2ৰ আয়ন সৰু আৰু দ্বিধনাত্মক, সেয়েহে মান বহুত বেছি।", "A bigger ion attracts water less, so the value becomes less negative. Group 2 ions are small and doubly charged, so their values are much larger."),
      rmet: L("প্ৰতি ধাপত এটা নতুন খোলা যোগ হয়।", "Each step down adds a new shell."),
      rion: L("আয়নত এটা খোলা কম, সেয়েহে পৰমাণুতকৈ বহুত সৰু; তললৈ বাঢ়ে।", "The ion has one shell fewer, so it is much smaller than the atom; it grows down the group."),
      mp: L("বৰ্গ 1ত ধাতৱ বান্ধনি দুৰ্বল (এটা মাত্ৰ ইলেক্ট্ৰন) আৰু তললৈ আৰু দুৰ্বল হয়। বৰ্গ 2ৰ মান বেছি কিন্তু নিয়মীয়া নহয়।", "In group 1 the metallic bond is weak (one electron) and weakens down the group. Group 2 values are higher but irregular."),
      bp: L("ধাতৱ বান্ধনিৰ শক্তিৰ ওপৰত নিৰ্ভৰ কৰে।", "It depends on the strength of metallic bonding."),
      dens: L("সাধাৰণতে তললৈ বাঢ়ে (ভৰ আকাৰতকৈ বেছি হাৰত বাঢ়ে); ব্যতিক্ৰম: K < Na আৰু Ca < Mg < Be।", "It generally rises down the group (mass grows faster than size); exceptions: K < Na and Ca < Mg < Be."),
      e0: L("E° যিমান ঋণাত্মক, ধাতু সিমান শক্তিশালী বিজাৰক। Liৰ E° আটাইতকৈ ঋণাত্মক, কাৰণ Li⁺ৰ জলযোজন এনথালপি অতি বেছি।", "The more negative E°, the stronger the reducing agent. Li has the most negative E° because Li⁺ has a very large hydration enthalpy.")
    };
    var st = { grp: 'g1', prop: 'ie', i: 0 };
    var svg = s('svg', { viewBox: '0 0 360 230', 'class': 'anim-svg', role: 'img', 'aria-label': L("বৰ্গ 1 আৰু বৰ্গ 2ৰ ধৰ্মৰ বাৰ চিত্ৰ", 'Bar chart of group 1 and group 2 properties') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var selG = k.select(L("বৰ্গ", 'Group'), opts([['g1', L("বৰ্গ 1 (ক্ষাৰ ধাতু)", 'Group 1 (alkali metals)')], ['g2', L("বৰ্গ 2 (ক্ষাৰমৃত্তিকা)", 'Group 2 (alkaline earth)')], ['both', L("দুয়োটা তুলনা", 'Compare both')]]), st.grp, function (v) { st.grp = v; fixProps(); paint(); });
    var selP = k.select(L("ধৰ্ম", 'Property'), [], st.prop, function (v) { st.prop = v; paint(); });
    var selE = k.select(L("মৌল", 'Element'), [], 0, function (v) { st.i = +v; paint(); });
    root.appendChild(svg);
    root.appendChild(h('div', { 'class': 'row' }, [selG.el, selP.el]));
    root.appendChild(h('div', { 'class': 'row' }, [selE.el]));
    root.appendChild(out);
    function fixProps() {
      var keys = Object.keys(D).filter(function (p) { return st.grp === 'g2' || D[p].g1; });
      if (keys.indexOf(st.prop) < 0) st.prop = 'ie';
      selP.select.innerHTML = '';
      keys.forEach(function (p) { var o = h('option', { value: p, text: PN[p] }); if (p === st.prop) o.selected = true; selP.select.appendChild(o); });
      selE.select.innerHTML = '';
      for (var i = 0; i < 6; i++) {
        var lab = st.grp === 'g1' ? G1[i] : st.grp === 'g2' ? G2[i] : L("পৰ্যায় ", 'Period ') + (i + 2) + ' (' + G1[i] + ', ' + G2[i] + ')';
        var o = h('option', { value: i, text: lab }); if (i === st.i) o.selected = true; selE.select.appendChild(o);
      }
    }
    function paint() {
      svg.innerHTML = '';
      var d = D[st.prop];
      var series = st.grp === 'both' ? [['g1', G1], ['g2', G2]] : [[st.grp, st.grp === 'g1' ? G1 : G2]];
      var all = [];
      series.forEach(function (se) { d[se[0]].forEach(function (v) { if (v !== null) all.push(Math.abs(v)); }); });
      var vmax = Math.max.apply(null, all) * 1.12;
      var top = 30, bot = 190, x0 = 30, wTot = 320;
      var slot = wTot / 6;
      svg.appendChild(s('line', { x1: x0, y1: bot, x2: x0 + wTot, y2: bot, stroke: 'var(--muted)' }));
      var neg = all.length && d[series[0][0]].some(function (v) { return v !== null && v < 0; });
      svg.appendChild(T(s, 6, 14, 11, 'start', PN[st.prop] + ' (' + d.unit + ')' + (neg ? L(" — দৈৰ্ঘ্য = মানৰ পৰিমাণ", ' — bar length = magnitude') : ''), 'fill:var(--muted)'));
      if (st.grp === 'both') {
        svg.appendChild(s('rect', { x: 230, y: 20, width: 10, height: 8, fill: 'var(--brand)' }));
        svg.appendChild(T(s, 244, 28, 10, 'start', L("বৰ্গ 1", 'Group 1')));
        svg.appendChild(s('rect', { x: 290, y: 20, width: 10, height: 8, fill: 'var(--accent)' }));
        svg.appendChild(T(s, 304, 28, 10, 'start', L("বৰ্গ 2", 'Group 2')));
      }
      series.forEach(function (se, si) {
        var bw = st.grp === 'both' ? slot * 0.36 : slot * 0.6;
        d[se[0]].forEach(function (v, i) {
          var cx = x0 + slot * i + slot / 2 + (st.grp === 'both' ? (si === 0 ? -bw / 2 - 1 : bw / 2 + 1) : 0);
          var sel = i === st.i;
          var col = st.grp === 'both' ? (si === 0 ? 'var(--brand)' : 'var(--accent)') : (sel ? 'var(--accent)' : 'var(--brand)');
          if (v === null) {
            svg.appendChild(T(s, cx, bot - 4, 11, 'middle', '–', 'fill:var(--muted)'));
          } else {
            var hgt = Math.abs(v) / vmax * (bot - top);
            var r = s('rect', { x: cx - bw / 2, y: bot - hgt, width: bw, height: Math.max(1, hgt), rx: 3, fill: col, 'fill-opacity': sel ? 0.95 : 0.5, style: 'cursor:pointer' });
            r.addEventListener('click', function () { st.i = i; selE.select.value = i; paint(); });
            svg.appendChild(r);
            svg.appendChild(T(s, cx, bot - hgt - 4, st.grp === 'both' ? 8 : 10, 'middle', fmt(v), 'fill:var(--text)', sel ? 700 : 400));
          }
          if (st.grp !== 'both') svg.appendChild(T(s, cx, bot + 16, 12, 'middle', se[1][i], 'fill:var(--text)', sel ? 700 : 400));
        });
      });
      if (st.grp === 'both') for (var p = 0; p < 6; p++) {
        svg.appendChild(T(s, x0 + slot * p + slot / 2, bot + 14, 10, 'middle', G1[p] + ' | ' + G2[p], 'fill:var(--text)', p === st.i ? 700 : 400));
        svg.appendChild(T(s, x0 + slot * p + slot / 2, bot + 27, 9, 'middle', L("পৰ্যায় ", 'Period ') + (p + 2), 'fill:var(--muted)'));
      }
      out.innerHTML = '';
      if (st.grp === 'both') {
        var a = d.g1[st.i], b = d.g2[st.i];
        out.appendChild(h('div', { html: L("পৰ্যায় " + (st.i + 2) + ": <b>" + G1[st.i] + "</b> = " + fmt(a) + ", <b>" + G2[st.i] + "</b> = " + fmt(b) + " " + d.unit + "।",
          "Period " + (st.i + 2) + ": <b>" + G1[st.i] + "</b> = " + fmt(a) + ", <b>" + G2[st.i] + "</b> = " + fmt(b) + " " + d.unit + ".") }));
        out.appendChild(h('div', { text: L("একে পৰ্যায়ত বৰ্গ 2ৰ পৰমাণু আৰু আয়ন সৰু (নিউক্লীয় আধান বেছি), আয়নীকৰণ এনথালপি বেছি, আৰু গলনাংক আৰু ঘনত্ব বেছি।", "In the same period the group 2 atom and ion are smaller (higher nuclear charge), the ionisation enthalpy is higher, and the melting point and density are higher.") }));
      } else {
        var syms = st.grp === 'g1' ? G1 : G2, val = d[st.grp][st.i];
        out.appendChild(h('div', { html: '<b>' + nm(syms[st.i]) + ' (' + syms[st.i] + ')</b>: ' + PN[st.prop] + ' = <b>' + fmt(val) + (val === null ? '' : ' ' + d.unit) + '</b>' +
          (val === null ? L(" (তালিকাত মান দিয়া নাই)", ' (no value in the table)') : '') + ((syms[st.i] === 'Fr' || syms[st.i] === 'Ra') && val !== null ? L(" — তেজস্ক্ৰিয়, আনুমানিক মান", ' — radioactive, approximate value') : '') }));
        out.appendChild(h('div', { text: WHY[st.prop] }));
      }
    }
    fixProps(); paint();
  });

  /* ================================================================== 2. flame test */
  A.register('flame-colours', function (root, k) {
    var h = k.h, s = k.s;
    /* group 1 wavelengths: book table in 10.1.5. Group 2 colours from 10.6.5 (the book gives no wavelengths). */
    var M = {
      Li: { c: '#e0103a', lam: 670.8, col: ["সেন্দুৰীয়া ৰঙা", 'crimson red'] },
      Na: { c: '#ffb000', lam: 589.2, col: ["হালধীয়া", 'yellow'] },
      K:  { c: '#b25bd6', lam: 766.5, col: ["বেঙুনীয়া", 'violet'] },
      Rb: { c: '#c2187a', lam: 780.0, col: ["ৰঙা বেঙুনীয়া", 'red-violet'] },
      Cs: { c: '#3f6fe8', lam: 455.5, col: ["নীলা", 'blue'] },
      Ca: { c: '#e2552d', lam: null, col: ["ইটাৰঙা", 'brick red'] },
      Sr: { c: '#d0102e', lam: null, col: ["সেন্দুৰীয়া ৰঙা", 'crimson'] },
      Ba: { c: '#7cc242', lam: null, col: ["আপেল-সেউজীয়া", 'apple green'] },
      Mg: { c: null, lam: null, col: ["কোনো ৰং নাই", 'no colour'] }
    };
    var st = { m: 'Na', t: 0 };
    var svg = s('svg', { viewBox: '0 0 360 240', 'class': 'anim-svg', role: 'img', 'aria-label': L("বুনচেন শিখাত ধাতুৰ ৰং", 'Metal colours in a Bunsen flame') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var row = h('div', { 'class': 'row' });
    Object.keys(M).forEach(function (m) { row.appendChild(k.button(m, function () { st.m = m; paint(); })); });
    root.appendChild(svg); root.appendChild(row); root.appendChild(out);
    /* static parts */
    var defs = s('defs');
    var grad = s('linearGradient', { id: 'fc-spec', x1: 0, x2: 1, y1: 0, y2: 0 });
    [[380, '#7a00c8'], [440, '#2a3cff'], [490, '#00b4ff'], [520, '#14d200'], [570, '#d8e800'], [590, '#ffb000'], [620, '#ff5a00'], [700, '#d00000'], [780, '#5a0000']].forEach(function (p) {
      grad.appendChild(s('stop', { offset: ((p[0] - 380) / 400 * 100) + '%', 'stop-color': p[1] }));
    });
    defs.appendChild(grad); svg.appendChild(defs);
    var flameG = s('g'); svg.appendChild(flameG);
    var spec = s('g'); svg.appendChild(spec);
    function lamX(l) { return 20 + (l - 380) / 400 * 320; }
    function flamePath(cx, base, w, ht, wob) {
      return 'M' + (cx - w) + ',' + base + ' C' + (cx - w * 1.1) + ',' + (base - ht * 0.5) + ' ' + (cx - w * 0.3 + wob) + ',' + (base - ht * 0.8) + ' ' + (cx + wob) + ',' + (base - ht) +
        ' C' + (cx + w * 0.3 + wob) + ',' + (base - ht * 0.8) + ' ' + (cx + w * 1.1) + ',' + (base - ht * 0.5) + ' ' + (cx + w) + ',' + base + ' Z';
    }
    function drawFlame() {
      flameG.innerHTML = '';
      var m = M[st.m], wob = k.reduceMotion ? 0 : Math.sin(st.t * 9) * 3;
      flameG.appendChild(s('rect', { x: 165, y: 135, width: 30, height: 45, fill: 'var(--muted)', 'fill-opacity': 0.6 }));
      flameG.appendChild(s('rect', { x: 150, y: 178, width: 60, height: 8, rx: 2, fill: 'var(--muted)' }));
      flameG.appendChild(s('path', { d: flamePath(180, 135, 22, 110 + wob, wob), fill: m.c || '#8ab4ff', 'fill-opacity': m.c ? 0.85 : 0.35 }));
      flameG.appendChild(s('path', { d: flamePath(180, 135, 10, 45, wob * 0.5), fill: '#6fa8ff', 'fill-opacity': 0.6 }));
      /* wire loop with salt */
      flameG.appendChild(s('line', { x1: 300, y1: 40, x2: 196, y2: 82, stroke: 'var(--text)', 'stroke-width': 1.5 }));
      flameG.appendChild(s('circle', { cx: 193, cy: 84, r: 4, fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.5 }));
      flameG.appendChild(T(s, 300, 34, 12, 'middle', st.m + (st.m === 'Mg' ? '' : 'Cl'), 'fill:var(--text)', 700));
    }
    function paint() {
      drawFlame();
      spec.innerHTML = '';
      var m = M[st.m];
      spec.appendChild(s('rect', { x: 20, y: 200, width: 320, height: 14, fill: 'url(#fc-spec)' }));
      [400, 500, 600, 700].forEach(function (l) { spec.appendChild(T(s, lamX(l), 228, 9, 'middle', l + ' nm', 'fill:var(--muted)')); });
      if (m.lam) {
        spec.appendChild(s('line', { x1: lamX(m.lam), y1: 194, x2: lamX(m.lam), y2: 216, stroke: 'var(--text)', 'stroke-width': 2.5 }));
        spec.appendChild(T(s, lamX(m.lam), 190, 10, 'middle', m.lam + ' nm', 'fill:var(--text)', 700));
      }
      out.innerHTML = '';
      var g2 = ['Ca', 'Sr', 'Ba', 'Mg'].indexOf(st.m) >= 0;
      out.appendChild(h('div', { html: '<b>' + nm(st.m) + '</b>: ' + L("শিখাৰ ৰং ", 'flame colour ') + '<b>' + L(m.col[0], m.col[1]) + '</b>' +
        (m.lam ? ', λ = ' + m.lam + ' nm, E = hc/λ = ' + (1239.84 / m.lam).toFixed(2) + ' eV' + L(" (প্ৰতিটো ফ'টন)", ' (per photon)') : '') }));
      var msg;
      if (st.m === 'Mg') msg = L("Be আৰু Mgৰ ইলেক্ট্ৰন অতি দৃঢ়ভাৱে বান্ধ খাই থাকে; বুনচেন শিখাৰ শক্তিয়ে উত্তেজিত কৰিব নোৱাৰে।", "The electrons of Be and Mg are held too tightly; a Bunsen flame cannot excite them.");
      else if (g2) msg = L("শিখা পৰীক্ষাৰে গুণাত্মক বিশ্লেষণত Ca, Sr আৰু Ba চিনাক্ত কৰা হয়। (কিতাপত বৰ্গ 2ৰ তৰংগদৈৰ্ঘ্য দিয়া নাই।)", "Flame tests identify Ca, Sr and Ba in qualitative analysis. (The book gives no group 2 wavelengths.)");
      else if (st.m === 'K' || st.m === 'Rb') msg = L("তালিকাৰ ৰেখাডাল বৰ্ণালীৰ ৰঙা কাষত; শিখাৰ বেঙুনীয়া আভা দুৰ্বল বেঙুনীয়া ৰেখাৰ (≈ 405–420 nm) পৰা আহে।", "The listed line is at the red edge of the spectrum; the violet tint of the flame comes from weaker violet lines (≈ 405–420 nm).");
      else msg = L("শিখাৰ তাপে বাহিৰৰ ns¹ ইলেক্ট্ৰনক উচ্চ স্তৰলৈ উত্তেজিত কৰে; উভতি আহোঁতে এই তৰংগদৈৰ্ঘ্যৰ পোহৰ নিৰ্গত হয়।", "The flame excites the outer ns¹ electron; as it falls back, light of this wavelength is given out.");
      out.appendChild(h('div', { text: msg }));
    }
    var lp = k.loop(root, function (dt) { st.t += dt; drawFlame(); });
    paint();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 3. burning in air */
  A.register('air-oxides', function (root, k) {
    var h = k.h, s = k.s;
    var R = { Li: 76, Na: 102, K: 138, Rb: 152, Cs: 167 };
    var P = {
      Li: { f: 'Li₂O', ion: 'O²⁻', kind: ["অক্সাইড", 'oxide'], ox: '−2', bo: null, pi: null, eq: '4Li + O₂ → 2Li₂O', w: 'Li₂O + H₂O → 2Li⁺ + 2OH⁻' },
      Na: { f: 'Na₂O₂', ion: 'O₂²⁻', kind: ["পেৰক্সাইড", 'peroxide'], ox: '−1', bo: 1, pi: 4, eq: '2Na + O₂ → Na₂O₂', w: 'Na₂O₂ + 2H₂O → 2Na⁺ + 2OH⁻ + H₂O₂' },
      K:  { f: 'KO₂', ion: 'O₂⁻', kind: ["ছুপাৰ অক্সাইড", 'superoxide'], ox: '−½', bo: 1.5, pi: 3, eq: 'K + O₂ → KO₂', w: '2KO₂ + 2H₂O → 2K⁺ + 2OH⁻ + H₂O₂ + O₂' }
    };
    P.Rb = { f: 'RbO₂', ion: P.K.ion, kind: P.K.kind, ox: P.K.ox, bo: 1.5, pi: 3, eq: 'Rb + O₂ → RbO₂', w: '2RbO₂ + 2H₂O → 2Rb⁺ + 2OH⁻ + H₂O₂ + O₂' };
    P.Cs = { f: 'CsO₂', ion: P.K.ion, kind: P.K.kind, ox: P.K.ox, bo: 1.5, pi: 3, eq: 'Cs + O₂ → CsO₂', w: '2CsO₂ + 2H₂O → 2Cs⁺ + 2OH⁻ + H₂O₂ + O₂' };
    var st = { m: 'K' };
    var svg = s('svg', { viewBox: '0 0 360 200', 'class': 'anim-svg', role: 'img', 'aria-label': L("ক্ষাৰ ধাতুৰ দহনজাত অক্সাইড", 'Oxides formed when alkali metals burn') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var sel = k.select(L("ধাতু", 'Metal'), opts(Object.keys(R).map(function (m) { return [m, m]; })), st.m, function (v) { st.m = v; paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [sel.el])); root.appendChild(out);
    function paint() {
      svg.innerHTML = '';
      var p = P[st.m], r = R[st.m] / 4;
      svg.appendChild(T(s, 10, 18, 13, 'start', p.eq, 'fill:var(--text)', 700));
      /* cation */
      svg.appendChild(s('circle', { cx: 60, cy: 100, r: r, fill: 'var(--brand)', 'fill-opacity': 0.5, stroke: 'var(--brand)' }));
      svg.appendChild(T(s, 60, 104, 12, 'middle', st.m + '⁺', 'fill:var(--text)', 700));
      svg.appendChild(T(s, 60, 100 + r + 16, 10, 'middle', R[st.m] + ' pm', 'fill:var(--muted)'));
      /* anion */
      if (!p.pi) {
        svg.appendChild(s('circle', { cx: 140, cy: 100, r: 35, fill: 'var(--neg)', 'fill-opacity': 0.35, stroke: 'var(--neg)' }));
        svg.appendChild(T(s, 140, 104, 13, 'middle', 'O²⁻', 'fill:var(--text)', 700));
      } else {
        svg.appendChild(s('ellipse', { cx: 140, cy: 100, rx: 48, ry: 30, fill: 'var(--neg)', 'fill-opacity': 0.3, stroke: 'var(--neg)' }));
        svg.appendChild(s('circle', { cx: 122, cy: 100, r: 5, fill: 'var(--neg)' }));
        svg.appendChild(s('circle', { cx: 158, cy: 100, r: 5, fill: 'var(--neg)' }));
        svg.appendChild(s('line', { x1: 127, y1: 100, x2: 153, y2: 100, stroke: 'var(--text)', 'stroke-width': p.bo === 1 ? 2 : 3, 'stroke-dasharray': p.bo === 1.5 ? '6 2' : null }));
        svg.appendChild(T(s, 140, 146, 13, 'middle', p.ion, 'fill:var(--text)', 700));
      }
      /* pi* occupancy */
      svg.appendChild(T(s, 290, 50, 11, 'middle', L("π*2p অৰবিটেল", 'π*2p orbitals'), 'fill:var(--muted)'));
      if (p.pi) {
        for (var b = 0; b < 2; b++) {
          var bx = 250 + b * 44;
          svg.appendChild(s('rect', { x: bx, y: 62, width: 36, height: 36, fill: 'none', stroke: 'var(--text)' }));
          var n = b === 0 ? Math.min(2, p.pi) : p.pi - 2;
          if (n >= 1) svg.appendChild(T(s, bx + 11, 88, 20, 'middle', '↑', 'fill:var(--electron)', 700));
          if (n >= 2) svg.appendChild(T(s, bx + 25, 88, 20, 'middle', '↓', 'fill:var(--electron)', 700));
        }
        svg.appendChild(T(s, 290, 120, 11, 'middle', L("অযুগ্ম ইলেক্ট্ৰন: ", 'Unpaired electrons: ') + (p.pi === 3 ? 1 : 0), 'fill:var(--text)', 700));
        svg.appendChild(T(s, 290, 136, 11, 'middle', L("বন্ধনী ক্ৰম: ", 'Bond order: ') + p.bo, 'fill:var(--text)'));
      } else {
        svg.appendChild(T(s, 290, 85, 11, 'middle', L("একক O²⁻ আয়ন (Ne বিন্যাস)", 'Single O²⁻ ion (Ne configuration)'), 'fill:var(--text)'));
      }
      var para = p.pi === 3;
      svg.appendChild(T(s, 290, 165, 12, 'middle', para ? L("পৰাচুম্বকীয়", 'Paramagnetic') : L("অনুচুম্বকীয়", 'Diamagnetic'), para ? 'fill:var(--accent)' : 'fill:var(--brand)', 700));
      out.innerHTML = '';
      out.appendChild(h('div', { html: '<b>' + nm(st.m) + '</b> → <b>' + p.f + '</b> (' + L(p.kind[0], p.kind[1]) + ')' + L("। ", '. ') +
        L("ধাতুৰ জাৰণ অৱস্থা +1; অক্সিজেনৰ ", 'Metal oxidation state +1; oxygen ') + p.ox + '.' }));
      out.appendChild(h('div', { text: L("পানীৰ সৈতে: ", 'With water: ') + p.w }));
      out.appendChild(h('div', { text: st.m === 'Li' ? L("সৰু Li⁺ য়ে ডাঙৰ পেৰক্সাইড আয়ন সুস্থিৰ কৰিব নোৱাৰে; লিথিয়ামে বায়ুত Li₃N ও দিয়ে।", "Small Li⁺ cannot stabilise the large peroxide ion; in air lithium also forms Li₃N.")
        : st.m === 'Na' ? L("পেৰক্সাইড বৰণহীন আৰু অনুচুম্বকীয়; ছ'ডিয়াম পেৰক্সাইড এটা জাৰক।", "The peroxide is colourless and diamagnetic; sodium peroxide is an oxidising agent.")
        : L("ডাঙৰ কেটায়নে ডাঙৰ O₂⁻ আয়ন সুস্থিৰ কৰে। ছুপাৰ অক্সাইড হালধীয়া বা কমলা বৰণৰ।", "The large cation stabilises the large O₂⁻ ion. Superoxides are yellow or orange.") }));
    }
    paint();
  });

  /* ================================================================== 4. reaction with water */
  A.register('water-reaction', function (root, k) {
    var h = k.h, s = k.s;
    /* E° and density from Tables 10.1 / 10.2; rate is a qualitative 0-5 scale for the picture */
    var M = {
      Li: { e: -3.04, d: 0.53, rate: 1.0, obs: ["লাহে লাহে বুৰবুৰণি; ওপঙি থাকে", 'steady fizzing; floats'] },
      Na: { e: -2.714, d: 0.97, rate: 2.2, obs: ["তীব্ৰ, পানীৰ ওপৰত দৌৰি ফুৰে আৰু গলি গোলক হয়", 'vigorous; darts about and melts into a ball'] },
      K:  { e: -2.925, d: 0.86, rate: 3.4, obs: ["অতি তীব্ৰ; H₂ বেঙুনীয়া শিখাৰে জ্বলি উঠে", 'very vigorous; H₂ catches fire with a lilac flame'] },
      Rb: { e: -2.930, d: 1.53, rate: 4.3, obs: ["বিস্ফোৰক; ধাতু ডুব যায়", 'explosive; the metal sinks'] },
      Cs: { e: -2.927, d: 1.90, rate: 5.0, obs: ["অতি বিস্ফোৰক; ধাতু ডুব যায়", 'violently explosive; the metal sinks'] },
      Be: { e: -1.97, d: 1.84, rate: 0, obs: ["কোনো বিক্ৰিয়া নাই (অক্সাইডৰ আৱৰণ)", 'no reaction (oxide film)'] },
      Mg: { e: -2.36, d: 1.74, rate: 0.15, obs: ["ঠাণ্ডা পানীত প্ৰায় নাই; গৰম পানী বা ভাপত বিক্ৰিয়া কৰে", 'barely with cold water; reacts with hot water or steam'] },
      Ca: { e: -2.84, d: 1.55, rate: 0.8, obs: ["ঠাণ্ডা পানীত স্থিৰ বুৰবুৰণি; ডুব যায়", 'steady fizzing in cold water; sinks'] },
      Sr: { e: -2.89, d: 2.63, rate: 1.1, obs: ["ঠাণ্ডা পানীত সহজে বিক্ৰিয়া", 'reacts readily with cold water'] },
      Ba: { e: -2.92, d: 3.59, rate: 1.4, obs: ["ঠাণ্ডা পানীত দ্ৰুত বিক্ৰিয়া", 'reacts quickly with cold water'] }
    };
    var st = { m: 'Na', on: false, t: 0, x: 180, vx: 40, pink: 0, bubbles: [], spark: 0 };
    var svg = s('svg', { viewBox: '0 0 360 200', 'class': 'anim-svg', role: 'img', 'aria-label': L("পানীত ধাতুৰ বিক্ৰিয়া", 'A metal reacting with water') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var sel = k.select(L("ধাতু", 'Metal'), opts(Object.keys(M).map(function (m) { return [m, m + (['Be', 'Mg', 'Ca', 'Sr', 'Ba'].indexOf(m) >= 0 ? L(" (বৰ্গ 2)", ' (group 2)') : L(" (বৰ্গ 1)", ' (group 1)'))]; })), st.m, function (v) { st.m = v; reset(); });
    var bDrop = k.button(L("পানীত দিয়ক", 'Drop in water'), function () { st.on = true; st.t = 0; text(); if (k.reduceMotion) { st.pink = Math.min(1, M[st.m].rate / 2); draw(); } });
    var bReset = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { reset(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [sel.el, bDrop, bReset])); root.appendChild(out);
    function reset() { st.on = false; st.t = 0; st.x = 180; st.pink = 0; st.bubbles = []; st.spark = 0; draw(); text(); }
    function surfaceY(m) { return M[m].d < 1 ? 70 : 150; }
    function draw() {
      svg.innerHTML = '';
      var m = M[st.m];
      svg.appendChild(s('rect', { x: 30, y: 60, width: 300, height: 110, fill: 'rgb(' + Math.round(120 + 110 * st.pink) + ',' + Math.round(180 - 120 * st.pink) + ',' + Math.round(240 - 40 * st.pink) + ')', 'fill-opacity': 0.45 }));
      svg.appendChild(s('path', { d: 'M28,50 L28,172 L332,172 L332,50', fill: 'none', stroke: 'var(--text)', 'stroke-width': 2 }));
      var y = st.on ? surfaceY(st.m) : 30;
      var size = st.on && m.rate > 0 ? Math.max(4, 11 - st.t * m.rate * 0.6) : 11;
      if (st.on && m.rate > 0 && size <= 4.05 && st.t > 3) size = 0;
      if (size > 0) {
        svg.appendChild(s('circle', { cx: st.x, cy: y, r: size, fill: '#b8c0c8', stroke: 'var(--text)' }));
        svg.appendChild(T(s, st.x, y - size - 4, 11, 'middle', st.m, 'fill:var(--text)', 700));
      }
      st.bubbles.forEach(function (b) { svg.appendChild(s('circle', { cx: b.x, cy: b.y, r: b.r, fill: 'none', stroke: 'var(--text)', 'stroke-opacity': 0.6 })); });
      if (st.spark > 0) svg.appendChild(s('path', { d: 'M' + (st.x - 10) + ',' + (y - 8) + ' Q' + st.x + ',' + (y - 40) + ' ' + (st.x + 10) + ',' + (y - 8) + ' Z', fill: st.m === 'K' ? '#b25bd6' : '#ff8c1a', 'fill-opacity': 0.75 }));
      svg.appendChild(T(s, 340, 190, 10, 'end', L("পানী + ফিনলফথেলিন", 'water + phenolphthalein'), 'fill:var(--muted)'));
      svg.appendChild(T(s, 20, 190, 10, 'start', 'd = ' + m.d + ' g cm⁻³ ' + (m.d < 1 ? L("(ওপঙে)", '(floats)') : L("(ডুবে)", '(sinks)')), 'fill:var(--muted)'));
    }
    function text() {
      var m = M[st.m], g1 = ['Li', 'Na', 'K', 'Rb', 'Cs'].indexOf(st.m) >= 0;
      out.innerHTML = '';
      out.appendChild(h('div', { html: '<b>' + nm(st.m) + '</b>: E° = ' + fmt(m.e) + ' V. ' + (st.on ? L("পৰ্যবেক্ষণ: ", 'Observation: ') + L(m.obs[0], m.obs[1]) : L("‘পানীত দিয়ক’ টিপা।", 'Press Drop in water.')) }));
      out.appendChild(h('div', { text: g1 ? '2' + st.m + ' + 2H₂O → 2' + st.m + '⁺ + 2OH⁻ + H₂' : (st.m === 'Be' ? L("Be: অক্সাইডৰ আৱৰণৰ বাবে গতিগতভাৱে নিষ্ক্ৰিয়।", 'Be: kinetically inert because of its oxide film.') : st.m + ' + 2H₂O → ' + st.m + '(OH)₂ + H₂') }));
      if (st.m === 'Li') out.appendChild(h('div', { text: L("Liৰ E° আটাইতকৈ ঋণাত্মক, তথাপি ই Naতকৈ লাহে বিক্ৰিয়া কৰে: সৰু আকাৰ আৰু অতি বেছি জলযোজন শক্তি। E°য়ে শক্তিৰ পৰিৱৰ্তন দিয়ে, বিক্ৰিয়াৰ হাৰ নহয়।", "Li has the most negative E°, yet reacts more slowly than Na: small size and very high hydration energy. E° gives the energy change, not the rate.") }));
      out.appendChild(h('div', { text: L("বুৰবুৰণিৰ হাৰ এটা গুণগত তুলনাহে (0–5)।", 'The bubble rate is only a qualitative comparison (0–5).') + ' ' + L("এই ধাতু: ", 'This metal: ') + m.rate }));
    }
    var lp = k.loop(root, function (dt) {
      if (!st.on) return;
      var m = M[st.m];
      st.t += dt;
      st.pink = Math.min(1, st.pink + dt * m.rate * 0.12);
      if (m.d < 1 && m.rate > 1.5) { st.x += st.vx * dt * m.rate / 2; if (st.x > 310 || st.x < 50) st.vx = -st.vx; }
      if (m.rate > 0 && Math.random() < m.rate * dt * 6 && st.t < 8) st.bubbles.push({ x: st.x + (Math.random() - 0.5) * 16, y: surfaceY(st.m), r: 1.5 + Math.random() * 2.5 });
      st.bubbles.forEach(function (b) { b.y -= dt * 40; });
      st.bubbles = st.bubbles.filter(function (b) { return b.y > 40; });
      st.spark = (m.rate >= 3 && st.t > 0.5 && st.t < 6) ? 1 : 0;
      draw();
    });
    reset(); lp.start();
  });

  /* ================================================================== 5. alkali metal in liquid ammonia */
  A.register('ammonia-solution', function (root, k) {
    var h = k.h, s = k.s;
    var st = { c: 2, stood: 0 };
    var svg = s('svg', { viewBox: '0 0 360 252', 'class': 'anim-svg', role: 'img', 'aria-label': L("তৰল এম'নিয়াত ক্ষাৰ ধাতুৰ দ্ৰৱ", 'Alkali metal dissolved in liquid ammonia') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var sl = k.slider(L("ধাতু (ম'ল %)", 'Metal (mole %)'), 0, 15, 0.5, st.c, function (v) { st.c = v; st.stood = 0; paint(); });
    var bStand = k.button(L("ৰাখি দিয়ক", 'Let it stand'), function () { st.stood = Math.min(3, st.stood + 1); paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [sl.el, bStand])); root.appendChild(out);
    /* positions are fixed so redraws do not jump */
    var PTS = []; for (var i = 0; i < 60; i++) { var c = (i * 37 + 11) % 60; PTS.push([62 + (c % 10) * 15 + (i * 7) % 5, 82 + Math.floor(c / 10) * 18 + (i * 11) % 7]); }
    function colour(c, fade) {
      if (c <= 0) return 'rgba(220,235,245,0.35)';
      if (c < 4) { var a = Math.min(0.9, 0.2 + c * 0.18) * (1 - fade); return 'rgba(30,60,200,' + a.toFixed(2) + ')'; }
      if (c < 8) return 'rgba(80,70,140,0.85)';
      return 'rgba(176,125,60,0.95)';
    }
    function paint() {
      svg.innerHTML = '';
      var fade = st.stood / 3;
      svg.appendChild(s('path', { d: 'M50,50 L50,190 L210,190 L210,50', fill: 'none', stroke: 'var(--text)', 'stroke-width': 2 }));
      svg.appendChild(s('rect', { x: 52, y: 70, width: 156, height: 118, fill: colour(st.c * (1 - fade), 0) }));
      var nIon = Math.round(st.c * 3 * (1 - fade));
      var paired = st.c >= 8;
      for (var i = 0; i < nIon && i < 30; i++) {
        var p = PTS[i * 2], q = PTS[i * 2 + 1];
        svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 5, fill: '#b8c0c8', stroke: 'var(--text)', 'stroke-width': 0.6 }));
        svg.appendChild(T(s, p[0], p[1] + 3, 7, 'middle', '+', 'fill:#222', 700));
        if (paired && i % 2 === 1) continue;
        svg.appendChild(s('circle', { cx: q[0], cy: q[1], r: 6, fill: 'none', stroke: '#8fb3ff', 'stroke-dasharray': '2 2' }));
        svg.appendChild(s('circle', { cx: q[0], cy: q[1], r: 2.4, fill: '#9ec5ff' }));
        if (paired) svg.appendChild(s('circle', { cx: q[0] + 4, cy: q[1], r: 2.4, fill: '#9ec5ff' }));
      }
      for (var b = 0; b < st.stood * 3; b++) svg.appendChild(s('circle', { cx: 70 + b * 14, cy: 64 - (b % 3) * 6, r: 3, fill: 'none', stroke: 'var(--text)' }));
      /* legend */
      svg.appendChild(s('circle', { cx: 235, cy: 70, r: 5, fill: '#b8c0c8', stroke: 'var(--text)', 'stroke-width': 0.6 }));
      svg.appendChild(T(s, 246, 74, 10, 'start', '[M(NH₃)ₓ]⁺'));
      svg.appendChild(s('circle', { cx: 235, cy: 92, r: 6, fill: 'none', stroke: '#8fb3ff', 'stroke-dasharray': '2 2' }));
      svg.appendChild(s('circle', { cx: 235, cy: 92, r: 2.4, fill: '#9ec5ff' }));
      svg.appendChild(T(s, 246, 96, 10, 'start', '[e(NH₃)ᵧ]⁻'));
      var mag = st.c === 0 ? '—' : paired ? L("অনুচুম্বকীয়", 'diamagnetic') : L("পৰাচুম্বকীয়", 'paramagnetic');
      var cond = st.c === 0 ? L("প্ৰায় নাই", 'almost none') : st.c >= 8 ? L("ধাতুৰ দৰে", 'metal-like') : L("ভাল (আয়ন + ইলেক্ট্ৰন)", 'good (ions + electrons)');
      var colName = st.c * (1 - fade) <= 0 ? L("বৰণহীন", 'colourless') : st.c < 4 ? L("নীলা", 'blue') : st.c < 8 ? L("গাঢ় নীলা → ব্ৰঞ্জ (মিশ্ৰ)", 'deep blue → bronze (mixed)') : L("ব্ৰঞ্জ (তামৰ দৰে)", 'bronze (copper-like)');
      svg.appendChild(T(s, 20, 212, 11, 'start', L("ৰং: ", 'Colour: ') + colName, 'fill:var(--text)', 700));
      svg.appendChild(T(s, 20, 228, 11, 'start', L("চুম্বকীয় ধৰ্ম: ", 'Magnetic: ') + mag, 'fill:var(--text)'));
      svg.appendChild(T(s, 20, 244, 11, 'start', L("পৰিবাহিতা: ", 'Conduction: ') + cond, 'fill:var(--text)'));
      out.innerHTML = '';
      out.appendChild(h('div', { text: 'M + (x + y) NH₃ → [M(NH₃)ₓ]⁺ + [e(NH₃)ᵧ]⁻' }));
      var msg = st.c === 0 ? L("কেৱল তৰল এম'নিয়া: বৰণহীন।", 'Liquid ammonia alone: colourless.')
        : st.c < 4 ? L("পাতল দ্ৰৱ: এম'নিয়াযুক্ত ইলেক্ট্ৰনে ৰঙা অঞ্চলৰ পোহৰ শোষণ কৰে, সেয়েহে নীলা; অযুগ্ম ইলেক্ট্ৰনৰ বাবে পৰাচুম্বকীয়।", 'Dilute: the ammoniated electron absorbs red light, so the solution is blue; unpaired electrons make it paramagnetic.')
        : st.c < 8 ? L("গাঢ়তা বাঢ়িছে: ইলেক্ট্ৰনবোৰ যুগ্ম হ'বলৈ ধৰে আৰু দ্ৰৱটো ব্ৰঞ্জলৈ সলনি হয়।", 'Concentration rising: electrons start to pair and the solution turns towards bronze.')
        : L("গাঢ় দ্ৰৱ: ব্ৰঞ্জ বৰণ, ইলেক্ট্ৰন যুগ্ম, অনুচুম্বকীয়।", 'Concentrated: bronze, electrons paired, diamagnetic.');
      out.appendChild(h('div', { text: msg }));
      if (st.stood) out.appendChild(h('div', { text: L("ৰাখি দিলে: M⁺ + e⁻ + NH₃ → MNH₂ + ½H₂ — H₂ ওলায় আৰু ৰং লাহে লাহে নাইকিয়া হয়", 'On standing: M⁺ + e⁻ + NH₃ → MNH₂ + ½H₂ — H₂ is given off and the colour slowly fades') + ' (' + Math.round(fade * 100) + '%).' }));
      out.appendChild(h('div', { text: L("গাঢ়তাৰ সীমা (≈ 4 আৰু 8 ম'ল %) আনুমানিক।", 'The concentration limits (≈ 4 and 8 mole %) are approximate.') }));
    }
    paint();
  });

  /* ================================================================== 6. diagonal relationship */
  A.register('diagonal', function (root, k) {
    var h = k.h, s = k.s;
    /* radii: book (Li 152/Mg 160 pm metallic, Li⁺ 76, Mg²⁺ 72, Be²⁺ 31 pm); Al³⁺ 54 pm (Ch. 3 data) */
    var PAIRS = {
      limg: { a: ['Li', 'Li⁺', 1, 76], b: ['Mg', 'Mg²⁺', 2, 72], ref: ['Na', 'Na⁺', 1, 102],
        sim: [["দুয়োটা টান আৰু পাতল", 'Both hard and light'], ["পানীৰ সৈতে লাহে লাহে বিক্ৰিয়া কৰে", 'Both react slowly with water'], ["N₂ৰ সৈতে নাইট্ৰাইড: Li₃N, Mg₃N₂", 'Nitrides with N₂: Li₃N, Mg₃N₂'], ["ছুপাৰ অক্সাইড নিদিয়ে: Li₂O, MgO", 'No superoxide: Li₂O, MgO'], ["কাৰ্বনেট উত্তাপত → অক্সাইড + CO₂; কঠিন হাইড্ৰ'জেনকাৰ্বনেট নাই", 'Carbonates → oxide + CO₂ on heating; no solid hydrogencarbonate'], ["LiCl আৰু MgCl₂ ইথানলত দ্ৰৱীভূত আৰু উদগ্ৰাহী", 'LiCl and MgCl₂ dissolve in ethanol and are deliquescent']] },
      beal: { a: ['Be', 'Be²⁺', 2, 31], b: ['Al', 'Al³⁺', 3, 54], ref: ['Mg', 'Mg²⁺', 2, 72],
        sim: [["অক্সাইডৰ আৱৰণ; এছিডে সহজে আক্ৰমণ নকৰে", 'Oxide film; not readily attacked by acids'], ["অতিৰিক্ত ক্ষাৰত [Be(OH)₄]²⁻ আৰু [Al(OH)₄]⁻", 'In excess alkali: [Be(OH)₄]²⁻ and [Al(OH)₄]⁻'], ["ক্ল'ৰাইড Cl⁻ সেতুযুক্ত, জৈৱ দ্ৰাৱকত দ্ৰৱীভূত, লিউইছ এছিড", 'Chlorides are Cl⁻-bridged, soluble in organic solvents, Lewis acids'], ["ফ্ৰিডেল-ক্ৰাফট অনুঘটক", 'Friedel–Crafts catalysts'], ["জটিল আয়ন: BeF₄²⁻, AlF₆³⁻", 'Complex ions: BeF₄²⁻, AlF₆³⁻']] }
    };
    var st = { p: 'limg', i: 0 };
    var svg = s('svg', { viewBox: '0 0 360 210', 'class': 'anim-svg', role: 'img', 'aria-label': L("কৰ্ণ সম্বন্ধ", 'Diagonal relationship') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var sel = k.select(L("যোৰ", 'Pair'), opts([['limg', 'Li – Mg'], ['beal', 'Be – Al']]), st.p, function (v) { st.p = v; st.i = 0; paint(); });
    var bNext = k.button(L("পিছৰ সাদৃশ্য", 'Next similarity'), function () { st.i = (st.i + 1) % PAIRS[st.p].sim.length; paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [sel.el, bNext])); root.appendChild(out);
    function paint() {
      svg.innerHTML = '';
      var P = PAIRS[st.p];
      /* mini table */
      var grid = [['Li', 'Be', 'B'], ['Na', 'Mg', 'Al']];
      grid.forEach(function (r, ri) {
        r.forEach(function (e, ci) {
          var on = e === P.a[0] || e === P.b[0];
          svg.appendChild(s('rect', { x: 14 + ci * 40, y: 20 + ri * 40, width: 36, height: 36, rx: 4, fill: on ? 'var(--accent)' : 'var(--surface-2)', 'fill-opacity': on ? 0.35 : 1, stroke: 'var(--border)' }));
          svg.appendChild(T(s, 32 + ci * 40, 43 + ri * 40, 13, 'middle', e, 'fill:var(--text)', on ? 700 : 400));
        });
      });
      var ax = st.p === 'limg' ? 32 : 72, bx = ax + 40;
      svg.appendChild(s('line', { x1: ax + 8, y1: 48, x2: bx - 8, y2: 70, stroke: 'var(--accent)', 'stroke-width': 2.5 }));
      svg.appendChild(T(s, 74, 120, 10, 'middle', L("পৰ্যায়ত → z/r বাঢ়ে", 'across → z/r rises'), 'fill:var(--muted)'));
      svg.appendChild(T(s, 74, 134, 10, 'middle', L("বৰ্গত ↓ z/r কমে", 'down ↓ z/r falls'), 'fill:var(--muted)'));
      /* ions to scale */
      [P.a, P.b, P.ref].forEach(function (ion, j) {
        var cx = 190 + j * 60, r = ion[3] / 3.2;
        svg.appendChild(s('circle', { cx: cx, cy: 60, r: r, fill: j === 2 ? 'var(--muted)' : 'var(--brand)', 'fill-opacity': j === 2 ? 0.25 : 0.5, stroke: j === 2 ? 'var(--muted)' : 'var(--brand)' }));
        svg.appendChild(T(s, cx, 64, 11, 'middle', ion[1], 'fill:var(--text)', 700));
        svg.appendChild(T(s, cx, 108, 10, 'middle', ion[3] + ' pm', 'fill:var(--text)'));
        var zr = (ion[2] / ion[3] * 100).toFixed(2);
        svg.appendChild(T(s, cx, 122, 10, 'middle', 'z/r = ' + zr, 'fill:var(--text)', j === 2 ? 400 : 700));
      });
      svg.appendChild(T(s, 310, 140, 9, 'middle', L("তুলনাৰ বাবে", 'for contrast'), 'fill:var(--muted)'));
      svg.appendChild(T(s, 250, 140, 9, 'middle', L("(z/r: আধান ÷ pm × 100)", '(z/r: charge ÷ pm × 100)'), 'fill:var(--muted)'));
      var sim = P.sim[st.i];
      svg.appendChild(s('rect', { x: 10, y: 156, width: 340, height: 40, rx: 8, fill: 'var(--brand-soft)' }));
      svg.appendChild(T(s, 180, 172, 10, 'middle', L("সাদৃশ্য ", 'Similarity ') + (st.i + 1) + '/' + P.sim.length, 'fill:var(--muted)'));
      svg.appendChild(T(s, 180, 188, 11, 'middle', L(sim[0], sim[1]), 'fill:var(--text)', 700));
      out.innerHTML = '';
      if (st.p === 'limg') out.appendChild(h('div', { text: L("Li আৰু Mgৰ আকাৰ প্ৰায় একে: পৰমাণু 152 আৰু 160 pm, আয়ন Li⁺ 76 আৰু Mg²⁺ 72 pm। এই সাদৃশ্যই মূল কাৰণ।", 'Li and Mg are almost the same size: atoms 152 and 160 pm, ions Li⁺ 76 and Mg²⁺ 72 pm. This is the main reason they are alike.') }));
      else out.appendChild(h('div', { text: L("Be²⁺ (31 pm)ৰ আধান/ব্যাসাৰ্ধ অনুপাত Al³⁺ৰ প্ৰায় সমান (6.45 আৰু 5.56), Mg²⁺ (2.78)ৰ সৈতে নহয়।", 'The charge/radius ratio of Be²⁺ (31 pm) is close to that of Al³⁺ (6.45 vs 5.56), not to that of Mg²⁺ (2.78).') }));
      out.appendChild(h('div', { text: L(sim[0], sim[1]) }));
    }
    paint();
  });

  /* ================================================================== 7. Solvay process */
  A.register('solvay', function (root, k) {
    var h = k.h, s = k.s;
    var U = { amm: [20, 30, "এম'নিয়া স্তম্ভ", 'Ammonia tower'], carb: [130, 30, "কাৰ্বনেচন স্তম্ভ", 'Carbonating tower'], filt: [240, 30, "পৰিস্ৰাৱণ", 'Filter'],
      calc: [240, 110, "উত্তাপক", 'Calciner'], kiln: [20, 110, "চূণ ভাতী", 'Lime kiln'], slak: [20, 180, "চূণ শিথিলক", 'Slaker'], rec: [130, 150, "NH₃ পুনৰুদ্ধাৰ", 'NH₃ recovery'] };
    var STEPS = [
      { u: ['amm'], eq: "NaCl(aq) + NH₃", t: ["গাঢ় ব্ৰাইন (NaCl)ক এম'নিয়াৰে সংপৃক্ত কৰা হয়।", 'Concentrated brine (NaCl) is saturated with ammonia.'] },
      { u: ['kiln'], eq: 'CaCO₃ → CaO + CO₂', t: ["চূণশিল উত্তপ্ত কৰি CO₂ পোৱা হয়; এই CO₂ কাৰ্বনেচন স্তম্ভলৈ যায়।", 'Limestone is heated to supply CO₂ to the carbonating tower.'] },
      { u: ['carb'], eq: "2NH₃ + H₂O + CO₂ → (NH₄)₂CO₃\n(NH₄)₂CO₃ + H₂O + CO₂ → 2NH₄HCO₃", t: ["এম'নিয়াযুক্ত ব্ৰাইনত CO₂ চালনা কৰিলে এম'নিয়াম কাৰ্বনেট আৰু তাৰ পিছত এম'নিয়াম হাইড্ৰ'জেনকাৰ্বনেট হয়।", 'CO₂ through ammoniated brine forms ammonium carbonate, then ammonium hydrogencarbonate.'] },
      { u: ['carb'], eq: 'NH₄HCO₃ + NaCl → NH₄Cl + NaHCO₃↓', t: ["NaHCO₃ কম দ্ৰৱণীয় হোৱাৰ বাবে স্ফটিক হৈ অধঃক্ষিপ্ত হয়।", 'NaHCO₃ is only slightly soluble, so it crystallises out.'] },
      { u: ['filt'], eq: 'NaHCO₃(s) | NH₄Cl(aq)', t: ["NaHCO₃ৰ স্ফটিক ছেকি পৃথক কৰা হয়; NH₄Clৰ দ্ৰৱ আগলৈ যায়।", 'The NaHCO₃ crystals are filtered off; the NH₄Cl solution goes on.'] },
      { u: ['calc'], eq: '2NaHCO₃ → Na₂CO₃ + CO₂ + H₂O', t: ["উত্তপ্ত কৰিলে ছ'ডা ভস্ম (Na₂CO₃) হয়; CO₂ পুনৰ ব্যৱহাৰ হয়।", 'Heating gives soda ash (Na₂CO₃); the CO₂ is reused.'] },
      { u: ['slak'], eq: 'CaO + H₂O → Ca(OH)₂', t: ["চূণ ভাতীৰ CaO পানীৰে শিথিলিত কৰা হয়।", 'CaO from the kiln is slaked with water.'] },
      { u: ['rec'], eq: '2NH₄Cl + Ca(OH)₂ → 2NH₃ + CaCl₂ + 2H₂O', t: ["এম'নিয়া পুনৰুদ্ধাৰ কৰি এম'নিয়া স্তম্ভলৈ পঠোৱা হয়; CaCl₂ উপজাত দ্ৰব্য।", 'Ammonia is recovered and returned to the ammonia tower; CaCl₂ is the by-product.'] },
      { u: ['amm', 'carb', 'filt', 'calc', 'kiln', 'slak', 'rec'], eq: 'CaCO₃ + 2NaCl → Na₂CO₃ + CaCl₂', t: ["মুঠ বিক্ৰিয়া: NH₃ আৰু CO₂ চক্ৰত ঘূৰি থাকে। 106 g Na₂CO₃ৰ বাবে 117 g NaCl আৰু 100 g CaCO₃ লাগে।", 'Overall: NH₃ and CO₂ go round in cycles. 106 g of Na₂CO₃ needs 117 g of NaCl and 100 g of CaCO₃.'] }
    ];
    var LINKS = [['amm', 'carb'], ['carb', 'filt'], ['filt', 'calc'], ['kiln', 'carb'], ['calc', 'carb'], ['kiln', 'slak'], ['slak', 'rec'], ['filt', 'rec'], ['rec', 'amm']];
    var st = { i: 0 };
    var svg = s('svg', { viewBox: '0 0 360 230', 'class': 'anim-svg', role: 'img', 'aria-label': L("ছলভে পদ্ধতিৰ প্ৰবাহ চিত্ৰ", 'Flow chart of the Solvay process') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var bPrev = k.button(L("আগৰটো", 'Prev'), function () { st.i = Math.max(0, st.i - 1); paint(); });
    var bNext = k.button(L("পিছৰটো", 'Next'), function () { st.i = Math.min(STEPS.length - 1, st.i + 1); paint(); });
    var bReset = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.i = 0; paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [bPrev, bNext, bReset])); root.appendChild(out);
    var BW = 100, BH = 36;
    function c(u) { return [U[u][0] + BW / 2, U[u][1] + BH / 2]; }
    function paint() {
      svg.innerHTML = '';
      var S = STEPS[st.i];
      svg.appendChild(s('defs', {}, [s('marker', { id: 'sv-arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, [s('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--muted)' })])]));
      LINKS.forEach(function (l) {
        var a = c(l[0]), b = c(l[1]);
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy);
        var sx = a[0] + dx / len * 30, sy = a[1] + dy / len * 18, ex = b[0] - dx / len * 34, ey = b[1] - dy / len * 20;
        svg.appendChild(s('line', { x1: sx, y1: sy, x2: ex, y2: ey, stroke: 'var(--muted)', 'stroke-width': 1.2, 'marker-end': 'url(#sv-arr)' }));
      });
      Object.keys(U).forEach(function (u) {
        var on = S.u.indexOf(u) >= 0;
        svg.appendChild(s('rect', { x: U[u][0], y: U[u][1], width: BW, height: BH, rx: 6, fill: on ? 'var(--accent)' : 'var(--surface-2)', 'fill-opacity': on ? 0.3 : 1, stroke: on ? 'var(--accent)' : 'var(--border)', 'stroke-width': on ? 2 : 1 }));
        svg.appendChild(T(s, U[u][0] + BW / 2, U[u][1] + 22, 11, 'middle', L(U[u][2], U[u][3]), 'fill:var(--text)', on ? 700 : 400));
      });
      svg.appendChild(T(s, 290, 172, 10, 'middle', 'Na₂CO₃ ↓', 'fill:var(--text)', 700));
      svg.appendChild(T(s, 180, 205, 10, 'middle', 'CaCl₂ ↓', 'fill:var(--muted)'));
      svg.appendChild(T(s, 350, 222, 10, 'end', L("ধাপ ", 'Step ') + (st.i + 1) + '/' + STEPS.length, 'fill:var(--muted)'));
      out.innerHTML = '';
      out.appendChild(h('div', { text: L(S.t[0], S.t[1]) }));
      S.eq.split('\n').forEach(function (e) { out.appendChild(h('div', { html: '<b>' + e + '</b>' })); });
    }
    paint();
  });

  /* ================================================================== 8. sodium-potassium pump */
  A.register('na-k-pump', function (root, k) {
    var h = k.h, s = k.s;
    var PH = [
      ["পাম্পটো ভিতৰফালে খোলা; 3টা Na⁺ ভিতৰৰ পৰা আহি বান্ধ খায়।", 'The pump opens to the inside; 3 Na⁺ bind from the cytoplasm.'],
      ["ATP → ADP + P; ফছফেটে পাম্পটো ফছফ'ৰিলেট কৰে।", 'ATP → ADP + P; the phosphate group attaches to the pump.'],
      ["আকৃতি সলনি হৈ বাহিৰফালে খোলে; 3টা Na⁺ বাহিৰলৈ এৰি দিয়ে।", 'The shape changes and it opens to the outside; 3 Na⁺ are released outside.'],
      ["বাহিৰৰ পৰা 2টা K⁺ আহি বান্ধ খায়।", '2 K⁺ bind from the outside.'],
      ["ফছফেট আঁতৰে; পাম্পটো পুনৰ ভিতৰফালে খোলে আৰু 2টা K⁺ ভিতৰলৈ এৰি দিয়ে।", 'The phosphate leaves; the pump opens inward again and releases 2 K⁺ inside.']
    ];
    var st = { ph: 0, cyc: 0, t: 0, auto: false };
    var svg = s('svg', { viewBox: '0 0 360 230', 'class': 'anim-svg', role: 'img', 'aria-label': L("ছ'ডিয়াম-পটেছিয়াম পাম্প", 'Sodium–potassium pump') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var bAuto = k.button(L("স্বয়ংক্ৰিয়ভাৱে চলাওক", 'Auto-play'), function () { st.auto = !st.auto; bAuto.textContent = st.auto ? L("বিৰতি", 'Pause') : L("স্বয়ংক্ৰিয়ভাৱে চলাওক", 'Auto-play'); if (st.auto) lp.start(); else lp.stop(); });
    var bStep = k.button(L("পিছৰ খাপ", 'Next step'), function () { step(); });
    var bReset = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.ph = 0; st.cyc = 0; paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [bStep, bAuto, bReset])); root.appendChild(out);
    function step() { st.ph = (st.ph + 1) % 5; if (st.ph === 0) st.cyc++; paint(); }
    function ion(x, y, lab, col) {
      svg.appendChild(s('circle', { cx: x, cy: y, r: 7, fill: col, 'fill-opacity': 0.85 }));
      svg.appendChild(T(s, x, y + 3, 7, 'middle', lab, 'fill:#fff', 700));
    }
    var NA = '#e8590c', KC = '#7048e8';
    function paint() {
      svg.innerHTML = '';
      svg.appendChild(T(s, 8, 16, 11, 'start', L("কোষৰ বাহিৰ (প্লাজমা): Na⁺ 143, K⁺ 5 mmol L⁻¹", 'Outside (plasma): Na⁺ 143, K⁺ 5 mmol L⁻¹'), 'fill:var(--text)', 700));
      svg.appendChild(T(s, 8, 222, 11, 'start', L("কোষৰ ভিতৰ: Na⁺ 10, K⁺ 105 mmol L⁻¹", 'Inside the cell: Na⁺ 10, K⁺ 105 mmol L⁻¹'), 'fill:var(--text)', 700));
      /* membrane */
      svg.appendChild(s('rect', { x: 0, y: 95, width: 360, height: 40, fill: 'var(--surface-2)', stroke: 'var(--border)' }));
      /* background ions: many Na outside, many K inside */
      for (var i = 0; i < 9; i++) ion(30 + i * 36 + (i % 2) * 6, 40 + (i % 3) * 16, 'Na', NA);
      ion(300, 70, 'K', KC);
      for (var j = 0; j < 9; j++) ion(30 + j * 36 + (j % 2) * 6, 160 + (j % 3) * 16, 'K', KC);
      ion(60, 205, 'Na', NA);
      /* pump */
      var openOut = st.ph === 2 || st.ph === 3;
      var px = 180;
      svg.appendChild(s('path', { d: openOut ? 'M150,140 L160,90 L172,90 L172,140 Z' : 'M150,90 L160,140 L172,140 L172,90 Z', fill: 'var(--brand)', 'fill-opacity': 0.6 }));
      svg.appendChild(s('path', { d: openOut ? 'M210,140 L200,90 L188,90 L188,140 Z' : 'M210,90 L200,140 L188,140 L188,90 Z', fill: 'var(--brand)', 'fill-opacity': 0.6 }));
      if (st.ph === 0) { ion(px - 5, 108, 'Na', NA); ion(px + 5, 120, 'Na', NA); ion(px - 3, 132, 'Na', NA); }
      if (st.ph === 1) { ion(px - 5, 108, 'Na', NA); ion(px + 5, 120, 'Na', NA); ion(px - 3, 132, 'Na', NA); svg.appendChild(T(s, 230, 150, 11, 'start', 'ATP → ADP + P', 'fill:var(--accent)', 700)); svg.appendChild(s('circle', { cx: 210, cy: 138, r: 5, fill: 'var(--accent)' })); }
      if (st.ph === 2) { ion(px - 14, 82, 'Na', NA); ion(px, 74, 'Na', NA); ion(px + 14, 82, 'Na', NA); svg.appendChild(s('circle', { cx: 210, cy: 138, r: 5, fill: 'var(--accent)' })); }
      if (st.ph === 3) { ion(px, 104, 'K', KC); ion(px, 120, 'K', KC); svg.appendChild(s('circle', { cx: 210, cy: 138, r: 5, fill: 'var(--accent)' })); }
      if (st.ph === 4) { ion(px - 8, 150, 'K', KC); ion(px + 8, 150, 'K', KC); }
      svg.appendChild(T(s, 352, 112, 10, 'end', L("কোষৰ আৱৰণ", 'membrane'), 'fill:var(--muted)'));
      out.innerHTML = '';
      out.appendChild(h('div', { html: '<b>' + L("ধাপ ", 'Step ') + (st.ph + 1) + '/5</b>: ' + L(PH[st.ph][0], PH[st.ph][1]) }));
      out.appendChild(h('div', { text: L("সম্পূৰ্ণ চক্ৰ: ", 'Complete cycles: ') + st.cyc + ' — ' + L("খৰচ হোৱা ATP: ", 'ATP used: ') + st.cyc + ', Na⁺ ' + L("বাহিৰলৈ", 'out') + ': ' + st.cyc * 3 + ', K⁺ ' + L("ভিতৰলৈ", 'in') + ': ' + st.cyc * 2 }));
      out.appendChild(h('div', { text: L("জিৰণিত থকা প্ৰাণীৰ ATPৰ এক-তৃতীয়াংশতকৈ বেছি এই পাম্পত খৰচ হয় — মানুহৰ বাবে প্ৰতিদিনে প্ৰায় 15 kg ATP।", 'More than one third of a resting animal\'s ATP goes into this pump — about 15 kg of ATP a day for a person.') }));
    }
    var lp = k.loop(root, function (dt) { st.t += dt; if (st.t > 1.4) { st.t = 0; step(); } });
    paint();
  });

  /* ================================================================== 9. group 2 trends: solubility and thermal stability */
  A.register('g2-trends', function (root, k) {
    var h = k.h, s = k.s;
    /* approximate data-book values near 20–25 °C (g per 100 g water) and decomposition temperatures;
       the book states only the trends. CaCO₃ ≈ 1200 K is the book's value. */
    var D = {
      oh:  { m: ['Mg', 'Ca', 'Sr', 'Ba'], v: [0.0007, 0.17, 1.8, 3.9], log: true, unit: L("g / 100 g পানী", 'g per 100 g water'), f: function (m) { return m + '(OH)₂'; },
        trend: L("দ্ৰাব্যতা তললৈ বাঢ়ে", 'Solubility rises down the group'),
        why: L("এনায়ন (OH⁻) সৰু আৰু একে; কেটায়ন ডাঙৰ হ'লে লেটিচ এনথালপি জলযোজন এনথালপিতকৈ বেছি হাৰত কমে (উদাহৰণ 10.4)।", 'The anion (OH⁻) is small and the same; as the cation grows, the lattice enthalpy falls faster than the hydration enthalpy (Example 10.4).') },
      so4: { m: ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], v: [40, 35, 0.24, 0.013, 0.00024], log: true, unit: L("g / 100 g পানী", 'g per 100 g water'), f: function (m) { return m + 'SO₄'; },
        trend: L("দ্ৰাব্যতা তললৈ কমে", 'Solubility falls down the group'),
        why: L("SO₄²⁻ ডাঙৰ, সেয়েহে লেটিচ এনথালপি প্ৰায় একে থাকে; কিন্তু জলযোজন এনথালপি তললৈ কমে। Be²⁺ আৰু Mg²⁺ৰ জলযোজন এনথালপি বেছি বাবে BeSO₄ আৰু MgSO₄ দ্ৰৱণীয় (উদাহৰণ 10.5)।", 'SO₄²⁻ is large, so the lattice enthalpy stays nearly the same, but the hydration enthalpy falls down the group. Be²⁺ and Mg²⁺ have large hydration enthalpies, so BeSO₄ and MgSO₄ are soluble (Example 10.5).') },
      co3: { m: ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], v: [null, 813, 1200, 1560, 1630], log: false, unit: L("বিয়োজন উষ্ণতা (K)", 'decomposition temperature (K)'), f: function (m) { return m + 'CO₃'; },
        trend: L("তাপীয় সুস্থিৰতা তললৈ বাঢ়ে", 'Thermal stability rises down the group'),
        why: L("সৰু, উচ্চ আধানৰ কেটায়নে CO₃²⁻ক বেছি ধ্ৰুৱিত কৰি অক্সাইড আৰু CO₂লৈ ভাঙি দিয়ে। কেটায়ন ডাঙৰ হ'লে ধ্ৰুৱণ কমে। BeCO₃ অসুস্থিৰ; কেৱল CO₂ৰ পৰিৱেশত থাকে।", 'A small, highly charged cation polarises CO₃²⁻ more and breaks it into the oxide and CO₂. A larger cation polarises less. BeCO₃ is unstable and is kept only under CO₂.') }
    };
    var st = { f: 'oh', i: 0 };
    var svg = s('svg', { viewBox: '0 0 360 220', 'class': 'anim-svg', role: 'img', 'aria-label': L("বৰ্গ 2ৰ লৱণৰ প্ৰৱণতা", 'Trends in group 2 salts') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var sel = k.select(L("যৌগ", 'Compounds'), opts([['oh', L("হাইড্ৰক্সাইড: দ্ৰাব্যতা", 'Hydroxides: solubility')], ['so4', L("ছালফেট: দ্ৰাব্যতা", 'Sulphates: solubility')], ['co3', L("কাৰ্বনেট: তাপীয় সুস্থিৰতা", 'Carbonates: thermal stability')]]), st.f, function (v) { st.f = v; st.i = 0; paint(); });
    var sl = k.slider(L("ধাতু নং", 'Metal no.'), 1, 5, 1, 1, function (v) { st.i = v - 1; paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [sel.el, sl.el])); root.appendChild(out);
    function paint() {
      var d = D[st.f], n = d.m.length;
      if (st.i >= n) st.i = n - 1;
      sl.input.max = n; sl.input.value = st.i + 1; sl.out.textContent = st.i + 1;
      svg.innerHTML = '';
      var top = 30, bot = 180, x0 = 40, w = 300, slot = w / n;
      function yv(v) {
        if (d.log) { var lo = -4, hi = 2; return bot - (Math.log(v) / Math.LN10 - lo) / (hi - lo) * (bot - top); }
        return bot - v / 1800 * (bot - top);
      }
      svg.appendChild(T(s, 6, 14, 11, 'start', d.unit + (d.log ? L(" — লগাৰিদমিক স্কেল", ' — log scale') : ''), 'fill:var(--muted)'));
      if (d.log) [-4, -2, 0, 2].forEach(function (e) {
        var y = yv(Math.pow(10, e));
        svg.appendChild(s('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: 'var(--grid)' }));
        svg.appendChild(T(s, x0 - 4, y + 3, 9, 'end', '10' + ({ '-4': '⁻⁴', '-2': '⁻²', '0': '⁰', '2': '²' })[e], 'fill:var(--muted)'));
      });
      else [400, 800, 1200, 1600].forEach(function (v) {
        var y = yv(v);
        svg.appendChild(s('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: 'var(--grid)' }));
        svg.appendChild(T(s, x0 - 4, y + 3, 9, 'end', String(v), 'fill:var(--muted)'));
      });
      svg.appendChild(s('line', { x1: x0, y1: bot, x2: x0 + w, y2: bot, stroke: 'var(--muted)' }));
      d.m.forEach(function (m, i) {
        var cx = x0 + slot * i + slot / 2, v = d.v[i], sel2 = i === st.i, bw = slot * 0.55;
        if (v === null) {
          svg.appendChild(T(s, cx, bot - 8, 9, 'middle', L("অসুস্থিৰ", 'unstable'), 'fill:var(--accent)', 700));
        } else {
          var y = yv(v);
          var r = s('rect', { x: cx - bw / 2, y: y, width: bw, height: Math.max(1, bot - y), rx: 3, fill: sel2 ? 'var(--accent)' : 'var(--brand)', 'fill-opacity': sel2 ? 0.9 : 0.5, style: 'cursor:pointer' });
          r.addEventListener('click', function () { st.i = i; paint(); });
          svg.appendChild(r);
          svg.appendChild(T(s, cx, y - 4, 10, 'middle', String(v), 'fill:var(--text)', sel2 ? 700 : 400));
        }
        svg.appendChild(T(s, cx, bot + 16, 11, 'middle', d.f(m), 'fill:var(--text)', sel2 ? 700 : 400));
      });
      svg.appendChild(T(s, 354, 212, 10, 'end', d.trend + ' →', 'fill:var(--text)', 700));
      out.innerHTML = '';
      var v0 = d.v[st.i];
      out.appendChild(h('div', { html: '<b>' + d.f(d.m[st.i]) + '</b>: ' + (v0 === null ? L("অসুস্থিৰ", 'unstable') : v0 + ' ' + d.unit) }));
      out.appendChild(h('div', { text: d.trend + '. ' + d.why }));
      out.appendChild(h('div', { text: L("মানবোৰ আনুমানিক (তথ্য-পুথিৰ পৰা); কিতাপত কেৱল প্ৰৱণতাহে দিয়া আছে।", 'Values are approximate (from data tables); the book gives only the trends.') }));
    }
    paint();
  });

  /* ================================================================== 10. lime cycle */
  A.register('lime-cycle', function (root, k) {
    var h = k.h, s = k.s;
    var STEPS = [
      { f: 'CaCO₃', fill: '#e9e4d8', solid: true, eq: '', t: ["চূণশিল (CaCO₃): 100 g লোৱা হ'ল।", 'Limestone (CaCO₃): take 100 g.'], m: '100 g CaCO₃' },
      { f: 'CaO', fill: '#ffffff', solid: true, eq: 'CaCO₃ → CaO + CO₂   (1070–1270 K)', t: ["ঘূৰ্ণীয় ভাতীত উত্তাপ: শুকান চূণ আৰু CO₂। CO₂ আঁতৰাই নিলে বিক্ৰিয়া সম্পূৰ্ণ হয়।", 'Heating in a rotary kiln: quick lime and CO₂. Removing CO₂ drives the reaction to completion.'], m: '56 g CaO + 44 g CO₂' },
      { f: 'Ca(OH)₂', fill: '#f3f3f3', solid: true, eq: 'CaO + H₂O → Ca(OH)₂', t: ["অলপ পানী দিলে চূণৰ টুকুৰা ফাটি গুড়ি হয় আৰু বহুত তাপ ওলায় (শিথিলীকৰণ)।", 'A little water makes the lumps crumble with much heat (slaking).'], m: '56 g CaO + 18 g H₂O → 74 g Ca(OH)₂' },
      { f: L("চূণ পানী", 'lime water'), fill: 'rgba(200,225,255,0.5)', solid: false, eq: L("Ca(OH)₂ (পানীত অলপ দ্ৰৱীভূত)", 'Ca(OH)₂ (slightly soluble in water)'), t: ["অধিক পানী দি ছেকি লোৱা: পৰিষ্কাৰ চূণ পানী।", 'Add more water and filter: clear lime water.'], m: '' },
      { f: 'CaCO₃↓', fill: 'rgba(240,240,240,0.95)', solid: false, eq: 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', t: ["CO₂ চালনা কৰিলে অদ্ৰৱণীয় CaCO₃ হয়; চূণ পানী গাখীৰৰ দৰে বগা হয়।", 'Passing CO₂ forms insoluble CaCO₃; the lime water turns milky.'], m: '' },
      { f: 'Ca(HCO₃)₂', fill: 'rgba(200,225,255,0.5)', solid: false, eq: 'CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂', t: ["অতিৰিক্ত CO₂ত অধঃক্ষেপ দ্ৰৱীভূত হৈ দ্ৰৱণীয় হাইড্ৰ'জেনকাৰ্বনেট হয়; দ্ৰৱ পুনৰ পৰিষ্কাৰ।", 'With excess CO₂ the precipitate dissolves as soluble hydrogencarbonate; the solution is clear again.'], m: '' }
    ];
    var st = { i: 0 };
    var svg = s('svg', { viewBox: '0 0 360 200', 'class': 'anim-svg', role: 'img', 'aria-label': L("চূণৰ চক্ৰ", 'The lime cycle') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var bPrev = k.button(L("আগৰটো", 'Prev'), function () { st.i = Math.max(0, st.i - 1); paint(); });
    var bNext = k.button(L("পিছৰটো", 'Next'), function () { st.i = Math.min(STEPS.length - 1, st.i + 1); paint(); });
    var bReset = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.i = 0; paint(); });
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [bPrev, bNext, bReset])); root.appendChild(out);
    var LAB = [["চূণশিল", 'limestone'], ["শুকান চূণ", 'quick lime'], ["শিথিলিত চূণ", 'slaked lime'], ["চূণ পানী", 'lime water'], ["গাখীৰৰ দৰে", 'milky'], ["পুনৰ পৰিষ্কাৰ", 'clear again']];
    function paint() {
      svg.innerHTML = '';
      var S = STEPS[st.i];
      /* progress track */
      LAB.forEach(function (l, j) {
        var x = 30 + j * 60;
        svg.appendChild(s('circle', { cx: x, cy: 20, r: 7, fill: j <= st.i ? 'var(--brand)' : 'var(--surface-2)', stroke: 'var(--border)' }));
        svg.appendChild(T(s, x, 42, 9, 'middle', L(l[0], l[1]), 'fill:var(--text)', j === st.i ? 700 : 400));
        if (j < LAB.length - 1) svg.appendChild(s('line', { x1: x + 8, y1: 20, x2: x + 52, y2: 20, stroke: 'var(--border)' }));
      });
      if (S.solid) {
        for (var i = 0; i < (st.i === 2 ? 14 : 5); i++) {
          var r = st.i === 2 ? 6 : 14;
          svg.appendChild(s('rect', { x: 120 + (i % 5) * (r * 2 + 4), y: 150 - Math.floor(i / 5) * (r * 2 + 2), width: r * 2, height: r * 2 - 2, rx: st.i === 2 ? 5 : 3, fill: S.fill, stroke: 'var(--muted)' }));
        }
        svg.appendChild(s('line', { x1: 100, y1: 180, x2: 260, y2: 180, stroke: 'var(--text)', 'stroke-width': 2 }));
        if (st.i === 1) for (var f = 0; f < 3; f++) svg.appendChild(s('path', { d: 'M' + (140 + f * 30) + ',195 q6,-12 0,-22 q-6,10 0,22', fill: '#ff8c1a', 'fill-opacity': 0.8 }));
      } else {
        svg.appendChild(s('path', { d: 'M130,70 L130,185 L230,185 L230,70', fill: 'none', stroke: 'var(--text)', 'stroke-width': 2 }));
        svg.appendChild(s('rect', { x: 132, y: 95, width: 96, height: 88, fill: S.fill }));
        if (st.i >= 4) {
          svg.appendChild(s('line', { x1: 175, y1: 55, x2: 175, y2: 170, stroke: 'var(--muted)', 'stroke-width': 3 }));
          svg.appendChild(T(s, 182, 62, 10, 'start', 'CO₂', 'fill:var(--text)', 700));
          for (var b = 0; b < 5; b++) svg.appendChild(s('circle', { cx: 175 + (b % 2 ? 5 : -5), cy: 160 - b * 14, r: 3, fill: 'none', stroke: 'var(--text)' }));
        }
      }
      svg.appendChild(T(s, 300, 120, 14, 'middle', S.f, 'fill:var(--text)', 700));
      out.innerHTML = '';
      out.appendChild(h('div', { text: L(S.t[0], S.t[1]) }));
      if (S.eq) out.appendChild(h('div', { html: '<b>' + S.eq + '</b>' }));
      if (S.m) out.appendChild(h('div', { text: L("ভৰৰ হিচাপ: ", 'Mass balance: ') + S.m }));
    }
    paint();
  });

  /* ================================================================== 11. plaster of Paris and cement */
  A.register('plaster-cement', function (root, k) {
    var h = k.h, s = k.s;
    /* molar masses: CaSO₄ 136.14, H₂O 18.02 g mol⁻¹ */
    var st = { mode: 'pop', T: 300, wet: false, cao: 60, sio2: 22, al2o3: 7, fe2o3: 1.5 };
    var svg = s('svg', { viewBox: '0 0 360 210', 'class': 'anim-svg', role: 'img', 'aria-label': L("জিপছাম উত্তাপ আৰু ছিমেন্টৰ গঠন", 'Heating gypsum and the make-up of cement') });
    var out = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var selM = k.select(L("দেখুৱাওক", 'Show'), opts([['pop', L("জিপছাম উত্তপ্ত কৰা", 'Heating gypsum')], ['cem', L("ছিমেন্টৰ গঠন", 'Cement composition')]]), st.mode, function (v) { st.mode = v; build(); });
    var ctl = h('div', {});
    root.appendChild(svg); root.appendChild(h('div', { 'class': 'row' }, [selM.el])); root.appendChild(ctl); root.appendChild(out);
    function build() {
      ctl.innerHTML = '';
      if (st.mode === 'pop') {
        var sl = k.slider(L("উষ্ণতা (K)", 'Temperature (K)'), 300, 500, 1, st.T, function (v) { st.T = v; st.wet = false; paint(); });
        var bW = k.button(L("পানী দিয়ক", 'Add water'), function () { st.wet = true; paint(); });
        ctl.appendChild(h('div', { 'class': 'row' }, [sl.el, bW]));
      } else {
        var a = k.slider('CaO %', 45, 66, 1, st.cao, function (v) { st.cao = v; paint(); });
        var b = k.slider('SiO₂ %', 15, 30, 0.5, st.sio2, function (v) { st.sio2 = v; paint(); });
        var c = k.slider('Al₂O₃ %', 3, 12, 0.5, st.al2o3, function (v) { st.al2o3 = v; paint(); });
        ctl.appendChild(h('div', { 'class': 'row' }, [a.el, b.el]));
        ctl.appendChild(h('div', { 'class': 'row' }, [c.el]));
      }
      paint();
    }
    function phase() { return st.T < 385 ? 2 : st.T <= 405 ? 0.5 : 0; }
    function paint() {
      svg.innerHTML = '';
      out.innerHTML = '';
      if (st.mode === 'pop') {
        var w = phase();
        if (st.wet && w === 0.5) w = 2;
        var mass = (136.14 + w * 18.02) / (136.14 + 2 * 18.02) * 100;
        var f = w === 2 ? 'CaSO₄·2H₂O' : w === 0.5 ? 'CaSO₄·½H₂O' : 'CaSO₄';
        var name = st.wet && phase() === 0.5 ? L("জিপছাম (স্থিৰীভূত)", 'gypsum (set)') : w === 2 ? L("জিপছাম", 'gypsum') : w === 0.5 ? L("প্লাষ্টাৰ অৱ পেৰিছ", 'plaster of Paris') : L("মৃত দগ্ধ প্লাষ্টাৰ", 'dead burnt plaster');
        /* thermometer */
        svg.appendChild(s('rect', { x: 24, y: 30, width: 14, height: 140, rx: 7, fill: 'none', stroke: 'var(--text)' }));
        var th = (st.T - 300) / 200 * 130;
        svg.appendChild(s('rect', { x: 27, y: 167 - th, width: 8, height: th + 1, rx: 4, fill: 'var(--neg)' }));
        svg.appendChild(T(s, 31, 190, 11, 'middle', st.T + ' K', 'fill:var(--text)', 700));
        var y393 = 167 - (393 - 300) / 200 * 130;
        svg.appendChild(s('line', { x1: 40, y1: y393, x2: 56, y2: y393, stroke: 'var(--accent)' }));
        svg.appendChild(T(s, 58, y393 + 3, 9, 'start', '393 K', 'fill:var(--accent)'));
        /* CaSO4 unit with water molecules */
        svg.appendChild(s('rect', { x: 120, y: 80, width: 70, height: 50, rx: 6, fill: 'var(--brand)', 'fill-opacity': 0.35, stroke: 'var(--brand)' }));
        svg.appendChild(T(s, 155, 110, 13, 'middle', '2 CaSO₄', 'fill:var(--text)', 700));
        var nW = w * 2;  /* per 2 CaSO₄ shown as per-unit: 2, 0.5, 0 → draw 4, 1, 0 half-units */
        for (var i = 0; i < nW; i++) {
          var x = 210 + (i % 2) * 34, y = 82 + Math.floor(i / 2) * 30;
          svg.appendChild(s('circle', { cx: x, cy: y, r: 9, fill: 'var(--electron)', 'fill-opacity': 0.5 }));
          svg.appendChild(T(s, x, y + 3, 8, 'middle', 'H₂O', 'fill:var(--text)'));
        }
        svg.appendChild(T(s, 230, 160, 9, 'middle', L("(প্ৰতি 2 টা CaSO₄ ত পানীৰ অণু)", '(water molecules per 2 CaSO₄)'), 'fill:var(--muted)'));
        svg.appendChild(T(s, 180, 30, 13, 'middle', f, 'fill:var(--text)', 700));
        svg.appendChild(T(s, 180, 48, 11, 'middle', name, 'fill:var(--text)'));
        /* mass bar */
        svg.appendChild(s('rect', { x: 120, y: 182, width: 200, height: 10, fill: 'var(--surface-2)', stroke: 'var(--border)' }));
        svg.appendChild(s('rect', { x: 120, y: 182, width: 2 * mass, height: 10, fill: 'var(--brand)' }));
        svg.appendChild(T(s, 324, 191, 10, 'start', mass.toFixed(1) + '%', 'fill:var(--text)'));
        out.appendChild(h('div', { html: '<b>' + f + '</b> — ' + name + '. ' + L("জিপছামৰ ভৰৰ ", 'Mass left: ') + mass.toFixed(1) + L("% বাকী।", '% of the gypsum.') }));
        var msg;
        if (st.wet && phase() === 0.5) msg = L("পানী দিয়াৰ 5–10 মিনিটৰ ভিতৰত হেমিহাইড্ৰেট পুনৰ জিপছাম হৈ টান হয় (স্থিৰীভৱন)।", 'Within 5–10 minutes of adding water, the hemihydrate turns back into gypsum and hardens (setting).');
        else if (st.wet && phase() === 0) msg = L("মৃত দগ্ধ প্লাষ্টাৰে পানী দিলেও স্থিৰীভূত নহয়।", 'Dead burnt plaster does not set even with water.');
        else if (st.wet) msg = L("জিপছাম ইতিমধ্যে জলযোজিত; একো নহয়।", 'Gypsum is already hydrated; nothing happens.');
        else if (w === 2) msg = L("393 K লৈ উত্তপ্ত কৰা: 2(CaSO₄·2H₂O) → 2(CaSO₄)·H₂O + 3H₂O", 'Heat to 393 K: 2(CaSO₄·2H₂O) → 2(CaSO₄)·H₂O + 3H₂O');
        else if (w === 0.5) msg = L("≈ 393 K: প্লাষ্টাৰ অৱ পেৰিছ। এতিয়া ‘পানী দিয়ক’ টিপি স্থিৰীভৱন চোৱা।", '≈ 393 K: plaster of Paris. Press Add water to see it set.');
        else msg = L("393 Kৰ ওপৰত সকলো স্ফটিক-জল যায়: অনাৰ্দ্ৰ CaSO₄।", 'Above 393 K all the water of crystallisation is lost: anhydrous CaSO₄.');
        out.appendChild(h('div', { text: msg }));
        out.appendChild(h('div', { text: L("উষ্ণতাৰ পৰিসৰ (≈ 385–405 K = হেমিহাইড্ৰেট) ছবিৰ বাবে আনুমানিক।", 'The temperature band (≈ 385–405 K = hemihydrate) is approximate, for the picture.') }));
      } else {
        var rows = [['CaO', st.cao, '50–60'], ['SiO₂', st.sio2, '20–25'], ['Al₂O₃', st.al2o3, '5–10'], ['MgO', 2.5, '2–3'], ['Fe₂O₃', st.fe2o3, '1–2'], ['SO₃', 1.5, '1–2']];
        svg.appendChild(T(s, 10, 16, 11, 'start', L("অক্সাইড % (ধূসৰ = কিতাপৰ পৰিসৰ)", 'Oxide % (grey = range in the book)'), 'fill:var(--muted)'));
        rows.forEach(function (r, i) {
          var y = 28 + i * 20, lo = +r[2].split('–')[0], hi = +r[2].split('–')[1];
          svg.appendChild(T(s, 52, y + 11, 11, 'end', r[0], 'fill:var(--text)', 700));
          svg.appendChild(s('rect', { x: 58 + lo * 3.6, y: y, width: (hi - lo) * 3.6, height: 14, fill: 'var(--muted)', 'fill-opacity': 0.25 }));
          svg.appendChild(s('rect', { x: 58, y: y + 4, width: r[1] * 3.6, height: 6, fill: 'var(--brand)' }));
          svg.appendChild(T(s, 62 + Math.max(r[1], hi) * 3.6, y + 11, 10, 'start', r[1] + '%', 'fill:var(--text)'));
        });
        /* clinker phases */
        var ph = [['Ca₃SiO₅', 51, 'var(--brand)'], ['Ca₂SiO₄', 26, 'var(--accent)'], ['Ca₃Al₂O₆', 11, 'var(--electron)'], [L("অন্য", 'other'), 12, 'var(--muted)']];
        svg.appendChild(T(s, 10, 160, 11, 'start', L("প'ৰ্টলেণ্ড ছিমেন্টৰ মুখ্য যৌগ", 'Main compounds of Portland cement'), 'fill:var(--muted)'));
        var x = 10, n = 0;
        ph.forEach(function (p) {
          svg.appendChild(s('rect', { x: x, y: 166, width: p[1] * 3.4, height: 16, fill: p[2], 'fill-opacity': 0.7 }));
          var ly = (n++ % 2) ? 205 : 194;   /* two rows so narrow parts do not collide */
          svg.appendChild(T(s, x + p[1] * 1.7, ly, 9, 'middle', p[0] + ' ' + p[1] + '%', 'fill:var(--text)'));
          x += p[1] * 3.4;
        });
        var r1 = st.sio2 / st.al2o3, r2 = st.cao / (st.sio2 + st.al2o3 + st.fe2o3);
        var ok1 = r1 >= 2.5 && r1 <= 4, ok2 = Math.abs(r2 - 2) <= 0.15;
        out.appendChild(h('div', { html: 'SiO₂ / Al₂O₃ = <b>' + r1.toFixed(2) + '</b> ' + (ok1 ? L("✓ (2.5–4 ৰ ভিতৰত)", '✓ (within 2.5–4)') : L("✗ (2.5–4 হ'ব লাগে)", '✗ (should be 2.5–4)')) }));
        out.appendChild(h('div', { html: 'CaO / (SiO₂ + Al₂O₃ + Fe₂O₃) = <b>' + r2.toFixed(2) + '</b> ' + (ok2 ? L("✓ (প্ৰায় 2)", '✓ (close to 2)') : L("✗ (প্ৰায় 2 হ'ব লাগে)", '✗ (should be close to 2)')) }));
        out.appendChild(h('div', { text: L("ক্লিংকাৰত 2–3% জিপছাম মিহলাই গুড়ি কৰা হয়; জিপছামে স্থিৰীকৰণ লেহেমীয়া কৰে। (Fe₂O₃ 1.5% ধৰা হৈছে; ±0.15 সহনশীলতা আমাৰ বাছনি।)", 'The clinker is ground with 2–3% gypsum, which slows the setting. (Fe₂O₃ is taken as 1.5%; the ±0.15 tolerance is our choice.)') }));
      }
    }
    build();
  });
})();
