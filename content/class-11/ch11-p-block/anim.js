/* Animations for Class 11, Chapter 11: The p-Block Elements (p-গোষ্ঠীৰ মৌলসমূহ).
   Registered: g13-props, g14-props, inert-pair, lewis-bx3, borax-bead, boric-acid, diborane,
               carbon-allotropes, co-co2, silicates, silicone-chain, zeolite
   Data are from the book's Tables 11.2 and 11.3 and the values quoted in the text.
   Control labels and read-outs follow the reader's language: L("assamese", "english"). */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;

  function txt(s, x, y, size, anchor, style, text, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function row(h, kids) { return h('div', { 'class': 'row' }, kids); }
  function opts(list, fn) { return list.map(function (o, i) { return { value: String(i), label: fn(o, i) }; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function atom(s, g, x, y, r, fill, label, ink) {
    g.appendChild(s('circle', { cx: x, cy: y, r: r, style: 'fill:' + fill + ';stroke:var(--text);stroke-width:1' }));
    if (label) g.appendChild(txt(s, x, y + r * 0.38, Math.max(9, r * 0.95), 'middle', 'fill:' + (ink || '#fff'), label, 700));
  }
  function line(s, g, x1, y1, x2, y2, style) {
    g.appendChild(s('line', { x1: x1, y1: y1, x2: x2, y2: y2, style: style || 'stroke:var(--text);stroke-width:2' }));
  }
  /* rotate a 3-D point about y (yaw) then x (pitch); returns {x, y, z} with z toward the viewer */
  function rot(p, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1];
    return { x: x, y: y * cp - z * sp, z: y * sp + z * cp };
  }
  function fmt(v) { return v === null || v === undefined ? '–' : String(v); }

  var NAMES = {
    B: ["ব'ৰন", 'Boron'], Al: ['এলুমিনিয়াম', 'Aluminium'], Ga: ['গেলিয়াম', 'Gallium'], In: ['ইণ্ডিয়াম', 'Indium'], Tl: ['থেলিয়াম', 'Thallium'],
    C: ['কাৰ্বন', 'Carbon'], Si: ['ছিলিকন', 'Silicon'], Ge: ['জাৰ্মেনিয়াম', 'Germanium'], Sn: ['টিন', 'Tin'], Pb: ["লে'ড", 'Lead']
  };
  function nm(sym) { var n = NAMES[sym]; return L(n[0], n[1]); }

  /* ================================================================== 1–2. property explorers (Tables 11.2 and 11.3) */
  var G13 = {
    els: ['B', 'Al', 'Ga', 'In', 'Tl'], Z: [5, 13, 31, 49, 81], mass: ['10.81', '26.98', '69.72', '114.82', '204.38'],
    cfg: ['[He]2s²2p¹', '[Ne]3s²3p¹', '[Ar]3d¹⁰4s²4p¹', '[Kr]4d¹⁰5s²5p¹', '[Xe]4f¹⁴5d¹⁰6s²6p¹'],
    props: [
      { n: ["পাৰমাণৱিক ব্যাসাৰ্ধ", 'Atomic radius'], u: 'pm', v: [88, 143, 135, 167, 170],
        t: ["তললৈ সাধাৰণতে বাঢ়ে, কিন্তু Ga (135) < Al (143): Ga ৰ 10 টা 3d ইলেকট্ৰনৰ দুৰ্বল ছিল্ডিং। (B ৰ মান বন্ধনীত দিয়া।)", 'Grows down the group, but Ga (135) < Al (143): the 10 3d electrons of Ga shield poorly. (The B value is bracketed in the book.)'] },
      { n: ["আয়নীয় ব্যাসাৰ্ধ M³⁺", 'Ionic radius M³⁺'], u: 'pm', v: [27, 53.5, 62.0, 80.0, 88.5],
        t: ["M³⁺ আয়ন তললৈ নিয়মীয়াকৈ ডাঙৰ হয়; B³⁺ প্ৰকৃততে গঠন নহয়।", 'M³⁺ grows steadily down the group; B³⁺ does not actually form.'] },
      { n: ["ΔᵢH₁", 'ΔᵢH₁'], u: 'kJ mol⁻¹', v: [801, 577, 579, 558, 589],
        t: ["B → Al ত কমে, তাৰ পিছত প্ৰায় একে থাকে: d আৰু f ইলেকট্ৰনৰ দুৰ্বল ছিল্ডিং।", 'Falls from B to Al and then stays almost level: poor shielding by d and f electrons.'] },
      { n: ["ΔᵢH₂", 'ΔᵢH₂'], u: 'kJ mol⁻¹', v: [2427, 1816, 1979, 1820, 1971],
        t: ["Ga আৰু Tl ৰ মান আগৰ মৌলতকৈ বেছি — অনিয়মিত ধাৰা।", 'Ga and Tl are higher than the element before them — an irregular trend.'] },
      { n: ["ΔᵢH₃", 'ΔᵢH₃'], u: 'kJ mol⁻¹', v: [3659, 2744, 2962, 2704, 2877],
        t: ["তৃতীয় ইলেকট্ৰন আঁতৰাবলৈ বহুত শক্তি লাগে; Tl ত এই মান বেছি হোৱাটোৱে Tl⁺ ৰ সুস্থিৰতাৰ সৈতে মিলে।", 'Removing the third electron costs a lot; the high value for Tl fits the stability of Tl⁺.'] },
      { n: ["ΔᵢH₁ + ΔᵢH₂ + ΔᵢH₃", 'ΔᵢH₁ + ΔᵢH₂ + ΔᵢH₃'], u: 'kJ mol⁻¹', v: [6887, 5137, 5520, 5082, 5437],
        t: ["B ৰ যোগফল অতি বেছি (6887), সেয়ে B³⁺ নহয়; Al ৰ বাবে কম (5137), সেয়ে Al³⁺ গঠন হয়।", 'The sum for B is huge (6887), so no B³⁺ forms; for Al it is lower (5137), so Al³⁺ forms.'] },
      { n: ["বিদ্যুৎঋণাত্মকতা", 'Electronegativity'], u: '', v: [2.0, 1.5, 1.6, 1.7, 1.8],
        t: ["B → Al ত কমে (2.0 → 1.5), তাৰ পিছত অলপ অলপকৈ বাঢ়ে।", 'Falls from B to Al (2.0 → 1.5), then rises slightly.'] },
      { n: ["ঘনত্ব", 'Density'], u: 'g cm⁻³', v: [2.35, 2.70, 5.90, 7.31, 11.85],
        t: ["B ৰ পৰা Tl লৈ ঘনত্ব নিয়মীয়াকৈ বাঢ়ে।", 'Density rises steadily from B to Tl.'] },
      { n: ["গলনাংক", 'Melting point'], u: 'K', v: [2453, 933, 303, 430, 576],
        t: ["B ৰ গলনাংক অতি উচ্চ (টান স্ফটিক জালিকা)। Ga 303 K ত গলে — গৰমৰ দিনত জুলীয়া।", 'B melts very high (strong crystal lattice). Ga melts at 303 K — liquid on a hot day.'] },
      { n: ["উতলাংক", 'Boiling point'], u: 'K', v: [3923, 2740, 2676, 2353, 1730],
        t: ["Ga ৰ জুলীয়া পৰিসৰ (303–2676 K) অতি বহল: উচ্চ উষ্ণতাৰ থাৰ্মমিটাৰত ব্যৱহাৰ।", "Ga stays liquid from 303 to 2676 K: used in high-temperature thermometers."] },
      { n: ["E° (M³⁺/M)", 'E° (M³⁺/M)'], u: 'V', v: [null, -1.66, -0.56, -0.34, 1.26],
        t: ["Al ৰ মান বৃহৎ ঋণাত্মক (Al³⁺ সহজে গঠন হয়); Tl ৰ মান ধনাত্মক: Tl³⁺ তীব্ৰ জাৰক (উদাহৰণ 11.1)।", 'Al is strongly negative (Al³⁺ forms easily); Tl is positive: Tl³⁺ is a strong oxidant (Example 11.1).'] }
    ]
  };
  var G14 = {
    els: ['C', 'Si', 'Ge', 'Sn', 'Pb'], Z: [6, 14, 32, 50, 82], mass: ['12.01', '28.09', '72.60', '118.71', '207.2'],
    cfg: ['[He]2s²2p²', '[Ne]3s²3p²', '[Ar]3d¹⁰4s²4p²', '[Kr]4d¹⁰5s²5p²', '[Xe]4f¹⁴5d¹⁰6s²6p²'],
    props: [
      { n: ["সহযোজী ব্যাসাৰ্ধ", 'Covalent radius'], u: 'pm', v: [77, 118, 122, 140, 146],
        t: ["C → Si ত ডাঙৰ জাঁপ (77 → 118), তাৰ পিছত অলপ অলপকৈ বাঢ়ে — d আৰু f অৰবিটেল পূৰ্ণ।", 'A big jump from C to Si (77 → 118), then only slow growth — filled d and f orbitals.'] },
      { n: ["আয়নীয় ব্যাসাৰ্ধ M⁴⁺", 'Ionic radius M⁴⁺'], u: 'pm', v: [null, 40, 53, 69, 78],
        t: ["M⁴⁺ ৰ ব্যাসাৰ্ধ তললৈ বাঢ়ে (C⁴⁺ ৰ মান নাই)।", 'The M⁴⁺ radius grows down the group (no value for C⁴⁺).'] },
      { n: ["ΔᵢH₁", 'ΔᵢH₁'], u: 'kJ mol⁻¹', v: [1086, 786, 761, 708, 715],
        t: ["বৰ্গ 13 তকৈ বেছি। তললৈ কমে, কিন্তু Sn → Pb ত সামান্য বাঢ়ে (708 → 715)।", 'Higher than group 13. Falls down the group but rises slightly from Sn to Pb (708 → 715).'] },
      { n: ["ΔᵢH₂", 'ΔᵢH₂'], u: 'kJ mol⁻¹', v: [2352, 1577, 1537, 1411, 1450],
        t: ["Pb ৰ মান Sn তকৈ বেছি — 4f আৰু 5d ৰ দুৰ্বল ছিল্ডিং।", 'Pb is higher than Sn — poor shielding by 4f and 5d.'] },
      { n: ["ΔᵢH₃", 'ΔᵢH₃'], u: 'kJ mol⁻¹', v: [4620, 3228, 3300, 2942, 3081],
        t: ["তৃতীয় ইলেকট্ৰনটো ns² যুগ্মৰ পৰা আহে; Pb ত এই খৰচ বেছি — নিষ্ক্ৰিয় যুগ্ম।", 'The third electron comes from the ns² pair; for Pb this costs more — the inert pair.'] },
      { n: ["ΔᵢH₄", 'ΔᵢH₄'], u: 'kJ mol⁻¹', v: [6220, 4354, 4409, 3929, 4082],
        t: ["চতুৰ্থ আয়নীকৰণ এনথালপিও Pb ত Sn তকৈ বেছি।", 'The fourth ionisation enthalpy is also higher for Pb than for Sn.'] },
      { n: ["ΔᵢH₁ ৰ পৰা ΔᵢH₄ লৈ যোগফল", 'Sum ΔᵢH₁ to ΔᵢH₄'], u: 'kJ mol⁻¹', v: [14278, 9945, 10007, 8990, 9328],
        t: ["যোগফল অতি বেছি, সেয়ে M⁴⁺ আয়নৰ সলনি +4 অৱস্থাৰ যৌগ সহযোজী।", 'The sum is so large that +4 compounds are covalent rather than containing M⁴⁺ ions.'] },
      { n: ["বিদ্যুৎঋণাত্মকতা", 'Electronegativity'], u: '', v: [2.5, 1.8, 1.8, 1.8, 1.9],
        t: ["C ৰ পিছত Si ৰ পৰা Pb লৈ প্ৰায় একে (1.8–1.9)।", 'After C, almost the same from Si to Pb (1.8–1.9).'] },
      { n: ["ঘনত্ব", 'Density'], u: 'g cm⁻³', v: [3.51, 2.34, 5.32, 7.26, 11.34],
        t: ["C ৰ মান হীৰাৰ (গ্ৰেফাইট 2.22); Sn ৰ মান β-টিনৰ।", 'The C value is for diamond (graphite 2.22); the Sn value is for β-tin.'] },
      { n: ["গলনাংক", 'Melting point'], u: 'K', v: [4373, 1693, 1218, 505, 600],
        t: ["C আৰু Si ৰ গলনাংক অতি উচ্চ (সহযোজী জালিকা); Sn আৰু Pb কোমল, কম গলনাংকৰ ধাতু।", 'C and Si melt very high (covalent networks); Sn and Pb are soft, low-melting metals.'] },
      { n: ["E–E বান্ধনি এনথালপি", 'E–E bond enthalpy'], u: 'kJ mol⁻¹', v: [348, 297, 260, 240, null],
        t: ["কেটেনেছন: C ≫ Si > Ge ≈ Sn; Pb য়ে কেটেনেছন নেদেখুৱায়।", 'Catenation: C ≫ Si > Ge ≈ Sn; Pb shows none.'] }
    ]
  };

  function explorer(D, groupNo) {
    return function (root, k) {
      var h = k.h, s = k.s, W = 400, H = 230, X0 = 56, BW = 52, GAP = 18, TOP = 34, BOT = 190;
      var st = { p: 0, sel: -1 };
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("বৰ্গ " + groupNo + " ৰ ধৰ্মৰ স্তম্ভ লেখ", 'Bar chart of group ' + groupNo + ' properties') });
      var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
      root.appendChild(svg);
      function paint() {
        var P = D.props[st.p], vals = P.v, i;
        var nums = vals.filter(function (v) { return v !== null; });
        var mx = Math.max.apply(null, nums.concat([0])), mn = Math.min.apply(null, nums.concat([0]));
        var span = (mx - mn) || 1, zeroY = BOT - (0 - mn) / span * (BOT - TOP);
        svg.innerHTML = '';
        svg.appendChild(txt(s, W / 2, 18, 13, 'middle', 'fill:var(--text)', L(P.n[0], P.n[1]) + (P.u ? ' (' + P.u + ')' : ''), 700));
        line(s, svg, X0 - 8, zeroY, W - 12, zeroY, 'stroke:var(--muted);stroke-width:1');
        for (i = 0; i < 5; i++) {
          var x = X0 + i * (BW + GAP), v = vals[i];
          var g = s('g', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': D.els[i] });
          (function (ii) {
            g.addEventListener('click', function () { st.sel = ii; paint(); });
            g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); st.sel = ii; paint(); } });
          })(i);
          if (v === null) {
            g.appendChild(txt(s, x + BW / 2, zeroY - 6, 12, 'middle', 'fill:var(--muted)', '–'));
          } else {
            var y = BOT - (v - mn) / span * (BOT - TOP), top = Math.min(y, zeroY), hh = Math.max(1.5, Math.abs(zeroY - y));
            g.appendChild(s('rect', { x: x, y: top, width: BW, height: hh, rx: 3, style: 'fill:' + (i === st.sel ? 'var(--accent)' : (v < 0 ? 'var(--electron)' : 'var(--brand)')) }));
            var ly = v < 0 ? top + hh + 13 : top - 4;
            g.appendChild(txt(s, x + BW / 2, ly, 11, 'middle', 'fill:var(--text)', (v > 0 && P.u === 'V' ? '+' : '') + String(v).replace('-', '−'), 600));
          }
          g.appendChild(txt(s, x + BW / 2, 212, 14, 'middle', 'fill:var(--text)', D.els[i], 700));
          g.appendChild(txt(s, x + BW / 2, 226, 9, 'middle', 'fill:var(--muted)', 'Z = ' + D.Z[i]));
          svg.appendChild(g);
        }
        var msg = '<b>' + L(P.n[0], P.n[1]) + '</b>: ' + L(P.t[0], P.t[1]);
        if (st.sel >= 0) {
          var j = st.sel;
          msg += '<br><b>' + D.els[j] + ' — ' + nm(D.els[j]) + '</b> (Z = ' + D.Z[j] + ', ' + D.mass[j] + ' u, ' + D.cfg[j] + '): ' +
            D.props.map(function (q) { return L(q.n[0], q.n[1]) + ' ' + fmt(q.v[j]).replace('-', '−') + (q.u && q.v[j] !== null ? ' ' + q.u : ''); }).join(' · ');
        } else msg += '<br>' + L("এটা মৌলৰ স্তম্ভত টিপক — তাৰ সকলো মান ইয়াত ওলাব।", 'Tap an element’s bar to list all its values here.');
        info.innerHTML = msg;
      }
      var psel = k.select(L("ধৰ্ম", 'Property'), opts(D.props, function (o) { return L(o.n[0], o.n[1]); }), '0', function (v) { st.p = +v; paint(); });
      root.appendChild(row(h, [psel.el]));
      root.appendChild(info);
      paint();
    };
  }
  A.register('g13-props', explorer(G13, 13));
  A.register('g14-props', explorer(G14, 14));

  /* ================================================================== 3. inert pair effect */
  A.register('inert-pair', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 210;
    var GR = {
      13: { els: ['B', 'Al', 'Ga', 'In', 'Tl'], hi: 3, lo: 1, n: [2, 3, 4, 5, 6], np: 1,
        stab: [[1, 0], [1, 0.05], [0.85, 0.3], [0.6, 0.55], [0.15, 0.95]],
        E: ['–', '−1.66 V', '−0.56 V', '−0.34 V', '+1.26 V'],
        ex: [["কেৱল +3 (সহযোজী, যেনে BF₃); B³⁺ আয়ন নহয়।", 'Only +3 (covalent, e.g. BF₃); no B³⁺ ion.'],
             ["+3 আটাইতকৈ সুস্থিৰ: Al³⁺, AlCl₃, Al₂O₃।", '+3 is by far the most stable: Al³⁺, AlCl₃, Al₂O₃.'],
             ["+3 প্ৰধান; +1 অলপ দেখা যায়।", '+3 dominates; +1 is seen a little.'],
             ["+1 আৰু +3 দুয়োটা দেখা যায় (InCl, InCl₃)।", 'Both +1 and +3 occur (InCl, InCl₃).'],
             ["+1 প্ৰধান (TlCl); Tl³⁺ তীব্ৰ জাৰক, TlI₃ গঠন নহয়।", '+1 dominates (TlCl); Tl³⁺ is a strong oxidant and TlI₃ does not form.']] },
      14: { els: ['C', 'Si', 'Ge', 'Sn', 'Pb'], hi: 4, lo: 2, n: [2, 3, 4, 5, 6], np: 2,
        stab: [[1, 0.05], [1, 0.05], [0.9, 0.25], [0.6, 0.6], [0.2, 0.95]],
        E: null,
        ex: [["+4 (CO₂, CCl₄); +2 কেৱল CO ত।", '+4 (CO₂, CCl₄); +2 only in CO.'],
             ["+4 (SiO₂, SiCl₄); SiO কেৱল উচ্চ উষ্ণতাত।", '+4 (SiO₂, SiCl₄); SiO only at high temperature.'],
             ["+4 সুস্থিৰ (GeCl₄); +2 যৌগ মাত্ৰ কেইটামান — GeX₄ > GeX₂।", '+4 is stable (GeCl₄); only a few +2 compounds — GeX₄ > GeX₂.'],
             ["দুয়োটা অৱস্থা: SnCl₄ আৰু SnCl₂; Sn²⁺ বিজাৰক।", 'Both states: SnCl₄ and SnCl₂; Sn²⁺ is a reducing agent.'],
             ["+2 সুস্থিৰ (PbCl₂); PbO₂ তীব্ৰ জাৰক, PbI₄ ৰ অস্তিত্ব নাই — PbX₂ > PbX₄।", '+2 is stable (PbCl₂); PbO₂ is a strong oxidant and PbI₄ does not exist — PbX₂ > PbX₄.']] }
    };
    var st = { g: 13, i: 4, mode: 1, t: 1, playing: false };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("নিষ্ক্ৰিয় যুগ্ম প্ৰভাৱৰ চিত্ৰ", 'Inert pair effect diagram') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    function draw() {
      var G = GR[st.g], sym = G.els[st.i], n = G.n[st.i], t = ease(st.t);
      var ox = st.mode === 0 ? G.hi : G.lo;
      svg.innerHTML = '';
      svg.appendChild(txt(s, 12, 20, 13, 'start', 'fill:var(--text)', sym + ' (' + nm(sym) + ') — ' + L("যোজক খোল", 'valence shell') + ' ' + n + 's² ' + n + 'p' + (G.np === 1 ? '¹' : '²'), 700));
      /* orbital boxes */
      var bx = 30, by = 120;
      svg.appendChild(s('rect', { x: bx, y: by, width: 40, height: 34, rx: 3, style: 'fill:var(--surface-2);stroke:var(--text)' }));
      svg.appendChild(txt(s, bx + 20, by + 50, 11, 'middle', 'fill:var(--muted)', n + 's'));
      for (var j = 0; j < 3; j++) {
        svg.appendChild(s('rect', { x: bx + 60 + j * 40, y: by - 40, width: 40, height: 34, rx: 3, style: 'fill:var(--surface-2);stroke:var(--text)' }));
      }
      svg.appendChild(txt(s, bx + 120, by + 10, 11, 'middle', 'fill:var(--muted)', n + 'p'));
      /* electrons: s pair leaves only in group state */
      var leaveS = st.mode === 0;
      var e = [];
      e.push({ x: bx + 13, y: by + 17, leave: leaveS, s: true });
      e.push({ x: bx + 27, y: by + 17, leave: leaveS, s: true });
      for (j = 0; j < G.np; j++) e.push({ x: bx + 80 + j * 40, y: by - 23, leave: true, s: false });
      e.forEach(function (q) {
        var x = q.x, y = q.y, op = 1;
        if (q.leave) { x = lerp(q.x, 290, t); y = lerp(q.y, 60, t); op = 1 - 0.3 * t; }
        svg.appendChild(s('circle', { cx: x, cy: y, r: 6, style: 'fill:' + (q.s ? 'var(--accent)' : 'var(--electron)') + ';opacity:' + op }));
      });
      if (!leaveS) {
        var pulse = 0.5 + 0.5 * Math.sin(Date.now() / 300);
        svg.appendChild(s('ellipse', { cx: bx + 20, cy: by + 17, rx: 30 + 3 * pulse, ry: 24 + 3 * pulse, style: 'fill:none;stroke:var(--accent);stroke-dasharray:4 3;stroke-width:2' }));
        svg.appendChild(txt(s, bx + 20, by + 76, 11, 'middle', 'fill:var(--accent)', L("নিষ্ক্ৰিয় যুগ্ম", 'inert pair'), 700));
      }
      svg.appendChild(txt(s, 290, 46, 12, 'middle', 'fill:var(--text)', L("বান্ধনিলৈ", 'to bonding') + ' → ' + sym + ' (+' + ox + ')', 700));
      /* stability bars */
      var sb = G.stab[st.i], labels = ['+' + G.hi, '+' + G.lo];
      for (j = 0; j < 2; j++) {
        var y0 = 120 + j * 30;
        svg.appendChild(txt(s, 236, y0 + 14, 12, 'end', 'fill:var(--text)', labels[j], 700));
        svg.appendChild(s('rect', { x: 242, y: y0, width: 140, height: 18, rx: 3, style: 'fill:var(--surface-2)' }));
        svg.appendChild(s('rect', { x: 242, y: y0, width: Math.max(2, 140 * sb[j]), height: 18, rx: 3, style: 'fill:' + (j === 0 ? 'var(--brand)' : 'var(--accent)') }));
      }
      svg.appendChild(txt(s, 312, 196, 10, 'middle', 'fill:var(--muted)', L("আপেক্ষিক সুস্থিৰতা (গুণগত)", 'relative stability (qualitative)')));
      var msg = '<b>' + sym + '</b>: ' + L(G.ex[st.i][0], G.ex[st.i][1]);
      msg += '<br>' + (st.mode === 0
        ? L("বৰ্গ জাৰণ অৱস্থা +" + G.hi + ": ns² আৰু np সকলো ইলেকট্ৰন বান্ধনিত ভাগ লয়।", 'Group oxidation state +' + G.hi + ': all the ns² and np electrons take part in bonding.')
        : L("নিম্ন অৱস্থা +" + G.lo + ": কেৱল np ইলেকট্ৰনে বান্ধনিত ভাগ লয়; ns² যুগ্ম নিউক্লিয়াছৰ ওচৰত থাকে।", 'Lower state +' + G.lo + ': only the np electrons bond; the ns² pair stays with the nucleus.'));
      if (G.E) msg += '<br>E°(M³⁺/M) = ' + G.E[st.i] + (st.i === 4 ? L(" — ধনাত্মক: Tl³⁺ → Tl⁺ সহজ।", ' — positive: Tl³⁺ → Tl⁺ is easy.') : '');
      msg += '<br>' + L("তললৈ গ'লে নিম্ন অৱস্থাৰ সুস্থিৰতা বাঢ়ে: ", 'Down the group the lower state becomes more stable: ') + (st.g === 13 ? 'Al < Ga < In < Tl' : 'Ge < Sn < Pb') + '.';
      info.innerHTML = msg;
    }
    var lp = k.loop(root, function (dt) {
      if (st.t < 1) st.t = Math.min(1, st.t + dt / 1.2);
      draw();
    });
    function replay() { if (k.reduceMotion) { st.t = 1; draw(); return; } st.t = 0; draw(); lp.start(); }
    var esel;
    var gsel = k.select(L("বৰ্গ", 'Group'), [{ value: '13', label: L("বৰ্গ 13", 'Group 13') }, { value: '14', label: L("বৰ্গ 14", 'Group 14') }], '13', function (v) {
      st.g = +v; esel.select.innerHTML = '';
      GR[st.g].els.forEach(function (e, i) { esel.select.appendChild(h('option', { value: String(i), text: e + ' — ' + nm(e) })); });
      esel.select.value = String(st.i); replay();
    });
    esel = k.select(L("মৌল", 'Element'), opts(GR[13].els, function (e) { return e + ' — ' + nm(e); }), '4', function (v) { st.i = +v; replay(); });
    var msel = k.select(L("জাৰণ অৱস্থা", 'Oxidation state'), [{ value: '0', label: L("বৰ্গ জাৰণ অৱস্থা", 'Group state') }, { value: '1', label: L("2 কম জাৰণ অৱস্থা", 'Two lower') }], '1', function (v) { st.mode = +v; replay(); });
    root.appendChild(row(h, [gsel.el, esel.el, msel.el, k.button(L("আকৌ চাওক", 'Replay'), replay)]));
    root.appendChild(info);
    draw();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 4. BX3 as a Lewis acid */
  A.register('lewis-bx3', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 240;
    var HAL = [
      { x: 'F', col: 'var(--ok)', d: 130, dAd: 143, bb: [ "শক্তিশালী (2p–2p, একে আকাৰ)", 'strong (2p–2p, same size)'], r: 11 },
      { x: 'Cl', col: 'var(--ok)', d: 175, dAd: 185, bb: ["দুৰ্বল (3p–2p)", 'weaker (3p–2p)'], r: 13 },
      { x: 'Br', col: 'var(--alpha)', d: 187, dAd: 201, bb: ["আৰু দুৰ্বল (4p–2p)", 'weakest (4p–2p)'], r: 14 }
    ];
    var st = { x: 0, t: 0, dir: 0, bb: false };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("BX₃ আৰু NH₃ ৰ যোগাত্মক যৌগ গঠন", 'BX₃ forming an adduct with NH₃') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    var yaw = 0.5, pitch = 0.35, CX = 200, CY = 140, SC = 0.42;
    function P(p) { var q = rot(p, yaw, pitch); return { x: CX + q.x * SC, y: CY - q.y * SC, z: q.z }; }
    function draw() {
      var X = HAL[st.x], t = ease(st.t);
      var phi = lerp(Math.PI / 2, Math.acos(-1 / 3), t);       /* angle between B–X and the +y axis */
      var dBX = lerp(X.d, X.dAd, t), Ny = lerp(265, 160, t);
      var cosA = Math.cos(phi) * Math.cos(phi) - 0.5 * Math.sin(phi) * Math.sin(phi);
      var ang = Math.acos(cosA) * 180 / Math.PI;
      svg.innerHTML = '';
      var items = [];
      var B = P([0, 0, 0]);
      for (var i = 0; i < 3; i++) {
        var az = i * 2 * Math.PI / 3;
        items.push({ p: P([dBX * Math.sin(phi) * Math.cos(az), dBX * Math.cos(phi), dBX * Math.sin(phi) * Math.sin(az)]), lab: X.x, col: X.col, r: X.r, ink: '#fff' });
      }
      var N = P([0, Ny, 0]);
      var Hs = [];
      for (i = 0; i < 3; i++) {
        var a2 = i * 2 * Math.PI / 3 + 0.5;
        Hs.push(P([60 * Math.cos(a2), Ny + 35, 60 * Math.sin(a2)]));
      }
      /* empty p orbital lobes (fade as it fills) */
      if (t < 0.98) {
        var lobeOp = 0.55 * (1 - t);
        [1, -1].forEach(function (sg) {
          var tip = P([0, sg * 95, 0]);
          svg.appendChild(s('ellipse', { cx: (B.x + tip.x) / 2, cy: (B.y + tip.y) / 2, rx: 12, ry: Math.abs(tip.y - B.y) / 2, style: 'fill:none;stroke:var(--electron);stroke-dasharray:4 3;stroke-width:1.5;opacity:' + (lobeOp + 0.2) }));
        });
        svg.appendChild(txt(s, B.x + 18, B.y - 60, 10, 'start', 'fill:var(--electron)', L("খালী 2p", 'empty 2p')));
      }
      /* bonds */
      items.forEach(function (it) { line(s, svg, B.x, B.y, it.p.x, it.p.y, 'stroke:var(--text);stroke-width:3'); });
      Hs.forEach(function (q) { line(s, svg, N.x, N.y, q.x, q.y, 'stroke:var(--text);stroke-width:2'); });
      if (t > 0.6) {
        line(s, svg, N.x, N.y, B.x, B.y, 'stroke:var(--electron);stroke-width:3;stroke-dasharray:' + (t < 1 ? '5 3' : '0'));
      }
      /* lone pair on N */
      if (t < 0.9) {
        svg.appendChild(s('circle', { cx: N.x - 5, cy: N.y + 17, r: 2.6, style: 'fill:var(--electron)' }));
        svg.appendChild(s('circle', { cx: N.x + 5, cy: N.y + 17, r: 2.6, style: 'fill:var(--electron)' }));
      }
      if (st.bb && t < 0.5) {
        items.forEach(function (it) {
          var mx = (B.x + it.p.x) / 2, my = (B.y + it.p.y) / 2;
          svg.appendChild(s('path', { d: 'M' + it.p.x + ',' + (it.p.y - 12) + ' Q' + mx + ',' + (my - 26) + ' ' + (B.x + 4) + ',' + (B.y - 10), style: 'fill:none;stroke:var(--accent);stroke-width:2' }));
        });
      }
      /* atoms (depth sorted) */
      var all = items.map(function (it) { return it; });
      all.push({ p: B, lab: 'B', col: 'var(--proton)', r: 12, ink: '#fff' });
      all.push({ p: N, lab: 'N', col: 'var(--electron)', r: 12, ink: '#fff' });
      Hs.forEach(function (q) { all.push({ p: q, lab: 'H', col: 'var(--neutron)', r: 7, ink: '#fff' }); });
      all.sort(function (a, b) { return a.p.z - b.p.z; });
      all.forEach(function (it) { atom(s, svg, it.p.x, it.p.y, it.r, it.col, it.lab, it.ink); });
      svg.appendChild(txt(s, 10, 20, 13, 'start', 'fill:var(--text)', t < 0.5 ? 'B' + X.x + '₃ + :NH₃' : X.x + '₃B←NH₃', 700));
      svg.appendChild(txt(s, 10, 38, 11, 'start', 'fill:var(--muted)', X.x + '–B–' + X.x + ' = ' + ang.toFixed(1) + '°  ·  B–' + X.x + ' ≈ ' + Math.round(dBX) + ' pm  ·  B: ' + (t < 0.5 ? 'sp²' : 'sp³')));
      var msg = t < 0.5
        ? L("B" + X.x + "₃ সমতলীয় ত্ৰিকোণীয় (sp², 120°); B ৰ চাৰিওফালে মাত্ৰ 6 টা ইলেকট্ৰন আৰু এটা খালী 2p অৰবিটেল — লিৱিছ এছিড।", 'B' + X.x + '₃ is trigonal planar (sp², 120°); B has only 6 electrons and an empty 2p orbital — a Lewis acid.')
        : L("NH₃ ৰ একাকী যুগ্মই খালী অৰবিটেল পূৰণ কৰে: B ৰ অষ্টক সম্পূৰ্ণ, আকৃতি চতুৰ্ফলকীয় (sp³, 109.5°)।", 'The lone pair of NH₃ fills the empty orbital: B now has an octet and is tetrahedral (sp³, 109.5°).');
      msg += '<br>' + L("pπ–pπ পিছবান্ধনি: ", 'pπ–pπ back-bonding: ') + L(X.bb[0], X.bb[1]) + '. ' +
        L("লিৱিছ এছিড শক্তি BF₃ < BCl₃ < BBr₃ — পিছবান্ধনি যিমান দুৰ্বল, B সিমান বেছি ইলেকট্ৰনঘাটি।", 'Lewis acid strength BF₃ < BCl₃ < BBr₃ — the weaker the back-bonding, the more electron-poor B is.');
      if (st.x === 0) msg += '<br>' + L("B–F: BF₃ ত 130 pm, BF₄⁻ ত 143 pm (অনুশীলনী 11.14) — যোগাত্মক যৌগত পিছবান্ধনি নাথাকে বাবে বান্ধনি দীঘল হয়।", 'B–F: 130 pm in BF₃, 143 pm in BF₄⁻ (Exercise 11.14) — with no back-bonding in the adduct the bond lengthens.');
      else msg += '<br>' + L("B–X দৈৰ্ঘ্যৰ মানবোৰ আনুমানিক (পাঠ্যপুথিত নাই)।", 'The B–X lengths here are approximate literature values (not in the book).');
      info.innerHTML = msg;
    }
    var lp = k.loop(root, function (dt) {
      if (st.dir) { st.t = clamp(st.t + st.dir * dt / 1.6, 0, 1); if (st.t === 0 || st.t === 1) st.dir = 0; }
      draw();
      if (!st.dir) lp.stop();
    });
    function go(d) { if (k.reduceMotion) { st.t = d > 0 ? 1 : 0; draw(); return; } st.dir = d; lp.start(); }
    var xsel = k.select(L("ট্ৰাইহেলাইড", 'Trihalide'), opts(HAL, function (o) { return 'B' + o.x + '₃'; }), '0', function (v) { st.x = +v; draw(); });
    var bbBtn = k.button(L("পিছবান্ধনি দেখুৱাওক", 'Show back-bonding'), function () { st.bb = !st.bb; bbBtn.textContent = st.bb ? L("পিছবান্ধনি লুকুৱাওক", 'Hide back-bonding') : L("পিছবান্ধনি দেখুৱাওক", 'Show back-bonding'); draw(); });
    root.appendChild(row(h, [xsel.el, k.button(L("NH₃ যোগ কৰক", 'Add NH₃'), function () { go(1); }), k.button(L("পৃথক কৰক", 'Separate'), function () { go(-1); }), bbBtn]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 5. borax bead test */
  A.register('borax-bead', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 220;
    var OX = [
      { f: 'CoO', p: 'Co(BO₂)₂', col: '#1c4fd6', n: ["গাঢ় নীলা", 'deep blue'], m: 'Co' },
      { f: 'CuO', p: 'Cu(BO₂)₂', col: '#2bb5c9', n: ["নীলা (গৰম অৱস্থাত সেউজীয়া)", 'blue (green while hot)'], m: 'Cu' },
      { f: 'NiO', p: 'Ni(BO₂)₂', col: '#8a5a2b', n: ["মটীয়া", 'brown'], m: 'Ni' },
      { f: 'Fe₂O₃', p: 'Fe(BO₂)₃', col: '#d9a520', n: ["হালধীয়া-মটীয়া", 'yellowish brown'], m: 'Fe' },
      { f: 'MnO₂', p: 'Mn(BO₂)₂', col: '#9b3fb5', n: ["বেঙুনীয়া", 'violet'], m: 'Mn' },
      { f: 'Cr₂O₃', p: 'Cr(BO₂)₃', col: '#2f9e44', n: ["সেউজীয়া", 'green'], m: 'Cr' }
    ];
    var STEPS = [
      ["প্লেটিনাম তাঁৰৰ লুপত ব'ৰাক্স (Na₂B₄O₇·10H₂O) লোৱা হৈছে।", 'Borax (Na₂B₄O₇·10H₂O) is taken on a platinum wire loop.'],
      ["উত্তপ্ত কৰিলে স্ফটিকজল হেৰুৱাই ব'ৰাক্স ফুলি উঠে: Na₂B₄O₇·10H₂O → Na₂B₄O₇ + 10H₂O।", 'On heating it loses its water of crystallisation and swells: Na₂B₄O₇·10H₂O → Na₂B₄O₇ + 10H₂O.'],
      ["আৰু উত্তপ্ত কৰিলে ই গলি স্বচ্ছ কাঁচৰ দৰে মণি হয়: Na₂B₄O₇ → 2NaBO₂ + B₂O₃।", 'Heated further it fuses to a clear glassy bead: Na₂B₄O₇ → 2NaBO₂ + B₂O₃.'],
      null
    ];
    var st = { step: 0, ox: 0, t: 0 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("ব'ৰাক্স মণি পৰীক্ষা", 'Borax bead test') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    function draw(time) {
      var O = OX[st.ox], i;
      svg.innerHTML = '';
      /* burner */
      svg.appendChild(s('rect', { x: 70, y: 170, width: 40, height: 40, rx: 3, style: 'fill:var(--neutron)' }));
      svg.appendChild(s('rect', { x: 84, y: 120, width: 12, height: 52, style: 'fill:var(--neutron)' }));
      var heat = st.step >= 1;
      if (heat) {
        var fl = 1 + 0.06 * Math.sin((time || 0) * 9);
        svg.appendChild(s('path', { d: 'M78,120 Q90,' + (40 / fl) + ' 102,120 Z', style: 'fill:#4dabf7;opacity:0.55' }));
        svg.appendChild(s('path', { d: 'M84,120 Q90,' + (75 / fl) + ' 96,120 Z', style: 'fill:#1c7ed6;opacity:0.7' }));
      }
      /* wire and loop */
      line(s, svg, 300, 40, 112, 72, 'stroke:var(--muted);stroke-width:2');
      svg.appendChild(s('rect', { x: 300, y: 30, width: 70, height: 16, rx: 4, style: 'fill:var(--surface-2);stroke:var(--text)' }));
      var bx = 100, by = 76;
      if (st.step === 0) {
        for (i = 0; i < 6; i++) svg.appendChild(s('rect', { x: bx - 12 + (i % 3) * 8, y: by - 6 + Math.floor(i / 3) * 7, width: 7, height: 6, style: 'fill:#fff;stroke:var(--muted)' }));
      } else if (st.step === 1) {
        var sw = 10 + 6 * ease(st.t);
        for (i = 0; i < 7; i++) svg.appendChild(s('circle', { cx: bx + Math.cos(i) * sw * 0.6, cy: by + Math.sin(i * 1.7) * sw * 0.5, r: sw * 0.55, style: 'fill:#f8f9fa;stroke:var(--muted)' }));
      } else {
        var col = st.step === 3 ? O.col : 'rgba(220,240,255,0.55)';
        svg.appendChild(s('circle', { cx: bx, cy: by, r: 11, style: 'fill:' + col + ';stroke:var(--text);stroke-width:1' }));
        svg.appendChild(s('circle', { cx: bx - 4, cy: by - 4, r: 3, style: 'fill:#fff;opacity:0.7' }));
      }
      svg.appendChild(s('circle', { cx: bx, cy: by, r: 12, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' }));
      /* step indicator */
      var labs = [L("ব'ৰাক্স", 'Borax'), L("ফুলি উঠে", 'Swells'), L("স্বচ্ছ মণি", 'Clear bead'), L("ৰঙীন মণি", 'Coloured bead')];
      for (i = 0; i < 4; i++) {
        var on = i <= st.step;
        svg.appendChild(s('rect', { x: 200, y: 70 + i * 34, width: 190, height: 26, rx: 5, style: 'fill:' + (i === st.step ? 'var(--brand-soft)' : 'var(--surface-2)') + ';stroke:' + (on ? 'var(--brand)' : 'var(--border)') }));
        svg.appendChild(txt(s, 212, 87 + i * 34, 12, 'start', 'fill:' + (on ? 'var(--text)' : 'var(--muted)'), (i + 1) + '. ' + labs[i], i === st.step ? 700 : 400));
      }
      if (st.step === 3) svg.appendChild(s('circle', { cx: 372, cy: 172, r: 8, style: 'fill:' + O.col + ';stroke:var(--text)' }));
      var msg = st.step < 3 ? L(STEPS[st.step][0], STEPS[st.step][1])
        : L("গৰম মণিত " + O.f + " লগাই আকৌ উত্তপ্ত কৰিলে B₂O₃ ৰ লগত মেটাব'ৰেট হয়: " + O.p + " — মণিৰ ৰং " + O.n[0] + "।", 'Touch the hot bead to ' + O.f + ' and heat again: it forms the metaborate with B₂O₃, ' + O.p + ' — the bead is ' + O.n[1] + '.');
      if (st.step === 3) msg += '<br>' + (st.ox === 0 ? L("CoO + B₂O₃ → Co(BO₂)₂ (নীলা) — পাঠ্যপুথিৰ উদাহৰণ।", 'CoO + B₂O₃ → Co(BO₂)₂ (blue) — the book’s example.')
        : L("ৰংবোৰ জাৰক শিখাত ঠাণ্ডা মণিৰ সাধাৰণ ৰং (পাঠ্যপুথিত কেৱল Co ৰ উদাহৰণ আছে)।", 'Colours are the usual ones for a cold bead in the oxidising flame (the book gives only the Co example).'));
      info.innerHTML = msg;
    }
    var lp = k.loop(root, function (dt, time) { if (st.t < 1) st.t = Math.min(1, st.t + dt / 1.5); draw(time); });
    var osel = k.select(L("ধাতৱ অক্সাইড", 'Metal oxide'), opts(OX, function (o) { return o.f; }), '0', function (v) { st.ox = +v; draw(); });
    root.appendChild(row(h, [k.button(L("পিছৰ ধাপ", 'Next step'), function () { st.step = Math.min(3, st.step + 1); st.t = k.reduceMotion ? 1 : 0; draw(); if (!k.reduceMotion) lp.start(); }),
      k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { st.step = 0; st.t = 0; lp.stop(); draw(); }), osel.el]));
    root.appendChild(info);
    draw(0);
  });

  /* ================================================================== 6. boric acid as a Lewis acid */
  A.register('boric-acid', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 210;
    var st = { t: 0, dir: 0, T: 300 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("বৰিক এছিডে OH⁻ গ্ৰহণ কৰা", 'Boric acid accepting OH⁻') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    function oh(g, x, y, dx, dy) {
      atom(s, g, x, y, 10, 'var(--neg)', 'O');
      atom(s, g, x + dx, y + dy, 6, 'var(--neutron)', 'H');
    }
    function draw() {
      var t = ease(st.t), bx = 130, by = 110, i;
      svg.innerHTML = '';
      /* B(OH)3: three O around B; squash toward tetrahedral as t grows */
      var r = 46;
      var angs = [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 + 4.189];
      var tilt = t * 22;
      for (i = 0; i < 3; i++) {
        var ox = bx + r * Math.cos(angs[i]), oy = by + r * Math.sin(angs[i]) * 0.55 + tilt;
        line(s, svg, bx, by, ox, oy);
        oh(svg, ox, oy, i === 0 ? 16 : (i === 1 ? -12 : 12), i === 0 ? 10 : -15);
      }
      /* water approaching from the top */
      var wx = lerp(250, bx, t), wy = lerp(40, by - 52, t);
      if (t > 0.55) line(s, svg, bx, by, wx, wy, 'stroke:var(--electron);stroke-width:3');
      atom(s, svg, wx, wy, 10, 'var(--neg)', 'O');
      atom(s, svg, wx - 18, wy - 8, 6, 'var(--neutron)', 'H');
      /* the second H leaves as H+ to another water */
      var hx = lerp(wx + 18, 330, t), hy = lerp(wy - 8, 70, t);
      atom(s, svg, hx, hy, 6, 'var(--neutron)', 'H');
      if (t > 0.6) svg.appendChild(txt(s, hx + 10, hy - 6, 13, 'start', 'fill:var(--neg)', '+', 700));
      if (t < 0.4) {
        svg.appendChild(s('circle', { cx: wx - 4, cy: wy + 14, r: 2.5, style: 'fill:var(--electron)' }));
        svg.appendChild(s('circle', { cx: wx + 4, cy: wy + 14, r: 2.5, style: 'fill:var(--electron)' }));
        svg.appendChild(s('ellipse', { cx: bx, cy: by - 22, rx: 8, ry: 18, style: 'fill:none;stroke:var(--electron);stroke-dasharray:3 3' }));
      }
      atom(s, svg, bx, by, 12, 'var(--proton)', 'B');
      if (t > 0.6) svg.appendChild(txt(s, bx + 60, by + 54, 13, 'start', 'fill:var(--neg)', '[B(OH)₄]⁻', 700));
      svg.appendChild(txt(s, 10, 20, 13, 'start', 'fill:var(--text)', 'B(OH)₃ + 2HOH → [B(OH)₄]⁻ + H₃O⁺', 700));
      /* heating strip */
      var T = st.T, phase = T < 370 ? 0 : (T < 570 ? 1 : 2);
      var names = ['H₃BO₃', 'HBO₂', 'B₂O₃'];
      for (i = 0; i < 3; i++) {
        svg.appendChild(s('rect', { x: 250 + i * 48, y: 160, width: 44, height: 24, rx: 4, style: 'fill:' + (i === phase ? 'var(--accent)' : 'var(--surface-2)') + ';stroke:var(--border)' }));
        svg.appendChild(txt(s, 272 + i * 48, 177, 11, 'middle', 'fill:' + (i === phase ? '#fff' : 'var(--text)'), names[i], 700));
      }
      svg.appendChild(txt(s, 322, 200, 10, 'middle', 'fill:var(--muted)', 'T = ' + T + ' K'));
      var msg = t < 0.5
        ? L("B(OH)₃ ত B ৰ এটা খালী p অৰবিটেল আছে। ই নিজৰ –OH ৰ পৰা H⁺ নিদিয়ে।", 'B(OH)₃ has an empty p orbital on B. It does not release H⁺ from its own –OH.')
        : L("পানীৰ OH⁻ B ৰ লগত যুক্ত হৈ চতুৰ্ফলকীয় [B(OH)₄]⁻ হয় আৰু H⁺ মুক্ত হয় — বৰিক এছিড লিৱিছ এছিড, মৃদু আৰু একক্ষাৰীয়।", 'OH⁻ from water bonds to B giving tetrahedral [B(OH)₄]⁻ and H⁺ is set free — boric acid is a weak, monobasic Lewis acid.');
      msg += '<br>' + L("উত্তপ্ত কৰিলে: ", 'Heating: ') + [L("370 K তকৈ কম — অৰ্থ'বৰিক এছিড H₃BO₃ (তৰপীয়, হাইড্ৰ'জেন বান্ধনিযুক্ত)।", 'below 370 K — orthoboric acid H₃BO₃ (layered, hydrogen-bonded).'),
        L("370 K ৰ ওপৰত পানী হেৰুৱাই মেটাবৰিক এছিড HBO₂ হয়।", 'above 370 K it loses water to give metaboric acid HBO₂.'),
        L("আৰু তীব্ৰভাৱে উত্তপ্ত কৰিলে বৰিক অক্সাইড B₂O₃ হয়।", 'strong heating gives boric oxide B₂O₃.')][phase] +
        '<br>' + L("জলীয় দ্ৰৱত pKₐ ≈ 9.2 (Kₐ ≈ 5.8 × 10⁻¹⁰, পাঠ্যপুথিৰ বাহিৰৰ মান) — অতি মৃদু এছিড।", 'In water pKₐ ≈ 9.2 (Kₐ ≈ 5.8 × 10⁻¹⁰, a value from outside the book) — a very weak acid.');
      info.innerHTML = msg;
    }
    var lp = k.loop(root, function (dt) {
      if (st.dir) { st.t = clamp(st.t + st.dir * dt / 1.8, 0, 1); if (st.t === 0 || st.t === 1) st.dir = 0; }
      draw(); if (!st.dir) lp.stop();
    });
    function go(d) { if (k.reduceMotion) { st.t = d > 0 ? 1 : 0; draw(); return; } st.dir = d; lp.start(); }
    var tsl = k.slider(L("উষ্ণতা T (K)", 'Heat to T (K)'), 300, 700, 10, st.T, function (v) { st.T = v; draw(); });
    root.appendChild(row(h, [k.button(L("পানী যোগ কৰক", 'Add water'), function () { go(1); }), k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { go(-1); }), tsl.el]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 7. diborane */
  A.register('diborane', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 240;
    /* pm coordinates: B–B 177 pm; terminal B–H 119 pm, H–B–H 120°; bridge B–H 134 pm, H–B–H 97° */
    var hb = 88.5, zb = Math.sqrt(134 * 134 - hb * hb);
    var tx = hb + 119 * Math.cos(Math.PI / 3), tz = 119 * Math.sin(Math.PI / 3);
    var AT = [
      { p: [-hb, 0, 0], l: 'B' }, { p: [hb, 0, 0], l: 'B' },
      { p: [-tx, 0, tz], l: 'H' }, { p: [-tx, 0, -tz], l: 'H' }, { p: [tx, 0, tz], l: 'H' }, { p: [tx, 0, -tz], l: 'H' },
      { p: [0, zb, 0], l: 'Hb' }, { p: [0, -zb, 0], l: 'Hb' }
    ];
    var BONDS = [[0, 2], [0, 3], [1, 4], [1, 5]];
    var st = { yaw: 0.6, pitch: 0.25, banana: false, auto: !k.reduceMotion };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("ডাইব'ৰেনৰ ত্ৰিমাত্ৰিক গঠন", 'Three-dimensional structure of diborane') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    var SC = 0.62, CX = 200, CY = 128;
    function P(p) { var q = rot(p, st.yaw, st.pitch); return { x: CX + q.x * SC, y: CY - q.y * SC, z: q.z }; }
    function draw() {
      svg.innerHTML = '';
      var Q = AT.map(function (a) { return P(a.p); });
      /* plane of the terminal atoms */
      var cs = [[-tx - 20, 0, tz + 20], [tx + 20, 0, tz + 20], [tx + 20, 0, -tz - 20], [-tx - 20, 0, -tz - 20]].map(P);
      svg.appendChild(s('polygon', { points: cs.map(function (c) { return c.x + ',' + c.y; }).join(' '), style: 'fill:var(--brand-soft);opacity:0.45;stroke:var(--brand);stroke-dasharray:4 3' }));
      if (st.banana) {
        [6, 7].forEach(function (hi) {
          var b0 = Q[0], b1 = Q[1], hq = Q[hi];
          var mx = (b0.x + b1.x) / 2, my = (b0.y + b1.y) / 2;
          var cx2 = hq.x + (hq.x - mx) * 0.35, cy2 = hq.y + (hq.y - my) * 0.35;
          var cx3 = hq.x - (hq.x - mx) * 0.45, cy3 = hq.y - (hq.y - my) * 0.45;
          svg.appendChild(s('path', { d: 'M' + b0.x + ',' + b0.y + ' Q' + cx2 + ',' + cy2 + ' ' + b1.x + ',' + b1.y + ' Q' + cx3 + ',' + cy3 + ' ' + b0.x + ',' + b0.y + ' Z', style: 'fill:var(--electron);opacity:0.28;stroke:var(--electron);stroke-width:1.5' }));
        });
      }
      BONDS.forEach(function (b) { line(s, svg, Q[b[0]].x, Q[b[0]].y, Q[b[1]].x, Q[b[1]].y, 'stroke:var(--text);stroke-width:3'); });
      [6, 7].forEach(function (hi) {
        [0, 1].forEach(function (bi) { line(s, svg, Q[bi].x, Q[bi].y, Q[hi].x, Q[hi].y, 'stroke:var(--accent);stroke-width:2;stroke-dasharray:5 3'); });
      });
      var order = AT.map(function (a, i) { return i; }).sort(function (a, b) { return Q[a].z - Q[b].z; });
      order.forEach(function (i) {
        var a = AT[i], q = Q[i];
        if (a.l === 'B') atom(s, svg, q.x, q.y, 14, 'var(--proton)', 'B');
        else atom(s, svg, q.x, q.y, 9, a.l === 'Hb' ? 'var(--accent)' : 'var(--neutron)', 'H');
      });
      svg.appendChild(txt(s, 10, 20, 12, 'start', 'fill:var(--text)', L("প্ৰান্তীয় B–H 119 pm · H–B–H 120°", 'terminal B–H 119 pm · H–B–H 120°'), 600));
      svg.appendChild(txt(s, 10, 37, 12, 'start', 'fill:var(--accent)', L("সেতু B–H 134 pm · H–B–H 97°", 'bridge B–H 134 pm · H–B–H 97°'), 600));
      info.innerHTML = L("B₂H₆ ত 12 টা যোজক ইলেকট্ৰন: চাৰিডাল প্ৰান্তীয় B–H (2c–2e) য়ে 8 টা লয়; বাকী 4 টাই দুডাল সেতু B–H–B বান্ধনি গঠন কৰে — প্ৰতিডালত 3 টা পৰমাণু, 2 টা ইলেকট্ৰন (3c–2e)।", 'B₂H₆ has 12 valence electrons: the four terminal B–H bonds (2c–2e) use 8; the other 4 make the two bridging B–H–B bonds — 3 atoms and 2 electrons each (3c–2e).') +
        '<br>' + L("প্ৰতিটো B sp³: দুটা অৰবিটেল প্ৰান্তীয় H ৰ লগত, দুটা সেতুত (এটা খালী)। প্ৰান্তীয় 4 টা H আৰু 2 টা B এখন সমতলত (ৰঙীন), সেতু H দুটা ওপৰে-তলে।", 'Each B is sp³: two orbitals bond terminal H, two go into the bridges (one of them empty). The 4 terminal H and 2 B lie in one plane (shaded); the bridging H sit above and below it.') +
        (st.banana ? '<br>' + L("নীলা 'বনানা' আকৃতিৰ অঞ্চল দুটা: তিনি কেন্দ্ৰ-দুটা ইলেকট্ৰন বান্ধনি।", 'The two blue banana-shaped regions are the three-centre two-electron bonds.') : '');
    }
    var lp = k.loop(root, function (dt) { if (st.auto) { st.yaw += dt * 0.6; ysl.input.value = Math.round(((st.yaw * 180 / Math.PI) % 360 + 360) % 360); ysl.out.textContent = ysl.input.value; } draw(); });
    var ysl = k.slider(L("ঘূৰোৱা (°)", 'Rotate (°)'), 0, 360, 1, 34, function (v) { st.yaw = v * Math.PI / 180; st.auto = false; pbtn.textContent = L("চলাওক", 'Play'); draw(); });
    var tsl = k.slider(L("হালনীয়া (°)", 'Tilt (°)'), -60, 60, 1, 14, function (v) { st.pitch = v * Math.PI / 180; draw(); });
    var pbtn = k.button(st.auto ? L("ৰখাওক", 'Pause') : L("চলাওক", 'Play'), function () { st.auto = !st.auto; pbtn.textContent = st.auto ? L("ৰখাওক", 'Pause') : L("চলাওক", 'Play'); if (st.auto) lp.start(); });
    var bbtn = k.button(L("বনানা বান্ধনি", 'Banana bonds'), function () { st.banana = !st.banana; draw(); });
    root.appendChild(row(h, [pbtn, bbtn]));
    root.appendChild(row(h, [ysl.el, tsl.el]));
    root.appendChild(info);
    draw();
    if (st.auto) lp.start();
  });

  /* ================================================================== 8. allotropes of carbon */
  A.register('carbon-allotropes', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 270;
    function bondsFor(pts, d, tol) {
      var b = [], i, j;
      for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
        var dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1], dz = pts[i][2] - pts[j][2];
        if (Math.abs(Math.sqrt(dx * dx + dy * dy + dz * dz) - d) < tol) b.push([i, j]);
      }
      return b;
    }
    /* diamond: a connected fragment, three bonds out from a central carbon (1 + 4 + 12 + 24 atoms) */
    function diamond() {
      var d = 154 / Math.sqrt(3), dirs = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
      var p = [[0, 0, 0]], front = [{ q: [0, 0, 0], sg: 1 }], shell;
      for (shell = 0; shell < 3; shell++) {
        var next = [];
        front.forEach(function (at) {
          dirs.forEach(function (v) {
            var q = [at.q[0] + at.sg * v[0] * d, at.q[1] + at.sg * v[1] * d, at.q[2] + at.sg * v[2] * d];
            if (!p.some(function (r) { return Math.abs(r[0] - q[0]) + Math.abs(r[1] - q[1]) + Math.abs(r[2] - q[2]) < 1; })) { p.push(q); next.push({ q: q, sg: -at.sg }); }
          });
        });
        front = next;
      }
      return { p: p, b: bondsFor(p, 154, 3), sc: 0.31 };
    }
    /* graphite: two offset honeycomb layers (ABAB), 141.5 pm bonds, 340 pm apart */
    function graphite() {
      var p = [], a = 141.5, L2 = [0, 1];
      L2.forEach(function (layer) {
        var off = layer ? a : 0, y = layer ? -170 : 170;
        for (var i = -4; i <= 4; i++) for (var j = -4; j <= 4; j++) {
          var x0 = i * a * 1.5, z0 = (j + (i % 2 ? 0.5 : 0)) * a * Math.sqrt(3);
          [[0, 0], [a, 0]].forEach(function (o) {
            var x = x0 + o[0] + off, z = z0 + o[1];
            if (x * x + z * z < 400 * 400 &&!p.some(function (r) { return r[1] === y && Math.abs(r[0] - x) < 1 && Math.abs(r[2] - z) < 1; })) p.push([x, y, z]);
          });
        }
      });
      return { p: p, b: bondsFor(p, a, 3), sc: 0.29, layers: true };
    }
    /* C60: truncated icosahedron, edge 2 → scaled so that the average bond ≈ 141 pm */
    function c60() {
      var f = (1 + Math.sqrt(5)) / 2, p = [], base = [[0, 1, 3 * f], [1, 2 + f, 2 * f], [f, 2, 2 * f + 1]];
      base.forEach(function (v) {
        [0, 1, 2].forEach(function (c) {
          var q = [v[c % 3], v[(c + 1) % 3], v[(c + 2) % 3]];
          [1, -1].forEach(function (sx) { [1, -1].forEach(function (sy) { [1, -1].forEach(function (sz) {
            var r = [q[0] * sx, q[1] * sy, q[2] * sz];
            if (!p.some(function (u) { return Math.abs(u[0] - r[0]) + Math.abs(u[1] - r[1]) + Math.abs(u[2] - r[2]) < 1e-6; })) p.push(r);
          }); }); });
        });
      });
      p = p.map(function (q) { return [q[0] * 70.5, q[1] * 70.5, q[2] * 70.5]; });
      return { p: p, b: bondsFor(p, 141, 4), sc: 0.32 };
    }
    var KINDS = [
      { n: ["হীৰা", 'Diamond'], g: diamond(), hyb: 'sp³', cc: '154 pm', rho: '3.51', dh: '1.90', cond: ["অপৰিবাহী", 'insulator'],
        t: ["প্ৰতিটো C চাৰিটা C ৰ লগত চতুৰ্ফলকীয়ভাৱে যুক্ত — দৃঢ় ত্ৰিমাত্ৰিক জালিকা, আটাইতকৈ টান পদাৰ্থ।", 'Each C is bonded tetrahedrally to four others — a rigid 3-D network, the hardest substance.'] },
      { n: ["গ্ৰেফাইট", 'Graphite'], g: graphite(), hyb: 'sp²', cc: '141.5 pm', rho: '2.22', dh: '0', cond: ["পৰিবাহী (অস্থানীকৃত π)", 'conductor (delocalised π)'],
        t: ["ষড়ভুজীয় তৰপ; তৰপৰ মাজৰ দূৰত্ব 340 pm, ভান ডাৰ ৱালছ বলেৰে ধৰা — কোমল, পিছল, শুষ্ক পিছলকাৰক।", 'Hexagonal sheets 340 pm apart, held by van der Waals forces — soft, slippery, a dry lubricant.'] },
      { n: ['C₆₀', 'C₆₀'], g: c60(), hyb: 'sp²', cc: '143.5 / 138.3 pm', rho: '1.65', dh: '38.1', cond: ["অপৰিবাহী", 'non-conductor'],
        t: ["60 টা শীৰ্ষবিন্দু, 12 টা পাঁচ-সদস্য আৰু 20 টা ছয়-সদস্য বলয়, 90 ডাল বান্ধনি — 'বাকি বল'। আধৰুৱা বান্ধনি নাই।", "60 vertices, 12 five- and 20 six-membered rings, 90 bonds — a 'bucky ball' with no dangling bonds."] }
    ];
    var st = { k: 0, yaw: 0.5, pitch: 0.4, auto: !k.reduceMotion };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("কাৰ্বনৰ অৱৰূপৰ গঠন", 'Structures of carbon allotropes') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    function draw() {
      var K = KINDS[st.k], G = K.g, CX = 200, CY = 142;
      var Q = G.p.map(function (p) { var q = rot(p, st.yaw, st.pitch); return { x: CX + q.x * G.sc, y: CY - q.y * G.sc, z: q.z }; });
      svg.innerHTML = '';
      var zs = Q.map(function (q) { return q.z; }), zmin = Math.min.apply(null, zs), zmax = Math.max.apply(null, zs), zr = (zmax - zmin) || 1;
      var bonds = G.b.slice().sort(function (a, b) { return (Q[a[0]].z + Q[a[1]].z) - (Q[b[0]].z + Q[b[1]].z); });
      bonds.forEach(function (b) {
        var f = ((Q[b[0]].z + Q[b[1]].z) / 2 - zmin) / zr;
        line(s, svg, Q[b[0]].x, Q[b[0]].y, Q[b[1]].x, Q[b[1]].y, 'stroke:var(--electron);stroke-width:' + (1.2 + 1.6 * f).toFixed(2) + ';opacity:' + (0.35 + 0.65 * f).toFixed(2));
      });
      var order = Q.map(function (q, i) { return i; }).sort(function (a, b) { return Q[a].z - Q[b].z; });
      order.forEach(function (i) {
        var f = (Q[i].z - zmin) / zr;
        svg.appendChild(s('circle', { cx: Q[i].x, cy: Q[i].y, r: (2.5 + 3 * f).toFixed(2), style: 'fill:var(--text);opacity:' + (0.4 + 0.6 * f).toFixed(2) }));
      });
      svg.appendChild(txt(s, 10, 20, 14, 'start', 'fill:var(--text)', L(K.n[0], K.n[1]) + ' · ' + K.hyb + ' · C–C ' + K.cc, 700));
      if (st.k === 1) svg.appendChild(txt(s, 10, 38, 11, 'start', 'fill:var(--muted)', L("তৰপৰ মাজৰ দূৰত্ব 340 pm", 'layer spacing 340 pm')));
      info.innerHTML = '<b>' + L(K.n[0], K.n[1]) + '</b>: ' + L(K.t[0], K.t[1]) + '<br>' +
        L("সংকৰণ ", 'Hybridisation ') + K.hyb + ' · C–C ' + K.cc + ' · ' + L("ঘনত্ব ", 'density ') + K.rho + ' g cm⁻³' + (st.k === 2 ? L(" (পাঠ্যপুথিৰ বাহিৰৰ মান)", ' (value from outside the book)') : '') +
        ' · Δ<sub>f</sub>H° = ' + K.dh + ' kJ mol⁻¹ · ' + L(K.cond[0], K.cond[1]) +
        '<br>' + L("সুস্থিৰতা: গ্ৰেফাইট (0) > হীৰা (1.90) > C₆₀ (38.1 kJ mol⁻¹)।", 'Stability: graphite (0) > diamond (1.90) > C₆₀ (38.1 kJ mol⁻¹).');
    }
    var lp = k.loop(root, function (dt) { if (st.auto) st.yaw += dt * 0.5; draw(); });
    var ksel = k.select(L("অৱৰূপ", 'Allotrope'), opts(KINDS, function (o) { return L(o.n[0], o.n[1]); }), '0', function (v) { st.k = +v; draw(); });
    var tsl = k.slider(L("হালনীয়া (°)", 'Tilt (°)'), -80, 80, 1, 23, function (v) { st.pitch = v * Math.PI / 180; draw(); });
    var pbtn = k.button(st.auto ? L("ৰখাওক", 'Pause') : L("চলাওক", 'Play'), function () { st.auto = !st.auto; pbtn.textContent = st.auto ? L("ৰখাওক", 'Pause') : L("চলাওক", 'Play'); if (st.auto) lp.start(); });
    var stepBtn = k.button(L("30° ঘূৰাওক", 'Turn 30°'), function () { st.yaw += Math.PI / 6; draw(); });
    root.appendChild(row(h, [ksel.el, pbtn, stepBtn, tsl.el]));
    root.appendChild(info);
    draw();
    if (st.auto) lp.start();
  });

  /* ================================================================== 9. CO and CO2 */
  A.register('co-co2', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 200;
    var VIEWS = {
      CO: [
        { n: ["σ আৰু 2 π বান্ধনি", 'σ + 2π bonds'] },
        { n: ["দাতা: ধাতৱ কাৰ্বনিল", 'Donor: metal carbonyl'] }
      ],
      CO2: [
        { n: ["ৰৈখিক আকৃতি", 'Linear shape'] },
        { n: ["বান্ধনি দ্বিমেৰু", 'Bond dipoles'] },
        { n: ["সংস্পন্দন ৰূপ", 'Resonance forms'] }
      ]
    };
    var st = { m: 'CO', v: 0 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("CO আৰু CO₂ ৰ গঠন", 'Structures of CO and CO₂') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    function lp2(x, y, vertical) {
      var d = vertical ? [[0, -5], [0, 5]] : [[-5, 0], [5, 0]];
      d.forEach(function (o) { svg.appendChild(s('circle', { cx: x + o[0], cy: y + o[1], r: 2.6, style: 'fill:var(--electron)' })); });
    }
    function draw() {
      svg.innerHTML = '';
      var msg;
      if (st.m === 'CO') {
        var cx = st.v === 1 ? 230 : 160, ox = cx + 80, y = 100;
        if (st.v === 0) {
          line(s, svg, cx, y, ox, y, 'stroke:var(--text);stroke-width:3');
          line(s, svg, cx, y - 9, ox, y - 9, 'stroke:var(--electron);stroke-width:2.5');
          line(s, svg, cx, y + 9, ox, y + 9, 'stroke:var(--electron);stroke-width:2.5');
          svg.appendChild(txt(s, (cx + ox) / 2, y - 18, 11, 'middle', 'fill:var(--electron)', 'π'));
          svg.appendChild(txt(s, (cx + ox) / 2, y + 28, 11, 'middle', 'fill:var(--electron)', 'π'));
          svg.appendChild(txt(s, (cx + ox) / 2, y + 5, 10, 'middle', 'fill:var(--text)', 'σ'));
        } else {
          line(s, svg, cx, y - 4, ox, y - 4, 'stroke:var(--text);stroke-width:2');
          line(s, svg, cx, y, ox, y, 'stroke:var(--text);stroke-width:2');
          line(s, svg, cx, y + 4, ox, y + 4, 'stroke:var(--text);stroke-width:2');
          line(s, svg, 100, y, cx - 22, y, 'stroke:var(--accent);stroke-width:3');
          svg.appendChild(s('path', { d: 'M90,' + y + ' l12,-7 l0,14 Z', style: 'fill:var(--accent)' }));
          atom(s, svg, 70, y, 18, 'var(--neutron)', 'M');
          svg.appendChild(txt(s, 70, y + 40, 11, 'middle', 'fill:var(--muted)', 'M←C≡O'));
        }
        atom(s, svg, cx, y, 16, 'var(--muted)', 'C');
        atom(s, svg, ox, y, 16, 'var(--neg)', 'O');
        if (st.v === 0) lp2(cx - 26, y, true);
        lp2(ox + 26, y, true);
        svg.appendChild(txt(s, 10, 22, 14, 'start', 'fill:var(--text)', ':C≡O:', 700));
        msg = st.v === 0
          ? L("CO ত C আৰু O ৰ মাজত এডাল σ আৰু দুডাল π বান্ধনি (ত্ৰিবান্ধনি)। কাৰ্বনৰ ওপৰত এযোৰ একাকী যুগ্ম আছে।", 'CO has one σ and two π bonds between C and O (a triple bond). Carbon carries a lone pair.')
          : L("কাৰ্বনৰ একাকী যুগ্মই ধাতুক দান কৰি M←CO বান্ধনি গঠন কৰে — ধাতৱ কাৰ্বনিল। একে কাৰণতে CO য়ে হিম'গ্ল'বিনৰ লগত অক্সিহিম'গ্ল'বিনতকৈ প্ৰায় 300 গুণ বেছি সুস্থিৰ যৌগ গঠন কৰে — বিষাক্ত।", 'The lone pair on carbon is donated to a metal, M←CO — a metal carbonyl. For the same reason CO binds haemoglobin about 300 times more firmly than O₂ does — it is poisonous.');
        msg += '<br>' + L("CO প্ৰশম অক্সাইড আৰু শক্তিশালী বিজাৰক: Fe₂O₃ + 3CO → 2Fe + 3CO₂।", 'CO is a neutral oxide and a strong reducing agent: Fe₂O₃ + 3CO → 2Fe + 3CO₂.');
      } else {
        var y2 = 95, c = 200, o1 = 110, o2 = 290;
        if (st.v < 2) {
          [o1, o2].forEach(function (o) {
            line(s, svg, Math.min(c, o), y2 - 5, Math.max(c, o), y2 - 5, 'stroke:var(--text);stroke-width:3');
            line(s, svg, Math.min(c, o), y2 + 5, Math.max(c, o), y2 + 5, 'stroke:var(--text);stroke-width:3');
          });
          atom(s, svg, o1, y2, 16, 'var(--neg)', 'O'); atom(s, svg, c, y2, 16, 'var(--muted)', 'C'); atom(s, svg, o2, y2, 16, 'var(--neg)', 'O');
          lp2(o1 - 24, y2, true); lp2(o2 + 24, y2, true);
          svg.appendChild(txt(s, (o1 + c) / 2, y2 + 32, 11, 'middle', 'fill:var(--muted)', '115 pm'));
          svg.appendChild(txt(s, (o2 + c) / 2, y2 + 32, 11, 'middle', 'fill:var(--muted)', '115 pm'));
          svg.appendChild(txt(s, c, y2 - 26, 11, 'middle', 'fill:var(--text)', '180°', 700));
          if (st.v === 1) {
            [[c - 22, o1 + 22], [c + 22, o2 - 22]].forEach(function (pr) {
              var yA = y2 + 50;
              line(s, svg, pr[0], yA, pr[1], yA, 'stroke:var(--accent);stroke-width:3');
              var dir = pr[1] < pr[0] ? -1 : 1;
              svg.appendChild(s('path', { d: 'M' + pr[1] + ',' + yA + ' l' + (-10 * dir) + ',-6 l0,12 Z', style: 'fill:var(--accent)' }));
              line(s, svg, pr[0], yA - 6, pr[0], yA + 6, 'stroke:var(--accent);stroke-width:2');
            });
            svg.appendChild(txt(s, c, y2 + 82, 12, 'middle', 'fill:var(--accent)', 'μ = 0', 700));
          }
        } else {
          var forms = ['⁻:Ö–C≡O:⁺', ':Ö=C=Ö:', '⁺:O≡C–Ö:⁻'];
          forms.forEach(function (f, i) {
            svg.appendChild(txt(s, 70 + i * 130, y2 + 6, 17, 'middle', 'fill:var(--text)', f, 700));
            if (i < 2) svg.appendChild(txt(s, 135 + i * 130, y2 + 6, 17, 'middle', 'fill:var(--electron)', '↔', 700));
          });
        }
        svg.appendChild(txt(s, 10, 22, 14, 'start', 'fill:var(--text)', 'O=C=O', 700));
        msg = [L("CO₂ ত C sp সংকৰিত: দুডাল σ আৰু দুডাল pπ–pπ বান্ধনি; অণুটো ৰৈখিক (180°), প্ৰতিডাল C–O 115 pm।", 'In CO₂ carbon is sp hybridised: two σ and two pπ–pπ bonds; the molecule is linear (180°) and each C–O is 115 pm.'),
          L("প্ৰতিডাল C–O বান্ধনি ধ্ৰুৱীয় (O ঋণাত্মক), কিন্তু দুটা দ্বিমেৰু সমান আৰু বিপৰীতমুখী — মুঠ দ্বিমেৰু ভ্ৰামক শূন্য।", 'Each C–O bond is polar (O negative), but the two dipoles are equal and opposite — the net dipole moment is zero.'),
          L("CO₂ ৰ তিনিটা সংস্পন্দন ৰূপ; প্ৰকৃত অণুটো ইহঁতৰ সংকৰ।", 'CO₂ has three resonance forms; the real molecule is a hybrid of them.')][st.v];
        msg += '<br>' + L("CO₂ আম্লিক: CO₂ + H₂O ⇌ H₂CO₃ (মৃদু দ্বিক্ষাৰকীয় এছিড)।", 'CO₂ is acidic: CO₂ + H₂O ⇌ H₂CO₃ (a weak dibasic acid).');
      }
      info.innerHTML = msg;
    }
    var vsel;
    function fillViews() {
      vsel.select.innerHTML = '';
      VIEWS[st.m].forEach(function (v, i) { vsel.select.appendChild(h('option', { value: String(i), text: L(v.n[0], v.n[1]) })); });
      vsel.select.value = String(st.v);
    }
    var msel = k.select(L("অণু", 'Molecule'), [{ value: 'CO', label: 'CO' }, { value: 'CO2', label: 'CO₂' }], 'CO', function (v) { st.m = v; st.v = 0; fillViews(); draw(); });
    vsel = k.select(L("দৃশ্য", 'View'), opts(VIEWS.CO, function (o) { return L(o.n[0], o.n[1]); }), '0', function (v) { st.v = +v; draw(); });
    var nb = k.button(L("পিছৰ দৃশ্য", 'Next view'), function () { st.v = (st.v + 1) % VIEWS[st.m].length; vsel.select.value = String(st.v); draw(); });
    root.appendChild(row(h, [msel.el, vsel.el, nb]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 10. silicates */
  A.register('silicates', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 230;
    var KIND = [
      { n: ["পৃথক SiO₄⁴⁻", 'Separate SiO₄⁴⁻'], f: 'SiO₄⁴⁻', ex: ["যেনে জিৰকন ZrSiO₄, অলিভিন Mg₂SiO₄", 'e.g. zircon ZrSiO₄, olivine Mg₂SiO₄'] },
      { n: ["যোৰ (Si₂O₇⁶⁻)", 'Pair (Si₂O₇⁶⁻)'], f: 'Si₂O₇⁶⁻', ex: ["যেনে থৰ্টভেইটাইট Sc₂Si₂O₇", 'e.g. thortveitite Sc₂Si₂O₇'] },
      { n: ["শৃংখল বা বলয়", 'Chain or ring'], f: '(SiO₃)ₙ²ⁿ⁻', ex: ["শৃংখল: পাইৰ'ক্সিন; বলয়: বেৰিল Be₃Al₂Si₆O₁₈", 'chain: pyroxenes; ring: beryl Be₃Al₂Si₆O₁₈'] },
      { n: ["চটা (sheet)", 'Sheet'], f: '(Si₂O₅)ₙ²ⁿ⁻', ex: ["যেনে মাইকা, টেল্ক, কাওলিন", 'e.g. mica, talc, kaolin'] },
      { n: ["ত্ৰিমাত্ৰিক জালিকা", '3-D network'], f: '(SiO₂)ₙ', ex: ["কোৱাৰ্টজ; Al বহিলে ফেল্ডস্পাৰ আৰু জিঅ'লাইট", 'quartz; with Al in place of Si: feldspar and zeolites'] }
    ];
    var st = { n: 0 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("ছিলিকেটৰ চতুৰ্ফলকীয় এককৰ সজ্জা", 'Arrangements of silicate tetrahedra') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    /* a tetrahedron seen from above: three basal O at the corners of a triangle, Si (dot) and apical O at the centre */
    function tet(cx, cy, R, rotA, shared, apicalShared) {
      var pts = [];
      for (var i = 0; i < 3; i++) { var a = rotA + i * 2 * Math.PI / 3; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
      svg.appendChild(s('polygon', { points: pts.map(function (p) { return p.join(','); }).join(' '), style: 'fill:var(--brand-soft);stroke:var(--brand);stroke-width:1.5' }));
      pts.forEach(function (p) { line(s, svg, cx, cy, p[0], p[1], 'stroke:var(--brand);stroke-width:1;stroke-dasharray:3 2'); });
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 7, style: 'fill:' + (apicalShared ? 'var(--neg)' : 'var(--surface)') + ';stroke:var(--neg);stroke-width:1.5' }));
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 2.5, style: 'fill:var(--alpha)' }));
      return pts;
    }
    function ox(p, shared) {
      svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 6, style: 'fill:' + (shared ? 'var(--neg)' : 'var(--surface)') + ';stroke:var(--neg);stroke-width:1.5' }));
    }
    function draw() {
      var n = st.n, i, j, R = 26, pts;
      svg.innerHTML = '';
      if (n === 0) {
        for (i = 0; i < 4; i++) { pts = tet(70 + i * 88, 105, R, -Math.PI / 2, false, false); pts.forEach(function (p) { ox(p, false); }); }
      } else if (n === 1) {
        var a = tet(160, 110, R + 6, 0, false, false), b = tet(160 + 2 * (R + 6), 110, R + 6, Math.PI, false, false);
        a.forEach(function (p, ii) { ox(p, ii === 0); }); b.forEach(function (p, ii) { if (ii !== 0) ox(p, false); });
      } else if (n === 2) {
        var step = R * Math.sqrt(3);
        for (i = 0; i < 7; i++) {
          var up = i % 2 === 0, cx = 40 + i * step, cy = 105 + (up ? -R / 2 : R / 2);
          pts = tet(cx, cy, R, up ? -Math.PI / 2 : Math.PI / 2, true, false);
          pts.forEach(function (p, ii) { ox(p, ii !== 0); });
        }
      } else {
        /* honeycomb: Si at the vertices, shared O at the edge midpoints */
        var a2 = 44, verts = [], cx0 = 60, cy0 = 40;
        for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) {
          var x = cx0 + i * a2 * 1.5, y = cy0 + j * a2 * Math.sqrt(3) + (i % 2 ? a2 * Math.sqrt(3) / 2 : 0);
          verts.push([x, y, 0]); verts.push([x + a2, y, 1]);
        }
        var drawn = {};
        verts.forEach(function (v) {
          if (v[0] > W - 24 || v[1] > 178) return;
          var dirs = v[2] === 0 ? [0, 2 * Math.PI / 3, -2 * Math.PI / 3] : [Math.PI, Math.PI / 3, -Math.PI / 3];
          var mids = dirs.map(function (d) { return [v[0] + a2 / 2 * Math.cos(d), v[1] + a2 / 2 * Math.sin(d)]; });
          svg.appendChild(s('polygon', { points: mids.map(function (p) { return p.join(','); }).join(' '), style: 'fill:var(--brand-soft);stroke:var(--brand);stroke-width:1.5' }));
          mids.forEach(function (p) { line(s, svg, v[0], v[1], p[0], p[1], 'stroke:var(--brand);stroke-width:1;stroke-dasharray:3 2'); });
          svg.appendChild(s('circle', { cx: v[0], cy: v[1], r: 7, style: 'fill:' + (n === 4 ? 'var(--neg)' : 'var(--surface)') + ';stroke:var(--neg);stroke-width:1.5' }));
          svg.appendChild(s('circle', { cx: v[0], cy: v[1], r: 2.5, style: 'fill:var(--alpha)' }));
          mids.forEach(function (p) { var key = Math.round(p[0]) + ',' + Math.round(p[1]); if (!drawn[key]) { drawn[key] = 1; ox(p, true); } });
        });
      }
      /* legend */
      svg.appendChild(s('circle', { cx: 16, cy: 216, r: 5, style: 'fill:var(--neg)' }));
      svg.appendChild(txt(s, 26, 220, 10, 'start', 'fill:var(--text)', L("ভাগ-বতৰা কৰা O", 'shared O')));
      svg.appendChild(s('circle', { cx: 120, cy: 216, r: 5, style: 'fill:var(--surface);stroke:var(--neg)' }));
      svg.appendChild(txt(s, 130, 220, 10, 'start', 'fill:var(--text)', 'O⁻'));
      svg.appendChild(s('circle', { cx: 170, cy: 216, r: 3, style: 'fill:var(--alpha)' }));
      svg.appendChild(txt(s, 178, 220, 10, 'start', 'fill:var(--text)', 'Si ' + L("(মাজৰ বৃত্তটো ওপৰৰ O)", '(the ring around it is the top O)')));
      var K = KIND[n], oPer = 4 - n / 2, ch = 4 - 2 * oPer;
      info.innerHTML = '<b>' + L(K.n[0], K.n[1]) + '</b> — ' + L("প্ৰতিটো চতুৰ্ফলকে ", 'each tetrahedron shares ') + n + L(" টা O ভাগ-বতৰা কৰে।", ' O atom' + (n === 1 ? '' : 's') + '.') +
        '<br>' + L("প্ৰতি Si ত O = ", 'O per Si = ') + (4 - n) + ' + ' + n + ' × ½ = ' + oPer + ' · ' + L("আধান প্ৰতি Si = ", 'charge per Si = ') + '4 − 2 × ' + oPer + ' = ' + (ch === 0 ? '0' : '−' + Math.abs(ch)) +
        '<br>' + L("পুনৰাবৃত্ত একক: ", 'Repeat unit: ') + '<b>' + K.f + '</b> · ' + L(K.ex[0], K.ex[1]) +
        (n === 4 ? '<br>' + L("চাৰিওটা চুক ভাগ-বতৰা কৰিলে আধান শূন্য — ছিলিকা। (চিত্ৰটো এটা তৰপ; ওপৰৰ O বোৰো ওপৰৰ তৰপৰ লগত ভাগ হয়।)", 'With all four corners shared the charge is zero — silica. (One layer is drawn; the top O atoms are shared with the layer above.)') : '');
    }
    var nsel = k.select(L("প্ৰতি SiO₄ ত ভাগ কৰা O", 'Shared O per SiO₄'), opts(KIND, function (o, i) { return i + ' — ' + L(o.n[0], o.n[1]); }), '0', function (v) { st.n = +v; draw(); });
    root.appendChild(row(h, [nsel.el, k.button(L("আৰু এটা O ভাগ কৰক", 'Share one more O'), function () { st.n = (st.n + 1) % 5; nsel.select.value = String(st.n); draw(); })]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 11. silicone chain */
  A.register('silicone-chain', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 200;
    var st = { di: 20, cap: 4, tri: 0 };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("ছিলিক'ন শৃংখল", 'Silicone chain') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    function unit(x, y, kind) {
      /* kind: 'cap' = Me3Si, 'mid' = Me2Si, 'x' = MeSi (cross-link) */
      var cap = kind === 'cap' || kind === 'capR';
      var me = cap ? 3 : (kind === 'mid' ? 2 : 1);
      var spots = cap ? [[0, -30], [0, 30], [kind === 'cap' ? -30 : 30, 0]] : [[0, -30], [0, 30]];
      for (var i = 0; i < me; i++) {
        var sp = spots[i];
        line(s, svg, x, y, x + sp[0], y + sp[1], 'stroke:var(--text);stroke-width:1.5');
        svg.appendChild(txt(s, x + sp[0], y + sp[1] + (sp[1] < 0 ? -2 : 10), 10, 'middle', 'fill:var(--muted)', 'CH₃', 600));
      }
      if (kind === 'x') line(s, svg, x, y, x, y + 30, 'stroke:var(--accent);stroke-width:2');
      atom(s, svg, x, y, 13, 'var(--alpha)', 'Si');
      if (kind === 'x') {
        atom(s, svg, x, y + 36, 7, 'var(--neg)', 'O');
        line(s, svg, x, y + 43, x, y + 58, 'stroke:var(--accent);stroke-width:2;stroke-dasharray:3 2');
        svg.appendChild(txt(s, x, y + 70, 9, 'middle', 'fill:var(--accent)', L("আন শৃংখললৈ", 'to next chain')));
      }
    }
    function draw() {
      svg.innerHTML = '';
      var nbar = st.cap > 0 ? 2 * st.di / st.cap : Infinity;
      var more = !isFinite(nbar) || nbar > 5.5;
      var count = more ? 4 : Math.round(nbar);
      var y = 80, gap = 23, i, nx = 0;
      var crossEvery = st.tri > 0 ? Math.max(1, Math.round(4 / Math.min(4, st.tri))) : 0;
      /* sequence of drawn pieces: cap/…, then (O, unit) × count with a gap marker in the middle when long, then O, cap/… */
      var seq = [st.cap > 0 ? 'cap' : 'dots'];
      for (i = 0; i < count; i++) {
        seq.push('O');
        var isX = crossEvery && (i % crossEvery === crossEvery - 1) && nx < 2;
        if (isX) nx++;
        seq.push(isX ? 'x' : 'mid');
        if (more && i === 1) seq.push('gap');
      }
      seq.push('O'); seq.push(st.cap > 0 ? 'cap' : 'dots');
      var width = seq.reduce(function (w, p) { return w + (p === 'gap' ? 30 : gap); }, 0);
      var x = (W - width) / 2 + gap / 2;
      seq.forEach(function (p, idx) {
        if (p === 'O') atom(s, svg, x, y, 7, 'var(--neg)', 'O');
        else if (p === 'dots' || p === 'gap') svg.appendChild(txt(s, x + (p === 'gap' ? 4 : 0), y + 5, 16, 'middle', 'fill:var(--muted)', '…', 700));
        else unit(x, y, p === 'cap' && idx > 0 ? 'capR' : p);
        x += p === 'gap' ? 30 : gap;
      });
      var M = 2 * 73.19 + 16.00 + nbar * 74.15;
      var msg = st.cap > 0
        ? L("গড় শৃংখল: Me₃Si–O–[Si(CH₃)₂–O]ₙ–SiMe₃, n ≈ 2 × " + st.di + " / " + st.cap + " = " + nbar.toFixed(1) + "; গড় মোলাৰ ভৰ ≈ " + Math.round(M) + " g mol⁻¹।", 'Average chain: Me₃Si–O–[Si(CH₃)₂–O]ₙ–SiMe₃, n ≈ 2 × ' + st.di + ' / ' + st.cap + ' = ' + nbar.toFixed(1) + '; average molar mass ≈ ' + Math.round(M) + ' g mol⁻¹.')
        : L("Me₃SiCl নাই: শৃংখলৰ মূৰ বন্ধ নহয়, সেয়ে শৃংখল অনিয়ন্ত্ৰিতভাৱে দীঘল হয়।", 'No Me₃SiCl: the chain ends are not capped, so the chains grow without control.');
      msg += '<br>' + L("Me₃SiCl ৰ মাত্ৰ এটা –OH (জলবিশ্লেষণৰ পিছত) থাকে, সেয়ে ই শৃংখলৰ মূৰ বন্ধ কৰে। বেছি Me₃SiCl → চুটি শৃংখল (তেল); কম → দীঘল শৃংখল (ৰবৰ)।", 'After hydrolysis Me₃SiCl has only one –OH, so it caps a chain end. More Me₃SiCl → short chains (oils); less → long chains (rubbers).');
      if (st.tri > 0) msg += '<br>' + L("MeSiCl₃ ৰ তিনিটা –OH: শৃংখলবোৰ আন্তঃসংযোজিত হৈ ত্ৰিমাত্ৰিক ৰজন (resin) হয়।", 'MeSiCl₃ gives three –OH: the chains cross-link into a 3-D resin.');
      info.innerHTML = msg;
    }
    var s1 = k.slider('Me₂SiCl₂ (mol)', 5, 40, 1, st.di, function (v) { st.di = v; draw(); });
    var s2 = k.slider('Me₃SiCl (mol)', 0, 20, 1, st.cap, function (v) { st.cap = v; draw(); });
    var s3 = k.slider('MeSiCl₃ (mol)', 0, 6, 1, st.tri, function (v) { st.tri = v; draw(); });
    root.appendChild(row(h, [s1.el, s2.el, s3.el]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 12. zeolite ion exchange */
  A.register('zeolite', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 230, NS = 24;
    var st = { sites: [], flow: [], out: [], removed: 0, released: 0, running: false, acc: 0, mode: 'hard' };
    function reset() { st.sites = []; for (var i = 0; i < NS; i++) st.sites.push('Na'); st.flow = []; st.out = []; st.removed = 0; st.released = 0; st.acc = 0; st.mode = 'hard'; }
    reset();
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'anim-svg', role: 'img', 'aria-label': L("জিঅ'লাইট আয়ন বিনিময়", 'Zeolite ion exchange') });
    var info = h('div', { 'class': 'readout', 'aria-live': 'polite' });
    root.appendChild(svg);
    var CX = 150, CW = 100, CT = 40, CB = 190;
    function siteXY(i) { var c = i % 4, r = Math.floor(i / 4); return [CX + 14 + c * 24, CT + 14 + r * 25]; }
    function spawn() {
      if (st.mode === 'hard') st.flow.push({ ion: Math.random() < 0.7 ? 'Ca' : 'Mg', x: 40, y: 20, ph: 0 });
      else st.flow.push({ ion: 'Na', x: 40, y: 20, ph: 0 });
    }
    function step(dt) {
      st.acc += dt;
      if (st.acc > 0.7) { st.acc = 0; spawn(); }
      st.flow.forEach(function (p) {
        if (p.ph === 0) { p.x += (CX + CW / 2 - p.x) * Math.min(1, dt * 3); p.y += 60 * dt; if (p.y >= CT) { p.ph = 1; } }
        else { p.y += 55 * dt; }
      });
      st.flow = st.flow.filter(function (p) {
        if (p.ph === 1 && !p.done) {
          p.done = true;
          if (st.mode === 'hard') {
            var idx = st.sites.indexOf('Na');
            if (idx >= 0) { st.sites[idx] = p.ion; st.removed++; st.released += 2; st.out.push({ ion: 'Na', x: CX + CW / 2 - 8, y: CB, t: 0 }, { ion: 'Na', x: CX + CW / 2 + 8, y: CB, t: 0 }); return false; }
          } else {
            /* regeneration: 2Na+ replace one Ca2+/Mg2+ */
            var j = -1; for (var q = 0; q < NS; q++) if (st.sites[q] !== 'Na') { j = q; break; }
            if (j >= 0) {
              p.pair = (p.pair || 0);
              st._half = (st._half || 0) + 1;
              if (st._half >= 2) { st._half = 0; var old = st.sites[j]; st.sites[j] = 'Na'; st.out.push({ ion: old, x: CX + CW / 2, y: CB, t: 0 }); }
              return false;
            }
          }
        }
        if (p.y > CB) { st.out.push({ ion: p.ion, x: p.x, y: CB, t: 0 }); return false; }
        return true;
      });
      st.out.forEach(function (o) { o.t += dt; o.y += 40 * dt; o.x += 30 * dt; });
      st.out = st.out.filter(function (o) { return o.t < 1.2; });
    }
    var COL = { Na: 'var(--electron)', Ca: 'var(--accent)', Mg: 'var(--ok)' };
    function ionLab(ion) { return ion === 'Na' ? 'Na⁺' : ion + '²⁺'; }
    function draw() {
      svg.innerHTML = '';
      svg.appendChild(s('rect', { x: CX, y: CT, width: CW, height: CB - CT, rx: 6, style: 'fill:var(--surface-2);stroke:var(--text);stroke-width:1.5' }));
      st.sites.forEach(function (ion, i) {
        var p = siteXY(i);
        svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 9, style: 'fill:' + COL[ion] + ';opacity:0.9' }));
        svg.appendChild(txt(s, p[0], p[1] + 3, 7, 'middle', 'fill:#fff', ion, 700));
      });
      st.flow.forEach(function (p) {
        svg.appendChild(s('circle', { cx: p.x, cy: p.y, r: 6, style: 'fill:' + COL[p.ion] }));
      });
      st.out.forEach(function (o) {
        svg.appendChild(s('circle', { cx: o.x, cy: o.y, r: 5, style: 'fill:' + COL[o.ion] + ';opacity:' + (1 - o.t / 1.2).toFixed(2) }));
      });
      svg.appendChild(txt(s, 40, 16, 11, 'middle', 'fill:var(--text)', st.mode === 'hard' ? L("খৰ পানী", 'hard water') : L("NaCl দ্ৰৱ", 'NaCl solution'), 700));
      svg.appendChild(txt(s, CX + CW / 2, CB + 30, 11, 'middle', 'fill:var(--text)', st.mode === 'hard' ? L("কোমল পানী", 'soft water') : L("CaCl₂ / MgCl₂ ধুই যায়", 'CaCl₂ / MgCl₂ washed out'), 700));
      svg.appendChild(txt(s, CX + CW / 2, CT - 8, 11, 'middle', 'fill:var(--muted)', L("জিঅ'লাইট (Na₂Z)", 'zeolite (Na₂Z)')));
      var lg = [['Na', 300, 70], ['Ca', 300, 92], ['Mg', 300, 114]];
      lg.forEach(function (q) {
        svg.appendChild(s('circle', { cx: q[1], cy: q[2], r: 6, style: 'fill:' + COL[q[0]] }));
        svg.appendChild(txt(s, q[1] + 12, q[2] + 4, 11, 'start', 'fill:var(--text)', ionLab(q[0])));
      });
      var naLeft = st.sites.filter(function (x) { return x === 'Na'; }).length;
      var used = Math.round((NS - naLeft) / NS * 100);
      var msg = L("Ca²⁺/Mg²⁺ আঁতৰোৱা হৈছে: ", 'Ca²⁺/Mg²⁺ removed: ') + st.removed + ' · ' + L("Na⁺ মুক্ত: ", 'Na⁺ released: ') + st.released + ' · ' + L("ব্যৱহৃত ক্ষমতা: ", 'capacity used: ') + used + '%';
      msg += '<br>' + (st.mode === 'hard'
        ? L("Na₂Z + Ca²⁺ → CaZ + 2Na⁺ — প্ৰতিটো দ্বিযোজী আয়নৰ সলনি দুটা Na⁺ যায়, আধান সমান থাকে।", 'Na₂Z + Ca²⁺ → CaZ + 2Na⁺ — each divalent ion is swapped for two Na⁺, keeping the charge balanced.')
        : L("পুনৰুজ্জীৱন: CaZ + 2NaCl → Na₂Z + CaCl₂।", 'Regeneration: CaZ + 2NaCl → Na₂Z + CaCl₂.'));
      if (st.mode === 'hard' && naLeft === 0) msg += '<br>' + L("জিঅ'লাইট সম্পৃক্ত — খৰ পানী আৰু কোমল নহয়। 'Regenerate' টিপক।", "The zeolite is saturated — water is no longer softened. Press 'Regenerate'.");
      info.innerHTML = msg;
    }
    var lp = k.loop(root, function (dt) { if (st.running) step(dt); draw(); });
    var runBtn = k.button(L("আৰম্ভ কৰক", 'Start'), function () { st.running = !st.running; runBtn.textContent = st.running ? L("ৰখাওক", 'Pause') : L("আৰম্ভ কৰক", 'Start'); if (st.running) lp.start(); });
    root.appendChild(row(h, [runBtn,
      k.button(L("পুনৰুজ্জীৱিত কৰক", 'Regenerate'), function () { st.mode = 'regen'; st.flow = []; if (k.reduceMotion) { st.sites = st.sites.map(function () { return 'Na'; }); } st.running = true; runBtn.textContent = L("ৰখাওক", 'Pause'); lp.start(); draw(); }),
      k.button(L("খৰ পানী", 'Hard water'), function () { st.mode = 'hard'; st.flow = []; draw(); }),
      k.button(L("পুনৰ আৰম্ভ", 'Reset'), function () { reset(); draw(); })]));
    root.appendChild(info);
    draw();
  });
})();
