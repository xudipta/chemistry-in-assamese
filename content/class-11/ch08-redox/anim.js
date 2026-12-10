/* Animations for Class 11, Chapter 8: Redox Reactions (ৰেডক্স বিক্ৰিয়া).
   Registered: et-halves, zn-cu-displace, ox-number, fractional-on, redox-classify, halogen-layer,
               on-balance, half-balance, kmno4-titration, daniell-cell, e-series
   Controls are English (app UI); read-outs follow the reader's language: L("assamese", "english"). */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;   /* L(assamese, english): the string for the reader's language */
  var MINUS = '−';
  var SUPD = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  var SUBD = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };

  function txt(s, x, y, size, anchor, style, text, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function opts(list, fn) { return list.map(function (o, i) { return { value: String(i), label: fn(o, i) }; }); }
  function row(h, kids) { return h('div', { 'class': 'row' }, kids); }
  function readout(h) { return h('div', { 'class': 'readout', 'aria-live': 'polite' }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function f2(x) { return (x < 0 ? MINUS : '') + Math.abs(x).toFixed(2); }
  function signed(x, d) {
    var s = Math.abs(x).toFixed(d === undefined ? 2 : d);
    if (parseFloat(s) === 0) return s;
    return (x > 0 ? '+' : MINUS) + s;
  }
  /* an oxidation number, as an integer or a simple fraction: +5, −1, +8/3, −1/2 */
  function on(v) {
    if (Math.abs(v) < 1e-9) return '0';
    var sg = v > 0 ? '+' : MINUS, a = Math.abs(v);
    for (var d = 1; d <= 12; d++) {
      var n = a * d;
      if (Math.abs(n - Math.round(n)) < 1e-9) return sg + (d === 1 ? Math.round(n) : Math.round(n) + '/' + d);
    }
    return sg + a.toFixed(2);
  }
  function sci(x) {   /* 2.5 × 10⁻⁵ */
    var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    if (parseFloat(m.toFixed(1)) >= 10) { e += 1; m /= 10; }
    var sup = String(Math.abs(e)).split('').map(function (ch) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]; }).join('');
    return m.toFixed(1) + ' × 10' + (e < 0 ? '⁻' : '') + sup;
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* ---- formula parsing: atoms and charge of a species such as Cr₂O₇²⁻, [Fe(CN)₆]³⁻, e⁻ ---- */
  function parseSp(f) {
    if (f === 'e⁻') return { atoms: {}, q: -1 };
    f = f.replace(/\((s|l|g|aq)\)/g, '');
    var q = 0, m = f.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/);
    if (m) {
      var n = 0, i;
      for (i = 0; i < m[1].length; i++) n = n * 10 + SUPD[m[1][i]];
      if (!m[1]) n = 1;
      q = m[2] === '⁺' ? n : -n;
      f = f.slice(0, f.length - m[0].length);
    }
    var stack = [{}], p = 0;
    function readSub() {
      var v = 0, got = false;
      while (p < f.length && SUBD[f[p]] !== undefined) { v = v * 10 + SUBD[f[p]]; p++; got = true; }
      return got ? v : 1;
    }
    function add(o, k, n) { o[k] = (o[k] || 0) + n; }
    while (p < f.length) {
      var c = f[p];
      if (/[A-Z]/.test(c)) {
        var sym = c; p++;
        if (p < f.length && /[a-z]/.test(f[p])) { sym += f[p]; p++; }
        add(stack[stack.length - 1], sym, readSub());
      } else if (c === '(' || c === '[') { stack.push({}); p++; }
      else if (c === ')' || c === ']') {
        p++;
        var k = readSub(), g = stack.pop();
        Object.keys(g).forEach(function (e) { add(stack[stack.length - 1], e, g[e] * k); });
      } else p++;
    }
    return { atoms: stack[0], q: q };
  }
  function side(list) {
    var at = {}, q = 0;
    list.forEach(function (t) {
      var r = parseSp(t[1]);
      Object.keys(r.atoms).forEach(function (e) { at[e] = (at[e] || 0) + t[0] * r.atoms[e]; });
      q += t[0] * r.q;
    });
    return { atoms: at, q: q };
  }
  function sideStr(list) {
    return list.map(function (t) { return (t[0] === 1 ? '' : t[0]) + t[1]; }).join(' + ');
  }
  function eqStr(eq) { return sideStr(eq[0]) + ' → ' + sideStr(eq[1]); }
  /* balance check of one equation: {ok, atomsOk, chargeOk, rows:[[el,l,r]], ql, qr} */
  function check(eq) {
    var a = side(eq[0]), b = side(eq[1]), els = {}, rows = [], atomsOk = true;
    Object.keys(a.atoms).concat(Object.keys(b.atoms)).forEach(function (e) { els[e] = 1; });
    Object.keys(els).forEach(function (e) {
      var l = a.atoms[e] || 0, r = b.atoms[e] || 0;
      if (l !== r) atomsOk = false;
      rows.push([e, l, r]);
    });
    return { ok: atomsOk && a.q === b.q, atomsOk: atomsOk, chargeOk: a.q === b.q, rows: rows, ql: a.q, qr: b.q };
  }
  function qStr(q) { return q === 0 ? '0' : (q > 0 ? '+' : MINUS) + Math.abs(q); }
  function checkHTML(eq) {
    var c = check(eq), cells = c.rows.map(function (r) {
      var good = r[1] === r[2];
      return '<span style="color:var(--' + (good ? 'ok' : 'bad') + ')">' + r[0] + ' ' + r[1] + '|' + r[2] + '</span>';
    });
    cells.push('<span style="color:var(--' + (c.chargeOk ? 'ok' : 'bad') + ')">' + L("আধান", "charge") + ' ' + qStr(c.ql) + '|' + qStr(c.qr) + '</span>');
    return '<small>' + (c.ok ? '✓ ' : '✗ ') + cells.join(' · ') + '</small>';
  }

  /* ================================================================== 1. electron transfer: Na + non-metal */
  A.register('et-halves', function (root, k) {
    var h = k.h, s = k.s, W = 360, HT = 220, SC = 0.13;
    var R = [
      { eq: '2Na + Cl₂ → 2Na⁺Cl⁻', x: 'Cl', ion: 'Cl⁻', nAcc: 2, eEach: 1, rA: 99, rI: 181, bond: true,
        ox: '2Na → 2Na⁺ + 2e⁻', red: 'Cl₂ + 2e⁻ → 2Cl⁻', nm: ["ক্ল'ৰিন", 'chlorine'] },
      { eq: '2Na + ½O₂ → (Na⁺)₂O²⁻', x: 'O', ion: 'O²⁻', nAcc: 1, eEach: 2, rA: 66, rI: 140, bond: false,
        ox: '2Na → 2Na⁺ + 2e⁻', red: '½O₂ + 2e⁻ → O²⁻', nm: ['অক্সিজেন', 'oxygen'] },
      { eq: '2Na + S → (Na⁺)₂S²⁻', x: 'S', ion: 'S²⁻', nAcc: 1, eEach: 2, rA: 104, rI: 184, bond: false,
        ox: '2Na → 2Na⁺ + 2e⁻', red: 'S + 2e⁻ → S²⁻', nm: ['ছালফাৰ', 'sulphur'] },
      { eq: '2Na + H₂ → 2Na⁺H⁻', x: 'H', ion: 'H⁻', nAcc: 2, eEach: 1, rA: 37, rI: 140, bond: true,
        ox: '2Na → 2Na⁺ + 2e⁻', red: 'H₂ + 2e⁻ → 2H⁻', nm: ["হাইড্ৰ'জেন", 'hydrogen'] }
    ];
    var st = { r: 0, p: 0, playing: false };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L("ছ'ডিয়ামৰ পৰা অধাতুলৈ ইলেকট্ৰন স্থানান্তৰ", 'Electron transfer from sodium to a non-metal') });
    root.appendChild(svg);
    var info = readout(h);
    var sel = k.select(L("বিক্ৰিয়া", 'Reaction'), opts(R, function (o) { return o.eq; }), 0, function (v) { st.r = +v; st.p = 0; st.playing = false; lp.stop(); draw(); });
    var play = k.button(L("চলাওক", 'Play'), function () {
      if (st.p >= 1) st.p = 0;
      if (k.reduceMotion) { st.p = 1; draw(); return; }
      st.playing = true; lp.start();
    }, 'primary');
    var reset = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.p = 0; st.playing = false; lp.stop(); draw(); });
    root.appendChild(row(h, [sel.el, play, reset]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) {
      st.p = Math.min(1, st.p + dt / 1.8);
      if (st.p >= 1) { st.playing = false; lp.stop(); }
      draw();
    });
    function lerp(a, b, t) { return a + (b - a) * t; }
    function draw() {
      var r = R[st.r], p = st.p, grow = clamp((p - 0.55) / 0.45, 0, 1);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var na = [{ x: 80, y: 65 }, { x: 80, y: 155 }];
      var acc = r.nAcc === 2 ? [{ x: 270, y: lerp(r.bond ? 92 : 65, 65, grow) }, { x: 270, y: lerp(r.bond ? 128 : 155, 155, grow) }] : [{ x: 270, y: 110 }];
      var rNa = lerp(186, 102, grow) * SC, rX = lerp(r.rA, r.rI, grow) * SC;
      if (r.bond && grow < 1) svg.appendChild(s('line', { x1: acc[0].x, y1: acc[0].y, x2: acc[1].x, y2: acc[1].y, stroke: 'var(--muted)', 'stroke-width': 3 * (1 - grow) }));
      na.forEach(function (a) {
        svg.appendChild(s('circle', { cx: a.x, cy: a.y, r: rNa, fill: 'var(--electron)', 'fill-opacity': 0.25, stroke: 'var(--electron)', 'stroke-width': 2 }));
        svg.appendChild(txt(s, a.x, a.y + 5, 14, 'middle', 'fill:var(--text)', p >= 1 ? 'Na⁺' : 'Na', 700));
      });
      acc.forEach(function (a) {
        svg.appendChild(s('circle', { cx: a.x, cy: a.y, r: Math.max(rX, 9), fill: 'var(--neg)', 'fill-opacity': 0.22, stroke: 'var(--neg)', 'stroke-width': 2 }));
        svg.appendChild(txt(s, a.x, a.y + 5, 14, 'middle', 'fill:var(--text)', p >= 1 ? r.ion : r.x, 700));
      });
      /* the two electrons: one from each Na */
      if (p > 0 && p < 1) {
        var t = clamp(p / 0.85, 0, 1);
        na.forEach(function (a, i) {
          var tgt = acc[r.nAcc === 2 ? i : 0];
          var x0 = a.x + rNa, y0 = a.y, x1 = tgt.x - rX, y1 = tgt.y + (r.nAcc === 1 ? (i ? 8 : -8) : 0);
          var cx = (x0 + x1) / 2, cy = (i ? 200 : 20);
          var u = 1 - t, ex = u * u * x0 + 2 * u * t * cx + t * t * x1, ey = u * u * y0 + 2 * u * t * cy + t * t * y1;
          svg.appendChild(s('path', { d: 'M' + x0 + ' ' + y0 + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1, fill: 'none', stroke: 'var(--grid)', 'stroke-dasharray': '4 4' }));
          svg.appendChild(s('circle', { cx: ex, cy: ey, r: 6, fill: 'var(--electron)' }));
          svg.appendChild(txt(s, ex, ey - 9, 11, 'middle', 'fill:var(--electron)', 'e⁻', 700));
        });
      }
      svg.appendChild(txt(s, 80, 212, 12, 'middle', 'fill:var(--muted)', p >= 1 ? L('জাৰিত (বিজাৰক)', 'oxidised (reductant)') : L("ছ'ডিয়াম", 'sodium')));
      svg.appendChild(txt(s, 270, 212, 12, 'middle', 'fill:var(--muted)', p >= 1 ? L('বিজাৰিত (জাৰক)', 'reduced (oxidant)') : L(r.nm[0], r.nm[1])));
      text();
    }
    function text() {
      var r = R[st.r];
      if (st.p <= 0) info.innerHTML = '<b>' + r.eq + '</b><br>' + L('চলাওক টিপক: প্ৰতিটো Na পৰমাণুৱে এটা ইলেকট্ৰন এৰিব।', 'Press Play: each Na atom will give up one electron.');
      else if (st.p < 1) info.innerHTML = '<b>' + r.eq + '</b><br>' + L('ইলেকট্ৰন স্থানান্তৰ হৈ আছে…', 'Electrons are being transferred…');
      else info.innerHTML = '<b>' + r.eq + '</b><br>' +
        L('জাৰণ অৰ্ধ বিক্ৰিয়া: ', 'Oxidation half reaction: ') + r.ox + '<br>' +
        L('বিজাৰণ অৰ্ধ বিক্ৰিয়া: ', 'Reduction half reaction: ') + r.red + '<br>' +
        L("Na য়ে ইলেকট্ৰন হেৰুৱাই জাৰিত হ'ল (বিজাৰক); " + r.nm[0] + " ইলেকট্ৰন গ্ৰহণ কৰি বিজাৰিত হ'ল (জাৰক)। Na⁺ আয়ন Na পৰমাণুতকৈ সৰু, ঋণাত্মক আয়ন পৰমাণুতকৈ ডাঙৰ।",
          'Na lost electrons and was oxidised (reductant); ' + r.nm[1] + ' gained electrons and was reduced (oxidant). Na⁺ is smaller than the Na atom; the negative ion is larger than its atom.');
    }
    draw();
  });

  /* ================================================================== 2. metal rod in a solution of another metal's ions */
  A.register('zn-cu-displace', function (root, k) {
    var h = k.h, s = k.s, W = 380, HT = 240, C0 = 0.10, TAU = 12, TMAX = 60;
    /* nu: moles of product ion per mole of reaction; ionUsed per mole of reaction. E° (V) from Table 8.1, except Co²⁺/Co (−0.28 V). */
    var SYS = [
      { lab: 'Zn | Cu²⁺', eq: 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)', rod: '#8d949c', dep: '#b8642e', ion: 'Cu²⁺', prod: 'Zn²⁺', use: 1,
        ionCol: '#1c7ed6', prodCol: null, Ec: 0.34, Ea: -0.76, n: 2, anode: 'Zn', saltNote: ['কপাৰ নাইট্ৰেট', 'copper nitrate'] },
      { lab: 'Cu | Ag⁺', eq: 'Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)', rod: '#b8642e', dep: '#c9ccd1', ion: 'Ag⁺', prod: 'Cu²⁺', use: 2,
        ionCol: null, prodCol: '#1c7ed6', Ec: 0.80, Ea: 0.34, n: 2, anode: 'Cu', saltNote: ['ছিলভাৰ নাইট্ৰেট', 'silver nitrate'] },
      { lab: 'Cu | Zn²⁺', eq: 'Cu(s) + Zn²⁺(aq) → ✗', rod: '#b8642e', dep: '#8d949c', ion: 'Zn²⁺', prod: 'Cu²⁺', use: 1,
        ionCol: null, prodCol: '#1c7ed6', Ec: -0.76, Ea: 0.34, n: 2, anode: 'Cu', saltNote: ['জিংক ছালফেট', 'zinc sulphate'] },
      { lab: 'Co | Ni²⁺', eq: 'Co(s) + Ni²⁺(aq) ⇌ Co²⁺(aq) + Ni(s)', rod: '#5c6f8a', dep: '#a7a9a3', ion: 'Ni²⁺', prod: 'Co²⁺', use: 1,
        ionCol: '#2f9e44', prodCol: '#e64980', Ec: -0.25, Ea: -0.28, n: 2, anode: 'Co', saltNote: ['নিকেল ছালফেট', 'nickel sulphate'] }
    ];
    var st = { i: 0, t: 0, playing: false };
    function eqm(sy) {   /* extent at equilibrium (mol L⁻¹ of product ion), from K = 10^(nE°/0.0592) */
      var E = sy.Ec - sy.Ea, lgK = sy.n * E / 0.0592;
      if (lgK > 6) return C0 / sy.use;
      if (lgK < -6) return 0;
      var K = Math.pow(10, lgK);
      if (sy.use === 1) return C0 * K / (1 + K);
      var lo = 0, hi = C0 / 2;   /* K = x / (C0 − 2x)² */
      for (var j = 0; j < 80; j++) { var m = (lo + hi) / 2; if (m / Math.pow(C0 - 2 * m, 2) < K) lo = m; else hi = m; }
      return lo;
    }
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L('আয়নৰ দ্ৰৱত ধাতুৰ দণ্ড', 'Metal rod in a solution of ions') });
    root.appendChild(svg);
    var info = readout(h);
    var sel = k.select(L("যোৰ", 'Pair'), opts(SYS, function (o) { return o.lab; }), 0, function (v) { st.i = +v; st.t = 0; sl.input.value = 0; sl.out.textContent = '0'; draw(); });
    var sl = k.slider(L("সময় (মিনিট)", 'Time (min)'), 0, TMAX, 1, 0, function (v) { st.t = v; draw(); });
    var playBtn = k.button(L("চলাওক", 'Play'), function () {
      if (st.playing) { st.playing = false; lp.stop(); playBtn.textContent = L("চলাওক", 'Play'); return; }
      if (st.t >= TMAX) st.t = 0;
      if (k.reduceMotion) { st.t = TMAX; sync(); draw(); return; }
      st.playing = true; playBtn.textContent = L("বিৰতি", 'Pause'); lp.start();
    }, 'primary');
    var rs = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.t = 0; st.playing = false; lp.stop(); playBtn.textContent = L("চলাওক", 'Play'); sync(); draw(); });
    root.appendChild(row(h, [sel.el, playBtn, rs]));
    root.appendChild(row(h, [sl.el]));
    root.appendChild(info);
    function sync() { sl.input.value = Math.round(st.t); sl.out.textContent = String(Math.round(st.t)); }
    var lp = k.loop(root, function (dt) {
      st.t = Math.min(TMAX, st.t + dt * 6);
      if (st.t >= TMAX) { st.playing = false; lp.stop(); playBtn.textContent = L("চলাওক", 'Play'); }
      sync(); draw();
    });
    function draw() {
      var sy = SYS[st.i], xe = eqm(sy), x = xe * (1 - Math.exp(-st.t / TAU));
      var cIon = C0 - sy.use * x, cProd = x;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      /* beaker */
      var bx = 30, by = 50, bw = 170, bh = 170;
      svg.appendChild(s('rect', { x: bx, y: by + 30, width: bw, height: bh - 30, fill: '#a5d8ff', 'fill-opacity': 0.12 }));
      if (sy.ionCol) svg.appendChild(s('rect', { x: bx, y: by + 30, width: bw, height: bh - 30, fill: sy.ionCol, 'fill-opacity': 0.55 * cIon / C0 }));
      if (sy.prodCol) svg.appendChild(s('rect', { x: bx, y: by + 30, width: bw, height: bh - 30, fill: sy.prodCol, 'fill-opacity': 0.55 * cProd / C0 }));
      svg.appendChild(s('path', { d: 'M' + bx + ' ' + by + ' V' + (by + bh) + ' H' + (bx + bw) + ' V' + by, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2.5 }));
      /* rod and its coat */
      var coat = sy.use * x / C0;   /* fraction of the metal ion deposited */
      svg.appendChild(s('rect', { x: 100, y: 20, width: 26, height: 185, fill: sy.rod, rx: 3 }));
      if (coat > 0.005) svg.appendChild(s('rect', { x: 100 - 4 * coat, y: by + 30, width: 26 + 8 * coat, height: 155 - (by + 30) + 50, fill: sy.dep, 'fill-opacity': clamp(0.25 + coat, 0, 1), rx: 3 }));
      svg.appendChild(txt(s, 113, 14, 12, 'middle', 'fill:var(--text)', sy.anode, 700));
      /* concentration bars */
      var gx = 240, gy = 40, gh = 150, bwid = 40;
      [[sy.ion, cIon, sy.ionCol || 'var(--muted)'], [sy.prod, cProd, sy.prodCol || 'var(--muted)']].forEach(function (b, j) {
        var hh = gh * b[1] / C0, xx = gx + j * 70;
        svg.appendChild(s('rect', { x: xx, y: gy, width: bwid, height: gh, fill: 'none', stroke: 'var(--grid)' }));
        svg.appendChild(s('rect', { x: xx, y: gy + gh - hh, width: bwid, height: hh, fill: b[2], 'fill-opacity': 0.75 }));
        svg.appendChild(txt(s, xx + bwid / 2, gy + gh + 16, 13, 'middle', 'fill:var(--text)', b[0], 700));
        svg.appendChild(txt(s, xx + bwid / 2, gy + gh + 32, 11, 'middle', 'fill:var(--muted)', b[1].toFixed(3) + ' M'));
      });
      svg.appendChild(txt(s, 305, 28, 11, 'middle', 'fill:var(--muted)', L('গাঢ়তা', 'concentration')));
      svg.appendChild(txt(s, 115, 238, 12, 'middle', 'fill:var(--muted)', 't = ' + Math.round(st.t) + ' min'));
      var E = sy.Ec - sy.Ea, msg;
      if (E > 0.2) msg = L('বিক্ৰিয়া প্ৰায় সম্পূৰ্ণ হয়: ' + sy.anode + ' জাৰিত, ' + sy.ion + ' বিজাৰিত।', 'The reaction goes almost to completion: ' + sy.anode + ' is oxidised and ' + sy.ion + ' is reduced.');
      else if (E < -0.2) msg = L('কোনো বিক্ৰিয়া নহয় — ' + sy.anode + ' ৰ ইলেকট্ৰন ত্যাগৰ ক্ষমতা কম।', 'No reaction — ' + sy.anode + ' has the weaker tendency to give up electrons.');
      else msg = L("সাম্যত দুয়োবিধ আয়ন থাকে; কোনো ফালেই সাম্য বিশেষভাৱে হেলি নপৰে (K ≈ 10)। E°(Co²⁺/Co) = −0.28 V তালিকা 8.1 ত নাই, প্ৰমাণ মান ব্যৱহাৰ কৰা হৈছে।", 'Both ions remain at equilibrium; neither side is strongly favoured (K ≈ 10). E°(Co²⁺/Co) = −0.28 V is not in Table 8.1; the standard value is used.');
      info.innerHTML = '<b>' + sy.eq + '</b> · ' + L(sy.saltNote[0] + 'ৰ দ্ৰৱ', sy.saltNote[1] + ' solution') + '<br>' +
        '[' + sy.ion + '] = ' + cIon.toFixed(3) + ' mol L⁻¹, [' + sy.prod + '] = ' + cProd.toFixed(3) + ' mol L⁻¹ · ' +
        L('স্থানান্তৰিত ইলেকট্ৰন: ', 'electrons transferred: ') + (2 * cProd * 100).toFixed(2) + ' mmol ' + L('(100 mL ত)', '(in 100 mL)') + '<br>' +
        'E° = ' + f2(sy.Ec) + ' − (' + f2(sy.Ea) + ') = ' + f2(E) + ' V. ' + msg;
    }
    draw();
  });

  /* ================================================================== 3. oxidation number calculator */
  A.register('ox-number', function (root, k) {
    var h = k.h;
    var RULE = {
      alk: L('ক্ষাৰ ধাতু, সদায় +1', 'alkali metal, always +1'),
      ae: L('ক্ষাৰমৃত্তিকা ধাতু, +2', 'alkaline earth metal, +2'),
      al: L('Al, যৌগত +3', 'Al, +3 in compounds'),
      o: L('অক্সিজেন, সাধাৰণতে −2', 'oxygen, usually −2'),
      h: L("হাইড্ৰ'জেন, সাধাৰণতে +1", 'hydrogen, usually +1'),
      hyd: L("হাইড্ৰাইডত হাইড্ৰ'জেন −1", 'hydrogen in a hydride, −1'),
      f: L('ফ্লুৰিন, সদায় −1', 'fluorine, always −1'),
      cl: L("হেলাইড হিচাপে ক্ল'ৰিন, −1", 'chlorine as halide, −1')
    };
    /* f: formula, t: target element, n: number of target atoms, parts: [el, count, ON, rule], q: charge */
    var SP = [
      { f: 'NaH₂PO₄', t: 'P', n: 1, parts: [['Na', 1, 1, 'alk'], ['H', 2, 1, 'h'], ['O', 4, -2, 'o']], q: 0 },
      { f: 'NaHSO₄', t: 'S', n: 1, parts: [['Na', 1, 1, 'alk'], ['H', 1, 1, 'h'], ['O', 4, -2, 'o']], q: 0 },
      { f: 'H₄P₂O₇', t: 'P', n: 2, parts: [['H', 4, 1, 'h'], ['O', 7, -2, 'o']], q: 0 },
      { f: 'K₂MnO₄', t: 'Mn', n: 1, parts: [['K', 2, 1, 'alk'], ['O', 4, -2, 'o']], q: 0, stock: 'K₂Mn(VI)O₄' },
      { f: 'KMnO₄', t: 'Mn', n: 1, parts: [['K', 1, 1, 'alk'], ['O', 4, -2, 'o']], q: 0, stock: 'KMn(VII)O₄' },
      { f: 'CaO₂', t: 'O', n: 2, parts: [['Ca', 1, 2, 'ae']], q: 0, note: L('CaO₂ এটা পেৰক্সাইড (O₂²⁻): ইয়াত O −1।', 'CaO₂ is a peroxide (O₂²⁻): here O is −1.') },
      { f: 'KO₂', t: 'O', n: 2, parts: [['K', 1, 1, 'alk']], q: 0, note: L('KO₂ এটা চুপাৰঅক্সাইড (O₂⁻): ইয়াত O −½।', 'KO₂ is a superoxide (O₂⁻): here O is −½.') },
      { f: 'OF₂', t: 'O', n: 1, parts: [['F', 2, -1, 'f']], q: 0, note: L('ফ্লুৰিনৰ লগত অক্সিজেন ধনাত্মক।', 'Oxygen is positive when joined to fluorine.') },
      { f: 'NaBH₄', t: 'B', n: 1, parts: [['Na', 1, 1, 'alk'], ['H', 4, -1, 'hyd']], q: 0, note: L("BH₄⁻ ত H, B তকৈ বেছি বিদ্যুৎঋণাত্মক, সেয়ে H −1 (হাইড্ৰাইড)।", 'In BH₄⁻, H is more electronegative than B, so H is −1 (hydride).') },
      { f: 'H₂S₂O₇', t: 'S', n: 2, parts: [['H', 2, 1, 'h'], ['O', 7, -2, 'o']], q: 0 },
      { f: 'KAl(SO₄)₂·12H₂O', t: 'S', n: 2, parts: [['K', 1, 1, 'alk'], ['Al', 1, 3, 'al'], ['O', 8, -2, 'o']], q: 0, note: L('স্ফটিক জলৰ (12H₂O) মুঠ জাৰণ সংখ্যা শূন্য, সেয়ে বাদ দিয়া হৈছে।', 'The water of crystallisation (12H₂O) adds up to zero, so it is left out.') },
      { f: 'H₂SO₅', t: 'S', n: 1, real: 6, parts: [['H', 2, 1, 'h'], ['O', 5, -2, 'o']], q: 0, note: L('সাৱধান: +8 অসম্ভৱ (S ৰ সৰ্বোচ্চ +6)। H₂SO₅ ত এটা O–O (পেৰক্সাইড) বান্ধনি আছে: দুটা O −1, বাকী তিনিটা −2 → 2 + x − 6 − 2 = 0, x = +6।', 'Careful: +8 is impossible (the maximum for S is +6). H₂SO₅ has an O–O (peroxide) link: two O are −1 and three are −2 → 2 + x − 6 − 2 = 0, x = +6.') },
      { f: 'KI₃', t: 'I', n: 3, parts: [['K', 1, 1, 'alk']], q: 0, note: L('গড় মান। KI₃ = KI + I₂: এটা I −1, দুটা 0।', 'An average. KI₃ = KI + I₂: one I is −1 and two are 0.') },
      { f: 'H₂S₄O₆', t: 'S', n: 4, parts: [['H', 2, 1, 'h'], ['O', 6, -2, 'o']], q: 0, note: L('গড় মান: প্ৰান্তৰ দুটা S +5, মাজৰ দুটা 0।', 'An average: the two end S atoms are +5 and the two middle ones 0.') },
      { f: 'Fe₃O₄', t: 'Fe', n: 3, parts: [['O', 4, -2, 'o']], q: 0, note: L('গড় মান: Fe₃O₄ = FeO·Fe₂O₃, এটা Fe +2 আৰু দুটা +3।', 'An average: Fe₃O₄ = FeO·Fe₂O₃, one Fe is +2 and two are +3.') },
      { f: 'CH₃CH₂OH', t: 'C', n: 2, parts: [['H', 6, 1, 'h'], ['O', 1, -2, 'o']], q: 0, note: L('গড় মান: CH₃ ৰ C −3, CH₂OH ৰ C −1।', 'An average: the CH₃ carbon is −3 and the CH₂OH carbon −1.') },
      { f: 'CH₃COOH', t: 'C', n: 2, parts: [['H', 4, 1, 'h'], ['O', 2, -2, 'o']], q: 0, note: L('গড় মান: CH₃ ৰ C −3, COOH ৰ C +3।', 'An average: the CH₃ carbon is −3 and the COOH carbon +3.') },
      { f: 'Cr₂O₇²⁻', t: 'Cr', n: 2, parts: [['O', 7, -2, 'o']], q: -2 },
      { f: 'MnO₄⁻', t: 'Mn', n: 1, parts: [['O', 4, -2, 'o']], q: -1 },
      { f: 'NO₃⁻', t: 'N', n: 1, parts: [['O', 3, -2, 'o']], q: -1 },
      { f: 'CO₃²⁻', t: 'C', n: 1, parts: [['O', 3, -2, 'o']], q: -2 },
      { f: 'NH₄⁺', t: 'N', n: 1, parts: [['H', 4, 1, 'h']], q: 1 },
      { f: 'HAuCl₄', t: 'Au', n: 1, parts: [['H', 1, 1, 'h'], ['Cl', 4, -1, 'cl']], q: 0, stock: 'HAu(III)Cl₄' },
      { f: 'Fe₂O₃', t: 'Fe', n: 2, parts: [['O', 3, -2, 'o']], q: 0, stock: 'Fe₂(III)O₃' },
      { f: 'Tl₂O', t: 'Tl', n: 2, parts: [['O', 1, -2, 'o']], q: 0, stock: 'Tl₂(I)O' }
    ];
    var box = h('div', { 'class': 'anim-stage', style: 'padding:6px 2px' });
    var big = h('div', { style: 'font-size:1.7rem;font-weight:700;text-align:center;margin:6px 0' });
    var steps = h('div', { style: 'font-variant-numeric:tabular-nums;line-height:1.7' });
    var bar = k.s('svg', { viewBox: '0 0 340 44', 'class': 'anim-svg', role: 'img', 'aria-label': L('জাৰণ সংখ্যাৰ স্কেল', 'Oxidation number scale') });
    box.appendChild(big); box.appendChild(steps); box.appendChild(bar);
    root.appendChild(box);
    var info = readout(h);
    var cur = 0, shown = 0;
    var sel = k.select(L("প্ৰজাতি", 'Species'), opts(SP, function (o) { return o.f; }), 0, function (v) { cur = +v; shown = 0; draw(); });
    var nxt = k.button(L("পিছৰ খাপ", 'Next step'), function () { shown = Math.min(shown + 1, 3); draw(); }, 'primary');
    var all = k.button(L("সকলো দেখুৱাওক", 'Show all'), function () { shown = 3; draw(); });
    root.appendChild(row(h, [sel.el, nxt, all]));
    root.appendChild(info);
    function draw() {
      var sp = SP[cur], known = 0;
      sp.parts.forEach(function (p) { known += p[1] * p[2]; });
      var x = (sp.q - known) / sp.n;
      big.innerHTML = esc(sp.f).replace(sp.t, '<span style="color:var(--accent)">' + sp.t + '</span>');
      var lines = [];
      lines.push('1. ' + L('জনা পৰমাণু:', 'Known atoms:'));
      sp.parts.forEach(function (p) {
        lines.push('&nbsp;&nbsp;' + p[0] + ' × ' + p[1] + ' : ' + p[1] + ' × (' + on(p[2]) + ') = ' + on(p[1] * p[2]) + ' <small style="color:var(--muted)">(' + RULE[p[3]] + ')</small>');
      });
      if (shown >= 1) {
        var terms = sp.parts.map(function (p) { return (p[1] === 1 ? '' : p[1]) + '(' + on(p[2]) + ')'; });
        terms.push((sp.n === 1 ? '' : sp.n) + 'x');
        lines.push(L('2. যোগফল = আধান (', '2. Sum = charge (') + (sp.q === 0 ? L('নিৰপেক্ষ', 'neutral') : L('আয়ন', 'ion')) + '): ' + terms.join(' + ') + ' = ' + qStr(sp.q));
      }
      if (shown >= 2) {
        lines.push('3. ' + (sp.n === 1 ? '' : sp.n) + 'x = ' + qStr(sp.q) + ' − (' + on(known) + ') = ' + on(sp.q - known) + (sp.n === 1 ? '' : ' ⇒ x = ' + on(sp.q - known) + ' / ' + sp.n));
      }
      var value = sp.real !== undefined ? sp.real : x;   /* peroxide link: the formula-only sum is wrong */
      if (shown >= 3) {
        if (sp.real !== undefined) { lines.push(L('সূত্ৰৰ পৰা ', 'The formula alone gives ') + on(x) + L(' পোৱা যায়, কিন্তু গঠন চাব লাগিব।', ', but the structure must be checked.')); x = value; }
        lines.push('<b>' + L('ফল: ', 'Result: ') + sp.t + ' = ' + on(x) + (Math.abs(x - Math.round(x)) > 1e-9 ? ' (≈ ' + x.toFixed(2) + ')' : '') + '</b>' + (sp.stock ? ' · ' + L('ষ্টক সংকেত: ', 'Stock notation: ') + sp.stock : ''));
      }
      steps.innerHTML = lines.join('<br>');
      /* scale −4 … +8 */
      var s = k.s;
      while (bar.firstChild) bar.removeChild(bar.firstChild);
      function X(v) { return 20 + (v + 4) * 25; }
      bar.appendChild(s('line', { x1: X(-4), y1: 22, x2: X(8), y2: 22, stroke: 'var(--muted)', 'stroke-width': 1.5 }));
      for (var v = -4; v <= 8; v++) {
        bar.appendChild(s('line', { x1: X(v), y1: 18, x2: X(v), y2: 26, stroke: 'var(--muted)' }));
        bar.appendChild(txt(s, X(v), 40, 10, 'middle', 'fill:var(--muted)', on(v)));
      }
      if (shown >= 3) {
        bar.appendChild(s('circle', { cx: X(clamp(x, -4, 8)), cy: 22, r: 7, fill: 'var(--accent)' }));
        bar.appendChild(txt(s, X(clamp(x, -4, 8)), 11, 11, 'middle', 'fill:var(--accent)', sp.t + ' ' + on(x), 700));
      }
      info.innerHTML = shown >= 3 && sp.note ? sp.note : (shown < 3 ? L('পিছৰ খাপ টিপি পৰৱৰ্তী পৰ্যায় চাওক।', 'Press Next step to see the next step.') : L('নিয়ম: নিৰপেক্ষ যৌগত যোগফল 0, আয়নত যোগফল = আধান।', 'Rule: the sum is 0 for a neutral compound and equals the charge for an ion.'));
    }
    draw();
  });

  /* ================================================================== 4. fractional oxidation numbers from structures */
  A.register('fractional-on', function (root, k) {
    var h = k.h, s = k.s, W = 340, HT = 210;
    var M = [
      { f: 'C₃O₂', el: 'C', nm: ['কাৰ্বন ছাবঅক্সাইড', 'carbon suboxide'],
        at: [['O', 30, 110, -2], ['C', 100, 110, 2], ['C', 170, 110, 0], ['C', 240, 110, 2], ['O', 310, 110, -2]],
        b: [[0, 1, 2], [1, 2, 2], [2, 3, 2], [3, 4, 2]] },
      { f: 'Br₃O₈', el: 'Br', nm: ["ট্ৰাইব্ৰ'ম'অক্টাঅক্সাইড", 'tribromine octoxide'],
        at: [['Br', 90, 110, 6], ['Br', 170, 110, 4], ['Br', 250, 110, 6], ['O', 90, 45, -2], ['O', 90, 175, -2], ['O', 30, 110, -2],
             ['O', 170, 45, -2], ['O', 170, 175, -2], ['O', 250, 45, -2], ['O', 250, 175, -2], ['O', 310, 110, -2]],
        b: [[0, 1, 1], [1, 2, 1], [0, 3, 2], [0, 4, 2], [0, 5, 2], [1, 6, 2], [1, 7, 2], [2, 8, 2], [2, 9, 2], [2, 10, 2]] },
      { f: 'S₄O₆²⁻', el: 'S', nm: ["টেট্ৰাথায়'নেট আয়ন", 'tetrathionate ion'], q: -2,
        at: [['S', 70, 110, 5], ['S', 135, 110, 0], ['S', 200, 110, 0], ['S', 265, 110, 5], ['O', 70, 45, -2], ['O', 70, 175, -2], ['O', 18, 110, -2],
             ['O', 265, 45, -2], ['O', 265, 175, -2], ['O', 320, 110, -2]],
        b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 2], [0, 5, 2], [0, 6, 1], [3, 7, 2], [3, 8, 2], [3, 9, 1]] }
    ];
    var st = { i: 0, avg: false };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L('অণুৰ গঠন আৰু জাৰণ সংখ্যা', 'Structure and oxidation numbers') });
    root.appendChild(svg);
    var info = readout(h);
    var sel = k.select(L("অণু", 'Molecule'), opts(M, function (o) { return o.f; }), 0, function (v) { st.i = +v; draw(); });
    var tg = k.button(L("গড় দেখুৱাওক", 'Show average'), function () { st.avg = !st.avg; tg.textContent = st.avg ? L("প্ৰতিটো পৰমাণু দেখুৱাওক", 'Show each atom') : L("গড় দেখুৱাওক", 'Show average'); draw(); });
    root.appendChild(row(h, [sel.el, tg]));
    root.appendChild(info);
    function draw() {
      var m = M[st.i];
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      m.b.forEach(function (b) {
        var a = m.at[b[0]], c = m.at[b[1]], dx = c[1] - a[1], dy = c[2] - a[2], ln = Math.sqrt(dx * dx + dy * dy), nx = -dy / ln * 3, ny = dx / ln * 3;
        var sh = 14 / ln, x1 = a[1] + dx * sh, y1 = a[2] + dy * sh, x2 = c[1] - dx * sh, y2 = c[2] - dy * sh;
        if (b[2] === 2) {
          svg.appendChild(s('line', { x1: x1 + nx, y1: y1 + ny, x2: x2 + nx, y2: y2 + ny, stroke: 'var(--muted)', 'stroke-width': 1.6 }));
          svg.appendChild(s('line', { x1: x1 - nx, y1: y1 - ny, x2: x2 - nx, y2: y2 - ny, stroke: 'var(--muted)', 'stroke-width': 1.6 }));
        } else svg.appendChild(s('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: 'var(--muted)', 'stroke-width': 1.6 }));
      });
      var sum = 0, n = 0;
      m.at.forEach(function (a) {
        var key = a[0] === m.el;
        if (key) { sum += a[3]; n++; }
        if (key) svg.appendChild(s('circle', { cx: a[1], cy: a[2], r: 15, fill: 'var(--accent)', 'fill-opacity': 0.18 }));
        svg.appendChild(txt(s, a[1], a[2] + 5, 15, 'middle', 'fill:var(--text)', a[0], 700));
        if (!st.avg) svg.appendChild(txt(s, a[1] + 12, a[2] - 13, 11, 'start', key ? 'fill:var(--accent)' : 'fill:var(--muted)', on(a[3]), 700));
      });
      var avg = sum / n;
      if (st.avg) {
        m.at.forEach(function (a) { if (a[0] === m.el) svg.appendChild(txt(s, a[1] + 12, a[2] - 13, 11, 'start', 'fill:var(--accent)', on(avg), 700)); });
      }
      if (m.q) svg.appendChild(txt(s, W - 6, 18, 14, 'end', 'fill:var(--text)', '2−', 700));
      svg.appendChild(txt(s, 6, HT - 6, 12, 'start', 'fill:var(--muted)', m.f + ' — ' + L(m.nm[0], m.nm[1])));
      var parts = m.at.filter(function (a) { return a[0] === m.el; }).map(function (a) { return '(' + on(a[3]) + ')'; });
      info.innerHTML = L(m.el + ' পৰমাণুবোৰৰ প্ৰকৃত জাৰণ সংখ্যা: ', 'Real oxidation numbers of the ' + m.el + ' atoms: ') + parts.join(', ') + '<br>' +
        L('গড় = ', 'Average = ') + '[' + parts.join(' + ') + '] / ' + n + ' = <b>' + on(avg) + '</b>' + (Math.abs(avg - Math.round(avg)) > 1e-9 ? ' (≈ ' + avg.toFixed(2) + ')' : '') + '<br>' +
        L('সূত্ৰৰ পৰা গণনা কৰিলেও একেটা গড় পোৱা যায়; কিন্তু কোনো এটা পৰমাণুৰে জাৰণ সংখ্যা ভগ্নাংশ নহয়।', 'Working from the formula gives the same average, but no single atom has a fractional oxidation number.');
    }
    draw();
  });

  /* ================================================================== 5. classify the reaction */
  A.register('redox-classify', function (root, k) {
    var h = k.h;
    var T = ['comb', 'decomp', 'displ', 'disp', 'none'];
    var TN = {
      comb: ['যোজন', 'combination'], decomp: ['বিযোজন', 'decomposition'], displ: ['প্ৰতিস্থাপন', 'displacement'],
      disp: ['অসমঞ্জস', 'disproportionation'], none: ['ৰেডক্স নহয়', 'not redox']
    };
    var RX = [
      ['C + O₂ → CO₂', 'C 0 → +4; O 0 → −2', ['comb']],
      ['3Mg + N₂ → Mg₃N₂', 'Mg 0 → +2; N 0 → −3', ['comb']],
      ['N₂ + O₂ → 2NO', 'N 0 → +2; O 0 → −2', ['comb']],
      ['2KClO₃ → 2KCl + 3O₂', 'Cl +5 → −1; O −2 → 0; K +1 (—)', ['decomp']],
      ['2NaH → 2Na + H₂', 'Na +1 → 0; H −1 → 0', ['decomp']],
      ['2Pb(NO₃)₂ → 2PbO + 4NO₂ + O₂', 'N +5 → +4; O −2 → 0; Pb +2 (—)', ['decomp']],
      ['CaCO₃ → CaO + CO₂', 'Ca +2, C +4, O −2 (—)', ['none']],
      ['CuSO₄ + Zn → Cu + ZnSO₄', 'Cu +2 → 0; Zn 0 → +2', ['displ']],
      ['Cr₂O₃ + 2Al → Al₂O₃ + 2Cr', 'Cr +3 → 0; Al 0 → +3', ['displ']],
      ['2Na + 2H₂O → 2NaOH + H₂', 'Na 0 → +1; H +1 → 0', ['displ']],
      ['Cl₂ + 2KBr → 2KCl + Br₂', 'Cl 0 → −1; Br −1 → 0', ['displ']],
      ['NaH + H₂O → NaOH + H₂', 'H −1 → 0; H +1 → 0', ['displ']],
      ['2H₂O₂ → 2H₂O + O₂', 'O −1 → −2 / 0', ['disp', 'decomp']],
      ['Cl₂ + 2OH⁻ → ClO⁻ + Cl⁻ + H₂O', 'Cl 0 → +1 / −1', ['disp']],
      ['2NO₂ + 2OH⁻ → NO₂⁻ + NO₃⁻ + H₂O', 'N +4 → +3 / +5', ['disp']],
      ['NaOH + HCl → NaCl + H₂O', 'Na +1, O −2, H +1, Cl −1 (—)', ['none']]
    ];
    var st = { i: 0, show: false, answered: false, right: 0, tries: 0 };
    var box = h('div', { style: 'text-align:center;margin:8px 0' });
    var eqEl = h('div', { style: 'font-size:1.35rem;font-weight:700;margin:4px 0' });
    var onEl = h('div', { style: 'min-height:1.6em;color:var(--accent);font-weight:600' });
    box.appendChild(h('div', { style: 'color:var(--muted);font-size:.9rem', text: L('এই বিক্ৰিয়াটো কোন শ্ৰেণীৰ?', 'Which class is this reaction?') }));
    box.appendChild(eqEl); box.appendChild(onEl);
    root.appendChild(box);
    var info = readout(h);
    var btns = T.map(function (t) {
      var lab = L(TN[t][0], TN[t][1].charAt(0).toUpperCase() + TN[t][1].slice(1));
      return k.button(lab, function () { answer(t); });
    });
    root.appendChild(row(h, btns));
    var showB = k.button(L("জাৰণ সংখ্যা দেখুৱাওক", 'Show oxidation numbers'), function () { st.show = true; draw(); });
    var nextB = k.button(L("পিছৰ বিক্ৰিয়া", 'Next reaction'), function () { st.i = (st.i + 1) % RX.length; st.show = false; st.answered = false; info.innerHTML = ''; draw(); score(); }, 'primary');
    root.appendChild(row(h, [showB, nextB]));
    root.appendChild(info);
    function score() { if (!st.answered) info.innerHTML = L('সঠিক: ', 'Correct: ') + st.right + ' / ' + st.tries; }
    function answer(t) {
      var r = RX[st.i], ok = r[2].indexOf(t) >= 0;
      if (!st.answered) { st.tries++; if (ok) st.right++; }
      st.answered = true; st.show = true;
      var main = TN[r[2][0]];
      var why = r[2][0] === 'none' ? L('কোনো মৌলৰ জাৰণ সংখ্যা সলনি হোৱা নাই।', 'No element changes its oxidation number.') :
        r[2][0] === 'disp' ? L('একেটা মৌল একেলগে জাৰিত আৰু বিজাৰিত হৈছে।', 'The same element is oxidised and reduced at the same time.') :
        r[2][0] === 'comb' ? L('মৌলিক পদাৰ্থ লগ লাগি যৌগ হৈছে।', 'Elements combine to form a compound.') :
        r[2][0] === 'decomp' ? L('যৌগ ভাঙি অন্ততঃ এটা মৌলিক পদাৰ্থ হৈছে।', 'A compound breaks up and at least one product is an element.') :
        L('এটা মৌলে যৌগৰ আন এটা মৌলক মুক্ত কৰিছে।', 'One element sets free another element from a compound.');
      var extra = r[2].length > 1 ? L(' (ইয়াক বিযোজন বুলিও ক\'ব পাৰি।)', ' (It can also be called a decomposition.)') : '';
      info.innerHTML = (ok ? '✓ ' + L('শুদ্ধ! ', 'Right! ') : '✗ ' + L('নহয়। ', 'Not quite. ')) + L('উত্তৰ: ', 'Answer: ') + '<b>' + L(main[0], main[1]) + '</b>' + extra + ' — ' + why +
        '<br>' + L('সঠিক: ', 'Correct: ') + st.right + ' / ' + st.tries;
      draw();
    }
    function draw() {
      var r = RX[st.i];
      eqEl.textContent = r[0];
      onEl.textContent = st.show ? r[1] : '';
    }
    draw(); score();
  });

  /* ================================================================== 6. halogen displacement: layer test */
  A.register('halogen-layer', function (root, k) {
    var h = k.h, s = k.s, W = 340, HT = 250;
    var X = [
      { s: 'F₂', ion: 'F⁻', E: 2.87, col: '#e9f0b8', a: 0.15, nm: ['ফ্লুৰিন', 'fluorine'] },
      { s: 'Cl₂', ion: 'Cl⁻', E: 1.36, col: '#c9dc5a', a: 0.35, nm: ["ক্ল'ৰিন", 'chlorine'] },
      { s: 'Br₂', ion: 'Br⁻', E: 1.09, col: '#c8641e', a: 0.85, nm: ["ব্ৰ'মিন", 'bromine'] },
      { s: 'I₂', ion: 'I⁻', E: 0.54, col: '#8e3fb0', a: 0.85, nm: ["আয়'ডিন", 'iodine'] }
    ];
    var SALT = ['KF', 'KCl', 'KBr', 'KI'];
    var st = { x: 1, y: 2, phase: 0, t: 0 };   /* phase 0: not shaken, 1: shaking, 2: settled */
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L('CCl₄ স্তৰৰ সৈতে পৰীক্ষা নলী', 'Test tube with a CCl₄ layer') });
    root.appendChild(svg);
    var info = readout(h);
    var s1 = k.select(L("হেল'জেন", 'Halogen'), opts(X, function (o) { return o.s + ' (aq)'; }), st.x, function (v) { st.x = +v; st.phase = 0; draw(); });
    var s2 = k.select(L("লৱণৰ দ্ৰৱ", 'Salt solution'), opts(SALT, function (o) { return o + ' (aq)'; }), st.y, function (v) { st.y = +v; st.phase = 0; draw(); });
    var sh = k.button(L("জোকাৰক", 'Shake'), function () {
      if (k.reduceMotion) { st.phase = 2; draw(); return; }
      st.phase = 1; st.t = 0; lp.start();
    }, 'primary');
    var rs = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.phase = 0; lp.stop(); draw(); });
    root.appendChild(row(h, [s1.el, s2.el]));
    root.appendChild(row(h, [sh, rs]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) {
      st.t += dt;
      if (st.t > 1.2) { st.phase = 2; lp.stop(); }
      draw();
    });
    function outcome() {
      var x = X[st.x], y = X[st.y];
      if (st.x === 0) return { kind: 'water', layer: null };
      if (st.x === st.y) return { kind: 'same', layer: x };
      if (x.E > y.E) return { kind: 'react', layer: y };
      return { kind: 'none', layer: x };
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var o = outcome(), ang = st.phase === 1 ? Math.sin(st.t * 22) * 14 : 0;
      var g = s('g', { transform: 'rotate(' + ang.toFixed(1) + ' 110 130)' });
      svg.appendChild(g);
      var tx = 80, tw = 60, top = 30, bot = 225;
      var mid = 160;   /* boundary between water (top) and CCl₄ (bottom) */
      g.appendChild(s('rect', { x: tx, y: 70, width: tw, height: mid - 70, fill: '#a5d8ff', 'fill-opacity': 0.15 }));
      var lay = st.phase === 2 ? o.layer : (st.phase === 0 ? null : o.layer);
      var mixA = st.phase === 1 ? clamp(st.t / 1.2, 0, 1) : (st.phase === 2 ? 1 : 0);
      g.appendChild(s('path', { d: 'M' + tx + ' ' + mid + ' V' + (bot - 30) + ' A30 30 0 0 0 ' + (tx + tw) + ' ' + (bot - 30) + ' V' + mid + ' Z', fill: '#dee2e6', 'fill-opacity': 0.35 }));
      if (lay) g.appendChild(s('path', { d: 'M' + tx + ' ' + mid + ' V' + (bot - 30) + ' A30 30 0 0 0 ' + (tx + tw) + ' ' + (bot - 30) + ' V' + mid + ' Z', fill: lay.col, 'fill-opacity': lay.a * mixA }));
      if (st.phase === 0 && st.x > 0) g.appendChild(s('rect', { x: tx, y: 70, width: tw, height: mid - 70, fill: X[st.x].col, 'fill-opacity': X[st.x].a * 0.35 }));
      g.appendChild(s('path', { d: 'M' + tx + ' ' + top + ' V' + (bot - 30) + ' A30 30 0 0 0 ' + (tx + tw) + ' ' + (bot - 30) + ' V' + top, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2.5 }));
      if (o.kind === 'water' && st.phase > 0) {
        for (var b = 0; b < 7; b++) g.appendChild(s('circle', { cx: tx + 10 + (b * 37) % 42, cy: 80 + ((b * 29 + st.t * 60) % 70), r: 3, fill: 'none', stroke: 'var(--muted)' }));
      }
      svg.appendChild(txt(s, 160, 110, 12, 'start', 'fill:var(--text)', L('জলীয় স্তৰ', 'aqueous layer')));
      svg.appendChild(txt(s, 160, 125, 11, 'start', 'fill:var(--muted)', X[st.x].s + ' + ' + SALT[st.y]));
      svg.appendChild(txt(s, 160, 190, 12, 'start', 'fill:var(--text)', L('CCl₄ স্তৰ (তলত)', 'CCl₄ layer (bottom)')));
      var lc = st.phase === 2 ? (o.layer ? (o.layer.s === 'Br₂' ? L('কমলা-মুগা', 'orange-brown') : o.layer.s === 'I₂' ? L('বেঙুনীয়া', 'violet') : L('প্ৰায় বৰণহীন / পাতল হালধীয়া-সেউজীয়া', 'nearly colourless / pale yellow-green')) : L('বৰণহীন', 'colourless')) : '';
      svg.appendChild(txt(s, 160, 205, 11, 'start', 'fill:var(--muted)', lc));
      /* E° ladder */
      var lx = 268;
      svg.appendChild(txt(s, lx, 24, 11, 'start', 'fill:var(--muted)', 'E° / V'));
      X.forEach(function (x, i) {
        var yy = 45 + i * 45, hi = i === st.x || i === st.y;
        svg.appendChild(txt(s, lx, yy, 12, 'start', hi ? 'fill:var(--accent)' : 'fill:var(--muted)', x.s + '/' + x.ion, hi ? 700 : 400));
        svg.appendChild(txt(s, lx, yy + 15, 11, 'start', hi ? 'fill:var(--accent)' : 'fill:var(--muted)', x.E.toFixed(2)));
      });
      text(o);
    }
    function text(o) {
      var x = X[st.x], y = X[st.y], msg;
      if (st.phase < 2) { info.innerHTML = L('দুয়োটা বাছি জোকাৰক টিপক।', 'Choose both and press Shake.') + ' E°(' + x.s + '/' + x.ion + ') = ' + x.E.toFixed(2) + ' V, E°(' + y.s + '/' + y.ion + ') = ' + y.E.toFixed(2) + ' V'; return; }
      if (o.kind === 'water') msg = L("F₂ য়ে পানীৰ সৈতেই বিক্ৰিয়া কৰি O₂ মুক্ত কৰে: 2F₂ + 2H₂O → 4HF + O₂। সেয়ে জলীয় দ্ৰৱত F₂ ৰে হেলাইড প্ৰতিস্থাপন কৰা নহয়।", 'F₂ reacts with the water itself and sets free O₂: 2F₂ + 2H₂O → 4HF + O₂. That is why F₂ is not used to displace halides in water.');
      else if (o.kind === 'same') msg = L('একেটা হেল\'জেন — কোনো বিক্ৰিয়া নাই; CCl₄ এ কেৱল ' + x.s + ' টানি লয়।', 'Same halogen — no reaction; CCl₄ just extracts the ' + x.s + '.');
      else if (o.kind === 'react') msg = '<b>' + x.s + ' + 2' + y.ion + ' → 2' + x.ion + ' + ' + y.s + '</b><br>' +
        L(x.nm[0] + ' (' + x.E.toFixed(2) + ' V) ' + y.nm[0] + ' (' + y.E.toFixed(2) + ' V) তকৈ তীব্ৰ জাৰক, সেয়ে ' + y.ion + ' জাৰিত হৈ ' + y.s + ' মুক্ত হয়' + (y.s === 'Br₂' || y.s === 'I₂' ? ' আৰু CCl₄ স্তৰত ৰং দেখা দিয়ে।' : '।'),
          x.nm[1] + ' (' + x.E.toFixed(2) + ' V) is a stronger oxidant than ' + y.nm[1] + ' (' + y.E.toFixed(2) + ' V), so ' + y.ion + ' is oxidised to ' + y.s + (y.s === 'Br₂' || y.s === 'I₂' ? ', which colours the CCl₄ layer.' : '.'));
      else msg = L('কোনো বিক্ৰিয়া নাই: ' + x.s + ' (' + x.E.toFixed(2) + ' V) য়ে ' + y.ion + ' (' + y.E.toFixed(2) + ' V) ক জাৰিত কৰিব নোৱাৰে। CCl₄ স্তৰৰ ৰং ' + x.s + ' ৰ নিজৰ।',
        'No reaction: ' + x.s + ' (' + x.E.toFixed(2) + ' V) cannot oxidise ' + y.ion + ' (' + y.E.toFixed(2) + ' V). The CCl₄ layer shows the colour of ' + x.s + ' itself.');
      info.innerHTML = msg;
    }
    draw();
  });

  /* ---- shared stepper UI for the two balancing animations ---- */
  function stepper(root, k, problems, render) {
    var h = k.h, st = { p: 0, i: 0 };
    var stage = h('div', { style: 'line-height:1.6;font-variant-numeric:tabular-nums;margin:6px 0;overflow-wrap:anywhere' });
    root.appendChild(stage);
    var info = readout(h);
    var sel = k.select(L("বিক্ৰিয়া", 'Reaction'), opts(problems, function (o) { return o.title; }), 0, function (v) { st.p = +v; st.i = 0; draw(); });
    var back = k.button(L("পিছলৈ", 'Back'), function () { st.i = Math.max(0, st.i - 1); draw(); });
    var next = k.button(L("পিছৰটো", 'Next'), function () { st.i = Math.min(problems[st.p].steps.length - 1, st.i + 1); draw(); }, 'primary');
    var rs = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.i = 0; draw(); });
    root.appendChild(row(h, [sel.el]));
    root.appendChild(row(h, [back, next, rs]));
    root.appendChild(info);
    function draw() {
      var pr = problems[st.p];
      render(stage, info, pr, st.i);
      back.disabled = st.i === 0; next.disabled = st.i === pr.steps.length - 1;
    }
    draw();
  }

  /* ================================================================== 7. oxidation number method */
  A.register('on-balance', function (root, k) {
    var P = [
      { title: 'Cr₂O₇²⁻ + SO₃²⁻ ' + L("(আম্লিক) — উদাহৰণ 8.8", '(acidic) — Ex. 8.8'), medium: L('আম্লিক', 'acidic'), steps: [
        { eq: [[[1, 'Cr₂O₇²⁻'], [1, 'SO₃²⁻']], [[1, 'Cr³⁺'], [1, 'SO₄²⁻']]], n: L('পৰ্যায় 1: অসমতুল আয়নীয় সমীকৰণ।', 'Step 1: the unbalanced ionic equation.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [1, 'SO₃²⁻']], [[1, 'Cr³⁺'], [1, 'SO₄²⁻']]], on: 'Cr: +6 → +3 · S: +4 → +6', n: L('পৰ্যায় 2: Cr ৰ জাৰণ সংখ্যা কমিছে (Cr₂O₇²⁻ জাৰক), S ৰ বাঢ়িছে (SO₃²⁻ বিজাৰক)।', 'Step 2: Cr falls in oxidation number (Cr₂O₇²⁻ is the oxidant); S rises (SO₃²⁻ is the reductant).') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [3, 'SO₃²⁻']], [[2, 'Cr³⁺'], [3, 'SO₄²⁻']]], on: '2 Cr × (−3) = −6 · 3 S × (+2) = +6', n: L('পৰ্যায় 3: দুটা Cr ৰ মুঠ হ্ৰাস 6, এটা S ৰ বৃদ্ধি 2 — গতিকে S × 3।', 'Step 3: total fall for two Cr is 6, rise for one S is 2 — so S × 3.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [3, 'SO₃²⁻'], [8, 'H⁺']], [[2, 'Cr³⁺'], [3, 'SO₄²⁻']]], n: L('পৰ্যায় 4: আধান বাওঁফালে −8, সোঁফালে 0; আম্লিক মাধ্যম — বাওঁফালে 8H⁺।', 'Step 4: charge −8 on the left, 0 on the right; acidic medium — 8H⁺ on the left.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [3, 'SO₃²⁻'], [8, 'H⁺']], [[2, 'Cr³⁺'], [3, 'SO₄²⁻'], [4, 'H₂O']]], n: L('পৰ্যায় 5: H সমান কৰিবলৈ সোঁফালে 4H₂O। অক্সিজেনো মিলিল — সমীকৰণ সমতুল।', 'Step 5: 4H₂O on the right to balance H. Oxygen also agrees — the equation is balanced.') }
      ] },
      { title: 'MnO₄⁻ + Br⁻ ' + L("(ক্ষাৰকীয়) — উদাহৰণ 8.9", '(basic) — Ex. 8.9'), steps: [
        { eq: [[[1, 'MnO₄⁻'], [1, 'Br⁻']], [[1, 'MnO₂'], [1, 'BrO₃⁻']]], n: L('পৰ্যায় 1: অসমতুল আয়নীয় সমীকৰণ।', 'Step 1: the unbalanced ionic equation.') },
        { eq: [[[1, 'MnO₄⁻'], [1, 'Br⁻']], [[1, 'MnO₂'], [1, 'BrO₃⁻']]], on: 'Mn: +7 → +4 · Br: −1 → +5', n: L('পৰ্যায় 2: MnO₄⁻ জাৰক, Br⁻ বিজাৰক।', 'Step 2: MnO₄⁻ is the oxidant, Br⁻ the reductant.') },
        { eq: [[[2, 'MnO₄⁻'], [1, 'Br⁻']], [[2, 'MnO₂'], [1, 'BrO₃⁻']]], on: '2 Mn × (−3) = −6 · 1 Br × (+6) = +6', n: L('পৰ্যায় 3: Mn ৰ হ্ৰাস 3, Br ৰ বৃদ্ধি 6 — গতিকে Mn × 2।', 'Step 3: fall for Mn is 3, rise for Br is 6 — so Mn × 2.') },
        { eq: [[[2, 'MnO₄⁻'], [1, 'Br⁻']], [[2, 'MnO₂'], [1, 'BrO₃⁻'], [2, 'OH⁻']]], n: L('পৰ্যায় 4: আধান বাওঁফালে −3, সোঁফালে −1; ক্ষাৰকীয় মাধ্যম — সোঁফালে 2OH⁻।', 'Step 4: charge −3 on the left, −1 on the right; basic medium — 2OH⁻ on the right.') },
        { eq: [[[2, 'MnO₄⁻'], [1, 'Br⁻'], [1, 'H₂O']], [[2, 'MnO₂'], [1, 'BrO₃⁻'], [2, 'OH⁻']]], n: L('পৰ্যায় 5: H সমান কৰিবলৈ বাওঁফালে এটা H₂O — সমীকৰণ সমতুল।', 'Step 5: one H₂O on the left to balance H — the equation is balanced.') }
      ] },
      { title: 'Cr₂O₇²⁻ + SO₂ ' + L("(আম্লিক) — অনুশীলনী 8.18(d)", '(acidic) — Ex. 8.18(d)'), steps: [
        { eq: [[[1, 'Cr₂O₇²⁻'], [1, 'SO₂']], [[1, 'Cr³⁺'], [1, 'SO₄²⁻']]], n: L('পৰ্যায় 1: অসমতুল আয়নীয় সমীকৰণ।', 'Step 1: the unbalanced ionic equation.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [1, 'SO₂']], [[1, 'Cr³⁺'], [1, 'SO₄²⁻']]], on: 'Cr: +6 → +3 · S: +4 → +6', n: L('পৰ্যায় 2: Cr₂O₇²⁻ জাৰক, SO₂ বিজাৰক।', 'Step 2: Cr₂O₇²⁻ is the oxidant, SO₂ the reductant.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [3, 'SO₂']], [[2, 'Cr³⁺'], [3, 'SO₄²⁻']]], on: '2 Cr × (−3) = −6 · 3 S × (+2) = +6', n: L('পৰ্যায় 3: S × 3।', 'Step 3: S × 3.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [3, 'SO₂'], [2, 'H⁺']], [[2, 'Cr³⁺'], [3, 'SO₄²⁻']]], n: L('পৰ্যায় 4: আধান বাওঁফালে −2, সোঁফালে 0 — বাওঁফালে 2H⁺।', 'Step 4: charge −2 on the left, 0 on the right — 2H⁺ on the left.') },
        { eq: [[[1, 'Cr₂O₇²⁻'], [3, 'SO₂'], [2, 'H⁺']], [[2, 'Cr³⁺'], [3, 'SO₄²⁻'], [1, 'H₂O']]], n: L('পৰ্যায় 5: সোঁফালে এটা H₂O — সমীকৰণ সমতুল।', 'Step 5: one H₂O on the right — the equation is balanced.') }
      ] }
    ];
    stepper(root, k, P, function (stage, info, pr, i) {
      var sp = pr.steps[i], prev = i > 0 ? pr.steps[i - 1] : null;
      var html = '<div style="font-size:1.15rem;font-weight:700">' + eqStr(sp.eq) + '</div>';
      if (sp.on) html += '<div style="color:var(--accent);font-weight:600">' + sp.on + '</div>';
      html += '<div>' + checkHTML(sp.eq) + '</div>';
      html += '<div style="color:var(--muted);font-size:.85rem">' + L('পৰ্যায় ', 'Step ') + (i + 1) + ' / ' + pr.steps.length + (prev && eqStr(prev.eq) !== eqStr(sp.eq) ? ' · ' + L('আগৰ: ', 'before: ') + eqStr(prev.eq) : '') + '</div>';
      stage.innerHTML = html;
      info.innerHTML = sp.n + (check(sp.eq).ok ? ' <b style="color:var(--ok)">' + L('পৰমাণু আৰু আধান দুয়োটা সমান।', 'Atoms and charge both balance.') + '</b>' : '');
    });
  });

  /* ================================================================== 8. half-reaction (ion–electron) method */
  A.register('half-balance', function (root, k) {
    var P = [
      { title: 'Fe²⁺ + Cr₂O₇²⁻ ' + L("(আম্লিক)", '(acidic)'), steps: [
        { all: [[[1, 'Fe²⁺'], [1, 'Cr₂O₇²⁻']], [[1, 'Fe³⁺'], [1, 'Cr³⁺']]], n: L('পৰ্যায় 1: অসমতুল আয়নীয় সমীকৰণ (8.50)।', 'Step 1: the unbalanced ionic equation (8.50).') },
        { ox: [[[1, 'Fe²⁺']], [[1, 'Fe³⁺']]], red: [[[1, 'Cr₂O₇²⁻']], [[1, 'Cr³⁺']]], n: L('পৰ্যায় 2: জাৰণ (Fe +2 → +3) আৰু বিজাৰণ (Cr +6 → +3) অৰ্ধ বিক্ৰিয়াত ভাগ।', 'Step 2: split into oxidation (Fe +2 → +3) and reduction (Cr +6 → +3) halves.') },
        { red: [[[1, 'Cr₂O₇²⁻']], [[2, 'Cr³⁺']]], n: L('পৰ্যায় 3: O আৰু H ৰ বাহিৰে আন পৰমাণু — Cr³⁺ × 2।', 'Step 3: atoms other than O and H — Cr³⁺ × 2.') },
        { red: [[[1, 'Cr₂O₇²⁻'], [14, 'H⁺']], [[2, 'Cr³⁺'], [7, 'H₂O']]], n: L('পৰ্যায় 4: O ৰ বাবে 7H₂O, H ৰ বাবে 14H⁺।', 'Step 4: 7H₂O for O, 14H⁺ for H.') },
        { ox: [[[1, 'Fe²⁺']], [[1, 'Fe³⁺'], [1, 'e⁻']]], red: [[[1, 'Cr₂O₇²⁻'], [14, 'H⁺'], [6, 'e⁻']], [[2, 'Cr³⁺'], [7, 'H₂O']]], n: L('পৰ্যায় 5: ইলেকট্ৰনেৰে আধান সমান: বাওঁফালে +12, সোঁফালে +6 → 6e⁻।', 'Step 5: balance charge with electrons: +12 on the left, +6 on the right → 6e⁻.') },
        { ox: [[[6, 'Fe²⁺']], [[6, 'Fe³⁺'], [6, 'e⁻']]], n: L('ইলেকট্ৰন সমান কৰিবলৈ জাৰণ অৰ্ধ × 6 (8.57)।', 'Multiply the oxidation half by 6 to equalise electrons (8.57).') },
        { all: [[[6, 'Fe²⁺'], [1, 'Cr₂O₇²⁻'], [14, 'H⁺']], [[6, 'Fe³⁺'], [2, 'Cr³⁺'], [7, 'H₂O']]], n: L('পৰ্যায় 6–7: যোগ কৰিলে 6e⁻ কাটি যায় (8.58)। সমতুল।', 'Steps 6–7: adding cancels the 6e⁻ (8.58). Balanced.') }
      ] },
      { title: 'MnO₄⁻ + I⁻ ' + L("(ক্ষাৰকীয়) — উদাহৰণ 8.10", '(basic) — Ex. 8.10'), steps: [
        { all: [[[1, 'MnO₄⁻'], [1, 'I⁻']], [[1, 'MnO₂'], [1, 'I₂']]], n: L('পৰ্যায় 1: অসমতুল আয়নীয় সমীকৰণ।', 'Step 1: the unbalanced ionic equation.') },
        { ox: [[[1, 'I⁻']], [[1, 'I₂']]], red: [[[1, 'MnO₄⁻']], [[1, 'MnO₂']]], n: L('পৰ্যায় 2: জাৰণ (I −1 → 0), বিজাৰণ (Mn +7 → +4)।', 'Step 2: oxidation (I −1 → 0), reduction (Mn +7 → +4).') },
        { ox: [[[2, 'I⁻']], [[1, 'I₂']]], n: L('পৰ্যায় 3: I পৰমাণু সমান — 2I⁻।', 'Step 3: balance I atoms — 2I⁻.') },
        { red: [[[1, 'MnO₄⁻']], [[1, 'MnO₂'], [2, 'H₂O']]], n: L('পৰ্যায় 4: O ৰ বাবে সোঁফালে 2H₂O।', 'Step 4: 2H₂O on the right for O.') },
        { red: [[[1, 'MnO₄⁻'], [4, 'H⁺']], [[1, 'MnO₂'], [2, 'H₂O']]], n: L('H ৰ বাবে বাওঁফালে 4H⁺।', '4H⁺ on the left for H.') },
        { red: [[[1, 'MnO₄⁻'], [2, 'H₂O']], [[1, 'MnO₂'], [4, 'OH⁻']]], n: L('ক্ষাৰকীয় মাধ্যম: দুয়োফালে 4OH⁻; 4H⁺ + 4OH⁻ = 4H₂O, দুটা H₂O কাটি যায়।', 'Basic medium: 4OH⁻ on both sides; 4H⁺ + 4OH⁻ = 4H₂O, and two H₂O cancel.') },
        { ox: [[[2, 'I⁻']], [[1, 'I₂'], [2, 'e⁻']]], red: [[[1, 'MnO₄⁻'], [2, 'H₂O'], [3, 'e⁻']], [[1, 'MnO₂'], [4, 'OH⁻']]], n: L('পৰ্যায় 5: ইলেকট্ৰনেৰে আধান সমান।', 'Step 5: balance charge with electrons.') },
        { ox: [[[6, 'I⁻']], [[3, 'I₂'], [6, 'e⁻']]], red: [[[2, 'MnO₄⁻'], [4, 'H₂O'], [6, 'e⁻']], [[2, 'MnO₂'], [8, 'OH⁻']]], n: L('জাৰণ অৰ্ধ × 3, বিজাৰণ অৰ্ধ × 2 — দুয়োটাতে 6e⁻।', 'Oxidation half × 3, reduction half × 2 — 6e⁻ in each.') },
        { all: [[[6, 'I⁻'], [2, 'MnO₄⁻'], [4, 'H₂O']], [[3, 'I₂'], [2, 'MnO₂'], [8, 'OH⁻']]], n: L('পৰ্যায় 6–7: যোগ কৰি পোৱা সমতুল সমীকৰণ।', 'Steps 6–7: the balanced equation after adding.') }
      ] },
      { title: 'H₂O₂ + Fe²⁺ ' + L("(আম্লিক) — অনুশীলনী 8.18(c)", '(acidic) — Ex. 8.18(c)'), steps: [
        { all: [[[1, 'H₂O₂'], [1, 'Fe²⁺']], [[1, 'Fe³⁺'], [1, 'H₂O']]], n: L('পৰ্যায় 1: অসমতুল আয়নীয় সমীকৰণ।', 'Step 1: the unbalanced ionic equation.') },
        { ox: [[[1, 'Fe²⁺']], [[1, 'Fe³⁺']]], red: [[[1, 'H₂O₂']], [[1, 'H₂O']]], n: L('পৰ্যায় 2: জাৰণ (Fe +2 → +3), বিজাৰণ (O −1 → −2)।', 'Step 2: oxidation (Fe +2 → +3), reduction (O −1 → −2).') },
        { red: [[[1, 'H₂O₂']], [[2, 'H₂O']]], n: L('O সমান কৰিবলৈ 2H₂O।', '2H₂O to balance O.') },
        { red: [[[1, 'H₂O₂'], [2, 'H⁺']], [[2, 'H₂O']]], n: L('H ৰ বাবে বাওঁফালে 2H⁺।', '2H⁺ on the left for H.') },
        { ox: [[[1, 'Fe²⁺']], [[1, 'Fe³⁺'], [1, 'e⁻']]], red: [[[1, 'H₂O₂'], [2, 'H⁺'], [2, 'e⁻']], [[2, 'H₂O']]], n: L('ইলেকট্ৰনেৰে আধান সমান।', 'Balance charge with electrons.') },
        { ox: [[[2, 'Fe²⁺']], [[2, 'Fe³⁺'], [2, 'e⁻']]], n: L('জাৰণ অৰ্ধ × 2।', 'Oxidation half × 2.') },
        { all: [[[1, 'H₂O₂'], [2, 'Fe²⁺'], [2, 'H⁺']], [[2, 'Fe³⁺'], [2, 'H₂O']]], n: L('যোগ কৰি পোৱা সমতুল সমীকৰণ।', 'The balanced equation after adding.') }
      ] }
    ];
    /* carry the halves forward from step to step */
    P.forEach(function (pr) {
      var ox = null, red = null, all = null;
      pr.steps.forEach(function (sp) {
        if (sp.ox) ox = sp.ox; if (sp.red) red = sp.red; if (sp.all) all = sp.all;
        sp.cOx = ox; sp.cRed = red; sp.cAll = all;
        sp.ch = sp.ox ? 'ox' : (sp.red ? 'red' : 'all');
        if (sp.ox && sp.red) sp.ch = 'both';
      });
    });
    function line(lab, eq, hi) {
      if (!eq) return '';
      return '<div style="padding:4px 8px;margin:4px 0;border-radius:8px;' + (hi ? 'background:var(--brand-soft)' : '') + '"><small style="color:var(--muted)">' + lab + '</small><br><b>' + eqStr(eq) + '</b><br>' + checkHTML(eq) + '</div>';
    }
    stepper(root, k, P, function (stage, info, pr, i) {
      var sp = pr.steps[i], last = i === pr.steps.length - 1;
      var html = '';
      if (!last) {
        html += line(L('জাৰণ অৰ্ধ বিক্ৰিয়া', 'Oxidation half'), sp.cOx, sp.ch === 'ox' || sp.ch === 'both');
        html += line(L('বিজাৰণ অৰ্ধ বিক্ৰিয়া', 'Reduction half'), sp.cRed, sp.ch === 'red' || sp.ch === 'both');
      }
      if (sp.ch === 'all') html = line(last ? L('সমতুল সমীকৰণ', 'Balanced equation') : L('সমীকৰণ', 'Equation'), sp.cAll, true) + html;
      stage.innerHTML = html;
      info.innerHTML = '<small>(' + (i + 1) + ' / ' + pr.steps.length + ')</small> ' + sp.n;
    });
  });

  /* ================================================================== 9. KMnO₄ titration */
  A.register('kmno4-titration', function (root, k) {
    var h = k.h, s = k.s, W = 340, HT = 270, CMN = 0.0200, VA = 20.0, VMAX = 30;
    var AN = [
      { lab: 'Fe²⁺ (FeSO₄)', c: 0.100, ratio: 5, eq: 'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O', sp: 'Fe²⁺' },
      { lab: 'C₂O₄²⁻ (Na₂C₂O₄)', c: 0.0250, ratio: 2.5, eq: '2MnO₄⁻ + 5C₂O₄²⁻ + 16H⁺ → 2Mn²⁺ + 10CO₂ + 8H₂O', sp: 'C₂O₄²⁻' }
    ];
    var st = { a: 0, v: 0, drop: -1 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L('বিউৰেট আৰু কনিকেল ফ্লাস্ক', 'Burette and conical flask') });
    root.appendChild(svg);
    var info = readout(h);
    var sel = k.select(L("ফ্লাস্ক", 'Flask'), opts(AN, function (o) { return o.lab + ', ' + o.c.toFixed(o.c < 0.05 ? 4 : 3) + ' M, 20.0 mL'; }), 0, function (v) { st.a = +v; set(0); });
    var sl = k.slider('KMnO₄ (mL)', 0, VMAX, 0.05, 0, function (v) { st.v = v; draw(); });
    function add(dv) { set(Math.min(VMAX, Math.round((st.v + dv) * 100) / 100)); if (!k.reduceMotion) { st.drop = 0; lp.start(); } }
    function set(v) { st.v = v; sl.input.value = v; sl.out.textContent = v.toFixed(2); draw(); }
    root.appendChild(row(h, [sel.el]));
    root.appendChild(row(h, [k.button(L("+1 টোপাল", '+1 drop'), function () { add(0.05); }, 'primary'), k.button('+0.5 mL', function () { add(0.5); }), k.button('+5 mL', function () { add(5); }), k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { set(0); })]));
    root.appendChild(row(h, [sl.el]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) {
      st.drop += dt * 2.5;
      if (st.drop > 1) { st.drop = -1; lp.stop(); }
      draw();
    });
    function calc() {
      var a = AN[st.a], nAn = VA * a.c, nEq = nAn / a.ratio, vEq = nEq / CMN, nAdd = st.v * CMN;
      var left = Math.max(0, nAn - a.ratio * nAdd), exc = Math.max(0, nAdd - nEq), cExc = exc / (VA + st.v);
      return { a: a, nAn: nAn, vEq: vEq, nAdd: nAdd, left: left, exc: exc, cExc: cExc };
    }
    function draw() {
      var c = calc();
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      /* burette 0–50 mL, starting full */
      var bx = 150, bt = 10, bl = 150, bw = 18;
      svg.appendChild(s('rect', { x: bx, y: bt, width: bw, height: bl, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1.5 }));
      var lvl = bt + bl * st.v / 50;
      svg.appendChild(s('rect', { x: bx + 1, y: lvl, width: bw - 2, height: bt + bl - lvl, fill: '#7b2d8e', 'fill-opacity': 0.85 }));
      for (var m = 0; m <= 50; m += 10) {
        var yy = bt + bl * m / 50;
        svg.appendChild(s('line', { x1: bx + bw, y1: yy, x2: bx + bw + 6, y2: yy, stroke: 'var(--muted)' }));
        svg.appendChild(txt(s, bx + bw + 9, yy + 4, 9, 'start', 'fill:var(--muted)', String(m)));
      }
      svg.appendChild(s('path', { d: 'M' + bx + ' ' + (bt + bl) + ' L' + (bx + bw / 2 - 2) + ' ' + (bt + bl + 18) + ' H' + (bx + bw / 2 + 2) + ' L' + (bx + bw) + ' ' + (bt + bl), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1.5 }));
      if (st.drop >= 0) svg.appendChild(s('circle', { cx: bx + bw / 2, cy: bt + bl + 22 + st.drop * 50, r: 3, fill: '#7b2d8e' }));
      /* flask */
      var fx = bx + bw / 2, fy = 250;
      var pathF = 'M' + (fx - 12) + ' 185 V205 L' + (fx - 55) + ' ' + fy + ' H' + (fx + 55) + ' L' + (fx + 12) + ' 205 V185';
      var liq = 'M' + (fx - 34) + ' 228 L' + (fx - 55) + ' ' + fy + ' H' + (fx + 55) + ' L' + (fx + 34) + ' 228 Z';
      svg.appendChild(s('path', { d: liq, fill: '#a5d8ff', 'fill-opacity': 0.12 }));
      if (st.a === 0) svg.appendChild(s('path', { d: liq, fill: '#e0b84a', 'fill-opacity': 0.25 * (1 - c.left / c.nAn) }));   /* Fe³⁺ pale yellow */
      if (c.cExc >= 1e-6) svg.appendChild(s('path', { d: liq, fill: '#d6336c', 'fill-opacity': clamp(0.08 + 0.15 * Math.log10(c.cExc / 1e-6), 0.08, 0.85) }));
      svg.appendChild(s('path', { d: pathF, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2 }));
      svg.appendChild(txt(s, 10, 30, 12, 'start', 'fill:var(--text)', 'KMnO₄', 700));
      svg.appendChild(txt(s, 10, 46, 11, 'start', 'fill:var(--muted)', CMN.toFixed(4) + ' mol L⁻¹'));
      svg.appendChild(txt(s, 10, 70, 11, 'start', 'fill:var(--muted)', L('যোগ কৰা: ', 'added: ') + st.v.toFixed(2) + ' mL'));
      /* progress bar to the equivalence point */
      var gx = 230, gw = 100;
      svg.appendChild(txt(s, gx, 200, 11, 'start', 'fill:var(--muted)', L('সমতুল্য বিন্দু', 'equivalence point')));
      svg.appendChild(s('rect', { x: gx, y: 206, width: gw, height: 10, fill: 'none', stroke: 'var(--grid)' }));
      svg.appendChild(s('rect', { x: gx, y: 206, width: gw * clamp(st.v / c.vEq, 0, 1), height: 10, fill: 'var(--brand)' }));
      svg.appendChild(txt(s, gx, 232, 11, 'start', 'fill:var(--muted)', c.vEq.toFixed(2) + ' mL'));
      var stt;
      if (c.exc === 0) stt = st.v === 0 ? L('আৰম্ভণি: ফ্লাস্কত ' + c.nAn.toFixed(3) + ' mmol ' + c.a.sp + '।', 'Start: the flask holds ' + c.nAn.toFixed(3) + ' mmol ' + c.a.sp + '.')
        : L('প্ৰতিটো টোপাল লগে লগে বৰণহীন হয় — MnO₄⁻ বিজাৰিত হৈ Mn²⁺।', 'Each drop loses its colour at once — MnO₄⁻ is reduced to Mn²⁺.');
      else if (c.exc <= 0.05 * CMN + 1e-12) stt = L('<b>শেষ বিন্দু!</b> এটোপাল বেছি MnO₄⁻ য়ে পাতল গুলপীয়া ৰং দিয়ে — KMnO₄ নিজেই সূচক।', '<b>End point!</b> One extra drop of MnO₄⁻ gives a faint pink — KMnO₄ is its own indicator.');
      else stt = L('শেষ বিন্দু পাৰ হৈছে — অতিৰিক্ত MnO₄⁻ ৰ বাবে ৰং গাঢ় হৈছে।', 'Past the end point — the excess MnO₄⁻ makes the colour deeper.');
      info.innerHTML = '<b>' + c.a.eq + '</b><br>' +
        L('MnO₄⁻ যোগ: ', 'MnO₄⁻ added: ') + c.nAdd.toFixed(4) + ' mmol · ' + c.a.sp + L(' বাকী: ', ' left: ') + c.left.toFixed(4) + ' mmol · ' +
        L('অতিৰিক্ত [MnO₄⁻] = ', 'excess [MnO₄⁻] = ') + (c.cExc > 0 ? sci(c.cExc) : '0') + ' mol L⁻¹<br>' +
        L('সমতুল্য আয়তন = ', 'Equivalence volume = ') + c.nAn.toFixed(3) + ' mmol ÷ ' + c.a.ratio + ' ÷ ' + CMN.toFixed(4) + ' M = ' + c.vEq.toFixed(2) + ' mL. ' + stt;
    }
    draw();
  });

  /* ================================================================== 10. Daniell cell (and other galvanic cells) */
  A.register('daniell-cell', function (root, k) {
    var h = k.h, s = k.s, W = 380, HT = 260;
    var C = [
      { lab: 'Zn | Cu ' + L("(ডেনিয়েল)", '(Daniell)'), an: 'Zn', ca: 'Cu', ai: 'Zn²⁺', ci: 'Cu²⁺', Ea: -0.76, Ec: 0.34, na: 2, nc: 2, rodA: '#8d949c', rodC: '#b8642e', solA: null, solC: '#1c7ed6', saltA: 'ZnSO₄', saltC: 'CuSO₄' },
      { lab: 'Zn | Ag', an: 'Zn', ca: 'Ag', ai: 'Zn²⁺', ci: 'Ag⁺', Ea: -0.76, Ec: 0.80, na: 2, nc: 1, rodA: '#8d949c', rodC: '#c9ccd1', solA: null, solC: null, saltA: 'ZnSO₄', saltC: 'AgNO₃' },
      { lab: 'Cu | Ag', an: 'Cu', ca: 'Ag', ai: 'Cu²⁺', ci: 'Ag⁺', Ea: 0.34, Ec: 0.80, na: 2, nc: 1, rodA: '#b8642e', rodC: '#c9ccd1', solA: '#1c7ed6', solC: null, saltA: 'CuSO₄', saltC: 'AgNO₃' },
      { lab: 'Mg | Cu', an: 'Mg', ca: 'Cu', ai: 'Mg²⁺', ci: 'Cu²⁺', Ea: -2.36, Ec: 0.34, na: 2, nc: 2, rodA: '#b5b9be', rodC: '#b8642e', solA: null, solC: '#1c7ed6', saltA: 'MgSO₄', saltC: 'CuSO₄' },
      { lab: 'Fe | Cu', an: 'Fe', ca: 'Cu', ai: 'Fe²⁺', ci: 'Cu²⁺', Ea: -0.44, Ec: 0.34, na: 2, nc: 2, rodA: '#6b6f73', rodC: '#b8642e', solA: '#8ce99a', solC: '#1c7ed6', saltA: 'FeSO₄', saltC: 'CuSO₄' }
    ];
    var st = { c: 0, closed: false, t: 0, q: 0 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L('গেলভেনিক কোষ', 'Galvanic cell') });
    root.appendChild(svg);
    var info = readout(h);
    var sel = k.select(L("কোষ", 'Cell'), opts(C, function (o) { return o.lab; }), 0, function (v) { st.c = +v; st.q = 0; draw(); });
    var sw = k.button(L("ছুইচ বন্ধ কৰক", 'Close switch'), function () {
      st.closed = !st.closed; sw.textContent = st.closed ? L("ছুইচ খোলক", 'Open switch') : L("ছুইচ বন্ধ কৰক", 'Close switch');
      if (st.closed && !k.reduceMotion) lp.start(); else lp.stop();
      draw();
    }, 'primary');
    var rs = k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.closed = false; st.q = 0; st.t = 0; sw.textContent = L("ছুইচ বন্ধ কৰক", 'Close switch'); lp.stop(); draw(); });
    root.appendChild(row(h, [sel.el, sw, rs]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) { st.t += dt; st.q = Math.min(1, st.q + dt / 60); draw(); });
    /* wire path: anode top (78,70) → (78,30) → (302,30) → (302,70) */
    var PTS = [[78, 70], [78, 30], [302, 30], [302, 70]];
    function along(u) {
      var segs = [], tot = 0, i;
      for (i = 0; i < PTS.length - 1; i++) { var d = Math.abs(PTS[i + 1][0] - PTS[i][0]) + Math.abs(PTS[i + 1][1] - PTS[i][1]); segs.push(d); tot += d; }
      var dd = u * tot;
      for (i = 0; i < segs.length; i++) {
        if (dd <= segs[i]) { var f = dd / segs[i]; return [PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * f, PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * f]; }
        dd -= segs[i];
      }
      return PTS[PTS.length - 1];
    }
    function draw() {
      var c = C[st.c], E = c.Ec - c.Ea;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      /* beakers + solutions */
      [[15, c.solA], [225, c.solC]].forEach(function (b, j) {
        svg.appendChild(s('rect', { x: b[0], y: 130, width: 140, height: 100, fill: '#a5d8ff', 'fill-opacity': 0.12 }));
        if (b[1]) svg.appendChild(s('rect', { x: b[0], y: 130, width: 140, height: 100, fill: b[1], 'fill-opacity': j === 1 ? 0.5 * (1 - 0.5 * st.q) : 0.35 }));
        svg.appendChild(s('path', { d: 'M' + b[0] + ' 105 V230 H' + (b[0] + 140) + ' V105', fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2 }));
      });
      /* salt bridge */
      svg.appendChild(s('path', { d: 'M135 215 V95 H245 V215', fill: 'none', stroke: 'var(--border)', 'stroke-width': 18, 'stroke-linejoin': 'round' }));
      svg.appendChild(s('path', { d: 'M135 215 V95 H245 V215', fill: 'none', stroke: 'var(--surface-2)', 'stroke-width': 13, 'stroke-linejoin': 'round' }));
      svg.appendChild(txt(s, 190, 80, 10, 'middle', 'fill:var(--muted)', L('লৱণ সেতু (KCl)', 'salt bridge (KCl)')));
      if (st.closed) {
        for (var i = 0; i < 3; i++) {
          var u = ((st.t * 0.25 + i / 3) % 1);
          /* K⁺ towards the cathode (right), Cl⁻ towards the anode (left) along the top of the bridge */
          svg.appendChild(txt(s, 150 + u * 80, 94, 9, 'middle', 'fill:var(--pos)', 'K⁺', 700));
          svg.appendChild(txt(s, 230 - u * 80, 103, 9, 'middle', 'fill:var(--neg)', 'Cl⁻', 700));
        }
      }
      /* electrodes */
      var thinA = 1 - 0.3 * st.q, thickC = 1 + 0.3 * st.q;
      svg.appendChild(s('rect', { x: 78 - 8 * thinA, y: 70, width: 16 * thinA, height: 140, fill: c.rodA, rx: 2 }));
      svg.appendChild(s('rect', { x: 302 - 8 * thickC, y: 70, width: 16 * thickC, height: 140, fill: c.rodC, rx: 2 }));
      /* wire, meter, switch */
      svg.appendChild(s('polyline', { points: '78,70 78,30 168,30', fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.6 }));
      svg.appendChild(s('polyline', { points: '212,30 302,30 302,70', fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.6 }));
      svg.appendChild(s('circle', { cx: 190, cy: 30, r: 16, fill: 'var(--surface)', stroke: 'var(--text)', 'stroke-width': 1.6 }));
      svg.appendChild(s('line', { x1: 168, y1: 30, x2: 174, y2: 30, stroke: 'var(--text)', 'stroke-width': 1.6 }));
      svg.appendChild(s('line', { x1: 206, y1: 30, x2: 212, y2: 30, stroke: 'var(--text)', 'stroke-width': 1.6 }));
      var ang = st.closed ? -Math.PI / 2 + Math.min(1.2, E / 2.7 * 1.2) : -Math.PI / 2;
      svg.appendChild(s('line', { x1: 190, y1: 38, x2: 190 + 12 * Math.cos(ang), y2: 38 + 12 * Math.sin(ang), stroke: 'var(--neg)', 'stroke-width': 2 }));
      svg.appendChild(txt(s, 190, 44, 8, 'middle', 'fill:var(--muted)', 'A'));
      svg.appendChild(txt(s, 120, 22, 10, 'middle', 'fill:var(--muted)', st.closed ? L('ছুইচ বন্ধ', 'switch closed') : L('ছুইচ খোলা', 'switch open')));
      if (st.closed) {
        for (var e = 0; e < 6; e++) {
          var pnt = along(((st.t * 0.3) + e / 6) % 1);
          svg.appendChild(s('circle', { cx: pnt[0], cy: pnt[1], r: 3.5, fill: 'var(--electron)' }));
        }
        svg.appendChild(txt(s, 250, 22, 10, 'middle', 'fill:var(--electron)', 'e⁻ →', 700));
        svg.appendChild(txt(s, 250, 50, 10, 'middle', 'fill:var(--muted)', L('← বিদ্যুৎ প্ৰবাহ', '← current')));
      }
      svg.appendChild(txt(s, 40, 64, 11, 'middle', 'fill:var(--text)', L("এন'ড (−)", 'Anode (−)'), 700));
      svg.appendChild(txt(s, 340, 64, 11, 'middle', 'fill:var(--text)', L("কেথ'ড (+)", 'Cathode (+)'), 700));
      svg.appendChild(txt(s, 85, 248, 11, 'middle', 'fill:var(--muted)', c.an + ' | ' + c.saltA + ' (1 M)'));
      svg.appendChild(txt(s, 295, 248, 11, 'middle', 'fill:var(--muted)', c.ca + ' | ' + c.saltC + ' (1 M)'));
      /* overall equation balanced in electrons */
      var lcm = c.na === c.nc ? c.na : c.na * c.nc, fa = lcm / c.na, fc = lcm / c.nc;
      var overall = (fa > 1 ? fa : '') + c.an + ' + ' + (fc > 1 ? fc : '') + c.ci + ' → ' + (fa > 1 ? fa : '') + c.ai + ' + ' + (fc > 1 ? fc : '') + c.ca;
      info.innerHTML = L("এন'ড (জাৰণ): ", 'Anode (oxidation): ') + c.an + ' → ' + c.ai + ' + ' + (c.na > 1 ? c.na : '') + 'e⁻ · ' +
        L("কেথ'ড (বিজাৰণ): ", 'Cathode (reduction): ') + c.ci + ' + ' + (c.nc > 1 ? c.nc : '') + 'e⁻ → ' + c.ca + '<br>' +
        L('সামগ্ৰিক: ', 'Overall: ') + '<b>' + overall + '</b><br>' +
        'E°(' + L('কোষ', 'cell') + ') = E°(' + c.ci + '/' + c.ca + ') − E°(' + c.ai + '/' + c.an + ') = ' + f2(c.Ec) + ' − (' + f2(c.Ea) + ') = <b>' + E.toFixed(2) + ' V</b><br>' +
        (st.closed ? L('ইলেকট্ৰন তাঁৰেৰে ' + c.an + ' ৰ পৰা ' + c.ca + ' লৈ যায়; বিদ্যুৎ প্ৰবাহ বিপৰীত দিশে। লৱণ সেতুৰ আয়নে দ্ৰৱ দুটাৰ আধান সমতা ৰাখে।', 'Electrons flow through the wire from ' + c.an + ' to ' + c.ca + '; the current flows the other way. Ions in the salt bridge keep both solutions neutral.')
          : L('ছুইচ খোলা — কোনো বিক্ৰিয়া নহয়।', 'Switch open — no reaction takes place.'));
    }
    draw();
  });

  /* ================================================================== 11. standard electrode potentials: two couples */
  A.register('e-series', function (root, k) {
    var h = k.h, s = k.s, W = 360, HT = 300;
    /* Table 8.1: [label, oxidised side, reduced side, n, E°] */
    var T = [
      ['F₂/F⁻', [[1, 'F₂']], [[2, 'F⁻']], 2, 2.87], ['Co³⁺/Co²⁺', [[1, 'Co³⁺']], [[1, 'Co²⁺']], 1, 1.81],
      ['H₂O₂/H₂O', [[1, 'H₂O₂'], [2, 'H⁺']], [[2, 'H₂O']], 2, 1.78], ['MnO₄⁻/Mn²⁺', [[1, 'MnO₄⁻'], [8, 'H⁺']], [[1, 'Mn²⁺'], [4, 'H₂O']], 5, 1.51],
      ['Au³⁺/Au', [[1, 'Au³⁺']], [[1, 'Au']], 3, 1.40], ['Cl₂/Cl⁻', [[1, 'Cl₂']], [[2, 'Cl⁻']], 2, 1.36],
      ['Cr₂O₇²⁻/Cr³⁺', [[1, 'Cr₂O₇²⁻'], [14, 'H⁺']], [[2, 'Cr³⁺'], [7, 'H₂O']], 6, 1.33], ['O₂/H₂O', [[1, 'O₂'], [4, 'H⁺']], [[2, 'H₂O']], 4, 1.23],
      ['MnO₂/Mn²⁺', [[1, 'MnO₂'], [4, 'H⁺']], [[1, 'Mn²⁺'], [2, 'H₂O']], 2, 1.23], ['Br₂/Br⁻', [[1, 'Br₂']], [[2, 'Br⁻']], 2, 1.09],
      ['NO₃⁻/NO', [[1, 'NO₃⁻'], [4, 'H⁺']], [[1, 'NO'], [2, 'H₂O']], 3, 0.97], ['Hg²⁺/Hg₂²⁺', [[2, 'Hg²⁺']], [[1, 'Hg₂²⁺']], 2, 0.92],
      ['Ag⁺/Ag', [[1, 'Ag⁺']], [[1, 'Ag']], 1, 0.80], ['Fe³⁺/Fe²⁺', [[1, 'Fe³⁺']], [[1, 'Fe²⁺']], 1, 0.77],
      ['O₂/H₂O₂', [[1, 'O₂'], [2, 'H⁺']], [[1, 'H₂O₂']], 2, 0.68], ['I₂/I⁻', [[1, 'I₂']], [[2, 'I⁻']], 2, 0.54],
      ['Cu⁺/Cu', [[1, 'Cu⁺']], [[1, 'Cu']], 1, 0.52], ['Cu²⁺/Cu', [[1, 'Cu²⁺']], [[1, 'Cu']], 2, 0.34],
      ['AgCl/Ag', [[1, 'AgCl']], [[1, 'Ag'], [1, 'Cl⁻']], 1, 0.22], ['AgBr/Ag', [[1, 'AgBr']], [[1, 'Ag'], [1, 'Br⁻']], 1, 0.10],
      ['H⁺/H₂', [[2, 'H⁺']], [[1, 'H₂']], 2, 0.00], ['Pb²⁺/Pb', [[1, 'Pb²⁺']], [[1, 'Pb']], 2, -0.13],
      ['Sn²⁺/Sn', [[1, 'Sn²⁺']], [[1, 'Sn']], 2, -0.14], ['Ni²⁺/Ni', [[1, 'Ni²⁺']], [[1, 'Ni']], 2, -0.25],
      ['Fe²⁺/Fe', [[1, 'Fe²⁺']], [[1, 'Fe']], 2, -0.44], ['Cr³⁺/Cr', [[1, 'Cr³⁺']], [[1, 'Cr']], 3, -0.74],
      ['Zn²⁺/Zn', [[1, 'Zn²⁺']], [[1, 'Zn']], 2, -0.76], ['Al³⁺/Al', [[1, 'Al³⁺']], [[1, 'Al']], 3, -1.66],
      ['Mg²⁺/Mg', [[1, 'Mg²⁺']], [[1, 'Mg']], 2, -2.36], ['Na⁺/Na', [[1, 'Na⁺']], [[1, 'Na']], 1, -2.71],
      ['Ca²⁺/Ca', [[1, 'Ca²⁺']], [[1, 'Ca']], 2, -2.87], ['K⁺/K', [[1, 'K⁺']], [[1, 'K']], 1, -2.93],
      ['Li⁺/Li', [[1, 'Li⁺']], [[1, 'Li']], 1, -3.05]
    ];
    function idx(lab) { for (var i = 0; i < T.length; i++) if (T[i][0] === lab) return i; return 0; }
    var st = { a: idx('Zn²⁺/Zn'), b: idx('Cu²⁺/Cu') };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + HT, 'class': 'anim-svg', role: 'img', 'aria-label': L('প্ৰমাণ ইলেকট্ৰ\'ড বিভৱৰ স্কেল', 'Scale of standard electrode potentials') });
    root.appendChild(svg);
    var info = readout(h);
    var o = opts(T, function (t) { return t[0] + '  (' + f2(t[4]) + ' V)'; });
    var s1 = k.select(L("যুগ্ম 1", 'Couple 1'), o, st.a, function (v) { st.a = +v; draw(); });
    var s2 = k.select(L("যুগ্ম 2", 'Couple 2'), o, st.b, function (v) { st.b = +v; draw(); });
    var swap = k.button(L("সালসলনি", 'Swap'), function () { var t = st.a; st.a = st.b; st.b = t; s1.select.value = st.a; s2.select.value = st.b; draw(); });
    var rnd = k.button(L("যিকোনো যোৰ", 'Random pair'), function () {
      st.a = Math.floor(Math.random() * T.length);
      do { st.b = Math.floor(Math.random() * T.length); } while (st.b === st.a);
      s1.select.value = st.a; s2.select.value = st.b; draw();
    });
    root.appendChild(row(h, [s1.el, s2.el]));
    root.appendChild(row(h, [swap, rnd]));
    root.appendChild(info);
    function Y(E) { return 20 + (2.87 - E) / (2.87 + 3.05) * 260; }
    function combine(c, a) {   /* c: cathode couple (reduced), a: anode couple (oxidised) */
      var l = c[3] * a[3], g = function (x, y) { return y ? g(y, x % y) : x; }, m = l / g(c[3], a[3]);
      var fc = m / c[3], fa = m / a[3], net = {}, order = [];
      function put(list, f, sign) { list.forEach(function (t) { if (!(t[1] in net)) { net[t[1]] = 0; order.push(t[1]); } net[t[1]] += sign * t[0] * f; }); }
      put(c[1], fc, -1); put(c[2], fc, 1); put(a[2], fa, -1); put(a[1], fa, 1);
      var L1 = [], R1 = [];
      order.forEach(function (sp) { var v = net[sp]; if (v < 0) L1.push([-v, sp]); else if (v > 0) R1.push([v, sp]); });
      return { eq: [L1, R1], m: m };
    }
    function draw() {
      var A1 = T[st.a], B1 = T[st.b];
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var ax = 120;
      svg.appendChild(s('line', { x1: ax, y1: Y(2.87), x2: ax, y2: Y(-3.05), stroke: 'var(--muted)', 'stroke-width': 2 }));
      T.forEach(function (t) { svg.appendChild(s('line', { x1: ax - 5, y1: Y(t[4]), x2: ax + 5, y2: Y(t[4]), stroke: 'var(--grid)', 'stroke-width': 1.5 })); });
      [2, 1, 0, -1, -2, -3].forEach(function (v) {
        svg.appendChild(txt(s, ax - 10, Y(v) + 4, 10, 'end', 'fill:var(--muted)', (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v) + ' V'));
      });
      svg.appendChild(txt(s, 8, 16, 10, 'start', 'fill:var(--muted)', L('↑ তীব্ৰ জাৰক', '↑ stronger oxidant')));
      svg.appendChild(txt(s, 8, HT - 4, 10, 'start', 'fill:var(--muted)', L('↓ তীব্ৰ বিজাৰক', '↓ stronger reductant')));
      var hiA = A1[4] >= B1[4] ? A1 : B1, loA = hiA === A1 ? B1 : A1;
      [[hiA, 'var(--pos)', L("কেথ'ড", 'cathode')], [loA, 'var(--neg)', L("এন'ড", 'anode')]].forEach(function (p, j) {
        var y = Y(p[0][4]), ly = y + 4;
        if (st.a !== st.b && Math.abs(Y(hiA[4]) - Y(loA[4])) < 16) ly = j === 0 ? y - 4 : y + 12;
        svg.appendChild(s('circle', { cx: ax, cy: y, r: 6, fill: p[1] }));
        svg.appendChild(txt(s, ax + 14, ly, 12, 'start', 'fill:' + p[1], p[0][0] + '  ' + f2(p[0][4]) + ' V · ' + p[2], 700));
      });
      if (st.a !== st.b && hiA[4] !== loA[4]) {
        var y1 = Y(loA[4]) - 8, y2 = Y(hiA[4]) + 8, xx = 100;
        svg.appendChild(s('line', { x1: xx, y1: y1, x2: xx, y2: y2, stroke: 'var(--electron)', 'stroke-width': 2 }));
        svg.appendChild(s('path', { d: 'M' + (xx - 5) + ' ' + (y2 + 8) + ' L' + xx + ' ' + y2 + ' L' + (xx + 5) + ' ' + (y2 + 8), fill: 'none', stroke: 'var(--electron)', 'stroke-width': 2 }));
        svg.appendChild(txt(s, xx - 4, (y1 + y2) / 2, 11, 'end', 'fill:var(--electron)', 'e⁻', 700));
      }
      if (st.a === st.b) { info.innerHTML = L('দুটা বেলেগ যুগ্ম বাছক।', 'Choose two different couples.'); return; }
      var E = hiA[4] - loA[4], cmb = combine(hiA, loA);
      var redHalf = sideStr(hiA[1]) + ' + ' + (hiA[3] > 1 ? hiA[3] : '') + 'e⁻ → ' + sideStr(hiA[2]);
      var oxHalf = sideStr(loA[2]) + ' → ' + sideStr(loA[1]) + ' + ' + (loA[3] > 1 ? loA[3] : '') + 'e⁻';
      info.innerHTML = L('বিজাৰণ (কেথ\'ড): ', 'Reduction (cathode): ') + redHalf + '<br>' +
        L('জাৰণ (এন\'ড): ', 'Oxidation (anode): ') + oxHalf + '<br>' +
        L('সামগ্ৰিক (', 'Overall (') + cmb.m + ' e⁻): <b>' + eqStr(cmb.eq) + '</b><br>' +
        'E°(' + L('কোষ', 'cell') + ') = ' + f2(hiA[4]) + ' − (' + f2(loA[4]) + ') = <b>' + E.toFixed(2) + ' V</b>' +
        (E === 0 ? L(' — কোনো ফালে বিশেষ প্ৰৱণতা নাই।', ' — no tendency either way.') : L(' — ধনাত্মক, গতিকে এই দিশত বিক্ৰিয়া স্বতঃস্ফূৰ্ত।', ' — positive, so the reaction goes in this direction.'));
    }
    draw();
  });
})();
