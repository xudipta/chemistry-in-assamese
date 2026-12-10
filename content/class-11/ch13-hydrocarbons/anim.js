/* Animations for Class 11, Chapter 13: Hydrocarbons (হাইড্ৰ'কাৰ্বন).
   Registered: alkane-series, carbon-degree, alkane-prep, halogenation-mech, ethane-conformation, cis-trans,
               hbr-addition, ozonolysis, alkyne-acidity, carbide-acetylene, benzene-resonance, huckel-check,
               eas-mechanism, directive-influence
   Control labels and read-outs follow the reader's language: L("assamese", "english"). */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;   /* L(assamese, english): the string for the reader's language */

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function txt(s, x, y, size, anchor, style, text, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function ln(s, x1, y1, x2, y2, style, w, dash) {
    return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, style: style || 'stroke:var(--text)', 'stroke-width': w || 2, 'stroke-dasharray': dash || null, 'stroke-linecap': 'round' });
  }
  function opts(list, fn) { return list.map(function (o, i) { return { value: String(i), label: fn(o, i) }; }); }
  function readout(h) { return h('div', { 'class': 'readout', 'aria-live': 'polite' }); }
  function mkSvg(s, w, hg, label) { return s('svg', { viewBox: '0 0 ' + w + ' ' + hg, 'class': 'anim-svg', role: 'img', 'aria-label': label }); }
  function poly(n, cx, cy, r, rot) {
    var v = [];
    for (var i = 0; i < n; i++) { var a = (rot + i * 360 / n) * Math.PI / 180; v.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return v;
  }
  /* a ring: v = vertices; doubles = indexes of edges (v[i] → v[i+1]) drawn as double bonds (inner line) */
  function ring(s, g, v, doubles, cx, cy, style) {
    for (var i = 0; i < v.length; i++) {
      var a = v[i], b = v[(i + 1) % v.length];
      g.appendChild(ln(s, a[0], a[1], b[0], b[1], style));
      if (doubles && doubles.indexOf(i) >= 0) {
        var f = 0.8, ax = cx + (a[0] - cx) * f, ay = cy + (a[1] - cy) * f, bx = cx + (b[0] - cx) * f, by = cy + (b[1] - cy) * f;
        g.appendChild(ln(s, ax + (bx - ax) * 0.12, ay + (by - ay) * 0.12, bx - (bx - ax) * 0.12, by - (by - ay) * 0.12, style));
      }
    }
  }
  function pill(s, g, x, y, w, hg, on, label) {
    g.appendChild(s('rect', { x: x, y: y, width: w, height: hg, rx: hg / 2, style: on ? 'fill:var(--brand);stroke:var(--brand)' : 'fill:var(--surface-2);stroke:var(--border)' }));
    g.appendChild(txt(s, x + w / 2, y + hg / 2 + 4, 11, 'middle', on ? 'fill:var(--brand-ink)' : 'fill:var(--muted)', label, 700));
  }

  /* ================================================================== 1. homologous series: b.p. / m.p. (Table 13.2) */
  A.register('alkane-series', function (root, k) {
    var h = k.h, s = k.s;
    /* n, formula, M (u), b.p. (K), m.p. (K), names — values from the book's Table 13.2 */
    var D = [[1, 'CH₄', 16, 111.0, 90.5, 'মিথেন', 'methane'], [2, 'C₂H₆', 30, 184.4, 101.0, 'ইথেন', 'ethane'], [3, 'C₃H₈', 44, 230.4, 85.3, 'প্ৰপেন', 'propane'],
      [4, 'C₄H₁₀', 58, 272.4, 134.6, 'বিউটেন', 'butane'], [5, 'C₅H₁₂', 72, 309.1, 143.3, 'পেণ্টেন', 'pentane'], [6, 'C₆H₁₄', 86, 341.9, 178.5, 'হেক্সেন', 'hexane'],
      [7, 'C₇H₁₆', 100, 371.4, 182.5, 'হেপ্টেন', 'heptane'], [8, 'C₈H₁₈', 114, 398.7, 216.2, 'অক্টেন', 'octane'], [9, 'C₉H₂₀', 128, 423.8, 222.0, "ন'নেন", 'nonane'],
      [10, 'C₁₀H₂₂', 142, 447.1, 243.3, 'ডেকেন', 'decane']];
    var ISO = {
      c4: [['বিউটেন', 'butane', 'CH₃CH₂CH₂CH₃', 272.4, 134.6], ['2-মিথাইলপ্ৰপেন', '2-methylpropane', '(CH₃)₃CH', 261.0, 114.7]],
      c5: [['পেণ্টেন', 'pentane', 'CH₃(CH₂)₃CH₃', 309.1, 143.3], ['2-মিথাইলবিউটেন', '2-methylbutane', '(CH₃)₂CHCH₂CH₃', 300.9, 113.1], ['2,2-ডাইমিথাইলপ্ৰপেন', '2,2-dimethylpropane', 'C(CH₃)₄', 282.5, 256.4]]
    };
    var st = { mode: 'series', n: 4 };
    var svg = mkSvg(s, 420, 245, L('এলকেনৰ উতলাংক আৰু গলনাংক', 'Boiling and melting points of alkanes'));
    root.appendChild(svg);
    var info = readout(h);
    var X0 = 55, X1 = 400, Y0 = 200, Y1 = 22, YM = 480;
    function yv(K) { return Y0 - K / YM * (Y0 - Y1); }
    function axes() {
      for (var K = 0; K <= 400; K += 100) {
        svg.appendChild(ln(s, X0, yv(K), X1, yv(K), 'stroke:var(--grid)', 1));
        svg.appendChild(txt(s, X0 - 6, yv(K) + 4, 10, 'end', 'fill:var(--muted)', K + ' K'));
      }
      svg.appendChild(ln(s, X0, yv(298), X1, yv(298), 'stroke:var(--accent)', 1.2, '5 4'));
      svg.appendChild(txt(s, X1, yv(298) - 4, 10, 'end', 'fill:var(--accent)', '298 K'));
      svg.appendChild(ln(s, X0, Y0, X1, Y0, 'stroke:var(--text)', 1.2));
      svg.appendChild(ln(s, X0, Y0, X0, Y1, 'stroke:var(--text)', 1.2));
    }
    function legend() {
      svg.appendChild(s('rect', { x: X0 + 8, y: 10, width: 10, height: 10, style: 'fill:var(--neg)' }));
      svg.appendChild(txt(s, X0 + 22, 19, 11, 'start', 'fill:var(--text)', L('উতলাংক', 'b.p.')));
      svg.appendChild(s('rect', { x: X0 + 78, y: 10, width: 10, height: 10, style: 'fill:var(--electron)' }));
      svg.appendChild(txt(s, X0 + 92, 19, 11, 'start', 'fill:var(--text)', L('গলনাংক', 'm.p.')));
    }
    function state(bp, mp) { return bp < 298 ? L('গেছ', 'gas') : (mp > 298 ? L('কঠিন', 'solid') : L('জুলীয়া', 'liquid')); }
    function paint() {
      svg.innerHTML = '';
      axes(); legend();
      if (st.mode === 'series') {
        var xv = function (n) { return X0 + 12 + (n - 1) * (X1 - X0 - 24) / 9; };
        ['bp', 'mp'].forEach(function (key, j) {
          var pts = D.map(function (d) { return xv(d[0]) + ',' + yv(d[3 + j]); }).join(' ');
          svg.appendChild(s('polyline', { points: pts, style: 'fill:none;stroke:' + (j ? 'var(--electron)' : 'var(--neg)'), 'stroke-width': 2 }));
          D.forEach(function (d) { svg.appendChild(s('circle', { cx: xv(d[0]), cy: yv(d[3 + j]), r: d[0] === st.n ? 5.5 : 3, style: 'fill:' + (j ? 'var(--electron)' : 'var(--neg)') })); });
        });
        D.forEach(function (d) { svg.appendChild(txt(s, xv(d[0]), Y0 + 14, 10, 'middle', d[0] === st.n ? 'fill:var(--text)' : 'fill:var(--muted)', String(d[0]), d[0] === st.n ? 700 : 400)); });
        svg.appendChild(txt(s, (X0 + X1) / 2, Y0 + 32, 11, 'middle', 'fill:var(--muted)', L('কাৰ্বন পৰমাণুৰ সংখ্যা n (CₙH₂ₙ₊₂)', 'number of carbon atoms n (CₙH₂ₙ₊₂)')));
        var d = D[st.n - 1], x = xv(st.n);
        svg.appendChild(ln(s, x, Y1, x, Y0, 'stroke:var(--brand)', 1, '3 3'));
        var prev = st.n > 1 ? D[st.n - 2] : null;
        info.innerHTML = '<b>' + d[1] + '</b> — ' + L(d[5], d[6]) + ', M = ' + d[2] + ' u<br>' +
          L('উতলাংক ', 'b.p. ') + '<b>' + d[3].toFixed(1) + ' K</b>, ' + L('গলনাংক ', 'm.p. ') + '<b>' + d[4].toFixed(1) + ' K</b> → ' +
          L('298 K ত ', 'at 298 K it is a ') + '<b>' + state(d[3], d[4]) + '</b>' +
          (prev ? '<br>' + L('আগৰ সদস্যতকৈ এটা CH₂ (14 u) বেছি; উতলাংক ', 'One CH₂ (14 u) more than the previous member; b.p. rises by ') + (d[3] - prev[3]).toFixed(1) + ' K' + L(' বাঢ়িল।', '.') : '<br>' + L('শ্ৰেণীৰ প্ৰথম সদস্য।', 'First member of the series.'));
      } else {
        var list = ISO[st.mode], gw = (X1 - X0) / list.length;
        list.forEach(function (c, i) {
          var cx = X0 + gw * (i + 0.5);
          [3, 4].forEach(function (j, q) {
            var bx = cx + (q ? 4 : -30), y = yv(c[j]);
            svg.appendChild(s('rect', { x: bx, y: y, width: 26, height: Y0 - y, style: 'fill:' + (q ? 'var(--electron)' : 'var(--neg)') }));
            svg.appendChild(txt(s, bx + 13, y + 13, 9, 'middle', 'fill:#fff', c[j].toFixed(1), 700));
          });
          svg.appendChild(txt(s, cx, Y0 + 14, 10, 'middle', 'fill:var(--text)', L(c[0], c[1]), 700));
          svg.appendChild(txt(s, cx, Y0 + 28, 10, 'middle', 'fill:var(--muted)', c[2]));
        });
        var a = list[0], b = list[list.length - 1];
        info.innerHTML = L('একে আণৱিক সংকেতৰ (', 'Same molecular formula (') + (st.mode === 'c4' ? 'C₄H₁₀' : 'C₅H₁₂') + L(') শৃংখল সমযোগী। শাখা বাঢ়িলে অণু গোলাকাৰ হয়, স্পৰ্শ কালি কমে, ভান ডাৰ বাল্‌চ বল দুৰ্বল হয় — উতলাংক ', ') chain isomers. More branching makes the molecule more spherical, the area of contact smaller and the van der Waals forces weaker — b.p. falls from ') +
          '<b>' + a[3].toFixed(1) + ' K</b>' + L(' ৰ পৰা ', ' to ') + '<b>' + b[3].toFixed(1) + ' K</b>' + L(' লৈ কমে।', '.') +
          (st.mode === 'c5' ? '<br>' + L('কিন্তু 2,2-ডাইমিথাইলপ্ৰপেনৰ গলনাংক (256.4 K) আটাইতকৈ বেছি: প্ৰতিসম গোলাকাৰ অণু স্ফটিকত ঘনকৈ সজাব পাৰি।', 'But 2,2-dimethylpropane has the highest m.p. (256.4 K): its symmetrical, compact molecules pack tightly in the crystal.') : '');
      }
    }
    var ms = k.select(L('দৃশ্য', 'View'), [{ value: 'series', label: L('পোন শৃংখলৰ শ্ৰেণী', 'Straight-chain series') }, { value: 'c4', label: L('C₄H₁₀ ৰ সমযোগী', 'C₄H₁₀ isomers') }, { value: 'c5', label: L('C₅H₁₂ ৰ সমযোগী', 'C₅H₁₂ isomers') }], st.mode, function (v) { st.mode = v; paint(); });
    var sl = k.slider(L('n (কাৰ্বন)', 'n (carbons)'), 1, 10, 1, st.n, function (v) { st.n = v; if (st.mode !== 'series') { st.mode = 'series'; ms.select.value = 'series'; } paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [ms.el, sl.el]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 2. 1°, 2°, 3°, 4° carbon atoms */
  A.register('carbon-degree', function (root, k) {
    var h = k.h, s = k.s;
    var C = [
      { as: '2-মিথাইলবিউটেন', en: '2-methylbutane', at: [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0]], b: [[0, 1], [1, 2], [2, 3], [1, 4]] },
      { as: '2,2-ডাইমিথাইলপ্ৰপেন', en: '2,2-dimethylpropane (neopentane)', at: [[0, 1], [1, 1], [2, 1], [1, 0], [1, 2]], b: [[0, 1], [1, 2], [1, 3], [1, 4]] },
      { as: '2,3-ডাইমিথাইলবিউটেন', en: '2,3-dimethylbutane', at: [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0]], b: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5]] },
      { as: '2,2,4-ট্ৰাইমিথাইলপেণ্টেন', en: '2,2,4-trimethylpentane', at: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 0], [1, 2], [3, 0]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [1, 6], [3, 7]] },
      { as: '2,4,4-ট্ৰাইমিথাইলহেক্সেন (অনুশীলনী 13.14)', en: '2,4,4-trimethylhexane (Exercise 13.14)', at: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 0], [3, 0], [3, 2]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [3, 7], [3, 8]] }
    ];
    var COL = ['', 'var(--electron)', 'var(--ok)', 'var(--alpha)', 'var(--proton)'];
    var LAB = ['CH₄', 'CH₃', 'CH₂', 'CH', 'C'];
    var st = { c: 4, hi: 0 };
    var svg = mkSvg(s, 420, 200, L('প্ৰাইমাৰী, ছেকেণ্ডাৰী, টাৰ্চিয়েৰী আৰু কোৱাটাৰনেৰী কাৰ্বন', 'Primary, secondary, tertiary and quaternary carbons'));
    root.appendChild(svg);
    var info = readout(h);
    function paint() {
      var c = C[st.c]; svg.innerHTML = '';
      var deg = c.at.map(function () { return 0; });
      c.b.forEach(function (b) { deg[b[0]]++; deg[b[1]]++; });
      var mx = Math.max.apply(null, c.at.map(function (a) { return a[0]; }));
      var ox = 210 - mx * 31, P = c.at.map(function (a) { return [ox + a[0] * 62, 45 + a[1] * 55]; });
      c.b.forEach(function (b) { svg.appendChild(ln(s, P[b[0]][0], P[b[0]][1], P[b[1]][0], P[b[1]][1], 'stroke:var(--muted)', 2.5)); });
      var cnt = [0, 0, 0, 0, 0];
      P.forEach(function (p, i) {
        var d = deg[i]; cnt[d]++;
        var dim = st.hi && st.hi !== d;
        svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 18, style: 'fill:var(--canvas)' }));
        svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 18, style: 'fill:' + COL[d] + ';opacity:' + (dim ? 0.2 : 1) }));
        svg.appendChild(txt(s, p[0], p[1] + 4, 10, 'middle', 'fill:#fff', LAB[d], 700));
        svg.appendChild(txt(s, p[0] + 16, p[1] - 15, 10, 'start', 'fill:var(--text);opacity:' + (dim ? 0.3 : 1), d + '°', 700));
      });
      var n = c.at.length, H = cnt[1] * 3 + cnt[2] * 2 + cnt[3];
      var row = function (d, a, e) { return '<span style="color:' + COL[d] + '">■</span> ' + L(a, e) + ' (' + d + '°): <b>' + cnt[d] + '</b> → ' + cnt[d] * (4 - d) + ' H'; };
      info.innerHTML = '<b>' + L(c.as, c.en) + '</b>, C<sub>' + n + '</sub>H<sub>' + (2 * n + 2) + '</sub><br>' +
        row(1, 'প্ৰাইমাৰী', 'primary') + '; ' + row(2, 'ছেকেণ্ডাৰী', 'secondary') + '<br>' + row(3, 'টাৰ্চিয়েৰী', 'tertiary') + '; ' + row(4, 'কোৱাটাৰনেৰী', 'quaternary') +
        '<br>' + L('মুঠ H পৰমাণু = ', 'Total H atoms = ') + '<b>' + H + '</b> (= 2n + 2 = ' + (2 * n + 2) + ')';
    }
    var cs = k.select(L('এলকেন', 'Alkane'), opts(C, function (c) { return L(c.as, c.en); }), st.c, function (v) { st.c = +v; paint(); });
    var hs = k.select(L('উজ্বল কৰক', 'Highlight'), [{ value: '0', label: L('সকলো', 'All') }, { value: '1', label: L('কেৱল 1°', '1° only') }, { value: '2', label: L('কেৱল 2°', '2° only') }, { value: '3', label: L('কেৱল 3°', '3° only') }, { value: '4', label: L('কেৱল 4°', '4° only') }], '0', function (v) { st.hi = +v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [cs.el, hs.el]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 3. preparing alkanes */
  A.register('alkane-prep', function (root, k) {
    var h = k.h, s = k.s;
    /* r: carbons in each reactant molecule; p: carbon counts of the products */
    var M = [
      { key: L('হাইড্ৰ\'জেন যোগকৰণ (H₂, Pt/Pd/Ni)', 'Hydrogenation (H₂, Pt/Pd/Ni)'), as: 'অসংপৃক্ত হাইড্ৰ\'কাৰ্বনৰ হাইড্ৰ\'জেন যোগকৰণ', en: 'hydrogenation of an unsaturated hydrocarbon', rule: ['কাৰ্বন সংখ্যা একে থাকে', 'the number of carbons stays the same'],
        subs: [{ f: 'CH₂=CH₂', r: [2], p: [2], eq: 'CH₂=CH₂ + H₂ → CH₃–CH₃', pn: ['ইথেন', 'ethane'] },
          { f: 'CH₃–CH=CH₂', r: [3], p: [3], eq: 'CH₃–CH=CH₂ + H₂ → CH₃–CH₂–CH₃', pn: ['প্ৰপেন', 'propane'] },
          { f: 'CH₃–C≡CH', r: [3], p: [3], eq: 'CH₃–C≡CH + 2H₂ → CH₃–CH₂–CH₃', pn: ['প্ৰপেন', 'propane'] }] },
      { key: L('বিজাৰণ (Zn, H⁺)', 'Reduction (Zn, H⁺)'), as: 'জিংক আৰু লঘু HCl ৰে এলকাইল হেলাইডৰ বিজাৰণ', en: 'reduction of an alkyl halide by zinc and dilute HCl', rule: ['কাৰ্বন সংখ্যা একে থাকে; মিথেনো পাব পাৰি', 'same number of carbons; even methane can be made'],
        subs: [{ f: 'CH₃–Cl', r: [1], p: [1], eq: 'CH₃–Cl + H₂ → CH₄ + HCl', pn: ['মিথেন', 'methane'] },
          { f: 'C₂H₅–Cl', r: [2], p: [2], eq: 'C₂H₅–Cl + H₂ → C₂H₆ + HCl', pn: ['ইথেন', 'ethane'] },
          { f: 'CH₃CH₂CH₂Cl', r: [3], p: [3], eq: 'CH₃CH₂CH₂Cl + H₂ → CH₃CH₂CH₃ + HCl', pn: ['প্ৰপেন', 'propane'] }] },
      { key: L('উৰ্টজ বিক্ৰিয়া (Na, শুকান ইথাৰ)', 'Wurtz reaction (Na, dry ether)'), as: 'উৰ্টজ বিক্ৰিয়া', en: 'Wurtz reaction', rule: ['দুটা এলকাইল মূলক জোৰা লাগে: কাৰ্বন সংখ্যা দুগুণ হয়; মিথেন প্ৰস্তুত কৰিব নোৱাৰি', 'two alkyl groups join: the carbon count doubles; methane cannot be made'],
        subs: [{ f: 'CH₃Br + CH₃Br', r: [1, 1], p: [2], eq: 'CH₃Br + 2Na + BrCH₃ → CH₃–CH₃ + 2NaBr', pn: ['ইথেন', 'ethane'] },
          { f: 'C₂H₅Br + C₂H₅Br', r: [2, 2], p: [4], eq: 'C₂H₅Br + 2Na + BrC₂H₅ → C₂H₅–C₂H₅ + 2NaBr', pn: ['n-বিউটেন', 'n-butane'] },
          { f: 'CH₃Br + C₂H₅Br', r: [1, 2], p: [2, 3, 4], eq: 'CH₃Br + C₂H₅Br + Na → C₂H₆ + C₃H₈ + C₄H₁₀ (mixture)', pn: ['ইথেন, প্ৰপেন আৰু বিউটেনৰ মিশ্ৰণ', 'a mixture of ethane, propane and butane'] }] },
      { key: L('কাৰ্বক্সিল অপসাৰণ (ছ\'ডা লাইম)', 'Decarboxylation (soda lime)'), as: 'ছ\'ডা লাইমৰ (NaOH + CaO) সৈতে কাৰ্বক্সিল অপসাৰণ', en: 'decarboxylation with soda lime (NaOH + CaO)', rule: ['CO₂ আঁতৰে: এটা কাৰ্বন কম হয়', 'CO₂ is removed: one carbon fewer'],
        subs: [{ f: 'CH₃COO⁻Na⁺', r: [2], p: [1], eq: 'CH₃COONa + NaOH → CH₄ + Na₂CO₃', pn: ['মিথেন', 'methane'] },
          { f: 'C₂H₅COO⁻Na⁺', r: [3], p: [2], eq: 'C₂H₅COONa + NaOH → C₂H₆ + Na₂CO₃', pn: ['ইথেন', 'ethane'] },
          { f: 'CH₃CH₂CH₂COO⁻Na⁺', r: [4], p: [3], eq: 'CH₃CH₂CH₂COONa + NaOH → CH₃CH₂CH₃ + Na₂CO₃', pn: ['প্ৰপেন (উদাহৰণ 13.6)', 'propane (Example 13.6)'] }] },
      { key: L('ক\'ল্বেৰ বিদ্যুৎবিশ্লেষণ', 'Kolbe\'s electrolysis'), as: 'ক\'ল্বেৰ বিদ্যুৎবিশ্লেষণ পদ্ধতি', en: "Kolbe's electrolytic method", rule: ['দুটা মূলকে CO₂ এৰি জোৰা লাগে: যুগ্ম সংখ্যক কাৰ্বন; মিথেন নহয়', 'two radicals lose CO₂ and join: an even number of carbons; never methane'],
        subs: [{ f: 'CH₃COO⁻Na⁺ (aq)', r: [2, 2], p: [2], eq: '2CH₃COONa + 2H₂O → CH₃–CH₃ + 2CO₂ + H₂ + 2NaOH', pn: ['ইথেন (এন\'ডত)', 'ethane (at the anode)'] },
          { f: 'C₂H₅COO⁻Na⁺ (aq)', r: [3, 3], p: [4], eq: '2C₂H₅COONa + 2H₂O → C₄H₁₀ + 2CO₂ + H₂ + 2NaOH', pn: ['n-বিউটেন', 'n-butane'] }] }
    ];
    var st = { m: 0, i: 0 };
    var svg = mkSvg(s, 420, 170, L('এলকেন প্ৰস্তুত প্ৰণালী', 'Preparation of alkanes'));
    root.appendChild(svg);
    var info = readout(h);
    function chain(n, x, y, col) {
      for (var i = 0; i < n; i++) {
        if (i) svg.appendChild(ln(s, x + (i - 1) * 22, y, x + i * 22, y, 'stroke:var(--muted)', 2));
      }
      for (i = 0; i < n; i++) {
        svg.appendChild(s('circle', { cx: x + i * 22, cy: y, r: 9, style: 'fill:' + col }));
        svg.appendChild(txt(s, x + i * 22, y + 4, 10, 'middle', 'fill:#fff', 'C', 700));
      }
    }
    function paint() {
      var m = M[st.m], sb = m.subs[Math.min(st.i, m.subs.length - 1)];
      svg.innerHTML = '';
      svg.appendChild(txt(s, 90, 22, 12, 'middle', 'fill:var(--muted)', L('বিক্ৰিয়ক', 'Reactant(s)'), 700));
      svg.appendChild(txt(s, 320, 22, 12, 'middle', 'fill:var(--muted)', L('উৎপাদিত এলকেন', 'Alkane formed'), 700));
      sb.r.forEach(function (n, j) { chain(n, 90 - (n - 1) * 11, 60 + j * 40, 'var(--neutron)'); });
      svg.appendChild(ln(s, 175, 85, 235, 85, 'stroke:var(--brand)', 3));
      svg.appendChild(s('path', { d: 'M235 78 L247 85 L235 92 Z', style: 'fill:var(--brand)' }));
      sb.p.forEach(function (n, j) {
        var y = sb.p.length > 1 ? 50 + j * 35 : 85;
        chain(n, 320 - (n - 1) * 11, y, 'var(--brand)');
      });
      var rc = sb.r.reduce(function (a, b) { return a + b; }, 0) / (st.m === 4 ? 2 : 1);
      svg.appendChild(txt(s, 210, 160, 11, 'middle', 'fill:var(--text)', L(m.rule[0], m.rule[1])));
      info.innerHTML = '<b>' + L(m.as, m.en) + '</b><br>' + sb.eq + '<br>' + L('উৎপাদ: ', 'Product: ') + '<b>' + L(sb.pn[0], sb.pn[1]) + '</b>' +
        (st.m === 4 ? '<br>' + L('এন\'ডত: 2RCOO⁻ → 2RCOO• → 2R• + 2CO₂; 2R• → R–R. কেথ\'ডত H₂ মুক্ত হয়।', 'Anode: 2RCOO⁻ → 2RCOO• → 2R• + 2CO₂; 2R• → R–R. H₂ is set free at the cathode.') : '') +
        (st.m === 3 ? '<br>' + L('প্ৰতি অণুত কাৰ্বন: ', 'Carbons per molecule: ') + rc + ' → ' + sb.p[0] : '');
    }
    var subSel;
    function subOpts() { return opts(M[st.m].subs, function (x) { return x.f; }); }
    var ms = k.select(L('পদ্ধতি', 'Method'), opts(M, function (x) { return x.key; }), '0', function (v) {
      st.m = +v; st.i = 0;
      subSel.select.innerHTML = '';
      subOpts().forEach(function (o) { subSel.select.appendChild(h('option', { value: o.value, text: o.label })); });
      subSel.select.value = '0'; paint();
    });
    subSel = k.select(L('আৰম্ভণি যৌগ', 'Starting compound'), subOpts(), '0', function (v) { st.i = +v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [ms.el, subSel.el]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 4. free-radical chlorination of methane */
  A.register('halogenation-mech', function (root, k) {
    var h = k.h, s = k.s;
    /* species: [label, isRadical]; dH in kJ/mol from bond enthalpies (C–H 439, H–Cl 431, Cl–Cl 242, C–Cl 350) */
    var S = [
      { st: 0, l: [['Cl–Cl', 0]], r: [['Cl', 1], ['Cl', 1]], eq: 'Cl–Cl  —hν→  Cl• + Cl•', dH: '+242',
        t: ['পোহৰ বা তাপে আটাইতকৈ দুৰ্বল Cl–Cl বান্ধনিটো সমাংশ বিখণ্ডনেৰে ভাঙে; প্ৰতিটো Cl এ এটা ইলেকট্ৰন লৈ মুক্ত মূলক হয়।', 'Light or heat breaks the weakest bond, Cl–Cl, homolytically; each Cl keeps one electron and becomes a free radical.'] },
      { st: 1, l: [['CH₄', 0], ['Cl', 1]], r: [['CH₃', 1], ['HCl', 0]], eq: 'CH₄ + Cl• → •CH₃ + HCl', dH: '≈ +8',
        t: ['ক্ল\'ৰিন মূলকে মিথেনৰ পৰা এটা H টানি লয়: মিথাইল মুক্ত মূলক আৰু HCl হয়।', 'The chlorine radical pulls an H atom off methane, giving a methyl free radical and HCl.'] },
      { st: 1, l: [['CH₃', 1], ['Cl–Cl', 0]], r: [['CH₃Cl', 0], ['Cl', 1]], eq: '•CH₃ + Cl–Cl → CH₃–Cl + Cl•', dH: '≈ −108',
        t: ['মিথাইল মূলকে আন এটা Cl₂ অণু ভাঙি ক্ল\'ৰ\'মিথেন দিয়ে আৰু Cl• পুনৰ উৎপন্ন হয়; এই দুটা খাপ বাৰে বাৰে ঘটে (শৃংখল)।', 'The methyl radical breaks another Cl₂ molecule, giving chloromethane and regenerating Cl•; these two steps repeat again and again (the chain).'] },
      { st: 1, l: [['CH₃Cl', 0], ['Cl', 1]], r: [['CH₂Cl', 1], ['HCl', 0]], eq: 'CH₃Cl + Cl• → •CH₂Cl + HCl', dH: '',
        t: ['Cl₂ বেছি হ\'লে উৎপাদৰ H ও প্ৰতিস্থাপিত হয়: পিছত CH₂Cl₂, CHCl₃, CCl₄ পোৱা যায়।', 'With more Cl₂ the H atoms of the product are replaced as well: CH₂Cl₂, CHCl₃ and CCl₄ follow.'] },
      { st: 2, l: [['Cl', 1], ['Cl', 1]], r: [['Cl–Cl', 0]], eq: 'Cl• + Cl• → Cl–Cl', dH: '−242',
        t: ['দুটা মূলক লগ লাগিলে শৃংখল শেষ হয়।', 'Two radicals combine and the chain stops.'] },
      { st: 2, l: [['CH₃', 1], ['CH₃', 1]], r: [['C₂H₆', 0]], eq: '•CH₃ + •CH₃ → CH₃–CH₃', dH: '',
        t: ['দুটা মিথাইল মূলক লগ লাগি ইথেন হয় — সেইবাবে মিথেনৰ ক্ল\'ৰিন যোগকৰণত অলপ ইথেনো পোৱা যায়।', 'Two methyl radicals give ethane — which is why a little ethane is found when methane is chlorinated.'] },
      { st: 2, l: [['CH₃', 1], ['Cl', 1]], r: [['CH₃Cl', 0]], eq: '•CH₃ + Cl• → CH₃–Cl', dH: '',
        t: ['মিথাইল আৰু ক্ল\'ৰিন মূলক লগ লাগিও সমাপন হয়।', 'A methyl and a chlorine radical can also combine to end the chain.'] }
    ];
    var STAGE = [['আৰম্ভণ', 'Initiation'], ['প্ৰবৰ্ধন', 'Propagation'], ['সমাপন', 'Termination']];
    var st = { i: 0 };
    var svg = mkSvg(s, 420, 190, L('মুক্ত মূলক শৃংখল ক্ৰিয়াবিধি', 'Free-radical chain mechanism'));
    root.appendChild(svg);
    var info = readout(h);
    function sp(x, y, a) {
      var rad = a[1];
      svg.appendChild(s('circle', { cx: x, cy: y, r: 24, style: 'fill:' + (rad ? 'var(--alpha)' : 'var(--surface-2)') + ';stroke:' + (rad ? 'var(--alpha)' : 'var(--border)') }));
      svg.appendChild(txt(s, x, y + 4, a[0].length > 4 ? 10 : 12, 'middle', rad ? 'fill:#fff' : 'fill:var(--text)', a[0], 700));
      if (rad) svg.appendChild(s('circle', { cx: x + 17, cy: y - 17, r: 4, style: 'fill:var(--text)' }));
    }
    function paint() {
      var c = S[st.i]; svg.innerHTML = '';
      STAGE.forEach(function (n, j) { pill(s, svg, 12 + j * 135, 8, 125, 24, c.st === j, L(n[0], n[1])); });
      var n = c.l.length + c.r.length;
      var xs = [], xl = c.l.length === 1 ? [100] : [60, 140], xr = c.r.length === 1 ? [320] : [280, 360];
      c.l.forEach(function (a, j) { sp(xl[j], 85, a); if (j) svg.appendChild(txt(s, 100, 90, 16, 'middle', 'fill:var(--text)', '+')); });
      c.r.forEach(function (a, j) { sp(xr[j], 85, a); if (j) svg.appendChild(txt(s, 320, 90, 16, 'middle', 'fill:var(--text)', '+')); });
      svg.appendChild(ln(s, 185, 85, 240, 85, 'stroke:var(--brand)', 3));
      svg.appendChild(s('path', { d: 'M240 78 L252 85 L240 92 Z', style: 'fill:var(--brand)' }));
      if (c.st === 0) svg.appendChild(txt(s, 215, 74, 12, 'middle', 'fill:var(--accent)', 'hν', 700));
      svg.appendChild(txt(s, 210, 140, 14, 'middle', 'fill:var(--text)', c.eq, 700));
      svg.appendChild(txt(s, 210, 170, 11, 'middle', 'fill:var(--muted)', L('খাপ ', 'Step ') + (st.i + 1) + ' / ' + S.length + (c.dH ? '   ΔH ' + c.dH + ' kJ mol⁻¹' : '')));
      info.innerHTML = '<b>' + L(STAGE[c.st][0], STAGE[c.st][1]) + ':</b> ' + L(c.t[0], c.t[1]) +
        '<br>' + L('সামগ্ৰিক: CH₄ + Cl₂ → CH₃Cl + HCl (ΔH ≈ −100 kJ mol⁻¹)। বিক্ৰিয়াশীলতা: F₂ > Cl₂ > Br₂ > I₂; H অপসাৰণ: 3° > 2° > 1°।', 'Overall: CH₄ + Cl₂ → CH₃Cl + HCl (ΔH ≈ −100 kJ mol⁻¹). Reactivity: F₂ > Cl₂ > Br₂ > I₂; ease of H abstraction: 3° > 2° > 1°.');
      void n; void xs;
    }
    root.appendChild(h('div', { 'class': 'row' }, [
      k.button(L('আগৰ খাপ', 'Back'), function () { st.i = Math.max(0, st.i - 1); paint(); }),
      k.button(L('পিছৰ খাপ', 'Next step'), function () { st.i = (st.i + 1) % S.length; paint(); }, 'primary'),
      k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { st.i = 0; paint(); })
    ]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 5. conformations of ethane (Newman projection) */
  A.register('ethane-conformation', function (root, k) {
    var h = k.h, s = k.s;
    var EMAX = 12.5;   /* kJ/mol, eclipsed − staggered (book) */
    var st = { th: 60, play: false };
    var svg = mkSvg(s, 420, 215, L('ইথেনৰ নিউমেন অভিক্ষেপণ আৰু শক্তি', 'Newman projection of ethane and its energy'));
    root.appendChild(svg);
    var info = readout(h);
    function E(th) { return EMAX / 2 * (1 + Math.cos(3 * th * Math.PI / 180)); }
    var GX0 = 235, GX1 = 405, GY0 = 175, GY1 = 35;
    function gx(t) { return GX0 + t / 360 * (GX1 - GX0); }
    function gy(e) { return GY0 - e / 14 * (GY0 - GY1); }
    function hAtom(x, y, red) {
      svg.appendChild(s('circle', { cx: x, cy: y, r: 9, style: 'fill:' + (red ? 'var(--neg)' : 'var(--canvas)') + ';stroke:' + (red ? 'var(--neg)' : 'var(--muted)') }));
      svg.appendChild(txt(s, x, y + 4, 10, 'middle', red ? 'fill:#fff' : 'fill:var(--text)', 'H', 700));
    }
    function paint() {
      svg.innerHTML = '';
      var cx = 110, cy = 112, R = 40, i, a;
      /* back carbon bonds (from the circle edge) */
      var back = [], front = [];
      for (i = 0; i < 3; i++) {
        a = (-90 + st.th + 120 * i) * Math.PI / 180;
        svg.appendChild(ln(s, cx + R * Math.cos(a), cy + R * Math.sin(a), cx + 78 * Math.cos(a), cy + 78 * Math.sin(a), 'stroke:var(--muted)', 2.5));
        back.push([cx + 86 * Math.cos(a), cy + 86 * Math.sin(a)]);
      }
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: R, style: 'fill:var(--surface-2);stroke:var(--text)', 'stroke-width': 2 }));
      for (i = 0; i < 3; i++) {
        a = (-90 + 120 * i) * Math.PI / 180;
        svg.appendChild(ln(s, cx, cy, cx + 58 * Math.cos(a), cy + 58 * Math.sin(a), 'stroke:var(--text)', 2.5));
        front.push([cx + 64 * Math.cos(a), cy + 64 * Math.sin(a)]);
      }
      back.forEach(function (p, j) { hAtom(p[0], p[1], j === 0); });
      front.forEach(function (p, j) { hAtom(p[0], p[1], j === 0); });
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 3, style: 'fill:var(--text)' }));
      svg.appendChild(txt(s, cx, 208, 10, 'middle', 'fill:var(--muted)', L('সন্মুখৰ C: কেন্দ্ৰ; পিছৰ C: বৃত্ত', 'front C: centre; back C: circle')));
      /* energy curve */
      var pts = [];
      for (var t = 0; t <= 360; t += 5) pts.push(gx(t) + ',' + gy(E(t)));
      svg.appendChild(ln(s, GX0, GY0, GX1, GY0, 'stroke:var(--text)', 1.2));
      svg.appendChild(ln(s, GX0, GY0, GX0, GY1 - 8, 'stroke:var(--text)', 1.2));
      svg.appendChild(ln(s, GX0, gy(EMAX), GX1, gy(EMAX), 'stroke:var(--grid)', 1, '4 3'));
      svg.appendChild(s('polyline', { points: pts.join(' '), style: 'fill:none;stroke:var(--brand)', 'stroke-width': 2 }));
      [0, 120, 240, 360].forEach(function (t) { svg.appendChild(txt(s, gx(t), GY0 + 14, 10, 'middle', 'fill:var(--muted)', t + '°')); });
      svg.appendChild(txt(s, GX0 - 4, gy(EMAX) + 4, 10, 'end', 'fill:var(--muted)', '12.5'));
      svg.appendChild(txt(s, GX0 - 4, GY0 + 4, 10, 'end', 'fill:var(--muted)', '0'));
      svg.appendChild(txt(s, GX0, GY1 - 14, 10, 'start', 'fill:var(--muted)', L('শক্তি / kJ mol⁻¹', 'energy / kJ mol⁻¹')));
      svg.appendChild(txt(s, (GX0 + GX1) / 2, GY0 + 30, 10, 'middle', 'fill:var(--muted)', L('সমতলী কোণ θ', 'dihedral angle θ')));
      var th = ((st.th % 360) + 360) % 360, e = E(th);
      svg.appendChild(s('circle', { cx: gx(th), cy: gy(e), r: 6, style: 'fill:var(--neg)' }));
      var name = e > 12.3 ? L('গ্ৰস্ত (eclipsed)', 'eclipsed') : (e < 0.2 ? L('অনাগ্ৰস্ত (staggered)', 'staggered') : L('অপ্ৰতিসম (skew)', 'skew'));
      info.innerHTML = L('সমতলী কোণ θ = ', 'Dihedral angle θ = ') + '<b>' + Math.round(th) + '°</b> → ' + L('অনুৰূপী: ', 'conformation: ') + '<b>' + name + '</b><br>' +
        L('অনাগ্ৰস্তৰ তুলনাত শক্তি ≈ ', 'Energy above staggered ≈ ') + '<b>' + e.toFixed(1) + ' kJ mol⁻¹</b> (' + L('ব্যৱৰ্তিত বিকৃতি', 'torsional strain') + ')<br>' +
        L('গ্ৰস্ত আৰু অনাগ্ৰস্তৰ পাৰ্থক্য মাত্ৰ 12.5 kJ mol⁻¹: সাধাৰণ উষ্ণতাত C–C ৰ সাপেক্ষে ঘূৰ্ণন প্ৰায় মুক্ত, সেয়ে অনুৰূপীবোৰ পৃথক কৰিব নোৱাৰি।', 'Eclipsed and staggered differ by only 12.5 kJ mol⁻¹: at room temperature rotation about C–C is almost free, so the conformers cannot be separated.');
    }
    var sl = k.slider(L('সমতলী কোণ θ (°)', 'Dihedral angle θ (°)'), 0, 360, 5, st.th, function (v) { st.th = v; paint(); });
    var lp = k.loop(root, function (dt) { st.th = (st.th + 40 * dt / 1000) % 360; sl.input.value = Math.round(st.th / 5) * 5; sl.out.textContent = sl.input.value; paint(); });
    var pb = k.button(L('চলাওক', 'Play'), function () { st.play = !st.play; pb.textContent = st.play ? L('বিৰতি', 'Pause') : L('চলাওক', 'Play'); if (st.play) lp.start(); else lp.stop(); });
    root.appendChild(h('div', { 'class': 'row' }, [sl.el, pb,
      k.button(L('গ্ৰস্ত', 'Eclipsed'), function () { st.th = 0; sl.input.value = 0; sl.out.textContent = '0'; paint(); }),
      k.button(L('অনাগ্ৰস্ত', 'Staggered'), function () { st.th = 60; sl.input.value = 60; sl.out.textContent = '60'; paint(); })]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 6. geometrical (cis–trans) isomerism */
  A.register('cis-trans', function (root, k) {
    var h = k.h, s = k.s;
    /* X: groups on C1 [up, down]; Y: groups on C2 for the cis form [up, down]; data: [b.p. K, m.p. K, dipole D] */
    var C = [
      { as: "বিউট-2-ইন", en: 'but-2-ene', X: ['CH₃', 'H'], Y: ['CH₃', 'H'], cis: [277, 134, 0.33], trans: [274, 168, 0], dip: 'down' },
      { as: "1,2-ডাইক্ল'ৰ'ইথিন", en: '1,2-dichloroethene', X: ['Cl', 'H'], Y: ['Cl', 'H'], cis: [333, 193, 1.90], trans: [321, 223, 0], dip: 'up' },
      { as: "বিউট-1-ইন", en: 'but-1-ene', X: ['H', 'H'], Y: ['C₂H₅', 'H'], none: true, cis: [267, 88, 0.34] }
    ];
    var st = { c: 0, phi: 0, anim: false };
    var svg = mkSvg(s, 420, 200, L('ছিছ আৰু ট্ৰেন্স সমযোগী', 'cis and trans isomers'));
    root.appendChild(svg);
    var info = readout(h);
    function grp(x, y, label) {
      var isH = label === 'H';
      svg.appendChild(s('circle', { cx: x, cy: y, r: isH ? 11 : 17, style: 'fill:' + (isH ? 'var(--canvas)' : (label === 'Cl' ? 'var(--ok)' : 'var(--neutron)')) + ';stroke:var(--muted)' }));
      svg.appendChild(txt(s, x, y + 4, label.length > 2 ? 9 : 11, 'middle', isH ? 'fill:var(--text)' : 'fill:#fff', label, 700));
    }
    function paint() {
      var c = C[st.c]; svg.innerHTML = '';
      var x1 = 170, x2 = 250, y = 100, cp = Math.cos(st.phi * Math.PI / 180);
      var pi = Math.abs(cp);
      svg.appendChild(ln(s, x1, y + 4, x2, y + 4, 'stroke:var(--text)', 3));
      svg.appendChild(ln(s, x1 + 6, y - 5, x2 - 6, y - 5, 'stroke:var(--electron);opacity:' + pi.toFixed(2), 3));
      /* left groups fixed */
      svg.appendChild(ln(s, x1, y, 120, 55, null, 2.5)); svg.appendChild(ln(s, x1, y, 120, 145, null, 2.5));
      grp(120, 55, c.X[0]); grp(120, 145, c.X[1]);
      /* right groups rotate about the C=C axis */
      var yu = y - 45 * cp, yd = y + 45 * cp;
      svg.appendChild(ln(s, x2, y, 300, yu, null, 2.5)); svg.appendChild(ln(s, x2, y, 300, yd, null, 2.5));
      grp(300, yu, c.Y[0]); grp(300, yd, c.Y[1]);
      [x1, x2].forEach(function (x) { svg.appendChild(s('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--text)' })); svg.appendChild(txt(s, x, y + 4, 11, 'middle', 'fill:var(--canvas)', 'C', 700)); });
      var form = cp > 0 ? 'cis' : 'trans';
      if (!st.anim && !c.none && form === 'cis') {
        var up = c.dip === 'up';
        svg.appendChild(ln(s, 210, up ? 150 : 50, 210, up ? 120 : 180, 'stroke:var(--accent)', 3));
        svg.appendChild(s('path', { d: up ? 'M203 122 L210 110 L217 122 Z' : 'M203 178 L210 190 L217 178 Z', style: 'fill:var(--accent)' }));
        svg.appendChild(txt(s, 222, up ? 140 : 168, 10, 'start', 'fill:var(--accent)', L('নিট দ্বিমেৰু', 'net dipole'), 700));
      }
      var label = c.none ? L('একে অণু', 'same molecule') : (form === 'cis' ? L('ছিছ', 'cis') : L('ট্ৰেন্স', 'trans'));
      svg.appendChild(txt(s, 360, 30, 13, 'middle', 'fill:var(--brand)', st.anim ? Math.round(st.phi) + '°' : label, 700));
      svg.appendChild(txt(s, 360, 48, 10, 'middle', 'fill:var(--muted)', L('π অধিক্ৰমণ ', 'π overlap ') + Math.round(pi * 100) + '%'));
      var html = '<b>' + L(c.as, c.en) + '</b>: ';
      if (st.anim && pi < 0.3) html += L('C=C ৰ সাপেক্ষে ঘূৰাওঁতে p অৰবিটেল দুটা লম্ব হৈ π বান্ধনি ভাঙে (≈ 284 kJ mol⁻¹ লাগে) — সাধাৰণ উষ্ণতাত এনে নহয়।', 'twisting about C=C makes the two p orbitals perpendicular and breaks the π bond (≈ 284 kJ mol⁻¹ needed) — this does not happen at room temperature.');
      else if (c.none) html += L('C1 ত দুটা একে মূলক (H, H) আছে; ঘূৰালেও একে অণুকে পোৱা যায় — জ্যামিতিক সমযোগিতা নাই। উতলাংক ', 'C1 carries two identical groups (H, H); turning it gives the same molecule — no geometrical isomerism. b.p. ') + c.cis[0] + ' K.';
      else {
        var d = c[form];
        html += (form === 'cis' ? L('একে মূলক দুটা একেফালে (ছিছ)', 'like groups on the same side (cis)') : L('একে মূলক দুটা বিপৰীত ফালে (ট্ৰেন্স)', 'like groups on opposite sides (trans)')) +
          '<br>' + L('উতলাংক ', 'b.p. ') + '<b>' + d[0] + ' K</b>, ' + L('গলনাংক ', 'm.p. ') + '<b>' + d[1] + ' K</b>, ' + L('দ্বিমেৰু ভ্ৰামক ', 'dipole moment ') + '<b>' + d[2].toFixed(2) + ' D</b>' +
          '<br>' + (form === 'cis' ? L('ছিছ সমযোগী অধিক ধ্ৰুৱীয় → উতলাংক বেছি।', 'The cis isomer is more polar → higher b.p.') : L('বান্ধনি দ্বিমেৰু দুটাই ইটোৱে সিটোক নাকচ কৰে (μ = 0); প্ৰতিসম অণু স্ফটিকত ভালকৈ সজাব পাৰি → গলনাংক বেছি।', 'The two bond dipoles cancel (μ = 0); the symmetrical molecules pack better in the solid → higher m.p.'));
      }
      info.innerHTML = html;
    }
    var lp = k.loop(root, function (dt) {
      st.phi += 90 * dt / 1000;
      if (st.phi >= st.target) { st.phi = st.target % 360; st.anim = false; lp.stop(); }
      paint();
    });
    var cs = k.select(L('এলকিন', 'Alkene'), opts(C, function (c) { return L(c.as, c.en); }), '0', function (v) { st.c = +v; st.phi = 0; st.anim = false; lp.stop(); paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [cs.el,
      k.button(L('ছিছ', 'cis'), function () { st.phi = 0; st.anim = false; lp.stop(); paint(); }),
      k.button(L('ট্ৰেন্স', 'trans'), function () { st.phi = 180; st.anim = false; lp.stop(); paint(); }),
      k.button(L('C=C ৰ সাপেক্ষে 180° ঘূৰাওক', 'Rotate 180° about C=C'), function () {
        if (k.reduceMotion) { st.phi = (st.phi + 180) % 360; paint(); return; }
        st.target = st.phi + 180; st.anim = true; lp.start();
      }, 'primary')]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 7. Markovnikov and anti-Markovnikov addition */
  A.register('hbr-addition', function (root, k) {
    var h = k.h, s = k.s;
    /* fns of X (Br, Cl, I): [less stable, more stable] intermediates, product */
    var SUB = [
      { as: 'প্ৰপিন', en: 'propene', f: 'CH₃–CH=CH₂',
        ion: function (X) { return [['CH₃–CH₂–CH₂⁺', '1°'], ['CH₃–CH⁺–CH₃', '2°'], 'CH₃–CHX–CH₃'.replace('X', X), '2-' + X + 'propane']; },
        rad: [['CH₃–CHBr–ĊH₂', '1°'], ['CH₃–ĊH–CH₂Br', '2°'], 'CH₃–CH₂–CH₂Br', '1-bromopropane'] },
      { as: 'হেক্স-1-ইন (উদাহৰণ 13.12)', en: 'hex-1-ene (Example 13.12)', f: 'C₄H₉–CH=CH₂',
        ion: function (X) { return [['C₄H₉–CH₂–CH₂⁺', '1°'], ['C₄H₉–CH⁺–CH₃', '2°'], 'C₄H₉–CHX–CH₃'.replace('X', X), '2-' + X + 'hexane']; },
        rad: [['C₄H₉–CHBr–ĊH₂', '1°'], ['C₄H₉–ĊH–CH₂Br', '2°'], 'C₄H₉–CH₂–CH₂Br', '1-bromohexane'] },
      { as: '2-মিথাইলপ্ৰপিন', en: '2-methylpropene', f: '(CH₃)₂C=CH₂',
        ion: function (X) { return [['(CH₃)₂CH–CH₂⁺', '1°'], ['(CH₃)₃C⁺', '3°'], '(CH₃)₃C–X'.replace('X', X), '2-' + X + '-2-methylpropane']; },
        rad: [['(CH₃)₂CBr–ĊH₂', '1°'], ['(CH₃)₂Ċ–CH₂Br', '3°'], '(CH₃)₂CH–CH₂Br', '1-bromo-2-methylpropane'] }
    ];
    var XN = { Br: 'bromo', Cl: 'chloro', I: 'iodo' };
    var NAMES = {
      '2-bromopropane': "2-ব্ৰ'ম'প্ৰপেন", '2-chloropropane': "2-ক্ল'ৰ'প্ৰপেন", '2-iodopropane': "2-আয়'ড'প্ৰপেন", '1-bromopropane': "1-ব্ৰ'ম'প্ৰপেন",
      '2-bromohexane': "2-ব্ৰ'ম'হেক্সেন", '2-chlorohexane': "2-ক্ল'ৰ'হেক্সেন", '2-iodohexane': "2-আয়'ড'হেক্সেন", '1-bromohexane': "1-ব্ৰ'ম'হেক্সেন",
      '2-bromo-2-methylpropane': "2-ব্ৰ'ম'-2-মিথাইলপ্ৰপেন", '2-chloro-2-methylpropane': "2-ক্ল'ৰ'-2-মিথাইলপ্ৰপেন", '2-iodo-2-methylpropane': "2-আয়'ড'-2-মিথাইলপ্ৰপেন", '1-bromo-2-methylpropane': "1-ব্ৰ'ম'-2-মিথাইলপ্ৰপেন"
    };
    var BE = { Cl: 430.5, Br: 363.7, I: 296.8 };
    var st = { s: 0, x: 'Br', per: false, step: 0 };
    var svg = mkSvg(s, 420, 210, L('প্ৰপিনৰ সৈতে HBr ৰ যোজন', 'Addition of HBr to propene'));
    root.appendChild(svg);
    var info = readout(h);
    function box(x, y, w, hg, on, lines, faded) {
      svg.appendChild(s('rect', { x: x, y: y, width: w, height: hg, rx: 8, style: 'fill:' + (on ? 'var(--brand-soft)' : 'var(--surface-2)') + ';stroke:' + (on ? 'var(--brand)' : 'var(--border)') + ';opacity:' + (faded ? 0.55 : 1) }));
      lines.forEach(function (t, i) { svg.appendChild(txt(s, x + w / 2, y + 20 + i * 17, i ? 11 : 13, 'middle', i ? 'fill:var(--muted)' : 'fill:var(--text)', t, i ? 400 : 700)); });
    }
    function paint() {
      var sb = SUB[st.s], rad = st.per && st.x === 'Br', X = st.x;
      var d = rad ? sb.rad : sb.ion(X);
      var pn = rad ? d[3] : d[3].replace(X, XN[X]);
      svg.innerHTML = '';
      svg.appendChild(txt(s, 210, 22, 14, 'middle', 'fill:var(--text)', sb.f + '  +  H–' + X + (st.per ? '  (+ (C₆H₅CO)₂O₂)' : ''), 700));
      var showI = st.step >= 1, showP = st.step >= 2;
      svg.appendChild(txt(s, 210, 46, 11, 'middle', 'fill:var(--muted)', showI ? (rad ? L('Br• প্ৰথমে যোগ হয় → মুক্ত মূলক', 'Br• adds first → free radical') : L('H⁺ প্ৰথমে যোগ হয় → কাৰ্বকেটায়ন', 'H⁺ adds first → carbocation')) : L('"পিছৰ খাপ" টিপক', 'Press Next step')));
      if (showI) {
        box(15, 56, 185, 52, false, [d[0][0], d[0][1] + ' — ' + L('কম সুস্থিৰ', 'less stable')], true);
        box(220, 56, 185, 52, true, [d[1][0], d[1][1] + ' — ' + L('অধিক সুস্থিৰ', 'more stable')]);
      }
      if (showP) {
        svg.appendChild(ln(s, 312, 110, 312, 132, 'stroke:var(--brand)', 3));
        svg.appendChild(s('path', { d: 'M305 130 L312 142 L319 130 Z', style: 'fill:var(--brand)' }));
        box(130, 146, 250, 52, true, [d[2], L(NAMES[pn] || pn, pn) + ' — ' + L('মুখ্য উৎপাদ', 'main product')]);
      }
      var html;
      if (rad) html = L('<b>পেৰক্সাইড প্ৰভাৱ (খাৰাছ প্ৰভাৱ):</b> পেৰক্সাইডে মুক্ত মূলক শৃংখল আৰম্ভ কৰে; Br• প্ৰান্তৰ CH₂ ত যোগ হৈ অধিক সুস্থিৰ মূলক গঠন কৰে, তাৰ পিছত সেই মূলকে HBr ৰ পৰা H লয়। ফল: মাৰ্কভনিকভৰ নীতিৰ বিপৰীত (প্ৰতি-মাৰ্কভনিকভ) উৎপাদ।', '<b>Peroxide effect (Kharash effect):</b> the peroxide starts a free-radical chain; Br• adds to the end CH₂ to give the more stable radical, which then takes H from HBr. Result: the anti-Markovnikov product.');
      else html = L('<b>মাৰ্কভনিকভৰ নীতি:</b> বিকাৰকৰ ঋণাত্মক অংশ (', '<b>Markovnikov rule:</b> the negative part of the reagent (') + X + '⁻' + L(') সেই কাৰ্বনত যুক্ত হয় যিটোত কম সংখ্যক H আছে। ক্ৰিয়াবিধি: H⁺ প্ৰথমে যোগ হৈ অধিক সুস্থিৰ কাৰ্বকেটায়ন (3° > 2° > 1°) দিয়ে, তাৰ পিছত ', ') goes to the carbon that carries fewer H atoms. Mechanism: H⁺ adds first to give the more stable carbocation (3° > 2° > 1°), then ') + X + '⁻' + L(' য়ে আক্ৰমণ কৰে।', ' attacks it.');
      if (st.per && X !== 'Br') html += '<br>' + L('পেৰক্সাইড প্ৰভাৱ কেৱল HBr ৰ বাবে। H–Cl বান্ধনি (430.5 kJ mol⁻¹) মুক্ত মূলকে ভাঙিব নোৱাৰে; H–I (296.8 kJ mol⁻¹) সহজে ভাঙে কিন্তু I• বোৰ যোগ নহৈ I₂ হয়।', 'The peroxide effect is seen only with HBr. The H–Cl bond (430.5 kJ mol⁻¹) is too strong for the radical to break; H–I (296.8 kJ mol⁻¹) breaks easily but the I• atoms join to form I₂ instead of adding.');
      html += '<br>' + L('বান্ধনি এনথালপি: H–', 'Bond enthalpy: H–') + X + ' = ' + BE[X] + ' kJ mol⁻¹';
      info.innerHTML = html;
    }
    var ss = k.select(L('এলকিন', 'Alkene'), opts(SUB, function (x) { return L(x.as, x.en); }), '0', function (v) { st.s = +v; st.step = 0; paint(); });
    var xs = k.select(L('বিকাৰক', 'Reagent'), [{ value: 'Br', label: 'HBr' }, { value: 'Cl', label: 'HCl' }, { value: 'I', label: 'HI' }], 'Br', function (v) { st.x = v; st.step = 0; paint(); });
    var ps = k.select(L('অৱস্থা', 'Conditions'), [{ value: '0', label: L('পেৰক্সাইড নাই', 'No peroxide') }, { value: '1', label: L('বেনজ\'য়িল পেৰক্সাইডৰ সৈতে', 'With benzoyl peroxide') }], '0', function (v) { st.per = v === '1'; st.step = 0; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [ss.el, xs.el, ps.el]));
    root.appendChild(h('div', { 'class': 'row' }, [k.button(L('পিছৰ খাপ', 'Next step'), function () { st.step = (st.step + 1) % 3; paint(); }, 'primary'), k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { st.step = 0; paint(); })]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 8. ozonolysis product predictor */
  A.register('ozonolysis', function (root, k) {
    var h = k.h, s = k.s;
    var ALK = [
      { as: 'ইথিন', en: 'ethene', g: ['H', 'H', 'H', 'H'] },
      { as: 'প্ৰপিন', en: 'propene', g: ['CH₃', 'H', 'H', 'H'] },
      { as: 'বিউট-1-ইন', en: 'but-1-ene', g: ['C₂H₅', 'H', 'H', 'H'] },
      { as: 'বিউট-2-ইন', en: 'but-2-ene', g: ['CH₃', 'H', 'CH₃', 'H'] },
      { as: '2-মিথাইলপ্ৰপিন', en: '2-methylpropene', g: ['CH₃', 'CH₃', 'H', 'H'] },
      { as: '2-মিথাইলবিউট-2-ইন', en: '2-methylbut-2-ene', g: ['CH₃', 'CH₃', 'CH₃', 'H'] },
      { as: 'পেণ্ট-2-ইন', en: 'pent-2-ene', g: ['CH₃', 'H', 'C₂H₅', 'H'] },
      { as: '2,3-ডাইমিথাইলবিউট-2-ইন', en: '2,3-dimethylbut-2-ene', g: ['CH₃', 'CH₃', 'CH₃', 'CH₃'] },
      { as: '3-ইথাইলপেণ্ট-2-ইন (অনুশীলনী 13.5)', en: '3-ethylpent-2-ene (Exercise 13.5)', g: ['CH₃', 'H', 'C₂H₅', 'C₂H₅'] },
      { as: '3-ইথাইলহেক্স-3-ইন (অনুশীলনী 13.7)', en: '3-ethylhex-3-ene (Exercise 13.7)', g: ['C₂H₅', 'H', 'C₂H₅', 'C₂H₅'] }
    ];
    var CO = {
      'H|H': ['HCHO', 'মিথানেল', 'methanal'], 'CH₃|H': ['CH₃CHO', 'ইথানেল', 'ethanal'], 'C₂H₅|H': ['CH₃CH₂CHO', 'প্ৰপানেল', 'propanal'],
      'CH₃|CH₃': ['CH₃COCH₃', "প্ৰপেন-2-অ'ন", 'propan-2-one'], 'C₂H₅|CH₃': ['CH₃COC₂H₅', "বিউটেন-2-অ'ন", 'butan-2-one'],'C₂H₅|C₂H₅': ['C₂H₅COC₂H₅', "পেণ্টেন-3-অ'ন", 'pentan-3-one']
    };
    var st = { a: 1, step: 0 };
    var svg = mkSvg(s, 420, 190, L("অ'জন'লাইছিছ", 'Ozonolysis'));
    root.appendChild(svg);
    var info = readout(h);
    function g(x, y, label) {
      var isH = label === 'H';
      svg.appendChild(s('circle', { cx: x, cy: y, r: isH ? 11 : 17, style: 'fill:' + (isH ? 'var(--canvas)' : 'var(--neutron)') + ';stroke:var(--muted)' }));
      svg.appendChild(txt(s, x, y + 4, label.length > 2 ? 9 : 11, 'middle', isH ? 'fill:var(--text)' : 'fill:#fff', label, 700));
    }
    function atom(x, y, l, col) { svg.appendChild(s('circle', { cx: x, cy: y, r: 11, style: 'fill:' + col })); svg.appendChild(txt(s, x, y + 4, 11, 'middle', col === 'var(--text)' ? 'fill:var(--canvas)' : 'fill:#fff', l, 700)); }
    function key(a, b) { var p = [a, b].sort(function (x, y) { return x === 'H' ? 1 : (y === 'H' ? -1 : 0); }); return CO[p[0] + '|' + p[1]] ? p[0] + '|' + p[1] : p[1] + '|' + p[0]; }
    function paint() {
      var a = ALK[st.a], G = a.g; svg.innerHTML = '';
      var gap = st.step === 2 ? 70 : (st.step === 1 ? 24 : 0);
      var x1 = 175 - gap, x2 = 245 + gap, y = 95;
      if (st.step === 0) {
        svg.appendChild(ln(s, x1, y - 4, x2, y - 4, null, 3)); svg.appendChild(ln(s, x1, y + 4, x2, y + 4, null, 3));
      } else if (st.step === 1) {
        /* ozonide: C–O–C bridge and C–O–O–C */
        svg.appendChild(ln(s, x1, y, 210, y - 34, null, 2.5)); svg.appendChild(ln(s, 210, y - 34, x2, y, null, 2.5));
        svg.appendChild(ln(s, x1, y, 190, y + 32, null, 2.5)); svg.appendChild(ln(s, 190, y + 32, 230, y + 32, null, 2.5)); svg.appendChild(ln(s, 230, y + 32, x2, y, null, 2.5));
        atom(210, y - 34, 'O', 'var(--neg)'); atom(190, y + 32, 'O', 'var(--neg)'); atom(230, y + 32, 'O', 'var(--neg)');
      } else {
        [[x1, x1 + 44], [x2, x2 - 44]].forEach(function (p) { svg.appendChild(ln(s, p[0], y - 4, p[1], y - 4, null, 3)); svg.appendChild(ln(s, p[0], y + 4, p[1], y + 4, null, 3)); atom(p[1], y, 'O', 'var(--neg)'); });
      }
      svg.appendChild(ln(s, x1, y, x1 - 45, y - 45, null, 2.5)); svg.appendChild(ln(s, x1, y, x1 - 45, y + 45, null, 2.5));
      svg.appendChild(ln(s, x2, y, x2 + 45, y - 45, null, 2.5)); svg.appendChild(ln(s, x2, y, x2 + 45, y + 45, null, 2.5));
      g(x1 - 45, y - 45, G[0]); g(x1 - 45, y + 45, G[1]); g(x2 + 45, y - 45, G[2]); g(x2 + 45, y + 45, G[3]);
      atom(x1, y, 'C', 'var(--text)'); atom(x2, y, 'C', 'var(--text)');
      var lab = [L('এলকিন', 'alkene'), L("অ'জনাইড (O₃ যোগ)", 'ozonide (O₃ added)'), L('Zn + H₂O: দুটা কাৰ্বনিল যৌগ', 'Zn + H₂O: two carbonyl compounds')][st.step];
      svg.appendChild(txt(s, 210, 182, 12, 'middle', 'fill:var(--brand)', lab, 700));
      var p1 = CO[key(G[0], G[1])], p2 = CO[key(G[2], G[3])];
      var html = '<b>' + L(a.as, a.en) + '</b> + O₃ → ' + L("অ'জনাইড", 'ozonide') + ' —(Zn + H₂O)→ ';
      html += st.step === 2 ? '<b>' + p1[0] + '</b> (' + L(p1[1], p1[2]) + ') + <b>' + p2[0] + '</b> (' + L(p2[1], p2[2]) + ')' : '?';
      html += '<br>' + L('নিয়ম: C=C ভাঙি প্ৰতিটো কাৰ্বনত =O বহে। উৎপাদ চিনাক্ত কৰি দ্বিবান্ধনিৰ অৱস্থান জানিব পাৰি।', 'Rule: the C=C is cut and each carbon gets =O. Identifying the products tells you where the double bond was.');
      info.innerHTML = html;
    }
    var as = k.select(L('এলকিন', 'Alkene'), opts(ALK, function (x) { return L(x.as, x.en); }), String(st.a), function (v) { st.a = +v; st.step = 0; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [as.el,
      k.button(L('পিছৰ খাপ', 'Next step'), function () { st.step = (st.step + 1) % 3; paint(); }, 'primary'),
      k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { st.step = 0; paint(); })]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 9. acidity of terminal alkynes */
  A.register('alkyne-acidity', function (root, k) {
    var h = k.h, s = k.s;
    var C = [
      { as: 'ইথেন', en: 'ethane', f: 'CH₃–CH₃', hy: 'sp³', sc: 25, pka: 50, term: false },
      { as: 'ইথিন', en: 'ethene', f: 'CH₂=CH₂', hy: 'sp²', sc: 33, pka: 44, term: false },
      { as: 'ইথাইন', en: 'ethyne', f: 'HC≡CH', hy: 'sp', sc: 50, pka: 25, term: true, eq: 'HC≡CH + Na → HC≡C⁻Na⁺ + ½H₂', pn: ["মনছ'ডিয়াম ইথাইনাইড", 'monosodium ethynide'] },
      { as: 'প্ৰপাইন', en: 'propyne', f: 'CH₃–C≡CH', hy: 'sp', sc: 50, pka: 25, term: true, eq: 'CH₃–C≡CH + NaNH₂ → CH₃–C≡C⁻Na⁺ + NH₃', pn: ["ছ'ডিয়াম প্ৰপাইনাইড", 'sodium propynide'] },
      { as: 'বিউট-2-আইন', en: 'but-2-yne', f: 'CH₃–C≡C–CH₃', hy: 'sp', sc: 50, pka: 50, term: false, nt: true }
    ];
    var st = { c: 2, added: false, t: 0 };
    var svg = mkSvg(s, 420, 200, L('এলকাইনৰ আম্লিক ধৰ্ম', 'Acidic character of alkynes'));
    root.appendChild(svg);
    var info = readout(h);
    var bubbles = [];
    function paint() {
      var c = C[st.c]; svg.innerHTML = '';
      svg.appendChild(txt(s, 115, 18, 11, 'middle', 'fill:var(--muted)', L('C–H ত কাৰ্বনৰ s-বৈশিষ্ট্য', 's-character of the C–H carbon'), 700));
      C.slice(0, 3).forEach(function (d, i) {
        var x = 35 + i * 60, hg = d.sc * 2.6, on = c.hy === d.hy;
        svg.appendChild(s('rect', { x: x, y: 170 - hg, width: 40, height: hg, style: 'fill:' + (on ? 'var(--brand)' : 'var(--grid)') }));
        svg.appendChild(txt(s, x + 20, 165 - hg, 11, 'middle', 'fill:var(--text)', d.sc + '%', 700));
        svg.appendChild(txt(s, x + 20, 184, 11, 'middle', 'fill:var(--text)', d.hy));
      });
      /* test tube with sodium */
      var tx = 300;
      svg.appendChild(s('path', { d: 'M' + (tx - 30) + ' 40 L' + (tx - 30) + ' 160 Q' + tx + ' 190 ' + (tx + 30) + ' 160 L' + (tx + 30) + ' 40', style: 'fill:none;stroke:var(--muted)', 'stroke-width': 2 }));
      svg.appendChild(s('path', { d: 'M' + (tx - 29) + ' 95 L' + (tx - 29) + ' 160 Q' + tx + ' 188 ' + (tx + 29) + ' 160 L' + (tx + 29) + ' 95 Z', style: 'fill:var(--electron);opacity:0.18' }));
      svg.appendChild(txt(s, tx, 30, 11, 'middle', 'fill:var(--text)', c.f, 700));
      if (st.added) {
        svg.appendChild(s('rect', { x: tx - 8, y: 150, width: 16, height: 10, rx: 2, style: 'fill:var(--neutron)' }));
        svg.appendChild(txt(s, tx + 40, 158, 10, 'start', 'fill:var(--muted)', 'Na'));
        if (c.term) bubbles.forEach(function (b) { svg.appendChild(s('circle', { cx: tx + b.x, cy: b.y, r: b.r, style: 'fill:none;stroke:var(--electron)', 'stroke-width': 1.5 })); });
        if (c.term) svg.appendChild(txt(s, tx + 40, 60, 11, 'start', 'fill:var(--electron)', 'H₂ ↑', 700));
      }
      var html = '<b>' + L(c.as, c.en) + '</b> (' + c.f + '): ' + L('C ৰ সংকৰণ ', 'carbon is ') + c.hy + ', ' + L('s-বৈশিষ্ট্য ', 's-character ') + c.sc + '%' +
        (c.nt ? L(' — কিন্তু ≡C–H নাই', ' — but there is no ≡C–H') : ', pK<sub>a</sub> ≈ ' + c.pka) + '<br>';
      if (!st.added) html += L('"ছ\'ডিয়াম যোগ কৰক" টিপি পৰীক্ষা কৰক।', 'Press Add sodium to test it.');
      else if (c.term) html += c.eq + ' → <b>' + L(c.pn[0], c.pn[1]) + '</b>. ' + L('s-বৈশিষ্ট্য বেছি হোৱাত sp কাৰ্বন অধিক বিদ্যুৎঋণাত্মক; ≡C–H ৰ H প্ৰ\'টন হিচাপে আঁতৰে।', 'Higher s-character makes the sp carbon more electronegative, so the ≡C–H hydrogen leaves as a proton.');
      else html += L('কোনো বিক্ৰিয়া নহয়: ', 'No reaction: ') + (c.nt ? L('ত্ৰিবান্ধনিযুক্ত কাৰ্বনত H নাই।', 'no H on the triple-bonded carbons.') : L('এই H আম্লিক নহয়।', 'these H atoms are not acidic.'));
      html += '<br>' + L('আম্লিকতা: HC≡CH > H₂C=CH₂ > CH₃–CH₃; HC≡CH > CH₃–C≡CH ≫ CH₃–C≡C–CH₃', 'Acidity: HC≡CH > H₂C=CH₂ > CH₃–CH₃; HC≡CH > CH₃–C≡CH ≫ CH₃–C≡C–CH₃');
      info.innerHTML = html;
    }
    var lp = k.loop(root, function (dt) {
      bubbles.forEach(function (b) { b.y -= 40 * dt / 1000 * b.v; if (b.y < 98) { b.y = 150; b.x = (Math.random() - 0.5) * 30; } });
      paint();
    });
    function reset() { st.added = false; lp.stop(); bubbles = []; }
    var cs = k.select(L('যৌগ', 'Compound'), opts(C, function (c) { return L(c.as, c.en) + ' (' + c.f + ')'; }), String(st.c), function (v) { st.c = +v; reset(); paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [cs.el,
      k.button(L('ছ\'ডিয়াম যোগ কৰক', 'Add sodium'), function () {
        st.added = true; bubbles = [];
        for (var i = 0; i < 7; i++) bubbles.push({ x: (Math.random() - 0.5) * 30, y: 105 + Math.random() * 45, r: 2 + Math.random() * 3, v: 0.6 + Math.random() });
        if (C[st.c].term && !k.reduceMotion) lp.start();
        paint();
      }, 'primary'),
      k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { reset(); paint(); })]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 10. ethyne from calcium carbide */
  A.register('carbide-acetylene', function (root, k) {
    var h = k.h, s = k.s;
    var MCaC2 = 64.10, MC2H2 = 26.04, MCaCO3 = 100.09, MC = 12.01, MH2O = 18.02, VM = 22.7;
    var st = { m: 64, step: 2 };
    var svg = mkSvg(s, 420, 170, L("কেলছিয়াম কাৰ্বাইডৰ পৰা ইথাইন", 'Ethyne from calcium carbide'));
    root.appendChild(svg);
    var info = readout(h);
    var STEPS = [
      { eq: 'CaCO₃ —Δ→ CaO + CO₂', a: ['তাপ (Δ)', 'heat (Δ)'] },
      { eq: 'CaO + 3C —Δ→ CaC₂ + CO', a: ["+ 3C (ক'ক)", '+ 3C (coke)'] },
      { eq: 'CaC₂ + 2H₂O → Ca(OH)₂ + C₂H₂', a: ['+ 2H₂O', '+ 2H₂O'] }
    ];
    function paint() {
      svg.innerHTML = '';
      var n = st.m / MCaC2;
      var B = [['CaCO₃', (n * MCaCO3).toFixed(0) + ' g'], ['CaO', (n * 56.08).toFixed(0) + ' g'], ['CaC₂', st.m.toFixed(0) + ' g'], ['C₂H₂', (n * MC2H2).toFixed(1) + ' g']];
      B.forEach(function (b, i) {
        var x = 12 + i * 103, on = i <= st.step + 1;
        svg.appendChild(s('rect', { x: x, y: 40, width: 84, height: 56, rx: 10, style: 'fill:' + (on ? (i === 3 ? 'var(--brand-soft)' : 'var(--surface-2)') : 'var(--canvas)') + ';stroke:' + (on ? 'var(--brand)' : 'var(--border)') }));
        svg.appendChild(txt(s, x + 42, 64, 14, 'middle', on ? 'fill:var(--text)' : 'fill:var(--muted)', b[0], 700));
        svg.appendChild(txt(s, x + 42, 84, 11, 'middle', on ? 'fill:var(--text)' : 'fill:var(--muted)', on ? b[1] : '…'));
        if (i < 3) {
          svg.appendChild(ln(s, x + 86, 68, x + 100, 68, 'stroke:' + (i <= st.step ? 'var(--brand)' : 'var(--border)'), 2.5));
          svg.appendChild(txt(s, x + 93, 116, 10, 'middle', 'fill:var(--muted)', L(STEPS[i].a[0], STEPS[i].a[1])));
        }
      });
      svg.appendChild(txt(s, 210, 22, 12, 'middle', 'fill:var(--text)', STEPS[st.step].eq, 700));
      svg.appendChild(txt(s, 210, 145, 12, 'middle', 'fill:var(--electron)', 'n(C₂H₂) = ' + n.toFixed(2) + ' mol  →  V ≈ ' + (n * VM).toFixed(1) + ' L (STP)', 700));
      info.innerHTML = L('খাপ ', 'Step ') + (st.step + 1) + ': ' + STEPS[st.step].eq + '<br>' +
        L('1 mol CaC₂ (64.1 g) ৰ পৰা 1 mol C₂H₂ (26.0 g) পোৱা যায়। ', '1 mol CaC₂ (64.1 g) gives 1 mol C₂H₂ (26.0 g). ') + st.m.toFixed(0) + ' g CaC₂ → <b>' + (n * MC2H2).toFixed(1) + ' g C₂H₂</b>, ≈ ' + (n * VM).toFixed(1) + ' L ' + L('(273 K, 1 bar)', '(273 K, 1 bar)') +
        '<br>' + L('প্ৰয়োজন: ', 'Needed: ') + (n * MCaCO3).toFixed(0) + ' g CaCO₃, ' + (3 * n * MC).toFixed(0) + ' g ' + L("ক'ক (C)", 'coke (C)') + ', ' + (2 * n * MH2O).toFixed(0) + ' g ' + L('পানী', 'water');
    }
    var sl = k.slider(L('CaC₂ ৰ ভৰ (g)', 'Mass of CaC₂ (g)'), 16, 320, 16, st.m, function (v) { st.m = v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [sl.el, k.button(L('পিছৰ খাপ', 'Next step'), function () { st.step = (st.step + 1) % 3; paint(); }, 'primary')]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 11. benzene: Kekulé structures, resonance hybrid, π cloud */
  A.register('benzene-resonance', function (root, k) {
    var h = k.h, s = k.s;
    var st = { v: 0, play: false, acc: 0 };
    var svg = mkSvg(s, 420, 210, L('বেনজিনৰ সংস্পন্দন', 'Resonance in benzene'));
    root.appendChild(svg);
    var info = readout(h);
    var VIEWS = [L('কেকুলে A', 'Kekulé A'), L('কেকুলে B', 'Kekulé B'), L('সংস্পন্দন সংকৰ', 'Resonance hybrid'), L('π ইলেকট্ৰন ডাৱৰ', 'π electron cloud')];
    function paint() {
      svg.innerHTML = '';
      var cx = 120, cy = 105, R = 70, v = poly(6, cx, cy, R, -90);
      if (st.v === 3) {
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: R, style: 'fill:none;stroke:var(--electron);opacity:0.28', 'stroke-width': 30 }));
        v.forEach(function (p) { svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 13, style: 'fill:var(--proton);opacity:0.35' })); });
      }
      var dbl = st.v === 0 ? [0, 2, 4] : (st.v === 1 ? [1, 3, 5] : []);
      ring(s, svg, v, dbl, cx, cy, 'stroke:var(--text)');
      if (st.v === 2) svg.appendChild(s('circle', { cx: cx, cy: cy, r: R * 0.6, style: 'fill:none;stroke:var(--text)', 'stroke-width': 2 }));
      v.forEach(function (p, i) {
        var q = v[(i + 1) % 6], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ox = cx + (mx - cx) * 1.3, oy = cy + (my - cy) * 1.3 + 4;
        var lab = st.v >= 2 ? '139' : (dbl.indexOf(i) >= 0 ? '133' : '154');
        svg.appendChild(txt(s, ox, oy, 10, 'middle', 'fill:' + (st.v >= 2 ? 'var(--brand)' : (lab === '133' ? 'var(--neg)' : 'var(--muted)')), lab));
      });
      /* bond-length bars */
      var bars = [['C–C', 154], [L('বেনজিন', 'benzene'), 139], ['C=C', 133]];
      svg.appendChild(txt(s, 330, 22, 11, 'middle', 'fill:var(--muted)', L('বান্ধনি দৈৰ্ঘ্য / pm', 'bond length / pm'), 700));
      bars.forEach(function (b, i) {
        var y = 45 + i * 50, w = (b[1] - 100) * 2.4, on = (i === 1 && st.v >= 2) || (i !== 1 && st.v < 2);
        svg.appendChild(s('rect', { x: 260, y: y, width: w, height: 22, style: 'fill:' + (on ? 'var(--brand)' : 'var(--grid)') }));
        svg.appendChild(txt(s, 260, y - 4, 10, 'start', 'fill:var(--text)', b[0]));
        svg.appendChild(txt(s, 264 + w, y + 15, 11, 'start', 'fill:var(--text)', String(b[1]), 700));
      });
      var T = [
        L('কেকুলে গঠন A: একান্তৰভাৱে তিনিটা C=C (133 pm) আৰু তিনিটা C–C (154 pm) — এনেহ\'লে বান্ধনি দৈৰ্ঘ্য অসমান হ\'লহেঁতেন।', 'Kekulé structure A: alternating three C=C (133 pm) and three C–C (154 pm) — the bonds would then be unequal.'),
        L('কেকুলে গঠন B: দ্বিবান্ধনিবোৰ সলনি হৈ আনটো অৱস্থান লয়। পৰমাণুৰ স্থান একে, কেৱল ইলেকট্ৰনৰ বিন্যাস বেলেগ।', 'Kekulé structure B: the double bonds sit in the other positions. The atoms do not move; only the electrons are arranged differently.'),
        L('সংস্পন্দন সংকৰ: প্ৰকৃত অণু A আৰু B ৰ মাজৰ; সকলো C–C বান্ধনি সমান (139 pm)। বৃত্তটোৱে ছটা অস্থানীভূত π ইলেকট্ৰন বুজায়।', 'Resonance hybrid: the real molecule lies between A and B; all six C–C bonds are equal (139 pm). The circle stands for the six delocalised π electrons.'),
        L('প্ৰতিটো sp² কাৰ্বনৰ অসংকৰিত 2p অৰবিটেল সমতলৰ লম্ব; ছটাই পাৰ্শ্বীয়ভাৱে অধিক্ৰমণ কৰি সমতলৰ ওপৰে-তলে দুটা বলয়ৰ দৰে π ইলেকট্ৰন ডাৱৰ গঠে। অস্থানীভৱনে বেনজিনক সুস্থিৰ কৰে।', 'Each sp² carbon has an unhybridised 2p orbital perpendicular to the ring; the six overlap sideways to form two ring-shaped π clouds above and below the plane. Delocalisation makes benzene stable.')
      ];
      info.innerHTML = '<b>' + VIEWS[st.v] + '</b>: ' + T[st.v];
    }
    var vs = k.select(L('দৃশ্য', 'View'), opts(VIEWS, function (x) { return x; }), '0', function (v) { st.v = +v; paint(); });
    var lp = k.loop(root, function (dt) { st.acc += dt; if (st.acc > 900) { st.acc = 0; st.v = st.v === 0 ? 1 : 0; vs.select.value = String(st.v); paint(); } });
    var pb = k.button(L('চলাওক', 'Play'), function () { st.play = !st.play; pb.textContent = st.play ? L('বিৰতি', 'Pause') : L('চলাওক', 'Play'); if (st.play) { if (st.v > 1) st.v = 0; lp.start(); } else lp.stop(); paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [vs.el, pb]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 12. Hückel (4n + 2) aromaticity checker */
  A.register('huckel-check', function (root, k) {
    var h = k.h, s = k.s;
    var SP = [
      { as: 'বেনজিন', en: 'benzene', n: [6], d: [[0, 2, 4]], q: '', planar: true, conj: true, pi: 6 },
      { as: "চাইক্ল'পেণ্টাডাইইনাইল এনায়ন", en: 'cyclopentadienyl anion', n: [5], d: [[1, 3]], q: '⊖', planar: true, conj: true, pi: 6 },
      { as: "চাইক্ল'হেপ্টাট্ৰাইইনাইল কেটায়ন", en: 'cycloheptatrienyl cation', n: [7], d: [[1, 3, 5]], q: '⊕', planar: true, conj: true, pi: 6 },
      { as: 'নেফথেলিন', en: 'naphthalene', n: [6, 6], d: 'c', q: '', planar: true, conj: true, pi: 10 },
      { as: 'এনথ্ৰাছিন', en: 'anthracene', n: [6, 6, 6], d: 'c', q: '', planar: true, conj: true, pi: 14 },
      { as: "চাইক্ল'বিউটাডাইইন", en: 'cyclobutadiene', n: [4], d: [[0, 2]], q: '', planar: true, conj: true, pi: 4 },
      { as: "চাইক্ল'অক্টাটেট্ৰাইন", en: 'cyclooctatetraene', n: [8], d: [[0, 2, 4, 6]], q: '', planar: false, conj: true, pi: 8 },
      { as: "চাইক্ল'পেণ্টাডাইইন", en: 'cyclopentadiene', n: [5], d: [[1, 3]], q: '', planar: true, conj: false, pi: 4 }
    ];
    var st = { i: 0 };
    var svg = mkSvg(s, 420, 180, L('হুকেলৰ নীতি', "Hückel's rule"));
    root.appendChild(svg);
    var info = readout(h);
    function paint() {
      var c = SP[st.i]; svg.innerHTML = '';
      var nr = c.n.length, r = nr > 1 ? 40 : 58, cx0 = 130 - (nr - 1) * r * Math.sqrt(3) / 2;
      c.n.forEach(function (n, j) {
        var cx = cx0 + j * r * Math.sqrt(3), cy = 92, v = poly(n, cx, cy, r, n === 4 || n === 8 ? -90 + 180 / n : -90);
        ring(s, svg, v, c.d === 'c' ? [] : c.d[j], cx, cy, 'stroke:var(--text)');
        if (c.d === 'c') svg.appendChild(s('circle', { cx: cx, cy: cy, r: r * 0.55, style: 'fill:none;stroke:var(--text)', 'stroke-width': 2 }));
        if (!c.conj) { var p = v[0]; svg.appendChild(txt(s, p[0], p[1] - 8, 10, 'middle', 'fill:var(--neg)', 'CH₂ (sp³)', 700)); }
        if (c.q) svg.appendChild(txt(s, cx, cy + 6, 18, 'middle', 'fill:var(--accent)', c.q, 700));
      });
      if (!c.planar) svg.appendChild(txt(s, 130, 172, 10, 'middle', 'fill:var(--neg)', L('টাব আকৃতি (অসমতলীয়)', 'tub-shaped (not planar)'), 700));
      var m = (c.pi - 2) / 4, ok = Number.isInteger(m) && m >= 0;
      var ar = c.planar && c.conj && ok;
      var Y = function (b) { return b ? '✓' : '✗'; };
      var rows = [[L('চক্ৰীয়', 'cyclic'), true], [L('সমতলীয়', 'planar'), c.planar], [L('সম্পূৰ্ণ অস্থানীভৱন', 'fully conjugated ring'), c.conj], ['π e⁻ = 4n + 2', ok]];
      rows.forEach(function (rw, i) {
        svg.appendChild(txt(s, 262, 40 + i * 24, 12, 'start', 'fill:' + (rw[1] ? 'var(--ok)' : 'var(--bad)'), Y(rw[1]) + ' ' + rw[0], 700));
      });
      svg.appendChild(txt(s, 262, 148, 13, 'start', 'fill:' + (ar ? 'var(--ok)' : 'var(--bad)'), ar ? L("এৰ'মেটিক", 'aromatic') : L("এৰ'মেটিক নহয়", 'not aromatic'), 700));
      info.innerHTML = '<b>' + L(c.as, c.en) + '</b>: π ' + L('ইলেকট্ৰন', 'electrons') + ' = <b>' + c.pi + '</b>; 4n + 2 = ' + c.pi + ' → n = ' + (ok ? '<b>' + m + '</b>' : (m.toFixed(1) + L(' (পূৰ্ণ সংখ্যা নহয়)', ' (not a whole number)'))) +
        '<br>' + (ar ? L("তিনিওটা চৰ্ত পূৰণ হৈছে → এৰ'মেটিক (বিশেষ সুস্থিৰতা)।", 'All conditions are met → aromatic (extra stability).') :
          (!c.conj ? L('এটা sp³ CH₂ য়ে চক্ৰটো ভাঙি দিয়ে — π ইলেকট্ৰন চক্ৰৰ চাৰিওফালে অস্থানীভূত হ\'ব নোৱাৰে।', 'An sp³ CH₂ breaks the ring of p orbitals — the π electrons cannot be delocalised all round.') :
            (!c.planar ? L('অণুটো সমতলীয় নহয়, তদুপৰি 8 টা π ইলেকট্ৰন 4n + 2 নহয়।', 'The molecule is not planar, and 8 π electrons is not 4n + 2 anyway.') : L('π ইলেকট্ৰন 4n + 2 নহয় (4n)।', 'The π electron count is 4n, not 4n + 2.'))));
    }
    var ss = k.select(L('প্ৰজাতি', 'Species'), opts(SP, function (x) { return L(x.as, x.en); }), '0', function (v) { st.i = +v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [ss.el]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 13. electrophilic substitution: three steps */
  A.register('eas-mechanism', function (root, k) {
    var h = k.h, s = k.s;
    var R = [
      { key: 'Nitration', as: 'নাইট্ৰেছন', en: 'nitration', r1: 'HNO₃ + H₂SO₄', reag: ['গাঢ় HNO₃ + গাঢ় H₂SO₄, 323–333 K', 'conc. HNO₃ + conc. H₂SO₄, 323–333 K'], E: 'NO₂⁺', En: ["নাইট্ৰ'নিয়াম আয়ন", 'nitronium ion'], gen: 'HNO₃ + H₂SO₄ ⇌ H₂O⁺–NO₂ + HSO₄⁻ ;  H₂O⁺–NO₂ ⇌ H₂O + NO₂⁺', base: 'HSO₄⁻', back: 'H₂SO₄', sub: 'NO₂', p: ["নাইট্ৰ'বেনজিন", 'nitrobenzene'] },
      { key: 'Chlorination', as: "ক্ল'ৰিনেছন", en: 'chlorination', r1: 'Cl₂ / AlCl₃', reag: ['Cl₂, অনাৰ্দ্ৰ AlCl₃ (বা FeCl₃)', 'Cl₂, anhydrous AlCl₃ (or FeCl₃)'], E: 'Cl⁺', En: ["ক্ল'ৰ'নিয়াম আয়ন", 'chloronium ion'], gen: 'Cl–Cl + AlCl₃ → Cl⁺ + [AlCl₄]⁻', base: '[AlCl₄]⁻', back: 'HCl + AlCl₃', sub: 'Cl', p: ["ক্ল'ৰ'বেনজিন", 'chlorobenzene'] },
      { key: 'Sulphonation', as: "ছালফ'নেছন", en: 'sulphonation', r1: 'H₂SO₄ (SO₃)', reag: ['ধূমায়মান H₂SO₄ (অলিয়াম), Δ', 'fuming H₂SO₄ (oleum), Δ'], E: 'SO₃', En: ['ছালফাৰ ট্ৰাইঅক্সাইড', 'sulphur trioxide'], gen: '2H₂SO₄ ⇌ SO₃ + H₃O⁺ + HSO₄⁻', base: 'HSO₄⁻', back: 'H₂SO₄', sub: 'SO₃H', p: ['বেনজিন ছালফনিক এছিড', 'benzenesulphonic acid'] },
      { key: 'Friedel–Crafts alkylation', as: 'ফ্ৰিডেল ক্ৰাফটছ এলকাইলেছন', en: 'Friedel–Crafts alkylation', r1: 'CH₃Cl / AlCl₃', reag: ['CH₃Cl, অনাৰ্দ্ৰ AlCl₃', 'CH₃Cl, anhydrous AlCl₃'], E: 'CH₃⁺', En: ['মিথাইল কাৰ্বকেটায়ন', 'methyl carbocation'], gen: 'CH₃–Cl + AlCl₃ → CH₃⁺ + [AlCl₄]⁻', base: '[AlCl₄]⁻', back: 'HCl + AlCl₃', sub: 'CH₃', p: ['টলুইন', 'toluene'] },
      { key: 'Friedel–Crafts acylation', as: 'ফ্ৰিডেল ক্ৰাফটছ এছাইলেছন', en: 'Friedel–Crafts acylation', r1: 'CH₃COCl / AlCl₃', reag: ['CH₃COCl, অনাৰ্দ্ৰ AlCl₃', 'CH₃COCl, anhydrous AlCl₃'], E: 'CH₃C⁺=O', En: ['এছিটাইল কেটায়ন (এছাইলিয়াম আয়ন)', 'acetyl cation (acylium ion)'], gen: 'CH₃COCl + AlCl₃ → CH₃C⁺=O + [AlCl₄]⁻', base: '[AlCl₄]⁻', back: 'HCl + AlCl₃', sub: 'COCH₃', p: ["এছিট'ফিন'ন", 'acetophenone'] }
    ];
    var st = { r: 0, step: 0 };
    var svg = mkSvg(s, 420, 200, L('ইলেকট্ৰনপ্ৰেমী প্ৰতিস্থাপন', 'Electrophilic substitution'));
    root.appendChild(svg);
    var info = readout(h);
    var SL = [['বিক্ৰিয়ক', 'Reactants'], ['1. E⁺ উৎপাদন', '1. Make E⁺'], ['2. σ-জটিল', '2. σ-complex'], ['3. H⁺ অপসাৰণ', '3. Lose H⁺']];
    function paint() {
      var r = R[st.r]; svg.innerHTML = '';
      SL.forEach(function (n, j) { pill(s, svg, 6 + j * 103, 6, 97, 22, st.step === j, L(n[0], n[1])); });
      var cx = 150, cy = 120, Rr = 45, v = poly(6, cx, cy, Rr, -90);
      if (st.step < 2) {
        ring(s, svg, v, [], cx, cy, 'stroke:var(--text)');
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: Rr * 0.6, style: 'fill:none;stroke:var(--text)', 'stroke-width': 2 }));
        if (st.step === 1) {
          svg.appendChild(s('circle', { cx: 300, cy: 80, r: 26, style: 'fill:var(--alpha)' }));
          svg.appendChild(txt(s, 300, 84, r.E.length > 5 ? 9 : 12, 'middle', 'fill:#fff', r.E, 700));
          svg.appendChild(s('path', { d: 'M180 95 Q230 60 272 78', style: 'fill:none;stroke:var(--electron)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
          svg.appendChild(txt(s, 300, 124, 10, 'middle', 'fill:var(--muted)', L(r.En[0], r.En[1])));
        } else {
          svg.appendChild(txt(s, 300, 110, 11, 'middle', 'fill:var(--text)', '+ ' + r.r1, 700));
        }
      } else if (st.step === 2) {
        /* arenium ion: sp3 carbon at the top, positive charge delocalised over the other five */
        ring(s, svg, v, [], cx, cy, 'stroke:var(--text)');
        svg.appendChild(s('path', { d: 'M' + (cx - 30) + ' ' + (cy - 14) + ' A 32 32 0 1 0 ' + (cx + 30) + ' ' + (cy - 14), style: 'fill:none;stroke:var(--text)', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
        svg.appendChild(txt(s, cx, cy + 10, 16, 'middle', 'fill:var(--accent)', '+', 700));
        var t = v[0];
        svg.appendChild(ln(s, t[0], t[1], t[0] - 26, t[1] - 22)); svg.appendChild(ln(s, t[0], t[1], t[0] + 26, t[1] - 22));
        svg.appendChild(txt(s, t[0] - 32, t[1] - 24, 12, 'middle', 'fill:var(--text)', 'H', 700));
        svg.appendChild(txt(s, t[0] + 30, t[1] - 24, 11, 'start', 'fill:var(--alpha)', r.E.replace('⁺', ''), 700));
        svg.appendChild(txt(s, t[0] + 50, t[1] + 6, 10, 'start', 'fill:var(--muted)', 'sp³'));
        svg.appendChild(txt(s, 310, 120, 11, 'middle', 'fill:var(--muted)', L('এৰিনিয়াম আয়ন', 'arenium ion'), 700));
      } else {
        ring(s, svg, v, [], cx, cy, 'stroke:var(--text)');
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: Rr * 0.6, style: 'fill:none;stroke:var(--text)', 'stroke-width': 2 }));
        var tp = v[0];
        svg.appendChild(ln(s, tp[0], tp[1], tp[0], tp[1] - 24));
        svg.appendChild(txt(s, tp[0], tp[1] - 30, 12, 'middle', 'fill:var(--alpha)', r.sub, 700));
        svg.appendChild(txt(s, 310, 110, 12, 'middle', 'fill:var(--text)', L(r.p[0], r.p[1]), 700));
        svg.appendChild(txt(s, 310, 130, 11, 'middle', 'fill:var(--muted)', '+ ' + r.back));
      }
      var T = [
        L('<b>বিক্ৰিয়ক:</b> বেনজিন + ', '<b>Reactants:</b> benzene + ') + L(r.reag[0], r.reag[1]),
        L('<b>খাপ 1 — ইলেকট্ৰনপ্ৰেমী উৎপাদন:</b> ', '<b>Step 1 — generation of the electrophile:</b> ') + r.gen + ' → E = <b>' + r.E + '</b> (' + L(r.En[0], r.En[1]) + ')',
        L('<b>খাপ 2 — σ-জটিল (এৰিনিয়াম আয়ন):</b> π ইলেকট্ৰনে E ক আক্ৰমণ কৰে; আক্ৰান্ত কাৰ্বন sp³ হয়, ধনাত্মক আধান সংস্পন্দনেৰে বাকী পাঁচটা কাৰ্বনত বিস্তৃত হয়। এৰ\'মেটিক বৈশিষ্ট্য সাময়িকভাৱে হেৰায় — এই খাপটো লেহেমীয়া।', '<b>Step 2 — σ-complex (arenium ion):</b> the π electrons attack E; the attacked carbon becomes sp³ and the positive charge is spread over the other five carbons by resonance. Aromatic character is lost for a moment — this is the slow step.'),
        L('<b>খাপ 3 — প্ৰ\'টন অপসাৰণ:</b> ', '<b>Step 3 — loss of a proton:</b> ') + r.base + L(' এ sp³ কাৰ্বনৰ H⁺ আঁতৰায়; এৰ\'মেটিক চক্ৰ ঘূৰি আহে → ', ' removes H⁺ from the sp³ carbon; the aromatic ring is restored → ') + '<b>' + L(r.p[0], r.p[1]) + '</b> + ' + r.back
      ];
      info.innerHTML = '<b>' + L(r.as, r.en) + '</b><br>' + T[st.step];
    }
    var rs = k.select(L('বিক্ৰিয়া', 'Reaction'), opts(R, function (x) { return L(x.as, x.key); }), '0', function (v) { st.r = +v; st.step = 0; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [rs.el,
      k.button(L('আগৰ খাপ', 'Back'), function () { st.step = Math.max(0, st.step - 1); paint(); }),
      k.button(L('পিছৰ খাপ', 'Next step'), function () { st.step = (st.step + 1) % 4; paint(); }, 'primary')]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 14. directive influence of substituents */
  A.register('directive-influence', function (root, k) {
    var h = k.h, s = k.s;
    /* t: 'op' or 'm'; act: activating?; why: reason; ex: nitration example */
    var SUB = [
      { f: 'OH', t: 'op', act: true, why: ["O ৰ নিঃসংগ ইলেকট্ৰন যোৰ সংস্পন্দনেৰে চক্ৰলৈ যায় (+R); −I প্ৰভাৱতকৈ সংস্পন্দন প্ৰভাৱ শক্তিশালী", 'the lone pair on O is fed into the ring by resonance (+R), which outweighs its −I effect'], ex: ["ফিনল → o- আৰু p-নাইট্ৰ'ফিনল", 'phenol → o- and p-nitrophenol'] },
      { f: 'NH₂', t: 'op', act: true, why: ["N ৰ নিঃসংগ যোৰ সংস্পন্দনেৰে চক্ৰলৈ যায় (+R)", 'the lone pair on N is fed into the ring (+R)'], ex: ['এনিলিনৰ o- আৰু p- উৎপাদ', 'o- and p- products of aniline'] },
      { f: 'OCH₃', t: 'op', act: true, why: ["O ৰ নিঃসংগ যোৰৰ +R প্ৰভাৱ", '+R effect of the lone pair on O'], ex: ["এনিছ'লৰ o- আৰু p- উৎপাদ", 'o- and p- products of anisole'] },
      { f: 'CH₃', t: 'op', act: true, why: ['ইলেকট্ৰন দান কৰা +I প্ৰভাৱ আৰু অতিসংযুগ্মন', 'electron-releasing +I effect and hyperconjugation'], ex: ["টলুইন → o- আৰু p-নাইট্ৰ'টলুইন", 'toluene → o- and p-nitrotoluene'] },
      { f: 'Cl', t: 'op', act: false, why: ['প্ৰবল −I য়ে চক্ৰৰ ইলেকট্ৰন ঘনত্ব কমায় (নিষ্ক্ৰিয়কাৰী), কিন্তু +R য়ে o- আৰু p- ত m- তকৈ বেছি ঘনত্ব ৰাখে', 'strong −I lowers the electron density of the ring (deactivating), but +R keeps more density at o- and p- than at m-'], ex: ["ক্ল'ৰ'বেনজিন → o- আৰু p-নাইট্ৰ'ক্ল'ৰ'বেনজিন", 'chlorobenzene → o- and p-nitrochlorobenzene'] },
      { f: 'Br', t: 'op', act: false, why: ['Cl ৰ দৰে: −I → নিষ্ক্ৰিয়কাৰী, +R → o-/p- নিৰ্দেশী', 'as for Cl: −I → deactivating, +R → o-/p- directing'], ex: ["ব্ৰ'ম'বেনজিন → o- আৰু p- উৎপাদ", 'bromobenzene → o- and p- products'] },
      { f: 'NO₂', t: 'm', act: false, why: ['প্ৰবল −I আৰু −R: সংস্পন্দনে o- আৰু p- ত ধনাত্মক আধান ৰাখে; m- তুলনামূলকভাৱে ইলেকট্ৰনসমৃদ্ধ', 'strong −I and −R: resonance leaves positive charge at o- and p-; m- is relatively richer in electrons'], ex: ["নাইট্ৰ'বেনজিন → m-ডাইনাইট্ৰ'বেনজিন", 'nitrobenzene → m-dinitrobenzene'] },
      { f: 'CN', t: 'm', act: false, why: ['−I আৰু −R প্ৰভাৱ', '−I and −R effects'], ex: ['m- উৎপাদ', 'm- product'] },
      { f: 'CHO', t: 'm', act: false, why: ['C=O ৰ −I আৰু −R প্ৰভাৱ', '−I and −R effects of C=O'], ex: ["বেনজেলডিহাইড → m-নাইট্ৰ'বেনজেলডিহাইড", 'benzaldehyde → m-nitrobenzaldehyde'] },
      { f: 'COOH', t: 'm', act: false, why: ['C=O ৰ −I আৰু −R প্ৰভাৱ', '−I and −R effects of C=O'], ex: ["বেনজ'য়িক এছিড → m-নাইট্ৰ'বেনজ'য়িক এছিড", 'benzoic acid → m-nitrobenzoic acid'] },
      { f: 'SO₃H', t: 'm', act: false, why: ['−I আৰু −R প্ৰভাৱ', '−I and −R effects'], ex: ['m- উৎপাদ', 'm- product'] }
    ];
    var st = { i: 0 };
    var svg = mkSvg(s, 420, 200, L('দিশনিৰ্দেশী প্ৰভাৱ', 'Directive influence'));
    root.appendChild(svg);
    var info = readout(h);
    function paint() {
      var c = SUB[st.i]; svg.innerHTML = '';
      var cx = 140, cy = 115, R = 52, v = poly(6, cx, cy, R, -90);
      ring(s, svg, v, [1, 3, 5], cx, cy, 'stroke:var(--text)');
      svg.appendChild(ln(s, v[0][0], v[0][1], v[0][0], v[0][1] - 26));
      svg.appendChild(txt(s, v[0][0], v[0][1] - 32, 13, 'middle', 'fill:var(--alpha)', c.f, 700));
      var pos = { o: [1, 5], m: [2, 4], p: [3] };
      var good = c.t === 'op' ? ['o', 'p'] : ['m'];
      ['o', 'm', 'p'].forEach(function (key) {
        pos[key].forEach(function (i) {
          var p = v[i], ox = cx + (p[0] - cx) * 1.38, oy = cy + (p[1] - cy) * 1.38, on = good.indexOf(key) >= 0;
          svg.appendChild(s('circle', { cx: ox, cy: oy, r: 13, style: 'fill:' + (on ? 'var(--ok)' : 'var(--surface-2)') + ';stroke:' + (on ? 'var(--ok)' : 'var(--border)') }));
          svg.appendChild(txt(s, ox, oy + 4, 11, 'middle', on ? 'fill:#fff' : 'fill:var(--muted)', key, 700));
          if (key !== 'm') {
            var dx = cx + (p[0] - cx) * 0.62, dy = cy + (p[1] - cy) * 0.62 + 4;
            svg.appendChild(txt(s, dx, dy, 11, 'middle', 'fill:' + (c.t === 'op' ? 'var(--electron)' : 'var(--neg)'), c.t === 'op' ? 'δ⁻' : 'δ⁺', 700));
          }
        });
      });
      svg.appendChild(txt(s, 250, 60, 13, 'start', 'fill:var(--text)', c.t === 'op' ? L('অৰ্থ\'- আৰু পেৰা- নিৰ্দেশী', 'ortho/para director') : L('মেটা- নিৰ্দেশী', 'meta director'), 700));
      svg.appendChild(txt(s, 250, 84, 12, 'start', 'fill:' + (c.act ? 'var(--ok)' : 'var(--bad)'), c.act ? L('সক্ৰিয়কাৰী', 'activating') : L('নিষ্ক্ৰিয়কাৰী', 'deactivating'), 700));
      svg.appendChild(txt(s, 250, 108, 10, 'start', 'fill:var(--muted)', L('সেউজীয়া = E⁺ প্ৰৱেশৰ স্থান', 'green = where E⁺ enters')));
      info.innerHTML = '<b>–' + c.f + '</b>: ' + (c.t === 'op' ? L("অৰ্থ'- আৰু পেৰা- নিৰ্দেশী", 'ortho- and para-directing') : L('মেটা- নিৰ্দেশী', 'meta-directing')) + ', ' + (c.act ? L('সক্ৰিয়কাৰী (বেনজিনতকৈ সহজে বিক্ৰিয়া)', 'activating (reacts faster than benzene)') : L('নিষ্ক্ৰিয়কাৰী (বেনজিনতকৈ লেহেমীয়া)', 'deactivating (reacts more slowly than benzene)')) +
        '<br>' + L('কাৰণ: ', 'Why: ') + L(c.why[0], c.why[1]) + '<br>' + L('উদাহৰণ (নাইট্ৰেছন): ', 'Example (nitration): ') + L(c.ex[0], c.ex[1]);
    }
    var ss = k.select(L('প্ৰতিস্থাপক', 'Substituent'), opts(SUB, function (x) { return '–' + x.f; }), '0', function (v) { st.i = +v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [ss.el]));
    root.appendChild(info);
    paint();
  });
})();
