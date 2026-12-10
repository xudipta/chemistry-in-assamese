/* Animations for Class 11, Chapter 12: Organic Chemistry – Some Basic Principles and Techniques
   (জৈৱ ৰসায়ন- কিছুমান মূলনীতি আৰু কৌশল).
   Registered: hybrid-shapes, struct-forms, alkane-namer, fg-namer, isomer-types, bond-fission, nu-el-sorter,
   inductive-acid, resonance-stepper, hyperconj, purify-picker, tlc-rf, lassaigne, quant-calc
   Controls are English (app UI); read-outs follow the reader's language: L('assamese', 'english'). */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;   /* L(assamese, english) */
  var SUBS = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n) { return String(n).split('').map(function (c) { return SUBS[+c]; }).join(''); }
  function txt(s, x, y, size, anchor, style, text, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function f(v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); }
  function setOptions(sel, opts, value) {
    sel.innerHTML = '';
    opts.forEach(function (o) {
      var op = document.createElement('option');
      op.value = o.value; op.textContent = o.label;
      if (String(o.value) === String(value)) op.selected = true;
      sel.appendChild(op);
    });
  }

  /* ---- a tiny skeleton-structure renderer shared by several animations ----
     atoms: {x, y, t: label ('' = bare carbon vertex), c: charge text, hl: highlight, dot: radical}
     bonds: [i, j, order (1, 1.5, 2, 3), highlight] */
  function skel(s, g, atoms, bonds, o) {
    o = o || {};
    var fs = o.fs || 14;
    function rad(a, ux) { return a.t ? Math.min(16, 6 + 3.4 * a.t.length * Math.abs(ux)) + 3 : 0; }
    bonds.forEach(function (b) {
      var p = atoms[b[0]], q = atoms[b[1]];
      var dx = q.x - p.x, dy = q.y - p.y, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
      var ra = rad(p, ux), rb = rad(q, ux);
      var x1 = p.x + ux * ra, y1 = p.y + uy * ra, x2 = q.x - ux * rb, y2 = q.y - uy * rb, nx = -uy, ny = ux;
      var col = b[3] ? 'var(--accent)' : 'var(--text)';
      var lines = b[2] === 3 ? [[-3.6, 0], [0, 0], [3.6, 0]] : b[2] === 2 ? [[-2.4, 0], [2.4, 0]] : b[2] === 1.5 ? [[-2.4, 0], [2.4, 1]] : [[0, 0]];
      lines.forEach(function (d) {
        g.appendChild(s('line', { x1: x1 + nx * d[0], y1: y1 + ny * d[0], x2: x2 + nx * d[0], y2: y2 + ny * d[0], style: 'stroke:' + col, 'stroke-width': b[3] ? 2.4 : 1.8, 'stroke-linecap': 'round', 'stroke-dasharray': d[1] ? '3 3' : null }));
      });
    });
    atoms.forEach(function (a) {
      if (a.t) g.appendChild(txt(s, a.x, a.y + fs * 0.36, fs, 'middle', 'fill:' + (a.hl ? 'var(--accent)' : 'var(--text)'), a.t, 600));
      if (a.c) {
        var cx = a.x + (a.t ? 5 + 4 * a.t.length : 8), pos = a.c.indexOf('+') >= 0;
        g.appendChild(txt(s, cx, a.y - (a.t ? 8 : 9), 13, 'start', 'fill:' + (pos ? 'var(--bad)' : 'var(--electron)'), a.c, 700));
      }
      if (a.dot) g.appendChild(s('circle', { cx: a.x + (a.t ? 6 + 4 * a.t.length : 7), cy: a.y - 9, r: 2.6, style: 'fill:var(--accent)' }));
    });
  }
  /* zig-zag points: n vertices centred on (cx, cy) */
  function zig(n, cx, cy, dx, dy, firstUp) {
    var pts = [], x0 = cx - (n - 1) * dx / 2;
    for (var i = 0; i < n; i++) {
      var up = (i % 2 === 0) ? !!firstUp : !firstUp;
      pts.push({ x: x0 + i * dx, y: up ? cy - dy : cy + dy, up: up, t: '' });
    }
    return pts;
  }
  function chainBonds(n, start) { var b = []; for (var i = 0; i < n - 1; i++) b.push([start + i, start + i + 1, 1]); return b; }

  /* ================================================================== 1. hybridisation and shape */
  A.register('hybrid-shapes', function (root, k) {
    var h = k.h, s = k.s, CX = 210, CY = 135, SC = 78;
    var svg = s('svg', { viewBox: '0 0 420 270', 'class': 'anim-svg', role: 'img', 'aria-label': L('কাৰ্বনৰ সংকৰণ আৰু অণুৰ আকৃতি', 'Hybridisation of carbon and molecular shape') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var r3 = 1 / Math.sqrt(3);
    var M = {
      sp3: { f: 'CH₄', atoms: [['C', 0, 0, 0], ['H', r3, r3, r3], ['H', r3, -r3, -r3], ['H', -r3, r3, -r3], ['H', -r3, -r3, r3]],
        bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], p: [], ang: '109.5°', s: 25, sig: 4, pi: 0, cc: '—' },
      sp2: { f: 'CH₂=CH₂', atoms: [['C', -0.62, 0, 0], ['C', 0.62, 0, 0], ['H', -1.07, 0.78, 0], ['H', -1.07, -0.78, 0], ['H', 1.07, 0.78, 0], ['H', 1.07, -0.78, 0]],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], p: [[0, [0, 0, 1]], [1, [0, 0, 1]]], ang: '120°', s: 33, sig: 5, pi: 1, cc: '134 pm' },
      sp: { f: 'HC≡CH', atoms: [['C', -0.56, 0, 0], ['C', 0.56, 0, 0], ['H', -1.5, 0, 0], ['H', 1.5, 0, 0]],
        bonds: [[0, 1, 3], [0, 2, 1], [1, 3, 1]], p: [[0, [0, 0, 1]], [1, [0, 0, 1]], [0, [0, 1, 0]], [1, [0, 1, 0]]], ang: '180°', s: 50, sig: 3, pi: 2, cc: '120 pm' }
    };
    var st = { m: 'sp3', a: 0.6, run: !k.reduceMotion };
    function rot(v) {
      var c = Math.cos(st.a), sn = Math.sin(st.a), x = v[0] * c + v[2] * sn, z = -v[0] * sn + v[2] * c, y = v[1];
      var t = 0.38, ct = Math.cos(t), stt = Math.sin(t), y2 = y * ct - z * stt, z2 = y * stt + z * ct;
      return [x, y2, z2];
    }
    function P(v) { var r = rot(v); return { x: CX + r[0] * SC, y: CY - r[1] * SC, z: r[2] }; }
    function draw() {
      svg.innerHTML = '';
      var m = M[st.m], items = [];
      var pts = m.atoms.map(function (a) { return P([a[1], a[2], a[3]]); });
      m.p.forEach(function (pp) {
        var c = m.atoms[pp[0]];
        [1, -1].forEach(function (sg) {
          var d = pp[1], tip = [c[1] + sg * d[0] * 0.55, c[2] + sg * d[1] * 0.55, c[3] + sg * d[2] * 0.55];
          var a0 = pts[pp[0]], a1 = P(tip), mx = (a0.x + a1.x) / 2, my = (a0.y + a1.y) / 2;
          var L2 = Math.sqrt(Math.pow(a1.x - a0.x, 2) + Math.pow(a1.y - a0.y, 2));
          items.push({ z: (a0.z + a1.z) / 2 - 0.01, el: s('ellipse', { cx: mx, cy: my, rx: Math.max(10, L2 / 2 + 4), ry: 10, transform: 'rotate(' + (Math.atan2(a1.y - a0.y, a1.x - a0.x) * 180 / Math.PI) + ' ' + mx + ' ' + my + ')', style: 'fill:var(--electron);fill-opacity:' + (sg > 0 ? 0.32 : 0.18) + ';stroke:var(--electron);stroke-width:1' }) });
        });
      });
      m.bonds.forEach(function (b) {
        var p = pts[b[0]], q = pts[b[1]], g = s('g');
        var dx = q.x - p.x, dy = q.y - p.y, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
        var offs = b[2] === 3 ? [-4, 0, 4] : b[2] === 2 ? [-2.6, 2.6] : [0];
        offs.forEach(function (o) { g.appendChild(s('line', { x1: p.x + nx * o, y1: p.y + ny * o, x2: q.x + nx * o, y2: q.y + ny * o, style: 'stroke:var(--muted)', 'stroke-width': 3, 'stroke-linecap': 'round' })); });
        items.push({ z: Math.min(p.z, q.z) - 0.02, el: g }); /* bonds stay under the atoms they join */
      });
      pts.forEach(function (p, i) {
        var isC = m.atoms[i][0] === 'C', g = s('g'), r = (isC ? 13 : 9) * (1 + p.z * 0.12);
        g.appendChild(s('circle', { cx: p.x, cy: p.y, r: r, style: 'fill:' + (isC ? 'var(--text)' : 'var(--surface-2)') + ';stroke:var(--text);stroke-width:1.2' }));
        g.appendChild(txt(s, p.x, p.y + 4, isC ? 12 : 10, 'middle', 'fill:' + (isC ? 'var(--canvas)' : 'var(--text)'), m.atoms[i][0], 700));
        items.push({ z: p.z, el: g });
      });
      items.sort(function (a, b) { return a.z - b.z; }).forEach(function (it) { svg.appendChild(it.el); });
      svg.appendChild(txt(s, 12, 22, 15, 'start', 'fill:var(--text)', m.f, 700));
      svg.appendChild(txt(s, 12, 42, 13, 'start', 'fill:var(--accent)', st.m.replace('3', '³').replace('2', '²') + ' · ' + m.ang, 700));
      svg.appendChild(txt(s, 408, 22, 12, 'end', 'fill:var(--muted)', 's: ' + m.s + '%', 600));
      if (m.p.length) svg.appendChild(txt(s, 408, 258, 11, 'end', 'fill:var(--electron)', L('নীলা: অসংকৰিত p অৰবিটেল (π)', 'blue: unhybridised p orbitals (π)'), 600));
    }
    function paint() {
      var m = M[st.m];
      var nm = { sp3: L('মিথেন', 'Methane'), sp2: L('ইথিন', 'Ethene'), sp: L('ইথাইন', 'Ethyne') }[st.m];
      var shape = { sp3: L('চতুৰ্ফলকীয়', 'tetrahedral'), sp2: L('সমতলীয় ত্ৰিভুজ', 'trigonal planar'), sp: L('ৰৈখিক', 'linear') }[st.m];
      var hyb = st.m.replace('3', '³').replace('2', '²');
      info.innerHTML = '<b>' + nm + ' (' + m.f + ')</b> — ' + hyb + ' · ' + shape + ' · ' + L('বান্ধনি কোণ', 'bond angle') + ' <b>' + m.ang + '</b> · s ' + L('ধৰ্ম', 'character') + ' <b>' + m.s + '%</b><br>' +
        'σ: <b>' + m.sig + '</b> · π: <b>' + m.pi + '</b>' + (m.pi ? ' · C–C ' + L('দৈৰ্ঘ্য', 'length') + ' <b>' + m.cc + '</b>' : ' · ' + L('ইথেনত C–C 154 pm', 'C–C in ethane: 154 pm')) + '<br>' +
        L('s ধৰ্ম বাঢ়িলে (sp³ → sp² → sp) বান্ধনি চুটি আৰু শক্তিশালী হয়, কাৰ্বনৰ বিদ্যুৎঋণাত্মকতা বাঢ়ে: C–C 154 pm → C=C 134 pm → C≡C 120 pm।', 'More s character (sp³ → sp² → sp) gives shorter, stronger bonds and a more electronegative carbon: C–C 154 pm → C=C 134 pm → C≡C 120 pm.');
      draw();
    }
    var sel = k.select(L('অণু', 'Molecule'), [{ value: 'sp3', label: 'CH₄ (sp³)' }, { value: 'sp2', label: 'C₂H₄ (sp²)' }, { value: 'sp', label: 'C₂H₂ (sp)' }], st.m, function (v) { st.m = v; paint(); });
    var pb = k.button(st.run ? 'Pause' : 'Play', function () { st.run = !st.run; pb.textContent = st.run ? 'Pause' : 'Play'; if (st.run) lp.start(); else lp.stop(); });
    root.appendChild(h('div', { 'class': 'row' }, [sel.el, pb]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) { st.a += dt * 0.7; draw(); });
    paint();
    if (st.run) lp.start();
  });

  /* ================================================================== 2. complete / condensed / bond-line */
  A.register('struct-forms', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 250', 'class': 'anim-svg', role: 'img', 'aria-label': L('গঠন সংকেতৰ প্ৰকাৰ', 'Kinds of structural formula') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var HH = ['H', 'H'];
    var MOLS = {
      bb: { n: L('2-ব্ৰ\'ম\'বিউটেন', '2-bromobutane'), mf: 'C₄H₉Br', cond: 'CH₃CHBrCH₂CH₃', C: [HH, ['H', 'Br'], HH, HH], b: [1, 1, 1], R: 'H', nH: 9 },
      p3: { n: L('পেণ্টেন-3-অ\'ন', 'pentan-3-one'), mf: 'C₅H₁₀O', cond: 'CH₃CH₂COCH₂CH₃', C: [HH, HH, ['=O', null], HH, HH], b: [1, 1, 1, 1], R: 'H', nH: 10 },
      bol: { n: L('বিউটেন-1-অল', 'butan-1-ol'), mf: 'C₄H₁₀O', cond: 'CH₃CH₂CH₂CH₂OH', C: [HH, HH, HH, HH], b: [1, 1, 1], R: 'OH', nH: 10 },
      h2e: { n: L('হেপ্ট-2-ইন', 'hept-2-ene'), mf: 'C₇H₁₄', cond: 'CH₃CH=CH(CH₂)₃CH₃', C: [HH, ['H', null], ['H', null], HH, HH, HH, HH], b: [1, 2, 1, 1, 1, 1], R: 'H', nH: 14 },
      mo: { n: L('3-মিথাইলঅক্টেন', '3-methyloctane'), mf: 'C₉H₂₀', cond: 'CH₃CH₂CH(CH₃)(CH₂)₄CH₃', C: [HH, HH, ['H', 'CH₃'], HH, HH, HH, HH, HH], b: [1, 1, 1, 1, 1, 1, 1], R: 'H', nH: 20 }
    };
    var st = { m: 'bb', v: 'complete' };
    function complete(m) {
      var g = s('g'), n = m.C.length, dx = Math.min(50, 330 / n), x0 = 230 - (n - 1) * dx / 2, y = 112, atoms = [], bonds = [];
      function add(x, yy, t, from, order) { atoms.push({ x: x, y: yy, t: t }); if (from !== null) bonds.push([from, atoms.length - 1, order || 1]); return atoms.length - 1; }
      var prev = add(x0 - dx * 0.8, y, 'H', null);
      m.C.forEach(function (c, i) {
        var x = x0 + i * dx, ci = add(x, y, 'C', prev, i > 0 ? m.b[i - 1] : 1), up = c[0], dn = c[1];
        if (up === '=O') add(x, y - 40, 'O', ci, 2); else if (up) add(x, y - 36, up, ci);
        if (dn === 'CH₃') {
          var c2 = add(x, y + 40, 'C', ci);
          add(x - 26, y + 40, 'H', c2); add(x + 26, y + 40, 'H', c2); add(x, y + 72, 'H', c2);
        } else if (dn) add(x, y + 36, dn, ci);
        prev = ci;
      });
      var xe = x0 + (n - 1) * dx;
      if (m.R === 'OH') add(xe + dx * 1.55, y, 'H', add(xe + dx * 0.8, y, 'O', prev));
      else add(xe + dx * 0.8, y, 'H', prev);
      skel(s, g, atoms, bonds, { fs: 13 });
      return g;
    }
    function bondline(m) {
      var g = s('g'), n = m.C.length, extra = m.R === 'OH' ? 1 : 0;
      var pts = zig(n + extra, 230, 118, Math.min(46, 330 / (n + extra)), 16, false), atoms = pts.slice(0, n), bonds = [];
      for (var i = 0; i < n - 1; i++) bonds.push([i, i + 1, m.b[i]]);
      if (extra) { atoms.push({ x: pts[n].x, y: pts[n].y, t: 'OH' }); bonds.push([n - 1, n, 1]); }
      m.C.forEach(function (c, i) {
        var lab = c[0] === '=O' ? 'O' : (c[1] && c[1] !== 'H') ? c[1] : null;
        if (!lab) return;
        var dir = pts[i].up ? -1 : 1;
        atoms.push({ x: pts[i].x, y: pts[i].y + dir * 36, t: lab === 'CH₃' ? '' : lab });
        bonds.push([i, atoms.length - 1, c[0] === '=O' ? 2 : 1]);
      });
      skel(s, g, atoms, bonds, { fs: 15 });
      pts.slice(0, n).forEach(function (p) { g.appendChild(s('circle', { cx: p.x, cy: p.y, r: 2.4, style: 'fill:var(--accent);opacity:.7' })); });
      return g;
    }
    function draw() {
      svg.innerHTML = '';
      var m = MOLS[st.m];
      svg.appendChild(txt(s, 12, 22, 14, 'start', 'fill:var(--text)', m.n + '  ·  ' + m.mf, 700));
      var lab = { complete: L('সম্পূৰ্ণ গঠন সংকেত', 'Complete structural formula'), condensed: L('সংক্ষিপ্ত গঠন সংকেত', 'Condensed formula'), line: L('বান্ধনি ৰেখা সংকেত', 'Bond-line formula') }[st.v];
      svg.appendChild(txt(s, 448, 22, 12, 'end', 'fill:var(--accent)', lab, 700));
      if (st.v === 'complete') svg.appendChild(complete(m));
      else if (st.v === 'condensed') svg.appendChild(txt(s, 230, 132, 26, 'middle', 'fill:var(--text)', m.cond, 600));
      else svg.appendChild(bondline(m));
    }
    function paint() {
      var m = MOLS[st.m];
      var tx = {
        complete: L('প্ৰতিডাল বান্ধনি এডাল ৰেখা: সকলো ' + m.nH + ' টা H আৰু প্ৰতিটো C–C, C–H বান্ধনি দেখুওৱা হৈছে।', 'Every bond is a dash: all ' + m.nH + ' H atoms and every C–C and C–H bond are shown.'),
        condensed: L('বান্ধনিৰ ৰেখা বাদ দিয়া হৈছে; প্ৰতিটো কাৰ্বনৰ H সংখ্যা নিম্ন সংখ্যাৰে লিখা।', 'The dashes are dropped; the H atoms on each carbon are given as a subscript.'),
        line: L('কমলা বিন্দু = কাৰ্বন (প্ৰতিটো মূৰ আৰু বেঁকা ঠাই)। H লিখা নাই: প্ৰতিটো কাৰ্বনৰ যোজ্যতা চাৰি পূৰ্ণ কৰিবলৈ যিমান লাগে সিমান H ধৰা হয়। Br, O আদি লিখা হয়।', 'Orange dots = carbons (every end and corner). H is not written: each carbon carries enough H to make four bonds. Br, O and the like are written in.')
      }[st.v];
      info.innerHTML = '<b>' + m.n + '</b> (' + m.mf + ') · ' + L('সংক্ষিপ্ত', 'condensed') + ': <b>' + m.cond + '</b><br>' + tx;
      draw();
    }
    var sel = k.select(L('যৌগ', 'Compound'), Object.keys(MOLS).map(function (key) { return { value: key, label: MOLS[key].mf + ' – ' + MOLS[key].n }; }), st.m, function (v) { st.m = v; paint(); });
    var bs = {};
    [['complete', L('সম্পূৰ্ণ', 'Complete')], ['condensed', L('সংক্ষিপ্ত', 'Condensed')], ['line', L('বান্ধনি ৰেখা', 'Bond-line')]].forEach(function (p) {
      bs[p[0]] = k.button(p[1], function () { st.v = p[0]; mark(); paint(); });
    });
    function mark() { Object.keys(bs).forEach(function (key) { bs[key].setAttribute('aria-pressed', String(key === st.v)); }); }
    root.appendChild(h('div', { 'class': 'row' }, [sel.el, bs.complete, bs.condensed, bs.line]));
    root.appendChild(info);
    mark(); paint();
  });

  /* ================================================================== 3. branched alkane namer */
  var PARENT = { 3: ['propane', 'প্ৰ\'পেন'], 4: ['butane', 'বিউটেন'], 5: ['pentane', 'পেণ্টেন'], 6: ['hexane', 'হেক্সেন'], 7: ['heptane', 'হেপ্টেন'], 8: ['octane', 'অক্টেন'], 9: ['nonane', 'ন\'নেন'], 10: ['decane', 'ডেকেন'] };
  var MULT = ['', '', 'di', 'tri', 'tetra'], MULTA = ['', '', 'ডাই', 'ট্ৰাই', 'টেট্ৰা'];
  A.register('alkane-namer', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 220', 'class': 'anim-svg', role: 'img', 'aria-label': L('শাখাযুক্ত এলকেনৰ নামকৰণ', 'Naming a branched alkane') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var st = { n: 6, sl: [{ t: 'methyl', p: 2 }, { t: 'ethyl', p: 3 }, { t: 'none', p: 4 }] };
    function lexLess(a, b) { for (var i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; } return 0; }
    function analyse() {
      var subs = st.sl.filter(function (x) { return x.t !== 'none'; }), n = st.n, err = null, cnt = {};
      subs.forEach(function (x) {
        if (x.t === 'ethyl' && (x.p < 3 || x.p > n - 2)) err = err || L('C' + x.p + ' ত ইথাইল থাকিলে তাৰ মাজেৰে আৰু দীঘল শৃংখল পোৱা যায় — তেতিয়া এইটো মুখ্য শৃংখল নহয়। ইথাইলক C3 ৰ পৰা C' + (n - 2) + ' লৈ ৰাখক।', 'An ethyl on C' + x.p + ' makes a longer chain through the branch, so this would not be the parent chain. Keep ethyl between C3 and C' + (n - 2) + '.');
        cnt[x.p] = (cnt[x.p] || 0) + 1;
      });
      Object.keys(cnt).forEach(function (p) { if (cnt[p] > 2) err = err || L('মাজৰ কাৰ্বনত দুটাতকৈ বেছি শাখা থাকিব নোৱাৰে (যোজ্যতা 4)।', 'A middle carbon cannot carry more than two branches (valency 4).'); });
      if (!subs.length) return { subs: subs, err: err, left: true, locL: [], locR: [], name: [PARENT[n][0], PARENT[n][1]] };
      var locL = subs.map(function (x) { return x.p; }).sort(function (a, b) { return a - b; });
      var locR = subs.map(function (x) { return n + 1 - x.p; }).sort(function (a, b) { return a - b; });
      var c = lexLess(locL, locR), left = true, why;
      if (c > 0) { left = false; why = 'low'; } else if (c < 0) { why = 'low'; } else {
        var alpha = subs.slice().sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : a.p - b.p; });
        var aL = alpha.map(function (x) { return x.p; }), aR = alpha.map(function (x) { return n + 1 - x.p; });
        var c2 = lexLess(aL, aR); left = c2 <= 0; why = c2 === 0 ? 'same' : 'alpha';
      }
      var groups = {};
      subs.forEach(function (x) { (groups[x.t] = groups[x.t] || []).push(left ? x.p : n + 1 - x.p); });
      var names = Object.keys(groups).sort();
      var en = names.map(function (g) { var l = groups[g].sort(function (a, b) { return a - b; }); return l.join(',') + '-' + MULT[l.length] + g; }).join('-') + PARENT[n][0];
      var asn = names.map(function (g) { var l = groups[g].sort(function (a, b) { return a - b; }); return l.join(',') + '-' + MULTA[l.length] + (g === 'methyl' ? 'মিথাইল' : 'ইথাইল'); }).join('-') + PARENT[n][1];
      return { subs: subs, err: err, left: left, why: why, locL: locL, locR: locR, name: [en, asn] };
    }
    function draw(r) {
      svg.innerHTML = '';
      var n = st.n, dx = Math.min(44, 380 / (n - 1)), pts = zig(n, 230, 112, dx, 14, true), g = s('g'), atoms = pts.slice(), bonds = chainBonds(n, 0);
      var per = {};
      r.subs.forEach(function (x) { (per[x.p] = per[x.p] || []).push(x.t); });
      Object.keys(per).forEach(function (p) {
        var i = +p - 1, base = pts[i], out = base.up ? -1 : 1, list = per[p];
        list.forEach(function (t, j) {
          var ang = list.length === 1 ? 0 : (j === 0 ? -0.55 : 0.55);
          var ex = base.x + Math.sin(ang) * 32, ey = base.y + out * Math.cos(ang) * 32;
          atoms.push({ x: ex, y: ey, t: '' }); bonds.push([i, atoms.length - 1, 1, true]);
          if (t === 'ethyl') { atoms.push({ x: ex + (ang <= 0 ? 24 : 24), y: ey + out * 14, t: '' }); bonds.push([atoms.length - 2, atoms.length - 1, 1, true]); }
        });
      });
      skel(s, g, atoms, bonds);
      svg.appendChild(g);
      pts.forEach(function (p, i) {
        var num = r.left ? i + 1 : n - i;
        svg.appendChild(txt(s, p.x, p.y + (p.up ? 22 : -12), 11, 'middle', 'fill:var(--muted)', String(num), 700));
      });
      svg.appendChild(txt(s, 12, 22, 13, 'start', 'fill:var(--muted)', L('মুখ্য শৃংখল: ', 'Parent chain: ') + n + ' C', 600));
      svg.appendChild(txt(s, 230, 200, r.err ? 13 : 17, 'middle', 'fill:' + (r.err ? 'var(--bad)' : 'var(--accent)'), r.err ? L('এই গঠনটো অবৈধ — তলত চাওক', 'Not a valid choice — see below') : L(r.name[1], r.name[0]), 700));
    }
    function paint() {
      var r = analyse();
      draw(r);
      if (r.err) { info.innerHTML = r.err; return; }
      if (!r.subs.length) { info.innerHTML = L('শাখা নাই: পোন শৃংখলৰ এলকেন — ', 'No branches: a straight-chain alkane — ') + '<b>' + L(r.name[1], r.name[0]) + '</b>'; return; }
      var w = r.why === 'low' ? L('প্ৰথম পাৰ্থক্যৰ বিন্দুত সৰু সংখ্যা পোৱা দিশ বাছি লোৱা হৈছে।', 'the direction with the lower number at the first point of difference is chosen.')
        : r.why === 'alpha' ? L('দুয়োফালৰ পৰা অৱস্থান একে, গতিকে বৰ্ণানুক্ৰমত আগৰ থূপে (ethyl) সৰু সংখ্যা পায়।', 'the locants are the same both ways, so the group first in the alphabet (ethyl) gets the lower number.')
        : L('দুয়োফালৰ পৰা নাম একে।', 'both directions give the same name.');
      info.innerHTML = '1. ' + L('আটাইতকৈ দীঘল শৃংখল: ', 'Longest chain: ') + st.n + ' C → <b>' + L(PARENT[st.n][1], PARENT[st.n][0]) + '</b><br>' +
        '2. ' + L('বাওঁফালৰ পৰা অৱস্থান {', 'Locants from the left {') + r.locL.join(',') + L('}, সোঁফালৰ পৰা {', '}, from the right {') + r.locR.join(',') + '}: ' + w + '<br>' +
        '3. ' + L('থূপবোৰ বৰ্ণানুক্ৰমে (ডাই, ট্ৰাই গণ্য নহয়) → ', 'Groups in alphabetical order (di, tri ignored) → ') + '<b>' + L(r.name[1] + ' (' + r.name[0] + ')', r.name[0]) + '</b>';
    }
    function posOpts() { var o = []; for (var p = 2; p <= st.n - 1; p++) o.push({ value: p, label: 'C' + p }); return o; }
    var chainSel = k.select(L('শৃংখল', 'Chain'), [3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return { value: n, label: n + ' C (' + L(PARENT[n][1], PARENT[n][0]) + ')' }; }), st.n, function (v) {
      st.n = +v;
      st.sl.forEach(function (x, i) { x.p = Math.max(2, Math.min(st.n - 1, x.p)); setOptions(slots[i].p.select, posOpts(), x.p); });
      paint();
    });
    var slots = st.sl.map(function (x, i) {
      var t = k.select(L('শাখা ', 'Branch ') + (i + 1), [{ value: 'none', label: L('নাই', 'none') }, { value: 'methyl', label: L('মিথাইল', 'methyl') }, { value: 'ethyl', label: L('ইথাইল', 'ethyl') }], x.t, function (v) { x.t = v; paint(); });
      var p = k.select(L('অৱস্থান', 'on'), posOpts(), x.p, function (v) { x.p = +v; paint(); });
      return { t: t, p: p };
    });
    root.appendChild(h('div', { 'class': 'row' }, [chainSel.el]));
    root.appendChild(h('div', { 'class': 'row' }, [slots[0].t.el, slots[0].p.el, slots[1].t.el, slots[1].p.el, slots[2].t.el, slots[2].p.el]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 4. functional-group namer */
  A.register('fg-namer', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 170', 'class': 'anim-svg', role: 'img', 'aria-label': L('কাৰ্যকৰী মূলকৰ নামকৰণ', 'Naming with a functional group') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var RT = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex'], RA = ['', 'মিথ', 'ইথ', 'প্ৰ\'প', 'বিউট', 'পেণ্ট', 'হেক্স'];
    var FG = {
      ane: { l: L('এলকেন (-ane)', 'alkane (-ane)'), min: 1 }, ene: { l: L('এলকিন C=C (-ene)', 'alkene C=C (-ene)'), min: 2 }, yne: { l: L('এলকাইন C≡C (-yne)', 'alkyne C≡C (-yne)'), min: 2 },
      cl: { l: L('ক্ল\'ৰ\' (–Cl)', 'chloro (–Cl)'), min: 1 }, ol: { l: L('এলক\'হল –OH (-ol)', 'alcohol –OH (-ol)'), min: 1 }, al: { l: L('এলডিহাইড –CHO (-al)', 'aldehyde –CHO (-al)'), min: 1 },
      one: { l: L('কিট\'ন >C=O (-one)', 'ketone >C=O (-one)'), min: 3 }, oic: { l: L('এছিড –COOH (-oic acid)', 'acid –COOH (-oic acid)'), min: 1 }, amine: { l: L('এমিন –NH₂ (-amine)', 'amine –NH₂ (-amine)'), min: 1 }
    };
    var st = { n: 4, g: 'ol', p: 2 };
    function positions() {
      var n = st.n, g = st.g, o = [];
      if (g === 'ane' || g === 'al' || g === 'oic') return [1];
      if (g === 'ene' || g === 'yne') { for (var i = 1; i <= n - 1; i++) o.push(i); return o; }
      if (g === 'one') { for (var j = 2; j <= n - 1; j++) o.push(j); return o; }
      for (var q = 1; q <= n; q++) o.push(q); return o;
    }
    function build() {
      var n = st.n, g = st.g, p = st.p, lp;
      if (g === 'ene' || g === 'yne') lp = Math.min(p, n - p); else if (g === 'ane' || g === 'al' || g === 'oic') lp = 1; else lp = Math.min(p, n + 1 - p);
      var H = [], X = [], bnd = [];
      for (var i = 1; i <= n; i++) { H[i] = n === 1 ? 4 : (i === 1 || i === n) ? 3 : 2; X[i] = ''; }
      for (var b = 1; b < n; b++) bnd[b] = '';
      if (g === 'ene') { H[lp]--; H[lp + 1]--; bnd[lp] = '='; }
      if (g === 'yne') { H[lp] -= 2; H[lp + 1] -= 2; bnd[lp] = '≡'; }
      if (g === 'cl' || g === 'ol' || g === 'amine') { H[lp]--; X[lp] = { cl: 'Cl', ol: 'OH', amine: 'NH₂' }[g]; }
      if (g === 'one') { H[lp] -= 2; X[lp] = 'O'; }
      if (g === 'al') { H[1] -= 2; X[1] = 'O'; }
      if (g === 'oic') { H[1] -= 3; X[1] = 'OOH'; }
      var parts = [];
      for (var c = n; c >= 1; c--) {
        var hs = H[c] === 0 ? '' : H[c] === 1 ? 'H' : 'H' + sub(H[c]), str;
        if (g === 'one' && c === lp) str = 'CO';
        else if (g === 'al' && c === 1) str = n === 1 ? 'HCHO' : 'CHO';
        else if (g === 'oic' && c === 1) str = n === 1 ? 'HCOOH' : 'COOH';
        else if (X[c]) str = 'C' + hs + ((c === 1 && n > 1) || n === 1 ? X[c] : '(' + X[c] + ')');
        else str = 'C' + hs;
        parts.push({ s: str, num: c, bond: c > 1 ? bnd[c - 1] : '' });
      }
      var R = RT[n], RAs = RA[n], en, as;
      var noLoc = (g === 'ene' || g === 'yne') ? n <= 3 : (g === 'one') ? n === 3 : n <= 2;
      switch (g) {
        case 'ane': en = R + 'ane'; as = RAs + 'েন'; break;
        case 'ene': en = noLoc ? R + 'ene' : R + '-' + lp + '-ene'; as = noLoc ? RAs + 'িন' : RAs + '-' + lp + '-ইন'; break;
        case 'yne': en = noLoc ? R + 'yne' : R + '-' + lp + '-yne'; as = noLoc ? RAs + 'াইন' : RAs + '-' + lp + '-আইন'; break;
        case 'cl': en = noLoc ? 'chloro' + R + 'ane' : lp + '-chloro' + R + 'ane'; as = noLoc ? 'ক্ল\'ৰ\'' + RAs + 'েন' : lp + '-ক্ল\'ৰ\'' + RAs + 'েন'; break;
        case 'ol': en = noLoc ? R + 'anol' : R + 'an-' + lp + '-ol'; as = noLoc ? RAs + 'ানল' : RAs + 'েন-' + lp + '-অল'; break;
        case 'al': en = R + 'anal'; as = RAs + 'ানেল'; break;
        case 'one': en = noLoc ? R + 'anone' : R + 'an-' + lp + '-one'; as = noLoc ? RAs + 'ান\'ন' : RAs + 'েন-' + lp + '-অ\'ন'; break;
        case 'oic': en = R + 'anoic acid'; as = RAs + 'ানয়িক এছিড'; break;
        default: en = noLoc ? R + 'anamine' : R + 'an-' + lp + '-amine'; as = noLoc ? RAs + 'ানামাইন' : RAs + 'েন-' + lp + '-এমাইন';
      }
      return { parts: parts, en: en, as: as, lp: lp };
    }
    function paint() {
      var r = build();
      svg.innerHTML = '';
      var widths = r.parts.map(function (p) { return Math.max(26, p.s.length * 13 + 6); });
      var gap = 14, total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (r.parts.length - 1), x = 230 - total / 2;
      r.parts.forEach(function (p, i) {
        var cx = x + widths[i] / 2;
        svg.appendChild(txt(s, cx, 90, 21, 'middle', 'fill:var(--text)', p.s, 600));
        svg.appendChild(txt(s, cx, 56, 12, 'middle', 'fill:' + (p.num === r.lp || (st.g !== 'ane' && p.num === r.lp + 1 && (st.g === 'ene' || st.g === 'yne')) ? 'var(--accent)' : 'var(--muted)'), 'C' + p.num, 700));
        x += widths[i] + gap;
        if (i < r.parts.length - 1) {
          var bd = r.parts[i + 1].bond;
          svg.appendChild(txt(s, x - gap / 2, 90, 20, 'middle', 'fill:' + (bd ? 'var(--accent)' : 'var(--muted)'), bd || '–', 700));
        }
      });
      svg.appendChild(txt(s, 230, 140, 19, 'middle', 'fill:var(--accent)', L(r.as, r.en), 700));
      svg.appendChild(txt(s, 12, 20, 12, 'start', 'fill:var(--muted)', L('কাৰ্বনৰ ক্ৰমিক সংখ্যা (C1 = মূলকৰ ওচৰৰ মূৰ)', 'Carbon numbers (C1 = end nearer the group)'), 600));
      var why = (st.p !== r.lp && st.g !== 'al' && st.g !== 'oic') ? L(' আপুনি বাছনি কৰা অৱস্থান C' + st.p + ' আনটো মূৰৰ পৰা গণিলে C' + r.lp + ' হয়, যিটো সৰু — গতিকে নামত ' + r.lp + '।', ' Your position C' + st.p + ' is C' + r.lp + ' counted from the other end, which is lower — so the name uses ' + r.lp + '.') : '';
      var note = { al: L('–CHO ৰ কাৰ্বনটো সদায় C1, সেয়ে নামত সংখ্যা নালাগে।', 'The –CHO carbon is always C1, so no number is needed.'), oic: L('–COOH ৰ কাৰ্বনটো সদায় C1।', 'The –COOH carbon is always C1.'), ane: L('কাৰ্যকৰী মূলক নাই: কেৱল মূল নাম + "-এন"।', 'No functional group: parent name + "-ane".') }[st.g] || '';
      info.innerHTML = L('মূল: ', 'Root: ') + '<b>' + RT[st.n] + '-</b> (' + st.n + ' C) · ' + L('প্ৰতিবন্ধ/পূৰ্বপদ: ', 'suffix/prefix: ') + '<b>' + FG[st.g].l + '</b><br>' +
        L('নাম: ', 'Name: ') + '<b>' + L(r.as + ' (' + r.en + ')', r.en) + '</b>. ' + note + why;
    }
    function refreshPos() {
      var ps = positions();
      if (ps.indexOf(st.p) < 0) st.p = ps[0];
      setOptions(posSel.select, ps.map(function (p) { return { value: p, label: 'C' + p }; }), st.p);
    }
    function refreshN() {
      var mins = FG[st.g].min;
      if (st.n < mins) st.n = mins;
      setOptions(nSel.select, [1, 2, 3, 4, 5, 6].filter(function (n) { return n >= mins; }).map(function (n) { return { value: n, label: n + ' C' }; }), st.n);
    }
    var nSel = k.select(L('কাৰ্বন', 'Carbons'), [1, 2, 3, 4, 5, 6].map(function (n) { return { value: n, label: n + ' C' }; }), st.n, function (v) { st.n = +v; refreshPos(); paint(); });
    var gSel = k.select(L('মূলক', 'Group'), Object.keys(FG).map(function (key) { return { value: key, label: FG[key].l }; }), st.g, function (v) { st.g = v; refreshN(); refreshPos(); paint(); });
    var posSel = k.select(L('অৱস্থান', 'Position'), [], st.p, function (v) { st.p = +v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [nSel.el, gSel.el, posSel.el]));
    root.appendChild(info);
    refreshN(); refreshPos(); paint();
  });

  /* ================================================================== 5. kinds of isomerism */
  A.register('isomer-types', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 200', 'class': 'anim-svg', role: 'img', 'aria-label': L('সমযোগিতাৰ প্ৰকাৰ', 'Kinds of isomerism') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    function chain(n, label, extraFn) {
      return function (cx, cy) {
        var p = zig(n, cx, cy, 26, 12, true), a = p.slice(), b = chainBonds(n, 0);
        if (label) label.forEach(function (lb) { a[lb[0]].t = lb[1]; a[lb[0]].hl = true; });
        if (extraFn) extraFn(a, b, p);
        return { a: a, b: b };
      };
    }
    function branch(i, t, order) { return function (a, b, p) { var o = p[i].up ? -1 : 1; a.push({ x: p[i].x, y: p[i].y + o * 30, t: t || '', hl: true }); b.push([i, a.length - 1, order || 1, true]); }; }
    var T = {
      chain: { f: 'C₅H₁₂', iso: [
        [chain(5), L('পেণ্টেন', 'pentane')],
        [chain(4, null, branch(1)), L('2-মিথাইলবিউটেন', '2-methylbutane')],
        [function (cx, cy) { return { a: [{ x: cx, y: cy, t: '' }, { x: cx - 28, y: cy, t: '' }, { x: cx + 28, y: cy, t: '' }, { x: cx, y: cy - 28, t: '', hl: true }, { x: cx, y: cy + 28, t: '', hl: true }], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1, true], [0, 4, 1, true]] }; }, L('2,2-ডাইমিথাইলপ্ৰ\'পেন', '2,2-dimethylpropane')]],
        d: L('শৃংখল সমযোগিতা: কাৰ্বন শৃংখলৰ কাঠামো বেলেগ — পোন, এটা শাখা, দুটা শাখা।', 'Chain isomerism: the carbon skeleton differs — straight, one branch, two branches.') },
      position: { f: 'C₃H₈O', iso: [
        [chain(3, null, function (a, b, p) { a.push({ x: p[2].x + 26, y: p[1].y, t: 'OH', hl: true }); b.push([2, a.length - 1, 1, true]); }), L('প্ৰ\'পেন-1-অল', 'propan-1-ol')],
        [chain(3, null, branch(1, 'OH')), L('প্ৰ\'পেন-2-অল', 'propan-2-ol')]],
        d: L('অৱস্থান সমযোগিতা: একে শৃংখল আৰু একে –OH মূলক, কিন্তু –OH ৰ অৱস্থান C1 নে C2।', 'Position isomerism: same chain and same –OH group, but –OH sits on C1 or C2.') },
      functional: { f: 'C₃H₆O', iso: [
        [chain(3, null, function (a, b, p) { a.push({ x: p[2].x + 26, y: p[1].y, t: 'O', hl: true }); b.push([2, a.length - 1, 2, true]); }), L('প্ৰ\'পানেল (এলডিহাইড)', 'propanal (aldehyde)')],
        [chain(3, null, branch(1, 'O', 2)), L('প্ৰ\'পান\'ন (কিট\'ন)', 'propanone (ketone)')]],
        d: L('কাৰ্যকৰী মূলক সমযোগিতা: একে সংকেত, কিন্তু এটাত –CHO আৰু আনটোত >C=O।', 'Functional group isomerism: same formula, but one has –CHO and the other >C=O.') },
      meta: { f: 'C₄H₁₀O', iso: [
        [chain(5, [[1, 'O']]), L('মিথক্সিপ্ৰ\'পেন CH₃–O–C₃H₇', 'methoxypropane CH₃–O–C₃H₇')],
        [chain(5, [[2, 'O']]), L('ইথক্সিইথেন C₂H₅–O–C₂H₅', 'ethoxyethane C₂H₅–O–C₂H₅')]],
        d: L('মেটামেৰিজম: দুয়োটা ইথাৰ (–O–), কিন্তু অক্সিজেনৰ দুয়োফালৰ এলকাইল থূপ বেলেগ: CH₃ আৰু C₃H₇, বা C₂H₅ আৰু C₂H₅।', 'Metamerism: both are ethers (–O–), but the alkyl groups on the two sides of the oxygen differ: CH₃ and C₃H₇, or C₂H₅ and C₂H₅.') },
      geo: { f: 'C₄H₈ (CH₃CH=CHCH₃)', iso: [
        [function (cx, cy) { return { a: [{ x: cx - 15, y: cy, t: '' }, { x: cx + 15, y: cy, t: '' }, { x: cx - 32, y: cy + 26, t: 'CH₃', hl: true }, { x: cx + 32, y: cy + 26, t: 'CH₃', hl: true }, { x: cx - 32, y: cy - 26, t: 'H' }, { x: cx + 32, y: cy - 26, t: 'H' }], b: [[0, 1, 2], [0, 2, 1, true], [1, 3, 1, true], [0, 4, 1], [1, 5, 1]] }; }, L('cis-বিউট-2-ইন', 'cis-but-2-ene')],
        [function (cx, cy) { return { a: [{ x: cx - 15, y: cy, t: '' }, { x: cx + 15, y: cy, t: '' }, { x: cx - 32, y: cy + 26, t: 'CH₃', hl: true }, { x: cx + 32, y: cy - 26, t: 'CH₃', hl: true }, { x: cx - 32, y: cy - 26, t: 'H' }, { x: cx + 32, y: cy + 26, t: 'H' }], b: [[0, 1, 2], [0, 2, 1, true], [1, 3, 1, true], [0, 4, 1], [1, 5, 1]] }; }, L('trans-বিউট-2-ইন', 'trans-but-2-ene')]],
        d: L('জ্যামিতীয় (ষ্টেৰিঅ\') সমযোগিতা: বান্ধনিৰ ক্ৰম একে, কিন্তু C=C ঘূৰিব নোৱাৰে বাবে CH₃ দুটা একেফালে (cis) বা বিপৰীত ফালে (trans) থাকে।', 'Geometrical (stereo) isomerism: same bonding order, but since C=C cannot rotate the two CH₃ groups lie on the same side (cis) or opposite sides (trans).') }
    };
    var st = { t: 'chain' };
    function paint() {
      svg.innerHTML = '';
      var d = T[st.t], n = d.iso.length, w = 460 / n;
      svg.appendChild(txt(s, 230, 22, 15, 'middle', 'fill:var(--text)', L('আণৱিক সংকেত: ', 'Molecular formula: ') + d.f, 700));
      d.iso.forEach(function (iso, i) {
        var cx = w * i + w / 2, m = iso[0](cx, 104), g = s('g');
        skel(s, g, m.a, m.b, { fs: 13 });
        svg.appendChild(g);
        svg.appendChild(txt(s, cx, 180, 12, 'middle', 'fill:var(--muted)', iso[1], 600));
        if (i > 0) svg.appendChild(s('line', { x1: w * i, y1: 50, x2: w * i, y2: 190, style: 'stroke:var(--grid)', 'stroke-width': 1 }));
      });
      info.innerHTML = d.d;
    }
    var sel = k.select(L('প্ৰকাৰ', 'Type'), [{ value: 'chain', label: L('শৃংখল', 'Chain') }, { value: 'position', label: L('অৱস্থান', 'Position') }, { value: 'functional', label: L('কাৰ্যকৰী মূলক', 'Functional group') }, { value: 'meta', label: L('মেটামেৰিজম', 'Metamerism') }, { value: 'geo', label: L('জ্যামিতীয় (ষ্টেৰিঅ\')', 'Geometrical (stereo)') }], st.t, function (v) { st.t = v; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [sel.el]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 6. heterolytic / homolytic cleavage */
  A.register('bond-fission', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 230', 'class': 'anim-svg', role: 'img', 'aria-label': L('বান্ধনিৰ বিভংগন', 'Bond cleavage') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var R = {
      me: { f: 'CH₃', c: L('মিথাইল', 'methyl'), deg: 0, aH: 0 },
      et: { f: 'CH₃CH₂', c: L('প্ৰাইমাৰী (1°)', 'primary (1°)'), deg: 1, aH: 3 },
      ip: { f: '(CH₃)₂CH', c: L('ছেকেণ্ডাৰী (2°)', 'secondary (2°)'), deg: 2, aH: 6 },
      tb: { f: '(CH₃)₃C', c: L('টাৰছিয়েৰী (3°)', 'tertiary (3°)'), deg: 3, aH: 9 }
    };
    var st = { mode: 'hetero', r: 'tb', t: 0, run: false };
    function partner() { return st.mode === 'anion' ? 'Cu' : 'Br'; }
    function draw() {
      svg.innerHTML = '';
      var e = Math.min(1, st.t), sep = e * 60, cy = 82;
      var lx = 150 - sep, rx = 300 + sep;
      if (e < 0.5) svg.appendChild(s('line', { x1: lx + 34, y1: cy, x2: rx - 22, y2: cy, style: 'stroke:var(--text);stroke-opacity:' + (1 - e * 2), 'stroke-width': 2.5 }));
      svg.appendChild(s('ellipse', { cx: lx, cy: cy, rx: 42, ry: 22, style: 'fill:var(--surface-2);stroke:var(--text)' }));
      svg.appendChild(s('circle', { cx: rx, cy: cy, r: 22, style: 'fill:var(--surface-2);stroke:var(--text)' }));
      svg.appendChild(txt(s, lx, cy + 5, 14, 'middle', 'fill:var(--text)', R[st.r].f, 700));
      svg.appendChild(txt(s, rx, cy + 5, 14, 'middle', 'fill:var(--text)', partner(), 700));
      var mid = (150 + 34 + 300 - 22) / 2, d1x, d2x;
      if (st.mode === 'homo') { d1x = mid - 6 + (lx + 30 - (mid - 6)) * e; d2x = mid + 6 + (rx - 18 - (mid + 6)) * e; }
      else if (st.mode === 'hetero') { d1x = mid - 6 + (rx - 30 - (mid - 6)) * e; d2x = mid + 6 + (rx - 24 - (mid + 6)) * e; }
      else { d1x = mid - 6 + (lx + 38 - (mid - 6)) * e; d2x = mid + 6 + (lx + 46 - (mid + 6)) * e; }
      [d1x, d2x].forEach(function (x) { svg.appendChild(s('circle', { cx: x, cy: cy - (e >= 1 ? 27 : 0), r: 3.6, style: 'fill:var(--electron)' })); });
      /* curved arrow(s) before the break */
      if (e === 0) {
        if (st.mode === 'homo') {
          svg.appendChild(s('path', { d: 'M' + (mid) + ' ' + (cy - 6) + ' Q ' + (mid - 40) + ' ' + (cy - 60) + ' ' + (lx + 20) + ' ' + (cy - 24), style: 'fill:none;stroke:var(--accent)', 'stroke-width': 2 }));
          svg.appendChild(s('path', { d: 'M' + (mid) + ' ' + (cy - 6) + ' Q ' + (mid + 40) + ' ' + (cy - 60) + ' ' + (rx - 10) + ' ' + (cy - 24), style: 'fill:none;stroke:var(--accent)', 'stroke-width': 2 }));
          svg.appendChild(txt(s, mid, cy - 54, 11, 'middle', 'fill:var(--accent)', L('বৰশীৰ চিন: এটাকৈ ইলেক্ট্ৰন', 'fish-hook arrows: one electron each'), 600));
        } else {
          var tx = st.mode === 'hetero' ? rx - 6 : lx + 30;
          svg.appendChild(s('path', { d: 'M' + mid + ' ' + (cy - 6) + ' Q ' + ((mid + tx) / 2) + ' ' + (cy - 64) + ' ' + tx + ' ' + (cy - 24), style: 'fill:none;stroke:var(--accent)', 'stroke-width': 2.2 }));
          svg.appendChild(s('circle', { cx: tx, cy: cy - 24, r: 3.5, style: 'fill:var(--accent)' }));
          svg.appendChild(txt(s, mid, cy - 54, 11, 'middle', 'fill:var(--accent)', L('বক্ৰ কাঁড়: ইলেক্ট্ৰন যুগ্ম', 'curved arrow: electron pair'), 600));
        }
      }
      if (e >= 1) {
        var lc = st.mode === 'homo' ? '•' : st.mode === 'hetero' ? '+' : '−', rc = st.mode === 'homo' ? '•' : st.mode === 'hetero' ? '−' : '+';
        if (st.mode !== 'homo') {
          svg.appendChild(txt(s, lx - 40, cy - 18, 18, 'middle', 'fill:' + (lc === '+' ? 'var(--bad)' : 'var(--electron)'), lc, 700));
          svg.appendChild(txt(s, rx + 28, cy - 16, 18, 'middle', 'fill:' + (rc === '+' ? 'var(--bad)' : 'var(--electron)'), rc, 700));
        }
        var prod = st.mode === 'homo' ? L('মুক্ত মূলক', 'free radical') : st.mode === 'hetero' ? L('কাৰ্বকেটায়ন', 'carbocation') : L('কাৰ্বেনায়ন', 'carbanion');
        svg.appendChild(txt(s, lx, cy + 42, 12, 'middle', 'fill:var(--accent)', prod, 700));
      }
      /* stability ladder */
      var keys = ['me', 'et', 'ip', 'tb'], y0 = 150;
      svg.appendChild(txt(s, 12, y0 - 8, 12, 'start', 'fill:var(--muted)', st.mode === 'anion' ? L('কাৰ্বেনায়নৰ সুস্থিৰতা →', 'Carbanion stability →') : L('সুস্থিৰতা বাঢ়ে →', 'Stability increases →'), 600));
      var order = st.mode === 'anion' ? keys.slice().reverse() : keys;
      order.forEach(function (key, i) {
        var x = 20 + i * 108, on = key === st.r;
        svg.appendChild(s('rect', { x: x, y: y0, width: 98, height: 56, rx: 8, style: 'fill:' + (on ? 'var(--brand-soft)' : 'var(--surface-2)') + ';stroke:' + (on ? 'var(--accent)' : 'var(--border)'), 'stroke-width': on ? 2 : 1 }));
        var sym = st.mode === 'homo' ? '•' : st.mode === 'hetero' ? '⁺' : '⁻';
        svg.appendChild(txt(s, x + 49, y0 + 22, 13, 'middle', 'fill:var(--text)', R[key].f + sym, 700));
        svg.appendChild(txt(s, x + 49, y0 + 42, 11, 'middle', 'fill:var(--muted)', 'α-H: ' + R[key].aH, 600));
        if (i < 3) svg.appendChild(txt(s, x + 103, y0 + 32, 14, 'middle', 'fill:var(--muted)', '<', 700));
      });
    }
    function paint() {
      var r = R[st.r], p = partner();
      var eq = st.mode === 'homo' ? r.f + '–' + p + ' → ' + r.f + '• + ' + p + '•' : st.mode === 'hetero' ? r.f + '–' + p + ' → ' + r.f + '⁺ + ' + p + '⁻' : r.f + '–' + p + ' → ' + r.f + '⁻ + ' + p + '⁺';
      var why = st.mode === 'homo' ? L('সম বিভংগন (তাপ বা পোহৰ): প্ৰতিটো অংশই এটাকৈ ইলেক্ট্ৰন পায়। ' + r.c + ' মুক্ত মূলক; এলকাইল থূপ বাঢ়িলে (অতিসংযুগ্মিতা, α-H = ' + r.aH + ') সুস্থিৰতা বাঢ়ে।', 'Homolysis (heat or light): each fragment keeps one electron. A ' + r.c + ' free radical; more alkyl groups (hyperconjugation, α-H = ' + r.aH + ') means more stability.')
        : st.mode === 'hetero' ? L('বিষম বিভংগন: বেছি বিদ্যুৎঋণাত্মক Br এ দুয়োটা ইলেক্ট্ৰন লয়। ' + r.c + ' কাৰ্বকেটায়ন (sp², সমতলীয়, খালি p অৰবিটেল); +I প্ৰভাৱ আৰু অতিসংযুগ্মিতাৰ (α-H = ' + r.aH + ') বাবে 3° > 2° > 1° > মিথাইল।', 'Heterolysis: the more electronegative Br takes both electrons. A ' + r.c + ' carbocation (sp², planar, empty p orbital); because of the +I effect and hyperconjugation (α-H = ' + r.aH + ') the order is 3° > 2° > 1° > methyl.')
        : L('বিষম বিভংগন: কম বিদ্যুৎঋণাত্মক Cu ৰ ফালৰ পৰা দুয়োটা ইলেক্ট্ৰন কাৰ্বনত থাকে → কাৰ্বেনায়ন (sp³, পিৰামিডীয়)। এলকাইল থূপৰ +I প্ৰভাৱে ঋণাত্মক আধান বঢ়ায়, সেয়ে কাৰ্বেনায়নৰ ক্ৰম উলটা: মিথাইল > 1° > 2° > 3°।', 'Heterolysis: with the less electronegative Cu both electrons stay on carbon → a carbanion (sp³, pyramidal). The +I effect of alkyl groups adds to the negative charge, so for carbanions the order reverses: methyl > 1° > 2° > 3°.');
      info.innerHTML = '<b>' + eq + '</b><br>' + why;
      draw();
    }
    var modeSel = k.select(L('বিভংগন', 'Cleavage'), [{ value: 'hetero', label: L('বিষম → কাৰ্বকেটায়ন', 'Heterolytic → carbocation') }, { value: 'homo', label: L('সম → মুক্ত মূলক', 'Homolytic → radicals') }, { value: 'anion', label: L('বিষম → কাৰ্বেনায়ন', 'Heterolytic → carbanion') }], st.mode, function (v) { st.mode = v; st.t = 0; paint(); });
    var rSel = k.select(L('এলকাইল থূপ', 'Alkyl group'), Object.keys(R).map(function (key) { return { value: key, label: R[key].f + '–' }; }), st.r, function (v) { st.r = v; st.t = 0; paint(); });
    var go = k.button(L('বান্ধনি ভাঙক', 'Break bond'), function () { st.t = 0; if (k.reduceMotion) { st.t = 1; draw(); } else lp.start(); });
    var rs = k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { lp.stop(); st.t = 0; draw(); });
    root.appendChild(h('div', { 'class': 'row' }, [modeSel.el, rSel.el, go, rs]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) { st.t += dt / 1.4; if (st.t >= 1) { st.t = 1; lp.stop(); } draw(); });
    paint();
  });

  /* ================================================================== 7. nucleophile / electrophile sorter */
  A.register('nu-el-sorter', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 150', 'class': 'anim-svg', role: 'img', 'aria-label': L('নিউক্লিঅ\'ফাইল নে ইলেক্ট্ৰ\'ফাইল', 'Nucleophile or electrophile') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var ITEMS = [
      ['HO⁻', 1, L('O ত তিনিটা অনাবদ্ধ যুগ্ম আৰু ঋণাত্মক আধান — ইলেক্ট্ৰন যুগ্ম দাতা।', 'O has three lone pairs and a negative charge — an electron-pair donor.')],
      ['BF₃', 0, L('B ৰ বহিঃকক্ষত মাত্ৰ ছটা ইলেক্ট্ৰন — ইলেক্ট্ৰন যুগ্ম গ্ৰহণ কৰে।', 'B has only six outer electrons — it accepts an electron pair.')],
      ['NH₃', 1, L('N ৰ অনাবদ্ধ যুগ্ম আছে — আধানহীন নিউক্লিঅ\'ফাইল।', 'N has a lone pair — a neutral nucleophile.')],
      ['CH₃⁺', 0, L('কাৰ্বকেটায়ন: কাৰ্বনত ছটা ইলেক্ট্ৰন আৰু খালি p অৰবিটেল।', 'A carbocation: six electrons on carbon and an empty p orbital.')],
      ['NC⁻', 1, L('চায়ানাইড আয়ন: কাৰ্বনত অনাবদ্ধ যুগ্ম আৰু ঋণাত্মক আধান।', 'Cyanide ion: a lone pair and negative charge on carbon.')],
      ['NO₂⁺', 0, L('নাইট্ৰ\'নিয়াম আয়ন: ধনাত্মক আৰু ইলেক্ট্ৰন-ঘাটি — বেনজিনৰ নাইট্ৰেচনত ইলেক্ট্ৰ\'ফাইল।', 'Nitronium ion: positive and electron-poor — the electrophile in nitration of benzene.')],
      ['H₂O', 1, L('অক্সিজেনৰ দুটা অনাবদ্ধ যুগ্ম আছে।', 'Oxygen has two lone pairs.')],
      ['Cl⁺', 0, L('ক্ল\'ৰ\'নিয়াম আয়ন: অষ্টক অপূৰ্ণ, ইলেক্ট্ৰন যুগ্ম বিচাৰে।', 'Chloronium ion: incomplete octet, seeks an electron pair.')],
      ['C₂H₅O⁻', 1, L('ইথক্সাইড আয়ন: অক্সিজেনত ঋণাত্মক আধান আৰু অনাবদ্ধ যুগ্ম।', 'Ethoxide ion: negative charge and lone pairs on oxygen.')],
      ['CH₃–C⁺=O', 0, L('এচাইলিয়াম আয়ন: ধনাত্মক কাৰ্বন — ইলেক্ট্ৰ\'ফাইল।', 'Acylium ion: a positive carbon — an electrophile.')],
      ['(CH₃)₃N:', 1, L('N ৰ অনাবদ্ধ যুগ্ম ভাগ-বতৰা কৰিব পাৰে।', 'The N lone pair can be shared.')],
      ['AlCl₃', 0, L('Al ত ছটা ইলেক্ট্ৰন — লুইছ এছিড, ইলেক্ট্ৰ\'ফাইল।', 'Al has six electrons — a Lewis acid, an electrophile.')],
      ['HS⁻', 1, L('S ত অনাবদ্ধ যুগ্ম আৰু ঋণাত্মক আধান।', 'S has lone pairs and a negative charge.')],
      ['H₂N⁻', 1, L('এমাইড আয়ন: N ত দুটা অনাবদ্ধ যুগ্ম আৰু ঋণাত্মক আধান।', 'Amide ion: two lone pairs and a negative charge on N.')]
    ];
    var st = { i: 0, score: 0, tried: 0, answered: false, last: null };
    function draw() {
      svg.innerHTML = '';
      var it = ITEMS[st.i];
      svg.appendChild(s('rect', { x: 150, y: 18, width: 160, height: 82, rx: 12, style: 'fill:var(--surface-2);stroke:' + (st.answered ? (st.last ? 'var(--ok)' : 'var(--bad)') : 'var(--border)'), 'stroke-width': 2 }));
      svg.appendChild(txt(s, 230, 70, 26, 'middle', 'fill:var(--text)', it[0], 700));
      svg.appendChild(txt(s, 75, 50, 13, 'middle', 'fill:var(--electron)', 'Nu:', 700));
      svg.appendChild(txt(s, 75, 70, 11, 'middle', 'fill:var(--muted)', L('ইলেক্ট্ৰন যুগ্ম দাতা', 'e⁻ pair donor'), 600));
      svg.appendChild(txt(s, 385, 50, 13, 'middle', 'fill:var(--bad)', 'E⁺', 700));
      svg.appendChild(txt(s, 385, 70, 11, 'middle', 'fill:var(--muted)', L('ইলেক্ট্ৰন যুগ্ম গ্ৰাহক', 'e⁻ pair acceptor'), 600));
      svg.appendChild(txt(s, 230, 128, 12, 'middle', 'fill:var(--muted)', (st.i + 1) + ' / ' + ITEMS.length + ' · ' + L('নম্বৰ', 'score') + ' ' + st.score + '/' + st.tried, 600));
    }
    function answer(nu) {
      if (st.answered) return;
      var it = ITEMS[st.i], ok = (it[1] === 1) === nu;
      st.answered = true; st.last = ok; st.tried++; if (ok) st.score++;
      info.innerHTML = (ok ? '✔ ' + L('শুদ্ধ', 'Correct') : '✘ ' + L('ভুল', 'Not quite')) + ' — <b>' + it[0] + '</b> ' + (it[1] ? L('নিউক্লিঅ\'ফাইল', 'is a nucleophile') : L('ইলেক্ট্ৰ\'ফাইল', 'is an electrophile')) + '. ' + it[2];
      draw();
    }
    function next() { st.i = (st.i + 1) % ITEMS.length; st.answered = false; info.innerHTML = L('এই কণিকাটো কি?', 'What is this species?'); draw(); }
    root.appendChild(h('div', { 'class': 'row' }, [k.button(L('নিউক্লিঅ\'ফাইল', 'Nucleophile'), function () { answer(true); }), k.button(L('ইলেক্ট্ৰ\'ফাইল', 'Electrophile'), function () { answer(false); }), k.button(L('পিছৰটো', 'Next'), next)]));
    root.appendChild(info);
    info.innerHTML = L('এই কণিকাটো কি? এটা বুটাম টিপক।', 'What is this species? Press a button.');
    draw();
  });

  /* ================================================================== 8. inductive effect and acidity */
  A.register('inductive-acid', function (root, k) {
    var h = k.h, W = 460, H = 270, PL = 44, PR = 12, PT = 20, PB = 66;
    var canvas = h('canvas', { 'class': 'anim-canvas', role: 'img', 'aria-label': L('আৱেশী প্ৰভাৱ আৰু pKa', 'Inductive effect and pKa') });
    root.appendChild(canvas);
    var ctx = k.hiDpiCanvas(canvas, W, H);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var SER = {
      cl: { d: [['CH₃COOH', 4.76], ['ClCH₂COOH', 2.86], ['Cl₂CHCOOH', 1.29], ['Cl₃CCOOH', 0.65]],
        t: L('প্ৰতিটো Cl ৰ −I প্ৰভাৱে O–H ৰ ইলেক্ট্ৰন টানি কাৰ্বক্সিলেট আয়নৰ আধান বিস্তাৰিত কৰে; Cl বাঢ়িলে pKa কমে আৰু এছিড শক্তিশালী হয়।', 'Each Cl pulls electrons (−I) and spreads the charge of the carboxylate ion; more Cl means lower pKa and a stronger acid.') },
      hal: { d: [['FCH₂COOH', 2.59], ['ClCH₂COOH', 2.86], ['BrCH₂COOH', 2.90], ['ICH₂COOH', 3.18]],
        t: L('−I প্ৰভাৱ বিদ্যুৎঋণাত্মকতাৰ লগত বাঢ়ে: F > Cl > Br > I; সেয়ে ফ্ল\'ৰ\'এছিটিক এছিড আটাইতকৈ শক্তিশালী।', 'The −I effect follows electronegativity: F > Cl > Br > I; so fluoroacetic acid is the strongest.') },
      dist: { d: [['CH₃CH₂CHClCOOH', 2.86], ['CH₃CHClCH₂COOH', 4.05], ['ClCH₂CH₂CH₂COOH', 4.52], ['CH₃CH₂CH₂COOH', 4.82]],
        t: L('Cl –COOH ৰ পৰা যিমান দূৰৈত থাকে, প্ৰভাৱ সিমান কম: আৱেশী প্ৰভাৱ σ বান্ধনিৰে সঞ্চাৰিত হৈ দ্ৰুত কমে আৰু তিনিডাল বান্ধনিৰ পিছত প্ৰায় নগণ্য।', 'The farther the Cl from –COOH, the weaker its effect: the inductive effect fades quickly along σ bonds and is almost negligible after three bonds.') },
      alk: { d: [['HCOOH', 3.75], ['CH₃COOH', 4.76], ['CH₃CH₂COOH', 4.87], ['(CH₃)₃CCOOH', 5.03]],
        t: L('এলকাইল থূপৰ +I প্ৰভাৱে কাৰ্বক্সিলেট আয়নত ইলেক্ট্ৰন ঠেলি দিয়ে আৰু আধান ঘনীভূত কৰে; সেয়ে pKa বাঢ়ে, এছিড দুৰ্বল হয়।', 'The +I effect of alkyl groups pushes electrons into the carboxylate ion and concentrates its charge; pKa rises and the acid gets weaker.') }
    };
    var st = { s: 'cl', i: 1 };
    function Y(v) { return H - PB - v / 6 * (H - PT - PB); }
    function draw() {
      var d = SER[st.s].d, bg = k.cssVar('--canvas'), mu = k.cssVar('--muted'), gr = k.cssVar('--grid'), tx = k.cssVar('--text'), ac = k.cssVar('--accent'), el = k.cssVar('--electron');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.font = '11px sans-serif'; ctx.textAlign = 'right';
      for (var v = 0; v <= 6; v++) { ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(PL, Y(v)); ctx.lineTo(W - PR, Y(v)); ctx.stroke(); ctx.fillStyle = mu; ctx.fillText(v, PL - 6, Y(v) + 4); }
      ctx.save(); ctx.translate(13, PT + 70); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillStyle = tx; ctx.font = '600 12px sans-serif'; ctx.fillText('pKa', 0, 0); ctx.restore();
      var gw = (W - PL - PR) / d.length, bw = Math.min(56, gw * 0.55);
      d.forEach(function (row, i) {
        var x = PL + gw * i + gw / 2 - bw / 2, on = i === st.i;
        ctx.fillStyle = on ? ac : el; ctx.globalAlpha = on ? 1 : 0.55;
        ctx.fillRect(x, Y(row[1]), bw, H - PB - Y(row[1])); ctx.globalAlpha = 1;
        ctx.fillStyle = tx; ctx.textAlign = 'center'; ctx.font = '600 12px sans-serif'; ctx.fillText(row[1].toFixed(2), x + bw / 2, Y(row[1]) - 5);
        ctx.font = (on ? '700 ' : '500 ') + '11px sans-serif';
        var lbl = row[0];
        if (lbl.length > 11) { ctx.fillText(lbl.slice(0, Math.ceil(lbl.length / 2)), x + bw / 2, H - PB + 16); ctx.fillText(lbl.slice(Math.ceil(lbl.length / 2)), x + bw / 2, H - PB + 30); }
        else ctx.fillText(lbl, x + bw / 2, H - PB + 18);
      });
      ctx.fillStyle = mu; ctx.textAlign = 'center'; ctx.font = '11px sans-serif';
      ctx.fillText(L('কম pKa = শক্তিশালী এছিড', 'lower pKa = stronger acid'), W / 2, H - 8);
      ctx.textAlign = 'start';
    }
    function paint() {
      var d = SER[st.s].d, row = d[st.i], ka = Math.pow(10, -row[1]), ref = Math.pow(10, -d[0][1]);
      var e = Math.floor(Math.log10(ka)), m = ka / Math.pow(10, e);
      info.innerHTML = '<b>' + row[0] + '</b>: pKa = <b>' + row[1].toFixed(2) + '</b>, K<sub>a</sub> = <b>' + m.toFixed(2) + ' × 10<sup>' + e + '</sup></b> · ' +
        L(d[0][0] + ' তকৈ ' + f(ka / ref, ka / ref < 10 ? 2 : 0) + ' গুণ', f(ka / ref, ka / ref < 10 ? 2 : 0) + ' × the K<sub>a</sub> of ' + d[0][0]) + '<br>' + SER[st.s].t;
      draw();
    }
    var cSel = k.select(L('যৌগ', 'Compound'), [], st.i, function (v) { st.i = +v; paint(); });
    function fill() { setOptions(cSel.select, SER[st.s].d.map(function (r, i) { return { value: i, label: r[0] }; }), st.i); }
    var sSel = k.select(L('শ্ৰেণী', 'Series'), [{ value: 'cl', label: L('Cl ৰ সংখ্যা (−I)', 'Number of Cl (−I)') }, { value: 'hal', label: L('কোন হেল\'জেন (−I)', 'Which halogen (−I)') }, { value: 'dist', label: L('Cl ৰ দূৰত্ব', 'Distance of Cl') }, { value: 'alk', label: L('এলকাইল থূপ (+I)', 'Alkyl groups (+I)') }], st.s, function (v) { st.s = v; st.i = 1; fill(); paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [sSel.el, cSel.el]));
    root.appendChild(info);
    fill(); paint();
  });

  /* ================================================================== 9. resonance structures */
  A.register('resonance-stepper', function (root, k) {
    var h = k.h, s = k.s, CX = 230, CY = 120, RR = 34;
    var svg = s('svg', { viewBox: '0 0 460 220', 'class': 'anim-svg', role: 'img', 'aria-label': L('সংস্পন্দন গঠন', 'Resonance structures') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    function ring() { var a = []; for (var i = 0; i < 6; i++) { var t = (-90 + 60 * i) * Math.PI / 180; a.push({ x: CX + RR * Math.cos(t), y: CY + 14 + RR * Math.sin(t), t: '' }); } return a; }
    /* ring molecule: dbl = list of double-bonded ring pairs; ch = {atomIndex: charge}; sub = 'NH2' | 'NO2' | null */
    function ringMol(dbl, ch, subst, nDouble) {
      var a = ring(), b = [];
      for (var i = 0; i < 6; i++) { var j = (i + 1) % 6, d = dbl.some(function (p) { return (p[0] === i && p[1] === j) || (p[0] === j && p[1] === i); }); b.push([i, j, d ? 2 : 1]); }
      if (subst === 'NH2') { a.push({ x: CX, y: CY + 14 - RR - 30, t: 'NH₂', c: nDouble ? '+' : '' }); b.push([0, 6, nDouble ? 2 : 1]); }
      if (subst === 'NO2') {
        a.push({ x: CX, y: CY + 14 - RR - 28, t: 'N', c: '+' }); b.push([0, 6, nDouble ? 2 : 1]);
        a.push({ x: CX - 30, y: CY + 14 - RR - 50, t: 'O', c: nDouble ? '−' : '' }); b.push([6, 7, nDouble ? 1 : 2]);
        a.push({ x: CX + 30, y: CY + 14 - RR - 50, t: 'O', c: '−' }); b.push([6, 8, 1]);
      }
      Object.keys(ch || {}).forEach(function (i) { a[i].c = ch[i]; });
      return { a: a, b: b };
    }
    function chainMol(spec) { /* spec: [ [label, x, y, charge], ... ], bonds */
      return { a: spec.a.map(function (p) { return { x: CX + p[1], y: CY + p[2], t: p[0], c: p[3] || '' }; }), b: spec.b };
    }
    var MOL = {
      benzene: { n: L('বেনজিন', 'Benzene'), st: [
        ringMol([[0, 1], [2, 3], [4, 5]]), ringMol([[1, 2], [3, 4], [5, 0]]),
        (function () { var m = ringMol([]); m.b.forEach(function (b) { b[2] = 1.5; }); return m; })()],
        lab: ['I', 'II', L('সংকৰ', 'hybrid')],
        t: [L('কেকুলে গঠন I: একবান্ধনি (154 pm) আৰু দ্বিবান্ধনি (134 pm) একান্তৰভাৱে।', 'Kekulé structure I: single (154 pm) and double (134 pm) bonds alternate.'),
          L('গঠন II: দ্বিবান্ধনিবোৰৰ স্থান সলনি; নিউক্লিয়াছৰ অৱস্থান একে।', 'Structure II: the double bonds have moved; the nuclei have not.'),
          L('প্ৰকৃত অণু I আৰু II ৰ সংকৰ: ছয়োডাল বান্ধনি সমান, 139 pm — 154 আৰু 134 pm ৰ মাজত।', 'The real molecule is the hybrid of I and II: all six bonds are equal, 139 pm — between 154 and 134 pm.')] },
      acetate: { n: L('এছিটেট আয়ন', 'Acetate ion'), st: [
        chainMol({ a: [['CH₃', -70, 0], ['C', 0, 0], ['O', 36, -34], ['O', 36, 34, '−']], b: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] }),
        chainMol({ a: [['CH₃', -70, 0], ['C', 0, 0], ['O', 36, -34, '−'], ['O', 36, 34]], b: [[0, 1, 1], [1, 2, 1], [1, 3, 2]] }),
        chainMol({ a: [['CH₃', -70, 0], ['C', 0, 0], ['O', 36, -34, '½−'], ['O', 36, 34, '½−']], b: [[0, 1, 1], [1, 2, 1.5], [1, 3, 1.5]] })],
        lab: ['I', 'II', L('সংকৰ', 'hybrid')],
        t: [L('গঠন I: ওপৰৰ O ত দ্বিবান্ধনি, তলৰ O ত ঋণাত্মক আধান।', 'Structure I: C=O to the upper O, negative charge on the lower O.'),
          L('ঋণাত্মক O ৰ অনাবদ্ধ যুগ্মই নতুন π বান্ধনি গঢ়ে আৰু পুৰণি π ইলেক্ট্ৰন ওপৰৰ O লৈ যায় (উদাহৰণ 12.16)।', 'A lone pair of the negative O forms a new π bond and the old π electrons move onto the upper O (Example 12.16).'),
          L('দুয়োটা গঠন সমশক্তিৰ: দুয়োডাল C–O বান্ধনি সমান আৰু প্ৰতিটো O ত −½ আধান।', 'The two structures have equal energy: both C–O bonds are equal and each O carries −½.')] },
      nitro: { n: L('নাইট্ৰ\'মিথেন', 'Nitromethane'), st: [
        chainMol({ a: [['CH₃', -70, 0], ['N', 0, 0, '+'], ['O', 36, -34], ['O', 36, 34, '−']], b: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] }),
        chainMol({ a: [['CH₃', -70, 0], ['N', 0, 0, '+'], ['O', 36, -34, '−'], ['O', 36, 34]], b: [[0, 1, 1], [1, 2, 1], [1, 3, 2]] })],
        lab: ['I', 'II'],
        t: [L('গঠন I: এডাল N=O আৰু এডাল N–O⁻।', 'Structure I: one N=O and one N–O⁻.'),
          L('গঠন II: দুয়োটা O ৰ ভূমিকা সলনি। প্ৰকৃতত দুয়োডাল N–O বান্ধনি সমান দীঘল — একবান্ধনি আৰু দ্বিবান্ধনিৰ মাজৰ।', 'Structure II: the two O atoms swap roles. In reality both N–O bonds are equally long — between single and double.')] },
      propenal: { n: L('প্ৰ\'পিনেল CH₂=CH–CHO', 'Propenal CH₂=CH–CHO'), st: [
        chainMol({ a: [['CH₂', -96, 14], ['CH', -36, -14], ['CH', 24, 14], ['O', 84, -14]], b: [[0, 1, 2], [1, 2, 1], [2, 3, 2]] }),
        chainMol({ a: [['CH₂', -96, 14, '+'], ['CH', -36, -14], ['CH', 24, 14], ['O', 84, -14, '−']], b: [[0, 1, 1], [1, 2, 2], [2, 3, 1]] }),
        chainMol({ a: [['CH₂', -96, 14, '−'], ['CH', -36, -14], ['CH', 24, 14], ['O', 84, -14, '+']], b: [[0, 1, 1], [1, 2, 2], [2, 3, 1]] })],
        lab: ['I', 'II', 'III'],
        t: [L('I: আধান নাই, সকলো পৰমাণুৰ অষ্টক পূৰ্ণ — আটাইতকৈ সুস্থিৰ।', 'I: no charges, every atom has an octet — the most stable.'),
          L('II: ধনাত্মক আধান কম বিদ্যুৎঋণাত্মক C ত আৰু ঋণাত্মক আধান O ত — কিছু অৰিহণা আছে।', 'II: positive charge on the less electronegative C and negative on O — it contributes somewhat.'),
          L('III: ঋণাত্মক আধান C ত আৰু ধনাত্মক O ত — অতি কম সুস্থিৰ। ক্ৰম I > II > III (উদাহৰণ 12.17)।', 'III: negative on C and positive on O — very unstable. Order I > II > III (Example 12.17).')] },
      aniline: { n: L('এনিলিন (+R)', 'Aniline (+R)'), st: [
        ringMol([[5, 0], [1, 2], [3, 4]], {}, 'NH2', false), ringMol([[1, 2], [3, 4]], { 5: '−' }, 'NH2', true),
        ringMol([[1, 2], [4, 5]], { 3: '−' }, 'NH2', true), ringMol([[2, 3], [4, 5]], { 1: '−' }, 'NH2', true)],
        lab: ['I', 'II', 'III', 'IV'],
        t: [L('NH₂ ৰ অনাবদ্ধ যুগ্ম চক্ৰৰ π তন্ত্ৰৰ সৈতে সংযুগ্মিত।', 'The NH₂ lone pair is conjugated with the π system of the ring.'),
          L('অনাবদ্ধ যুগ্মই C=N গঢ়ে আৰু ঋণাত্মক আধান অৰ্থ\' কাৰ্বনলৈ যায়।', 'The lone pair forms C=N and negative charge moves to an ortho carbon.'),
          L('আধান পেৰা কাৰ্বনলৈ যায়।', 'The charge moves to the para carbon.'),
          L('আনটো অৰ্থ\' কাৰ্বন। +R প্ৰভাৱত অৰ্থ\' আৰু পেৰা স্থানত ইলেক্ট্ৰন ঘনত্ব বাঢ়ে।', 'The other ortho carbon. The +R effect raises electron density at the ortho and para positions.')] },
      nitrobenzene: { n: L('নাইট্ৰ\'বেনজিন (−R)', 'Nitrobenzene (−R)'), st: [
        ringMol([[0, 1], [2, 3], [4, 5]], {}, 'NO2', false), ringMol([[2, 3], [4, 5]], { 1: '+' }, 'NO2', true),
        ringMol([[1, 2], [4, 5]], { 3: '+' }, 'NO2', true), ringMol([[1, 2], [3, 4]], { 5: '+' }, 'NO2', true)],
        lab: ['I', 'II', 'III', 'IV'],
        t: [L('–NO₂ চক্ৰৰ π তন্ত্ৰৰ সৈতে সংযুগ্মিত।', '–NO₂ is conjugated with the π system of the ring.'),
          L('চক্ৰৰ π ইলেক্ট্ৰন C=N লৈ আৰু N=O ৰ π ইলেক্ট্ৰন O লৈ যায়: অৰ্থ\' কাৰ্বন ধনাত্মক।', 'Ring π electrons move into C=N and the N=O π electrons onto O: an ortho carbon becomes positive.'),
          L('ধনাত্মক আধান পেৰা কাৰ্বনলৈ যায়।', 'The positive charge moves to the para carbon.'),
          L('আনটো অৰ্থ\' কাৰ্বন। −R প্ৰভাৱত অৰ্থ\' আৰু পেৰা স্থান ইলেক্ট্ৰন-ঘাটি হয়।', 'The other ortho carbon. The −R effect makes the ortho and para positions electron-poor.')] }
    };
    var st = { m: 'benzene', i: 0 };
    function key(b) { return Math.min(b[0], b[1]) + '-' + Math.max(b[0], b[1]); }
    function paint() {
      var m = MOL[st.m], cur = m.st[st.i], prev = st.i > 0 ? m.st[st.i - 1] : null;
      var a = cur.a.map(function (x, i) { var y = Object.assign({}, x); if (prev && (prev.a[i].c || '') !== (x.c || '')) y.hl = true; return y; });
      var pb = {}; if (prev) prev.b.forEach(function (b) { pb[key(b)] = b[2]; });
      var b = cur.b.map(function (x) { return [x[0], x[1], x[2], prev && pb[key(x)] !== x[2]]; });
      svg.innerHTML = '';
      var g = s('g'); skel(s, g, a, b, { fs: 15 }); svg.appendChild(g);
      if (st.m === 'benzene' && st.i === 2) svg.appendChild(s('circle', { cx: CX, cy: CY + 14, r: 20, style: 'fill:none;stroke:var(--accent)', 'stroke-width': 1.8 }));
      svg.appendChild(txt(s, 12, 22, 14, 'start', 'fill:var(--text)', m.n, 700));
      var chips = m.lab.map(function (l, i) { return i === st.i ? '[' + l + ']' : l; }).join('  ↔  ');
      svg.appendChild(txt(s, 448, 22, 13, 'end', 'fill:var(--accent)', chips, 700));
      svg.appendChild(txt(s, 448, 210, 11, 'end', 'fill:var(--muted)', L('কমলা: আগৰ গঠনৰ পৰা সলনি হোৱা অংশ', 'orange: what changed from the previous structure'), 600));
      info.innerHTML = '<b>' + m.n + ' — ' + m.lab[st.i] + '</b>: ' + m.t[st.i];
    }
    var sel = k.select(L('অণু', 'Molecule'), Object.keys(MOL).map(function (key2) { return { value: key2, label: MOL[key2].n }; }), st.m, function (v) { st.m = v; st.i = 0; paint(); });
    var pv = k.button(L('আগৰটো', 'Previous'), function () { var n = MOL[st.m].st.length; st.i = (st.i + n - 1) % n; paint(); });
    var nx = k.button(L('পিছৰটো', 'Next'), function () { st.i = (st.i + 1) % MOL[st.m].st.length; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [sel.el, pv, nx]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 10. hyperconjugation */
  A.register('hyperconj', function (root, k) {
    var h = k.h, s = k.s, CX = 200, CY = 112;
    var svg = s('svg', { viewBox: '0 0 460 230', 'class': 'anim-svg', role: 'img', 'aria-label': L('অতিসংযুগ্মিতা', 'Hyperconjugation') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var C = { me: [L('মিথাইল', 'methyl'), 'CH₃⁺', 0], et: [L('ইথাইল (1°)', 'ethyl (1°)'), 'CH₃CH₂⁺', 1], ip: [L('আইছ\'প্ৰপাইল (2°)', 'isopropyl (2°)'), '(CH₃)₂CH⁺', 2], tb: [L('টাৰছিয়েৰী বিউটাইল (3°)', 'tert-butyl (3°)'), '(CH₃)₃C⁺', 3] };
    var st = { c: 'et', rad: false, t: 0, run: !k.reduceMotion };
    var SLOTS = [[-78, 0], [78, 0], [46, 44]];
    function draw() {
      svg.innerHTML = '';
      var nMe = C[st.c][2], pulse = 0.5 + 0.5 * Math.sin(st.t * 3);
      /* p orbital (empty for cation, one electron for radical) */
      [[-1], [1]].forEach(function (sg) {
        svg.appendChild(s('ellipse', { cx: CX, cy: CY + sg[0] * 34, rx: 15, ry: 30, style: 'fill:var(--electron);fill-opacity:' + (0.08 + (nMe ? 0.22 * pulse : 0)) + ';stroke:var(--electron);stroke-width:1.3' }));
      });
      if (st.rad) svg.appendChild(s('circle', { cx: CX, cy: CY - 40, r: 3.5, style: 'fill:var(--electron)' }));
      SLOTS.forEach(function (o, i) {
        var x = CX + o[0], y = CY + o[1], isMe = i < nMe;
        svg.appendChild(s('line', { x1: CX, y1: CY, x2: x, y2: y, style: 'stroke:var(--text)', 'stroke-width': i === 2 ? 4 : 2 }));
        if (!isMe) {
          svg.appendChild(s('circle', { cx: x, cy: y, r: 10, style: 'fill:var(--surface-2);stroke:var(--text)' }));
          svg.appendChild(txt(s, x, y + 4, 11, 'middle', 'fill:var(--text)', 'H', 700));
          return;
        }
        var hs = i === 0 ? [[-26, -30], [-34, 6], [-16, 30]] : i === 1 ? [[26, -30], [34, 6], [16, 30]] : [[30, -18], [36, 18], [6, 34]];
        hs.forEach(function (d, j) {
          var hx = x + d[0], hy = y + d[1], al = j === 0;
          svg.appendChild(s('line', { x1: x, y1: y, x2: hx, y2: hy, style: 'stroke:' + (al ? 'var(--accent)' : 'var(--text)'), 'stroke-width': al ? 3 : 1.6 }));
          svg.appendChild(txt(s, hx + (d[0] > 0 ? 6 : -6), hy + 4, 11, d[0] > 0 ? 'start' : 'end', 'fill:var(--text)', 'H', 600));
          if (al) {
            var fx = hx + (CX - hx) * (0.25 + 0.5 * pulse) , fy = hy + (CY - 34 - hy) * (0.25 + 0.5 * pulse);
            svg.appendChild(s('circle', { cx: fx, cy: fy, r: 3, style: 'fill:var(--accent);opacity:' + (0.4 + 0.6 * pulse) }));
          }
        });
        svg.appendChild(s('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--text)' }));
        svg.appendChild(txt(s, x, y + 4, 11, 'middle', 'fill:var(--canvas)', 'C', 700));
      });
      svg.appendChild(s('circle', { cx: CX, cy: CY, r: 13, style: 'fill:var(--text)' }));
      svg.appendChild(txt(s, CX, CY + 4, 12, 'middle', 'fill:var(--canvas)', 'C', 700));
      if (!st.rad) svg.appendChild(txt(s, CX + 14, CY - 10, 15, 'start', 'fill:var(--bad)', '+', 700));
      /* ladder */
      var keys = ['me', 'et', 'ip', 'tb'];
      svg.appendChild(txt(s, 448, 20, 12, 'end', 'fill:var(--muted)', L('α-H আৰু সুস্থিৰতা', 'α-H and stability'), 700));
      keys.forEach(function (key, i) {
        var y = 40 + i * 44, on = key === st.c, aH = C[key][2] * 3;
        svg.appendChild(s('rect', { x: 330, y: y - 14, width: aH * 12 + 2, height: 18, rx: 4, style: 'fill:' + (on ? 'var(--accent)' : 'var(--electron)') + ';opacity:' + (on ? 1 : 0.45) }));
        svg.appendChild(txt(s, 330, y + 20, 11, 'start', 'fill:var(--text)', C[key][1].replace('⁺', st.rad ? '•' : '⁺') + ' · ' + aH, on ? 700 : 500));
      });
    }
    function paint() {
      var c = C[st.c], aH = c[2] * 3, sp = st.rad ? L('মুক্ত মূলক', 'free radical') : L('কাৰ্বকেটায়ন', 'carbocation');
      info.innerHTML = '<b>' + c[1].replace('⁺', st.rad ? '•' : '⁺') + '</b> (' + c[0] + ' ' + sp + '): α-C–H ' + L('বান্ধনি', 'bonds') + ' = <b>' + aH + '</b> → ' + L('অতিসংযুগ্মিত (বান্ধনিহীন সংস্পন্দন) গঠন ', 'hyperconjugative (no-bond resonance) structures ') + '<b>' + aH + '</b>.<br>' +
        (aH ? L('কমলা C–H বান্ধনিডাল খালি p অৰবিটেলৰ সৈতে একে সমতলত; তাৰ σ ইলেক্ট্ৰন p অৰবিটেললৈ বিস্তাৰিত হৈ আধান বিয়পায়।', 'The orange C–H bond lines up with the empty p orbital; its σ electrons spread into it and disperse the charge.')
          : L('CH₃⁺ ত C–H বান্ধনিবোৰ p অৰবিটেলৰ লম্বভাৱে — অভিলেপন নাই, অতিসংযুগ্মিতা নাই (উদাহৰণ 12.19)।', 'In CH₃⁺ the C–H bonds are perpendicular to the p orbital — no overlap, no hyperconjugation (Example 12.19).')) + ' ' +
        L('সুস্থিৰতা: (CH₃)₃C > (CH₃)₂CH > CH₃CH₂ > CH₃।', 'Stability: (CH₃)₃C > (CH₃)₂CH > CH₃CH₂ > CH₃.');
      draw();
    }
    var sel = k.select(L('কণিকা', 'Species'), Object.keys(C).map(function (key) { return { value: key, label: C[key][1] }; }), st.c, function (v) { st.c = v; paint(); });
    var tg = k.select(L('প্ৰকাৰ', 'Type'), [{ value: 'cat', label: L('কাৰ্বকেটায়ন', 'Carbocation') }, { value: 'rad', label: L('মুক্ত মূলক', 'Free radical') }], 'cat', function (v) { st.rad = v === 'rad'; paint(); });
    var pb = k.button(st.run ? 'Pause' : 'Play', function () { st.run = !st.run; pb.textContent = st.run ? 'Pause' : 'Play'; if (st.run) lp.start(); else lp.stop(); });
    root.appendChild(h('div', { 'class': 'row' }, [sel.el, tg.el, pb]));
    root.appendChild(info);
    var lp = k.loop(root, function (dt) { st.t += dt; draw(); });
    paint();
    if (st.run) lp.start();
  });

  /* ================================================================== 11. purification picker + steam distillation */
  A.register('purify-picker', function (root, k) {
    var h = k.h, s = k.s, W = 460, H = 230;
    var svg = s('svg', { viewBox: '0 0 460 230', 'class': 'anim-svg', role: 'img', 'aria-label': L('বিশুদ্ধকৰণ পদ্ধতি', 'Purification method') });
    var canvas = h('canvas', { 'class': 'anim-canvas', role: 'img', 'aria-label': L('ভাপ পাতন: বাষ্পীয় চাপ', 'Steam distillation: vapour pressures') });
    root.appendChild(svg); root.appendChild(canvas);
    var ctx = k.hiDpiCanvas(canvas, W, H);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var MIX = {
      camphor: [L('কৰ্পূৰ + কেলছিয়াম ছালফেট', 'Camphor + calcium sulphate'), L('উৰ্ধপাতন', 'Sublimation'), L('কৰ্পূৰ উত্তপ্ত কৰিলে পোনে পোনে বাষ্প হয়, CaSO₄ নহয় (অনুশীলনী 12.27)।', 'Camphor turns straight to vapour on heating; CaSO₄ does not (Exercise 12.27).')],
      sugar: [L('অশুদ্ধ কঠিন যৌগ (যেনে বেনজয়িক এছিড)', 'Impure solid (e.g. benzoic acid)'), L('স্ফটিকীকৰণ', 'Crystallisation'), L('গৰম পানীত বেছি, ঠাণ্ডা পানীত কম দ্ৰৱণীয়; ঠাণ্ডা কৰিলে বিশুদ্ধ স্ফটিক পৰে, অশুদ্ধি দ্ৰৱত থাকে।', 'Much more soluble in hot water than cold; on cooling pure crystals form and impurities stay in solution.')],
      chl: [L('ক্ল\'ৰ\'ফৰ্ম (334 K) + এনিলিন (457 K)', 'Chloroform (334 K) + aniline (457 K)'), L('সৰল পাতন', 'Simple distillation'), L('উতলাংকৰ পাৰ্থক্য 123 K — ক্ল\'ৰ\'ফৰ্ম আগতে পাতিত হয়।', 'The boiling points differ by 123 K — chloroform distils over first.')],
      crude: [L('খাৰুৱা তেল (ওচৰা-উচৰি উতলাংক)', 'Crude oil (close boiling points)'), L('আংশিক পাতন', 'Fractional distillation'), L('উতলাংক কাষে কাষে; আংশিকীকৰণ স্তম্ভত বহু থিওৰেটিকেল প্লেটত বাৰে বাৰে ঘনীভৱন-বাষ্পীভৱন হয়।', 'Boiling points are close; the fractionating column gives many theoretical plates of repeated condensation and vaporisation.')],
      glyc: [L('অৱশিষ্ট লাইৰ পৰা গ্লিছাৰল', 'Glycerol from spent lye'), L('অনুপ্ৰেষ পাতন', 'Reduced-pressure distillation'), L('গ্লিছাৰল উতলাংকৰ ওচৰত বিযোজিত হয়; চাপ কমালে কম উষ্ণতাত উতলে।', 'Glycerol decomposes near its boiling point; at lower pressure it boils at a lower temperature.')],
      anil: [L('এনিলিন + পানী', 'Aniline + water'), L('ভাপ পাতন', 'Steam distillation'), L('এনিলিন ভাপ-উদ্বায়ী আৰু পানীত অদ্ৰৱণীয়; মিশ্ৰণ 373 K তকৈ কমতে উতলে। "Steam" বুটামত গণনা চাওক।', 'Aniline is steam-volatile and immiscible with water; the mixture boils below 373 K. See the numbers under "Steam".')],
      aq: [L('পানীত দ্ৰৱীভূত জৈৱ যৌগ', 'Organic compound dissolved in water'), L('প্ৰভেদী নিষ্কাশন', 'Differential extraction'), L('নিমিহলা জৈৱ দ্ৰাৱক দি পৃথকীকৰণ চুপিত জোকৰাওক; যৌগটো জৈৱ স্তৰলৈ যায়।', 'Shake with an immiscible organic solvent in a separating funnel; the compound moves into the organic layer.')],
      dyes: [L('ৰঙীন পদাৰ্থৰ মিশ্ৰণ (পাতৰ ৰং)', 'Mixture of coloured pigments (leaf pigments)'), L('বৰ্ণলেখন', 'Chromatography'), L('উপাদানবোৰ বেলেগ মাত্ৰাত অধিশোষিত হয় আৰু স্থিৰ প্ৰাৱস্থাত বেলেগ দূৰত্ব যায়।', 'The components are adsorbed to different extents and travel different distances on the stationary phase.')]
    };
    var st = { mode: 'pick', m: 'chl', T: 95 };
    function pW(T) { return Math.pow(10, 8.07131 - 1730.63 / (233.426 + T)); }
    function pA(T) { return Math.pow(10, 7.32010 - 1731.515 / (206.049 + T)); }
    function bpMix() { var lo = 80, hi = 100; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (pW(m) + pA(m) > 760) hi = m; else lo = m; } return (lo + hi) / 2; }
    function drawPick() {
      svg.innerHTML = '';
      var m = MIX[st.m];
      svg.appendChild(s('rect', { x: 16, y: 60, width: 190, height: 96, rx: 12, style: 'fill:var(--surface-2);stroke:var(--border)' }));
      svg.appendChild(txt(s, 111, 50, 12, 'middle', 'fill:var(--muted)', L('মিশ্ৰণ', 'Mixture'), 700));
      wrap(m[0], 111, 100, 22);
      svg.appendChild(s('path', { d: 'M214 108 L 246 108 M 238 100 L 248 108 L 238 116', style: 'fill:none;stroke:var(--accent)', 'stroke-width': 3 }));
      svg.appendChild(s('rect', { x: 256, y: 60, width: 188, height: 96, rx: 12, style: 'fill:var(--brand-soft);stroke:var(--accent)', 'stroke-width': 2 }));
      svg.appendChild(txt(s, 350, 50, 12, 'middle', 'fill:var(--muted)', L('পদ্ধতি', 'Method'), 700));
      svg.appendChild(txt(s, 350, 114, 13, 'middle', 'fill:var(--accent)', m[1], 700));
    }
    function wrap(t, x, y, n) {
      var words = t.split(' '), lines = [''], i;
      for (i = 0; i < words.length; i++) { if ((lines[lines.length - 1] + ' ' + words[i]).length > n && lines[lines.length - 1]) lines.push(words[i]); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + words[i]).trim(); }
      lines.forEach(function (l, j) { svg.appendChild(txt(s, x, y + (j - (lines.length - 1) / 2) * 17, 13, 'middle', 'fill:var(--text)', l, 600)); });
    }
    function X(T) { return 50 + (T - 80) / 20 * 390; }
    function Y(p) { return 200 - p / 900 * 180; }
    function drawSteam() {
      var bg = k.cssVar('--canvas'), mu = k.cssVar('--muted'), gr = k.cssVar('--grid'), tx = k.cssVar('--text'), el = k.cssVar('--electron'), ac = k.cssVar('--accent'), bd = k.cssVar('--bad');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.font = '11px sans-serif';
      for (var p = 0; p <= 900; p += 150) { ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(50, Y(p)); ctx.lineTo(440, Y(p)); ctx.stroke(); ctx.fillStyle = mu; ctx.textAlign = 'right'; ctx.fillText(p, 44, Y(p) + 4); }
      for (var T = 80; T <= 100; T += 5) { ctx.textAlign = 'center'; ctx.fillText(T + ' °C', X(T), 216); }
      ctx.strokeStyle = bd; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(50, Y(760)); ctx.lineTo(440, Y(760)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = bd; ctx.textAlign = 'start'; ctx.fillText('760 mm Hg', 54, Y(760) - 5);
      [[pW, el, L('পানী p₂', 'water p₂')], [pA, ac, L('এনিলিন p₁', 'aniline p₁')], [function (t) { return pW(t) + pA(t); }, tx, 'p₁ + p₂']].forEach(function (c, i) {
        ctx.strokeStyle = c[1]; ctx.lineWidth = 2; ctx.beginPath();
        for (var t = 80; t <= 100.001; t += 0.25) { var y = Y(c[0](t)); if (t === 80) ctx.moveTo(X(t), y); else ctx.lineTo(X(t), y); }
        ctx.stroke(); ctx.lineWidth = 1;
        ctx.fillStyle = c[1]; ctx.fillText(c[2], 60 + i * 110, 20);
      });
      ctx.strokeStyle = mu; ctx.beginPath(); ctx.moveTo(X(st.T), 20); ctx.lineTo(X(st.T), 200); ctx.stroke();
      ctx.textAlign = 'start';
    }
    function paint() {
      svg.style.display = st.mode === 'pick' ? '' : 'none';
      canvas.style.display = st.mode === 'pick' ? 'none' : '';
      tRow.style.display = st.mode === 'pick' ? 'none' : '';
      mSel.el.style.display = st.mode === 'pick' ? '' : 'none';
      if (st.mode === 'pick') {
        drawPick();
        info.innerHTML = '<b>' + MIX[st.m][1] + '</b>: ' + MIX[st.m][2];
      } else {
        var w = pW(st.T), a = pA(st.T), sum = w + a, bp = bpMix();
        drawSteam();
        info.innerHTML = 'T = <b>' + st.T.toFixed(1) + ' °C</b> (' + (st.T + 273).toFixed(1) + ' K): p₂(' + L('পানী', 'water') + ') = <b>' + w.toFixed(0) + '</b> mm, p₁(' + L('এনিলিন', 'aniline') + ') = <b>' + a.toFixed(0) + '</b> mm, p₁ + p₂ = <b>' + sum.toFixed(0) + ' mm Hg</b> — ' +
          (sum >= 760 ? L('760 mm পাইছে: মিশ্ৰণ উতলিছে।', 'reaches 760 mm: the mixture boils.') : L('760 mm তকৈ কম: এতিয়াও উতলা নাই।', 'below 760 mm: not boiling yet.')) + '<br>' +
          L('মিশ্ৰণৰ উতলাংক ≈ ' + bp.toFixed(1) + ' °C (' + (bp + 273).toFixed(0) + ' K) — 373 K তকৈ কম, যদিও বিশুদ্ধ এনিলিন 457 K ত উতলে।', 'The mixture boils at ≈ ' + bp.toFixed(1) + ' °C (' + (bp + 273).toFixed(0) + ' K) — below 373 K, though pure aniline boils at 457 K.');
      }
    }
    var mSel = k.select(L('মিশ্ৰণ', 'Mixture'), Object.keys(MIX).map(function (key) { return { value: key, label: MIX[key][0] }; }), st.m, function (v) { st.m = v; paint(); });
    var b1 = k.button(L('পদ্ধতি', 'Methods'), function () { st.mode = 'pick'; paint(); });
    var b2 = k.button(L('ভাপ পাতন', 'Steam'), function () { st.mode = 'steam'; paint(); });
    var ts = k.slider(L('উষ্ণতা (°C)', 'Temperature (°C)'), 80, 100, 0.1, st.T, function (v) { st.T = v; paint(); });
    var tRow = h('div', { 'class': 'row' }, [ts.el]);
    root.appendChild(h('div', { 'class': 'row' }, [b1, b2, mSel.el]));
    root.appendChild(tRow);
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 12. thin-layer chromatography */
  A.register('tlc-rf', function (root, k) {
    var h = k.h, W = 460, H = 280;
    var canvas = h('canvas', { 'class': 'anim-canvas', role: 'img', 'aria-label': L('সূক্ষ্মস্তৰীয় বৰ্ণলেখন', 'Thin-layer chromatography') });
    root.appendChild(canvas);
    var ctx = k.hiDpiCanvas(canvas, W, H);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var EL = { hex: [0.55, 0.20, 0.05], mix: [0.85, 0.50, 0.25], ea: [0.95, 0.78, 0.60] };
    var COLS = ['#e8590c', '#2f9e44', '#7048e8'];
    var st = { e: 'mix', y: 0, run: false };
    var CM = 20, BASE = 228, PX = 150, PW = 90; /* 1 cm = 20 px; base line 2 cm above the bottom of the plate */
    function draw() {
      var bg = k.cssVar('--canvas'), tx = k.cssVar('--text'), mu = k.cssVar('--muted'), el = k.cssVar('--electron');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var plateTop = BASE - 8 * CM, plateBottom = BASE + 2 * CM;
      ctx.fillStyle = '#f1f3ef'; ctx.fillRect(PX, plateTop, PW, plateBottom - plateTop);
      ctx.strokeStyle = mu; ctx.strokeRect(PX, plateTop, PW, plateBottom - plateTop);
      ctx.fillStyle = 'rgba(77,171,247,0.35)'; ctx.fillRect(PX - 30, BASE + CM, PW + 60, plateBottom - BASE - CM + 6);
      /* wetted region */
      var fy = BASE - st.y * CM;
      ctx.fillStyle = 'rgba(77,171,247,0.18)'; ctx.fillRect(PX, fy, PW, BASE + CM - fy);
      ctx.strokeStyle = '#555'; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(PX, BASE); ctx.lineTo(PX + PW, BASE); ctx.stroke(); ctx.setLineDash([]);
      if (st.y > 0) { ctx.strokeStyle = el; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PX, fy); ctx.lineTo(PX + PW, fy); ctx.stroke(); ctx.lineWidth = 1; }
      var rf = EL[st.e];
      rf.forEach(function (r, i) {
        var x = PX + 22 + i * 23, y = BASE - r * st.y * CM;
        ctx.fillStyle = COLS[i]; ctx.beginPath(); ctx.ellipse(x, y, 7, 5 + (st.y > 0 ? 1 : 0), 0, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = tx; ctx.font = '600 12px sans-serif'; ctx.textAlign = 'start';
      ctx.fillText(L('ভূমিৰেখা', 'base line'), PX + PW + 8, BASE + 4);
      if (st.y > 0) ctx.fillText(L('দ্ৰাৱকৰ সীমা', 'solvent front'), PX + PW + 8, fy + 4);
      /* y arrow */
      if (st.y > 0.2) {
        ctx.strokeStyle = mu; ctx.beginPath(); ctx.moveTo(PX - 14, BASE); ctx.lineTo(PX - 14, fy); ctx.stroke();
        ctx.fillStyle = mu; ctx.textAlign = 'right'; ctx.fillText('y = ' + st.y.toFixed(1) + ' cm', PX - 18, (BASE + fy) / 2);
      }
      ctx.textAlign = 'start';
      ['A', 'B', 'C'].forEach(function (n, i) {
        ctx.fillStyle = COLS[i]; ctx.fillRect(330, 40 + i * 26, 12, 12);
        ctx.fillStyle = tx; ctx.fillText(n + ': x = ' + (rf[i] * st.y).toFixed(2) + ' cm', 348, 51 + i * 26);
      });
      ctx.fillStyle = mu; ctx.font = '11px sans-serif'; ctx.fillText(L('A কম ধ্ৰুৱীয়,', 'A least polar,'), 330, 130); ctx.fillText(L('C বেছি ধ্ৰুৱীয়', 'C most polar'), 330, 146);
    }
    function paint() {
      draw();
      var rf = EL[st.e];
      if (st.y < 0.05) { info.innerHTML = L('ভূমিৰেখাত মিশ্ৰণৰ দাগ (ফলকৰ তলৰ পৰা 2 cm)। Run টিপক।', 'The mixture is spotted on the base line (2 cm from the bottom). Press Run.'); return; }
      info.innerHTML = 'y = <b>' + st.y.toFixed(1) + ' cm</b> · ' + ['A', 'B', 'C'].map(function (n, i) { return n + ': x = ' + (rf[i] * st.y).toFixed(2) + ' cm, R<sub>f</sub> = ' + (rf[i] * st.y).toFixed(2) + ' ÷ ' + st.y.toFixed(1) + ' = <b>' + rf[i].toFixed(2) + '</b>'; }).join(' · ') + '<br>' +
        L('দ্ৰাৱক যিমানেই উঠক, Rf একে থাকে। বেছি অধিশোষিত (ধ্ৰুৱীয়) C ৰ Rf সৰু; বেছি ধ্ৰুৱীয় নিষ্কালকে সকলোৰে Rf বঢ়ায়।', 'However far the solvent rises, Rf stays the same. The more strongly adsorbed (polar) C has the smallest Rf; a more polar eluent raises every Rf.');
    }
    var lp = k.loop(root, function (dt) { st.y = Math.min(7.5, st.y + dt * 2); if (st.y >= 7.5) lp.stop(); paint(); });
    var eSel = k.select(L('নিষ্কালক', 'Eluent'), [{ value: 'hex', label: L('হেক্সেন (অধ্ৰুৱীয়)', 'Hexane (non-polar)') }, { value: 'mix', label: L('হেক্সেন : ইথাইল এছিটেট 1:1', 'Hexane : ethyl acetate 1:1') }, { value: 'ea', label: L('ইথাইল এছিটেট (ধ্ৰুৱীয়)', 'Ethyl acetate (polar)') }], st.e, function (v) { st.e = v; paint(); });
    var run = k.button(L('চলাওক', 'Run'), function () { if (st.y >= 7.5) st.y = 0; if (k.reduceMotion) { st.y = 7.5; paint(); } else lp.start(); });
    var rs = k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { lp.stop(); st.y = 0; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [eSel.el, run, rs]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 13. Lassaigne's test */
  A.register('lassaigne', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 220', 'class': 'anim-svg', role: 'img', 'aria-label': L('লাজাইনৰ অভীক্ষণ', 'Lassaigne\'s test') });
    root.appendChild(svg);
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var EXT = L('ছ\'ডিয়াম বিগলন আৰক (বৰণহীন)', 'Sodium fusion extract (colourless)');
    var T = {
      N: { n: 'N', steps: [[EXT, '#eef3f6', null], [L('+ FeSO₄ দ্ৰৱ, উতলোৱা', '+ FeSO₄ solution, boil'), '#cfe3c4', null], [L('+ গাঢ় H₂SO₄ (আম্লিক)', '+ conc. H₂SO₄ (acidify)'), '#1d4fa8', null]],
        r: L('প্ৰুছিয়ান নীলা — নাইট্ৰ\'জেন আছে', 'Prussian blue — nitrogen present'), eq: '3[Fe(CN)₆]⁴⁻ + 4Fe³⁺ → Fe₄[Fe(CN)₆]₃·xH₂O' },
      Spb: { n: 'S (Pb)', steps: [[EXT, '#eef3f6', null], [L('+ এছিটিক এছিড', '+ acetic acid'), '#eef3f6', null], [L('+ লেড এছিটেট', '+ lead acetate'), '#d9d9d9', '#1b1b1b']],
        r: L('ক\'লা অধঃক্ষেপ (PbS) — ছালফাৰ আছে', 'Black precipitate (PbS) — sulphur present'), eq: 'S²⁻ + Pb²⁺ → PbS↓' },
      Snp: { n: L('S (নাইট্ৰ\'প্ৰুছাইড)', 'S (nitroprusside)'), steps: [[EXT, '#eef3f6', null], [L('+ ছ\'ডিয়াম নাইট্ৰ\'প্ৰুছাইড', '+ sodium nitroprusside'), '#7b2fa8', null]],
        r: L('বেঙুনীয়া বৰণ — ছালফাৰ আছে', 'Violet colour — sulphur present'), eq: 'S²⁻ + [Fe(CN)₅NO]²⁻ → [Fe(CN)₅NOS]⁴⁻' },
      NS: { n: 'N + S', steps: [[EXT, '#eef3f6', null], [L('+ HCl (আম্লিক)', '+ HCl (acidify)'), '#eef3f6', null], [L('+ FeCl₃ দ্ৰৱ', '+ FeCl₃ solution'), '#a3121a', null]],
        r: L('তেজ-ৰঙা বৰণ — N আৰু S দুয়োটা আছে (NaSCN)', 'Blood-red colour — both N and S present (NaSCN)'), eq: 'Fe³⁺ + SCN⁻ → [Fe(SCN)]²⁺' },
      Cl: { n: 'Cl', steps: [[EXT, '#eef3f6', null], [L('+ HNO₃ (উতলোৱা)', '+ HNO₃ (boil)'), '#eef3f6', null], [L('+ AgNO₃', '+ AgNO₃'), '#eef3f6', '#ffffff'], [L('+ NH₄OH', '+ NH₄OH'), '#eef3f6', null]],
        r: L('বগা অধঃক্ষেপ (AgCl), এম\'নিয়াত দ্ৰৱীভূত — ক্ল\'ৰিন', 'White precipitate (AgCl), dissolves in ammonia — chlorine'), eq: 'Cl⁻ + Ag⁺ → AgCl↓' },
      Br: { n: 'Br', steps: [[EXT, '#eef3f6', null], [L('+ HNO₃ (উতলোৱা)', '+ HNO₃ (boil)'), '#eef3f6', null], [L('+ AgNO₃', '+ AgNO₃'), '#eef3f6', '#f3eaa6'], [L('+ NH₄OH', '+ NH₄OH'), '#eef3f6', '#f6f0c4']],
        r: L('পাতল হালধীয়া অধঃক্ষেপ (AgBr), এম\'নিয়াত অলপ দ্ৰৱণীয় — ব্ৰ\'মিন', 'Pale yellow precipitate (AgBr), sparingly soluble in ammonia — bromine'), eq: 'Br⁻ + Ag⁺ → AgBr↓' },
      I: { n: 'I', steps: [[EXT, '#eef3f6', null], [L('+ HNO₃ (উতলোৱা)', '+ HNO₃ (boil)'), '#eef3f6', null], [L('+ AgNO₃', '+ AgNO₃'), '#eef3f6', '#f2d22e'], [L('+ NH₄OH', '+ NH₄OH'), '#eef3f6', '#f2d22e']],
        r: L('হালধীয়া অধঃক্ষেপ (AgI), এম\'নিয়াত অদ্ৰৱণীয় — আয়\'ডিন', 'Yellow precipitate (AgI), insoluble in ammonia — iodine'), eq: 'I⁻ + Ag⁺ → AgI↓' },
      P: { n: 'P', steps: [[L('যৌগ + Na₂O₂, উত্তপ্ত → ফছফেট', 'Heat with Na₂O₂ → phosphate'), '#eef3f6', null], [L('+ HNO₃ (উতলোৱা)', '+ HNO₃ (boil)'), '#eef3f6', null], [L('+ এম\'নিয়াম মলিবডেট', '+ ammonium molybdate'), '#f5e27a', '#e0b80f']],
        r: L('হালধীয়া অধঃক্ষেপ (এম\'নিয়াম ফছফ\'মলিবডেট) — ফছফৰাছ', 'Yellow precipitate (ammonium phosphomolybdate) — phosphorus'), eq: '(NH₄)₃PO₄·12MoO₃' }
    };
    var st = { t: 'N', i: 0 };
    function draw() {
      svg.innerHTML = '';
      var d = T[st.t], step = d.steps[st.i], x = 110, top = 30, w = 54, hgt = 150;
      svg.appendChild(s('path', { d: 'M' + (x - w / 2) + ' ' + top + ' L ' + (x - w / 2) + ' ' + (top + hgt) + ' A ' + (w / 2) + ' ' + (w / 2) + ' 0 0 0 ' + (x + w / 2) + ' ' + (top + hgt) + ' L ' + (x + w / 2) + ' ' + top, style: 'fill:none;stroke:var(--text)', 'stroke-width': 2 }));
      var ly = top + 60;
      svg.appendChild(s('path', { d: 'M' + (x - w / 2 + 2) + ' ' + ly + ' L ' + (x - w / 2 + 2) + ' ' + (top + hgt) + ' A ' + (w / 2 - 2) + ' ' + (w / 2 - 2) + ' 0 0 0 ' + (x + w / 2 - 2) + ' ' + (top + hgt) + ' L ' + (x + w / 2 - 2) + ' ' + ly + ' Z', style: 'fill:' + step[1] + ';stroke:none' }));
      if (step[2]) svg.appendChild(s('path', { d: 'M' + (x - w / 2 + 3) + ' ' + (top + hgt - 4) + ' A ' + (w / 2 - 3) + ' ' + (w / 2 - 3) + ' 0 0 0 ' + (x + w / 2 - 3) + ' ' + (top + hgt - 4) + ' Z', style: 'fill:' + step[2] + ';stroke:#888;stroke-width:0.6' }));
      d.steps.forEach(function (sp, i) {
        var y = 40 + i * 30, done = i <= st.i;
        svg.appendChild(s('circle', { cx: 210, cy: y - 4, r: 8, style: 'fill:' + (done ? 'var(--accent)' : 'var(--surface-2)') + ';stroke:var(--border)' }));
        svg.appendChild(txt(s, 210, y, 10, 'middle', 'fill:' + (done ? 'var(--canvas)' : 'var(--muted)'), String(i + 1), 700));
        svg.appendChild(txt(s, 226, y, 12, 'start', 'fill:' + (done ? 'var(--text)' : 'var(--muted)'), sp[0], done ? 600 : 400));
      });
      if (st.i === d.steps.length - 1) svg.appendChild(txt(s, 150, 214, 11.5, 'start', 'fill:var(--accent)', d.eq, 700));
    }
    function paint() {
      var d = T[st.t], last = st.i === d.steps.length - 1;
      info.innerHTML = L('খাপ ', 'Step ') + (st.i + 1) + '/' + d.steps.length + ': ' + d.steps[st.i][0] + (last ? '<br><b>' + d.r + '</b> · ' + d.eq : '');
      draw();
    }
    var sel = k.select(L('মৌল', 'Test for'), Object.keys(T).map(function (key) { return { value: key, label: T[key].n }; }), st.t, function (v) { st.t = v; st.i = 0; paint(); });
    var add = k.button(L('বিকাৰক যোগ কৰক', 'Add reagent'), function () { if (st.i < T[st.t].steps.length - 1) st.i++; paint(); });
    var rs = k.button(L('পুনৰ আৰম্ভ', 'Reset'), function () { st.i = 0; paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [sel.el, add, rs]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 14. quantitative analysis calculator */
  A.register('quant-calc', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 460 120', 'class': 'anim-svg', role: 'img', 'aria-label': L('মৌলৰ শতকৰা পৰিমাণ', 'Percentage of element') });
    root.appendChild(svg);
    var ctlRow = h('div', { 'class': 'row' });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    var M = {
      liebig: { l: L('C আৰু H (লিবিগ)', 'C and H (Liebig)'), ex: L('উদাহৰণ 12.20', 'Example 12.20'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.246], ['m2', 'CO₂ m₂ (g)', 0, 2, 0.001, 0.198], ['m1', L('পানী m₁ (g)', 'H₂O m₁ (g)'), 0, 1, 0.0001, 0.1014]],
        calc: function (v) {
          var C = 12 * v.m2 * 100 / (44 * v.m), H = 2 * v.m1 * 100 / (18 * v.m);
          return { bars: [['C', C], ['H', H], ['O*', Math.max(0, 100 - C - H)]], lines: ['C % = 12 × ' + v.m2 + ' × 100 ÷ (44 × ' + v.m + ') = <b>' + f(C, 2) + ' %</b>', 'H % = 2 × ' + v.m1 + ' × 100 ÷ (18 × ' + v.m + ') = <b>' + f(H, 2) + ' %</b>', L('* কেৱল C, H, O থাকিলে O = 100 − C − H = ', '* if only C, H, O are present, O = 100 − C − H = ') + f(Math.max(0, 100 - C - H), 2) + ' %'] };
        } },
      dumas: { l: L('N (ডুমা)', 'N (Dumas)'), ex: L('উদাহৰণ 12.21', 'Example 12.21'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.3], ['V1', L('N₂ আয়তন V₁ (mL)', 'N₂ volume V₁ (mL)'), 1, 100, 0.5, 50], ['T', L('উষ্ণতা T₁ (K)', 'Temperature T₁ (K)'), 273, 320, 1, 300], ['p', L('চাপ (mm Hg)', 'Pressure (mm Hg)'), 680, 780, 1, 715], ['aq', L('জলীয় বাষ্পৰ চাপ (mm)', 'Aqueous tension (mm)'), 0, 40, 1, 15]],
        calc: function (v) {
          var p1 = v.p - v.aq, V = p1 * v.V1 * 273 / (760 * v.T), N = 28 * V * 100 / (22400 * v.m);
          return { bars: [['N', N]], lines: ['p₁ = ' + v.p + ' − ' + v.aq + ' = <b>' + p1 + ' mm</b>', 'V(STP) = ' + p1 + ' × ' + v.V1 + ' × 273 ÷ (760 × ' + v.T + ') = <b>' + f(V, 1) + ' mL</b>', 'N % = 28 × ' + f(V, 1) + ' × 100 ÷ (22400 × ' + v.m + ') = <b>' + f(N, 2) + ' %</b>'] };
        } },
      kjeldahl: { l: L('N (জেলডাল)', 'N (Kjeldahl)'), ex: L('উদাহৰণ 12.22', 'Example 12.22'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.01, 0.5], ['M', L('ম\'লাৰিটি M (এছিড আৰু NaOH)', 'Molarity M (acid and NaOH)'), 0.1, 2, 0.05, 1], ['V', L('H₂SO₄ আয়তন V (mL)', 'H₂SO₄ volume V (mL)'), 1, 100, 1, 10], ['V1', L('অৱশিষ্ট এছিডৰ বাবে NaOH V₁ (mL)', 'NaOH for leftover acid V₁ (mL)'), 0, 100, 1, 0]],
        calc: function (v) {
          var used = v.V - v.V1 / 2;
          if (used < 0) return { bars: [['N', 0]], lines: [L('V₁/2 > V: ইমান NaOH লাগিব নোৱাৰে।', 'V₁/2 > V: that much NaOH is impossible.')] };
          var N = 1.4 * v.M * 2 * used / v.m;
          return { bars: [['N', N]], lines: [L('NH₃ ৰ সৈতে বিক্ৰিয়া কৰা H₂SO₄ = V − V₁/2 = ', 'H₂SO₄ that reacted with NH₃ = V − V₁/2 = ') + f(used, 1) + ' mL ≡ ' + f(2 * used, 1) + ' mL ' + v.M + ' M NH₃', 'N % = 1.4 × ' + v.M + ' × 2 × ' + f(used, 1) + ' ÷ ' + v.m + ' = <b>' + f(N, 2) + ' %</b>'] };
        } },
      cariusBr: { l: L('Br (কেৰিয়াছ)', 'Br (Carius)'), ex: L('উদাহৰণ 12.23', 'Example 12.23'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.15], ['m1', 'AgBr m₁ (g)', 0, 1, 0.001, 0.12]],
        calc: function (v) { var X = 80 * v.m1 * 100 / (188 * v.m); return { bars: [['Br', X]], lines: ['Br % = 80 × ' + v.m1 + ' × 100 ÷ (188 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>'] }; } },
      cariusCl: { l: L('Cl (কেৰিয়াছ)', 'Cl (Carius)'), ex: L('অনুশীলনী 12.34', 'Exercise 12.34'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.0001, 0.378], ['m1', 'AgCl m₁ (g)', 0, 1.5, 0.0001, 0.574]],
        calc: function (v) { var X = 35.5 * v.m1 * 100 / (143.5 * v.m); return { bars: [['Cl', X]], lines: ['Cl % = 35.5 × ' + v.m1 + ' × 100 ÷ (143.5 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>'] }; } },
      cariusI: { l: L('I (কেৰিয়াছ)', 'I (Carius)'), ex: L('উদাহৰণৰ মান', 'Sample values'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.2], ['m1', 'AgI m₁ (g)', 0, 1, 0.001, 0.3]],
        calc: function (v) { var X = 127 * v.m1 * 100 / (235 * v.m); return { bars: [['I', X]], lines: ['I % = 127 × ' + v.m1 + ' × 100 ÷ (235 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>'] }; } },
      sulphur: { l: L('S (কেৰিয়াছ, BaSO₄)', 'S (Carius, BaSO₄)'), ex: L('উদাহৰণ 12.24', 'Example 12.24'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.157], ['m1', 'BaSO₄ m₁ (g)', 0, 1.5, 0.0001, 0.4813]],
        calc: function (v) { var X = 32 * v.m1 * 100 / (233 * v.m); return { bars: [['S', X]], lines: ['S % = 32 × ' + v.m1 + ' × 100 ÷ (233 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>'] }; } },
      pMg: { l: L('P (Mg₂P₂O₇ ৰূপে)', 'P (as Mg₂P₂O₇)'), ex: L('উদাহৰণৰ মান', 'Sample values'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.25], ['m1', 'Mg₂P₂O₇ m₁ (g)', 0, 1, 0.001, 0.18]],
        calc: function (v) { var X = 62 * v.m1 * 100 / (222 * v.m); return { bars: [['P', X]], lines: ['P % = 62 × ' + v.m1 + ' × 100 ÷ (222 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>'] }; } },
      pMo: { l: L('P (ফছফ\'মলিবডেট ৰূপে)', 'P (as phosphomolybdate)'), ex: L('উদাহৰণৰ মান', 'Sample values'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.1], ['m1', '(NH₄)₃PO₄·12MoO₃ m₁ (g)', 0, 3, 0.001, 1.2]],
        calc: function (v) { var X = 31 * v.m1 * 100 / (1877 * v.m); return { bars: [['P', X]], lines: ['P % = 31 × ' + v.m1 + ' × 100 ÷ (1877 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>'] }; } },
      oxygen: { l: L('O (I₂O₅ ৰ পৰা CO₂)', 'O (via CO₂ from I₂O₅)'), ex: L('উদাহৰণৰ মান', 'Sample values'), inp: [['m', L('যৌগ m (g)', 'Compound m (g)'), 0.05, 1, 0.001, 0.2], ['m1', 'CO₂ m₁ (g)', 0, 1, 0.001, 0.22]],
        calc: function (v) { var X = 32 * v.m1 * 100 / (88 * v.m); return { bars: [['O', X]], lines: ['O % = 32 × ' + v.m1 + ' × 100 ÷ (88 × ' + v.m + ') = <b>' + f(X, 2) + ' %</b>', L('2 mol CO₂ (88 g) ← 1 mol O₂ (32 g)', '1 mol O₂ (32 g) → 2 mol CO₂ (88 g)')] }; } }
    };
    var st = { m: 'liebig', v: {} };
    function load() { st.v = {}; M[st.m].inp.forEach(function (p) { st.v[p[0]] = p[5]; }); }
    function controls() {
      ctlRow.innerHTML = '';
      M[st.m].inp.forEach(function (p) {
        var sl = k.slider(p[1], p[2], p[3], p[4], st.v[p[0]], function (val) { st.v[p[0]] = val; paint(); });
        ctlRow.appendChild(sl.el);
      });
    }
    function paint() {
      var r = M[st.m].calc(st.v);
      svg.innerHTML = '';
      r.bars.forEach(function (b, i) {
        var y = 16 + i * 34, w = Math.max(0, Math.min(100, b[1])) * 3.6;
        svg.appendChild(s('rect', { x: 50, y: y, width: 360, height: 22, rx: 5, style: 'fill:var(--surface-2);stroke:var(--border)' }));
        svg.appendChild(s('rect', { x: 50, y: y, width: w, height: 22, rx: 5, style: 'fill:' + (i === 0 ? 'var(--accent)' : i === 1 ? 'var(--electron)' : 'var(--neutron)') }));
        svg.appendChild(txt(s, 42, y + 16, 13, 'end', 'fill:var(--text)', b[0], 700));
        svg.appendChild(txt(s, 416, y + 16, 12, 'start', 'fill:var(--text)', b[1] > 100 ? '>100%' : f(b[1], 2) + '%', 700));
      });
      if (r.bars.some(function (b) { return b[1] > 100; })) svg.appendChild(txt(s, 230, 112, 12, 'middle', 'fill:var(--bad)', L('100 % তকৈ বেছি — মানবোৰ পৰীক্ষা কৰক', 'over 100 % — check the values'), 700));
      info.innerHTML = '<b>' + M[st.m].l + '</b> · ' + M[st.m].ex + '<br>' + r.lines.join('<br>');
    }
    var sel = k.select(L('পদ্ধতি', 'Method'), Object.keys(M).map(function (key) { return { value: key, label: M[key].l }; }), st.m, function (v) { st.m = v; load(); controls(); paint(); });
    var bk = k.button(L('কিতাপৰ উদাহৰণ', 'Book example'), function () { load(); controls(); paint(); });
    root.appendChild(h('div', { 'class': 'row' }, [sel.el, bk]));
    root.appendChild(ctlRow);
    root.appendChild(info);
    load(); controls(); paint();
  });
})();
