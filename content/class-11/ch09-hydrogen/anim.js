/* Animations for Class 11, Chapter 9: Hydrogen (হাইড্ৰ'জেন).
   Registered: h-position, h-isotopes, h2-lab, h2-industrial, h2-dissociate, hydride-sort,
               water-ice, hard-water, h2o2-structure, h2o2-redox, vol-strength, fuel-energy
   Controls and read-outs follow the reader's language: L("assamese", "english").
   Values are the book's (Tables 9.1-9.5, Example 9.5, Fig. 9.3). */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;   /* L(assamese, english): the string for the reader's language */
  var VM = 22.4; /* L mol-1 at STP, as used in the book's Example 9.5 */

  function txt(s, x, y, size, anchor, style, text, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function opts(list, fn) { return list.map(function (o, i) { return { value: String(i), label: fn(o, i) }; }); }
  function row(h, kids) { return h('div', { 'class': 'row' }, kids); }
  function readout(h) { return h('div', { 'class': 'readout', 'aria-live': 'polite' }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function playButton(k, lp) {
    var b = k.button(k.reduceMotion ? 'Play' : 'Pause', function () {
      if (lp.running) { lp.stop(); b.textContent = 'Play'; } else { lp.start(); b.textContent = 'Pause'; }
    });
    return b;
  }
  function tableHTML(rows) {
    return '<table>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td></tr>'; }).join('') + '</table>';
  }

  /* ================================================================== 1. position of hydrogen in the periodic table */
  A.register('h-position', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 230', 'class': 'anim-svg', role: 'img', 'aria-label': L("পৰ্যাবৃত্ত তালিকাত হাইড্ৰ'জেনৰ স্থান", "Position of hydrogen in the periodic table") });
    root.appendChild(svg);
    var CW = 46, CH = 30;
    var hl = s('g'); svg.appendChild(hl);
    function cell(x, y, sym, fill) {
      var g = s('g');
      g.appendChild(s('rect', { x: x, y: y, width: CW, height: CH, rx: 5, style: 'fill:' + (fill || 'var(--surface)') + ';stroke:var(--border)' }));
      g.appendChild(txt(s, x + CW / 2, y + 20, 14, 'middle', 'fill:var(--text)', sym, 700));
      return g;
    }
    var cols = [{ x: 14, syms: ['Li', 'Na', 'K', 'Rb'], g: '1' }, { x: 262, syms: ['F', 'Cl', 'Br', 'I'], g: '17' }, { x: 318, syms: ['Ne', 'Ar', 'Kr', 'Xe'], g: '18' }];
    cols.forEach(function (c) {
      svg.appendChild(txt(s, c.x + CW / 2, 12, 10, 'middle', 'fill:var(--muted)', c.g));
      c.syms.forEach(function (sym, i) { svg.appendChild(cell(c.x, 54 + i * 34, sym)); });
    });
    svg.appendChild(cell(318, 18, 'He'));
    svg.appendChild(s('rect', { x: 14, y: 18, width: CW, height: CH, rx: 5, style: 'fill:none;stroke:var(--muted);stroke-dasharray:4 3' }));
    svg.appendChild(s('rect', { x: 262, y: 18, width: CW, height: CH, rx: 5, style: 'fill:none;stroke:var(--muted);stroke-dasharray:4 3' }));
    var mid = s('g'); svg.appendChild(mid);
    var hG = s('g', { style: 'transition: transform .7s ease' });
    hG.appendChild(s('rect', { x: 0, y: 0, width: CW, height: CH, rx: 5, style: 'fill:var(--brand);stroke:var(--brand)' }));
    hG.appendChild(txt(s, CW / 2, 20, 15, 'middle', 'fill:var(--brand-ink)', 'H', 700));
    svg.appendChild(hG);
    var info = readout(h);
    var MODES = [
      { n: L('ক্ষাৰ ধাতুৰ দৰে (বৰ্গ 1)', 'Like the alkali metals (group 1)'), x: 14 },
      { n: L('হেল\'জেনৰ দৰে (বৰ্গ 17)', 'Like the halogens (group 17)'), x: 262 },
      { n: L('অনন্য: নিজা স্থান', 'Unique: a place of its own'), x: 167 }
    ];
    var mode = 0;
    function line(y, t, size, style) { mid.appendChild(txt(s, 167 + CW / 2, y, size || 13, 'middle', style || 'fill:var(--text)', t)); }
    function draw() {
      var m = MODES[mode];
      hG.style.transform = 'translate(' + m.x + 'px,18px)';
      clear(hl); clear(mid);
      if (mode < 2) hl.appendChild(s('rect', { x: m.x - 5, y: 12, width: CW + 10, height: 182, rx: 8, style: 'fill:var(--brand-soft)' }));
      if (mode === 0) {
        line(80, 'H : 1s¹'); line(100, 'Li : [He] 2s¹'); line(120, 'Na : [Ne] 3s¹');
        line(150, 'H → H⁺ + e⁻', 13, 'fill:var(--pos)'); line(170, 'Na → Na⁺ + e⁻', 13, 'fill:var(--pos)');
        line(196, 'H₂O, HCl, H₂S  ↔  Na₂O, NaCl, Na₂S', 10, 'fill:var(--muted)');
      } else if (mode === 1) {
        line(80, 'H : 1s¹ → He : 1s²'); line(100, 'F : 2s²2p⁵ → Ne');
        line(130, 'H + e⁻ → H⁻', 13, 'fill:var(--neg)'); line(150, 'Cl + e⁻ → Cl⁻', 13, 'fill:var(--neg)');
        line(180, 'H₂  ↔  F₂, Cl₂ (X₂)', 12, 'fill:var(--muted)');
      } else {
        var data = [['Li', 520], ['H', 1312], ['F', 1680]], base = 205;
        mid.appendChild(txt(s, 190, 66, 11, 'middle', 'fill:var(--muted)', L("আয়নীকৰণ এনথালপি / kJ mol⁻¹", "Ionisation enthalpy / kJ mol⁻¹")));
        data.forEach(function (d, i) {
          var hh = d[1] / 1680 * 115, x = 128 + i * 44;
          mid.appendChild(s('rect', { x: x, y: base - hh, width: 30, height: hh, rx: 3, style: 'fill:' + (d[0] === 'H' ? 'var(--brand)' : 'var(--neutron)') }));
          mid.appendChild(txt(s, x + 15, base - hh - 4, 10, 'middle', 'fill:var(--text)', String(d[1]), 700));
          mid.appendChild(txt(s, x + 15, base + 13, 11, 'middle', 'fill:var(--text)', d[0], 700));
        });
      }
      var pts;
      if (mode === 0) pts = [
        L("বাহিৰৰ খোলাত এটা ইলেকট্ৰন: 1s¹, ক্ষাৰ ধাতুৰ ns¹ ৰ দৰে।", "One electron in the outer shell: 1s¹, like ns¹ of the alkali metals."),
        L("এটা ইলেকট্ৰন এৰি এক ধনাত্মক আধানৰ আয়ন H⁺ দিয়ে (Na⁺, K⁺ ৰ দৰে)।", "Loses that electron to give a unipositive ion H⁺ (like Na⁺, K⁺)."),
        L("ক্ষাৰ ধাতুৰ দৰে অক্সাইড, হেলাইড আৰু ছালফাইড গঠন কৰে।", "Forms oxides, halides and sulphides, as the alkali metals do.")];
      else if (mode === 1) pts = [
        L("সম্ভ্ৰান্ত গেছ হিলিয়ামৰ (1s²) বিন্যাসতকৈ এটা ইলেকট্ৰন কম — হেল'জেনৰ দৰে।", "One electron short of the noble gas helium (1s²), like the halogens."),
        L("এটা ইলেকট্ৰন লৈ H⁻ আয়ন গঠন কৰে (F⁻, Cl⁻ ৰ দৰে)।", "Gains one electron to form H⁻ (like F⁻, Cl⁻)."),
        L("X₂ ৰ দৰে দ্বিপাৰমাণৱিক অণু H₂ গঠন কৰে; বহুতো সহযোজী যৌগ দিয়ে।", "Forms a diatomic molecule H₂ like X₂, and many covalent compounds.")];
      else pts = [
        L("আয়নীকৰণ এনথালপি 1312 kJ mol⁻¹ — Li (520) তকৈ বহুত বেছি, F (1680) ৰ কাষ চপা। গতিকে ধাতৱ ধৰ্ম নাই।", "Ionisation enthalpy 1312 kJ mol⁻¹: far above Li (520) and close to F (1680), so hydrogen shows no metallic character."),
        L("হেল'জেনতকৈ বহুত কম সক্ৰিয়।", "It is much less reactive than the halogens."),
        L("H⁺ ৰ আকাৰ মাত্ৰ প্ৰায় 1.5 × 10⁻³ pm (সাধাৰণ পৰমাণু/আয়ন 50–200 pm); সেয়েহে H⁺ মুক্তভাৱে নাথাকে, সদায় আন অণুৰ লগত যুক্ত হৈ থাকে।", "H⁺ is only about 1.5 × 10⁻³ pm across (ordinary atoms and ions are 50–200 pm), so it never exists free; it is always attached to another atom or molecule."),
        L("এই কাৰণে হাইড্ৰ'জেনক পৰ্যাবৃত্ত তালিকাত বেলেগে এক বিশেষ স্থানত ৰখা হয়।", "That is why hydrogen is given a separate, special place in the periodic table.")];
      info.innerHTML = '<b>' + L(['ক্ষাৰ ধাতুৰ লগত সাদৃশ্য', "হেল'জেনৰ লগত সাদৃশ্য", 'অনন্য ধৰ্ম'][mode], ['Resemblance with alkali metals', 'Resemblance with halogens', 'Unique behaviour'][mode]) + '</b><br>• ' + pts.join('<br>• ');
    }
    var sel = k.select('Compare', opts(MODES, function (o) { return o.n; }), '0', function (v) { mode = +v; draw(); });
    root.appendChild(row(h, [sel.el]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 2. isotopes of hydrogen */
  A.register('h-isotopes', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 210', 'class': 'anim-svg', role: 'img', 'aria-label': L("হাইড্ৰ'জেনৰ আইছ'ট'প", "Isotopes of hydrogen") });
    root.appendChild(svg);
    var ISO = [
      { n: L('প্ৰটিয়াম ¹H', 'Protium ¹H'), sym: '¹₁H', N: 0, as: 'প্ৰটিয়াম', en: 'Protium', ab: '99.985', m: '1.008', mp: '13.96', bp: '20.39', d: '0.09', fus: '0.117', vap: '0.904', bde: '435.88', r: '74.14' },
      { n: L('ডয়টেৰিয়াম ²H (D)', 'Deuterium ²H (D)'), sym: '²₁H (D)', N: 1, as: 'ডয়টেৰিয়াম', en: 'Deuterium', ab: '0.0156', m: '2.014', mp: '18.73', bp: '23.67', d: '0.18', fus: '0.197', vap: '1.226', bde: '443.35', r: '74.14' },
      { n: L('ট্ৰিটিয়াম ³H (T)', 'Tritium ³H (T)'), sym: '³₁H (T)', N: 2, as: 'ট্ৰিটিয়াম', en: 'Tritium', ab: '10⁻¹⁵', m: '3.016', mp: '20.62', bp: '25.0', d: '0.27', fus: '–', vap: '–', bde: '–', r: '–' }
    ];
    var st = { i: 0, ang: 0, yrs: 0 };
    var nuc = s('g'), orbit = s('circle', { cx: 100, cy: 105, r: 70, style: 'fill:none;stroke:var(--grid);stroke-width:1.5' });
    var el = s('circle', { r: 7, style: 'fill:var(--electron)' });
    svg.appendChild(orbit); svg.appendChild(nuc); svg.appendChild(el);
    var side = s('g'); svg.appendChild(side);
    var info = readout(h);
    function drawNuc() {
      clear(nuc);
      var iso = ISO[st.i], parts = [{ c: 'var(--proton)', t: 'p' }];
      for (var j = 0; j < iso.N; j++) parts.push({ c: 'var(--neutron)', t: 'n' });
      var pos = [[0, 0], [[-7, 0], [7, 0]], [[0, -7], [-7, 5], [7, 5]]][parts.length - 1];
      if (parts.length === 1) pos = [pos];
      parts.forEach(function (p, j) {
        nuc.appendChild(s('circle', { cx: 100 + pos[j][0], cy: 105 + pos[j][1], r: 9, style: 'fill:' + p.c + ';stroke:var(--surface);stroke-width:1.5' }));
        nuc.appendChild(txt(s, 100 + pos[j][0], 109 + pos[j][1], 9, 'middle', 'fill:#fff', p.t, 700));
      });
      clear(side);
      side.appendChild(txt(s, 195, 40, 22, 'start', 'fill:var(--text)', iso.sym, 700));
      side.appendChild(txt(s, 195, 64, 14, 'start', 'fill:var(--brand)', L(iso.as, iso.en), 700));
      side.appendChild(txt(s, 195, 90, 12, 'start', 'fill:var(--proton)', L('প্ৰ\'টন: 1', 'Protons: 1')));
      side.appendChild(txt(s, 195, 108, 12, 'start', 'fill:var(--muted)', L("নিউট্ৰন: ", 'Neutrons: ') + iso.N));
      side.appendChild(txt(s, 195, 126, 12, 'start', 'fill:var(--electron)', L('ইলেকট্ৰন: 1', 'Electrons: 1')));
      side.appendChild(txt(s, 195, 144, 12, 'start', 'fill:var(--text)', L('ভৰ সংখ্যা: ', 'Mass number: ') + (1 + iso.N)));
      if (st.i === 2) {
        var f = Math.pow(0.5, st.yrs / 12.33);
        side.appendChild(txt(s, 195, 168, 11, 'start', 'fill:var(--muted)', L('বাকী থকা ট্ৰিটিয়াম', 'Tritium left') + ' (' + st.yrs + ' y)'));
        side.appendChild(s('rect', { x: 195, y: 176, width: 160, height: 14, rx: 4, style: 'fill:var(--surface-2);stroke:var(--border)' }));
        side.appendChild(s('rect', { x: 195, y: 176, width: 160 * f, height: 14, rx: 4, style: 'fill:var(--alpha)' }));
        side.appendChild(txt(s, 275, 187, 10, 'middle', 'fill:var(--text)', (f * 100).toFixed(1) + ' %', 700));
      } else {
        side.appendChild(txt(s, 195, 172, 12, 'start', 'fill:var(--ok)', L('সুস্থিৰ (তেজস্ক্ৰিয় নহয়)', 'Stable (not radioactive)')));
      }
      var iso2 = iso, rows = [
        [L('আপেক্ষিক প্ৰাচুৰ্য (%)', 'Relative abundance (%)'), iso2.ab],
        [L('আপেক্ষিক পাৰমাণৱিক ভৰ', 'Relative atomic mass'), iso2.m],
        [L('গলনাংক (K)', 'Melting point (K)'), iso2.mp],
        [L('উতলাংক (K)', 'Boiling point (K)'), iso2.bp],
        [L('ঘনত্ব (g L⁻¹)', 'Density (g L⁻¹)'), iso2.d],
        [L('গলন এনথালপি (kJ mol⁻¹)', 'Enthalpy of fusion (kJ mol⁻¹)'), iso2.fus],
        [L('বাষ্পীভৱন এনথালপি (kJ mol⁻¹)', 'Enthalpy of vaporisation (kJ mol⁻¹)'), iso2.vap],
        [L('বান্ধনি বিয়োজন এনথালপি (kJ mol⁻¹, 298 K)', 'Bond dissociation enthalpy (kJ mol⁻¹, 298 K)'), iso2.bde],
        [L('আন্তঃনিউক্লীয় দূৰত্ব (pm)', 'Internuclear distance (pm)'), iso2.r]
      ];
      var extra = st.i === 2
        ? L("ট্ৰিটিয়াম তেজস্ক্ৰিয়: কম শক্তিৰ β⁻ কণা নিঃসৰণ কৰে, অৰ্ধজীৱন কাল 12.33 বছৰ। ", "Tritium is radioactive: it emits low-energy β⁻ particles, half-life 12.33 years. ") + st.yrs + L(" বছৰৰ পিছত ", " years later ") + '<b>' + (Math.pow(0.5, st.yrs / 12.33) * 100).toFixed(1) + ' %</b>' + L(" বাকী থাকে।", " is left.")
        : L('ইলেকট্ৰনীয় বিন্যাস একে (1s¹), গতিকে ৰাসায়নিক ধৰ্ম একে; ভৰৰ পাৰ্থক্যৰ বাবে ভৌতিক ধৰ্ম আৰু বিক্ৰিয়াৰ বেগ বেলেগ।', 'Same electronic configuration (1s¹), so the same chemistry; the different mass changes the physical properties and reaction rates.');
      info.innerHTML = tableHTML(rows) + '<div style="margin-top:6px">' + extra + '</div>';
    }
    function place() { el.setAttribute('cx', 100 + 70 * Math.cos(st.ang)); el.setAttribute('cy', 105 + 70 * Math.sin(st.ang)); }
    var lp = k.loop(root, function (dt) { st.ang += dt * 2; place(); });
    var sel = k.select(L('আইছ\'ট\'প', 'Isotope'), opts(ISO, function (o) { return o.n; }), '0', function (v) { st.i = +v; drawNuc(); });
    var sl = k.slider(L('বছৰ (ট্ৰিটিয়াম)', 'Years (tritium)'), 0, 50, 1, 0, function (v) { st.yrs = v; drawNuc(); });
    root.appendChild(row(h, [sel.el, sl.el, playButton(k, lp)]));
    root.appendChild(info);
    place(); drawNuc();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 3. laboratory preparation: zinc + acid / alkali */
  A.register('h2-lab', function (root, k) {
    var h = k.h, s = k.s, ZN = 65.38;
    var svg = s('svg', { viewBox: '0 0 380 220', 'class': 'anim-svg', role: 'img', 'aria-label': L("পৰীক্ষাগাৰত হাইড্ৰ'জেন প্ৰস্তুতি", 'Laboratory preparation of hydrogen') });
    root.appendChild(svg);
    /* conical flask */
    svg.appendChild(s('path', { d: 'M70 40 L70 95 L30 195 L150 195 L110 95 L110 40', style: 'fill:none;stroke:var(--text);stroke-width:2' }));
    svg.appendChild(s('path', { d: 'M52 140 L128 140 L150 195 L30 195 Z', style: 'fill:var(--electron);opacity:.18' }));
    var zinc = s('g'); svg.appendChild(zinc);
    var bub = s('g'); svg.appendChild(bub);
    /* delivery tube */
    svg.appendChild(s('path', { d: 'M90 40 L90 22 L265 22 L265 180 L280 180', style: 'fill:none;stroke:var(--muted);stroke-width:3' }));
    /* trough + inverted jar */
    svg.appendChild(s('rect', { x: 215, y: 150, width: 155, height: 55, style: 'fill:var(--electron);opacity:.15' }));
    svg.appendChild(s('path', { d: 'M215 150 L215 205 L370 205 L370 150', style: 'fill:none;stroke:var(--text);stroke-width:2' }));
    var jarWater = s('rect', { x: 282, y: 50, width: 56, height: 140, style: 'fill:var(--electron);opacity:.25' });
    var jarGas = s('rect', { x: 282, y: 50, width: 56, height: 0, style: 'fill:var(--brand-soft)' });
    svg.appendChild(jarWater); svg.appendChild(jarGas);
    svg.appendChild(s('path', { d: 'M280 190 L280 48 L340 48 L340 190', style: 'fill:none;stroke:var(--text);stroke-width:2' }));
    var vLab = txt(s, 310, 42, 12, 'middle', 'fill:var(--text)', '', 700); svg.appendChild(vLab);
    var eqLab = txt(s, 190, 214, 11, 'middle', 'fill:var(--muted)', ''); svg.appendChild(eqLab);
    var gLab = txt(s, 310, 120, 13, 'middle', 'fill:var(--brand)', 'H₂', 700); svg.appendChild(gLab);
    var info = readout(h);
    var RE = [
      { n: L('লঘু HCl', 'Dilute HCl'), eq: 'Zn + 2HCl → ZnCl₂ + H₂', salt: 'ZnCl₂', sas: "জিংক ক্ল'ৰাইড", sen: 'zinc chloride' },
      { n: L('NaOH দ্ৰৱ (ক্ষাৰ)', 'NaOH solution (alkali)'), eq: 'Zn + 2NaOH → Na₂ZnO₂ + H₂', salt: 'Na₂ZnO₂', sas: "ছ'ডিয়াম জিংকেট", sen: 'sodium zincate' }
    ];
    var st = { r: 0, m: 2, p: 0, bubbles: [] };
    var CAP = 10 / ZN * VM * 1.05;   /* jar holds a little more than the gas from 10 g */
    function V() { return st.m / ZN * VM; }
    function drawZinc() {
      clear(zinc);
      var n = Math.max(1, Math.round(st.m * 1.6 * (1 - st.p)));
      for (var i = 0; i < n; i++) zinc.appendChild(s('circle', { cx: 50 + (i * 23) % 80, cy: 188 - Math.floor(i / 4) * 6, r: 4, style: 'fill:var(--neutron)' }));
    }
    function paint() {
      var v = V() * st.p, frac = clamp(v / CAP, 0, 1);
      jarGas.setAttribute('height', 140 * frac);
      jarWater.setAttribute('y', 50 + 140 * frac); jarWater.setAttribute('height', 140 * (1 - frac));
      vLab.textContent = v.toFixed(2) + ' L';
      eqLab.textContent = RE[st.r].eq;
      drawZinc();
      var re = RE[st.r], n = st.m / ZN;
      info.innerHTML = '<b>' + re.eq + '</b><br>' +
        L('জিংক ', 'Zinc ') + st.m + ' g = ' + n.toFixed(4) + ' mol → H₂ ' + n.toFixed(4) + ' mol = <b>' + V().toFixed(2) + ' L</b> ' + L('(STP, 22.4 L mol⁻¹)', '(STP, 22.4 L mol⁻¹)') + '<br>' +
        L('এতিয়ালৈকে সংগ্ৰহ হোৱা: ', 'Collected so far: ') + '<b>' + v.toFixed(2) + ' L</b> (' + Math.round(st.p * 100) + ' %). ' +
        L('আন উৎপাদ: ', 'Other product: ') + re.salt + ' (' + L(re.sas, re.sen) + ').' +
        (st.r === 1 ? L(' জিংক উভধৰ্মী ধাতু, সেয়েহে ক্ষাৰৰ লগতো H₂ দিয়ে।', ' Zinc is amphoteric, so it gives H₂ with an alkali too.') : L(' গেছখিনি পানীৰ নিম্ন অপসাৰণৰে সংগ্ৰহ কৰা হয়, কাৰণ H₂ পানীত প্ৰায় অদ্ৰৱণীয়।', ' The gas is collected over water because H₂ is almost insoluble in water.'));
    }
    var lp = k.loop(root, function (dt) {
      if (st.p < 1) st.p = Math.min(1, st.p + dt * 0.12);
      if (st.p < 1 && Math.random() < dt * 25) st.bubbles.push({ x: 45 + Math.random() * 90, y: 190, v: 30 + Math.random() * 30 });
      st.bubbles.forEach(function (b) { b.y -= b.v * dt; });
      st.bubbles = st.bubbles.filter(function (b) { return b.y > 142; });
      clear(bub);
      st.bubbles.forEach(function (b) { bub.appendChild(s('circle', { cx: b.x, cy: b.y, r: 3, style: 'fill:none;stroke:var(--brand);stroke-width:1.2' })); });
      paint();
      if (st.p >= 1 && !st.bubbles.length) lp.stop();
    });
    function restart() { st.p = 0; st.bubbles = []; paint(); lp.start(); }
    var sel = k.select(L('বিকাৰক', 'Reagent'), opts(RE, function (o) { return o.n; }), '0', function (v) { st.r = +v; st.p = 0; paint(); });
    var sl = k.slider(L('জিংক (g)', 'Zinc (g)'), 0.5, 10, 0.5, 2, function (v) { st.m = v; st.p = 0; paint(); });
    root.appendChild(row(h, [sel.el, sl.el, k.button(L('জিংক দিয়ক', 'Add zinc'), restart), k.button('Reset', function () { lp.stop(); st.p = 0; st.bubbles = []; clear(bub); paint(); })]));
    root.appendChild(info);
    paint();
  });

  /* ================================================================== 4. commercial production */
  A.register('h2-industrial', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 230', 'class': 'anim-svg', role: 'img', 'aria-label': L("ডাইহাইড্ৰ'জেনৰ বাণিজ্যিক উৎপাদন", 'Commercial production of dihydrogen') });
    root.appendChild(svg);
    var P = [
      { n: L('এছিডযুক্ত পানীৰ বিদ্যুৎবিশ্লেষণ', 'Electrolysis of acidified water'), src: 2, inp: [['H₂O', 1]], out: [['H₂', 1], ['O₂', 0.5]], cond: 'Pt, H⁺/OH⁻', eq: '2H₂O(l) → 2H₂(g) + O₂(g)' },
      { n: L('ব্ৰাইনৰ (NaCl) বিদ্যুৎবিশ্লেষণ', 'Electrolysis of brine (NaCl)'), src: 2, inp: [['NaCl', 1], ['H₂O', 1]], out: [['H₂', 0.5], ['Cl₂', 0.5], ['NaOH', 1]], cond: L('বিদ্যুৎ', 'electricity'), eq: '2NaCl + 2H₂O → Cl₂ + H₂ + 2NaOH' },
      { n: L('ষ্টীম + মিথেন (1270 K, Ni)', 'Steam + methane (1270 K, Ni)'), src: 0, inp: [['CH₄', 1], ['H₂O', 1]], out: [['CO', 1], ['H₂', 3]], cond: '1270 K, Ni', eq: 'CH₄(g) + H₂O(g) → CO(g) + 3H₂(g)', shift: true },
      { n: L('কয়লাৰ গেছীয়কৰণ (1270 K)', 'Coal gasification (1270 K)'), src: 1, inp: [['C', 1], ['H₂O', 1]], out: [['CO', 1], ['H₂', 1]], cond: '1270 K', eq: 'C(s) + H₂O(g) → CO(g) + H₂(g)', shift: true },
      { n: L('ৱাটাৰ গেছ সৰণ (673 K)', 'Water-gas shift (673 K)'), src: -1, inp: [['CO', 1], ['H₂O', 1]], out: [['CO₂', 1], ['H₂', 1]], cond: L('673 K, অনুঘটক', '673 K, catalyst'), eq: 'CO(g) + H₂O(g) → CO₂(g) + H₂(g)' }
    ];
    var st = { i: 2, n: 1, shift: false, t: 0 };
    var g = s('g'); svg.appendChild(g);
    var dots = s('g'); svg.appendChild(dots);
    var info = readout(h);
    var SRC = [[L("পেট্ৰ'কেমিকেল", 'Petrochemicals'), 77, 'var(--brand)'], [L('কয়লা', 'Coal'), 18, 'var(--neutron)'], [L('বিদ্যুৎবিশ্লেষণ', 'Electrolysis'), 4, 'var(--electron)'], [L('অন্যান্য', 'Others'), 1, 'var(--alpha)']];
    function flows() {
      var p = P[st.i], out = p.out.map(function (o) { return o.slice(); }), inp = p.inp.map(function (o) { return o.slice(); });
      if (p.shift && st.shift) {   /* CO + H2O -> CO2 + H2 on all the CO */
        out = out.filter(function (o) { return o[0] !== 'CO'; });
        out.push(['CO₂', 1]);
        out.forEach(function (o) { if (o[0] === 'H₂') o[1] += 1; });
        inp.forEach(function (o) { if (o[0] === 'H₂O') o[1] += 1; });
      }
      return { inp: inp, out: out };
    }
    function num(x) { x = x * st.n; return (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(1)); }
    function draw() {
      clear(g);
      var p = P[st.i], f = flows();
      g.appendChild(s('rect', { x: 92, y: 60, width: 70, height: 80, rx: 10, style: 'fill:var(--surface-2);stroke:var(--brand);stroke-width:2' }));
      g.appendChild(txt(s, 127, 96, 10, 'middle', 'fill:var(--muted)', p.cond));
      g.appendChild(txt(s, 127, 112, 10, 'middle', 'fill:var(--muted)', L('বিক্ৰিয়ক', 'reactor')));
      f.inp.forEach(function (o, j) {
        var y = 78 + j * 26;
        g.appendChild(txt(s, 8, y + 4, 12, 'start', 'fill:var(--text)', num(o[1]) + ' ' + o[0], 700));
        g.appendChild(s('path', { d: 'M62 ' + y + ' L90 ' + y, style: 'stroke:var(--muted);stroke-width:2' }));
      });
      f.out.forEach(function (o, j) {
        var y = 70 + j * 26, isH = o[0] === 'H₂';
        g.appendChild(s('path', { d: 'M164 ' + y + ' L184 ' + y, style: 'stroke:var(--muted);stroke-width:2' }));
        g.appendChild(txt(s, 188, y + 4, 12, 'start', isH ? 'fill:var(--brand)' : 'fill:var(--text)', num(o[1]) + ' ' + o[0], 700));
      });
      g.appendChild(txt(s, 8, 30, 11, 'start', 'fill:var(--muted)', L('প্ৰতি ', 'mol fed: ') + st.n + L(' mol যোগান', '')));
      /* pie of world sources */
      var cx = 318, cy = 82, r = 44, a0 = -Math.PI / 2;
      SRC.forEach(function (sr, j) {
        var a1 = a0 + sr[1] / 100 * 2 * Math.PI, big = sr[1] > 50 ? 1 : 0, on = P[st.i].src === j;
        var d = 'M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)).toFixed(1) + ' ' + (cy + r * Math.sin(a0)).toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) + ' Z';
        g.appendChild(s('path', { d: d, style: 'fill:' + sr[2] + ';stroke:var(--surface);stroke-width:' + (on ? 3 : 1) + ';opacity:' + (P[st.i].src < 0 || on ? 1 : 0.35) }));
        g.appendChild(s('rect', { x: 240, y: 140 + j * 18, width: 10, height: 10, style: 'fill:' + sr[2] }));
        g.appendChild(txt(s, 254, 149 + j * 18, 11, 'start', on ? 'fill:var(--text);font-weight:700' : 'fill:var(--text)', sr[0] + ' ' + sr[1] + '%'));
        a0 = a1;
      });
      g.appendChild(txt(s, 318, 22, 10, 'middle', 'fill:var(--muted)', L("H₂ ৰ উৎস (শতকৰা)", 'Sources of H₂ (%)')));
      g.appendChild(txt(s, 8, 214, 11, 'start', 'fill:var(--text)', p.eq + (p.shift && st.shift ? ' ; CO + H₂O → CO₂ + H₂' : '')));
      var h2 = 0, co = 0;
      f.out.forEach(function (o) { if (o[0] === 'H₂') h2 = o[1] * st.n; if (o[0] === 'CO') co = o[1] * st.n; });
      var msg = '<b>' + p.eq + '</b><br>' + L("উৎপন্ন H₂: ", 'H₂ produced: ') + '<b>' + num(h2 / st.n) + ' mol</b> = ' + (h2 * VM).toFixed(1) + ' L (STP)';
      if (co > 0) msg += '<br>' + L("CO আৰু H₂ ৰ মিশ্ৰণটো ৱাটাৰ গেছ বা ছিনগেছ (সাংশ্লেষিক গেছ); ইয়াৰ পৰা মিথানল আৰু বহুতো হাইড্ৰ'কাৰ্বন সংশ্লেষণ কৰা হয়। H₂ : CO = ", 'The CO + H₂ mixture is water gas or syngas (synthesis gas), used to make methanol and many hydrocarbons. H₂ : CO = ') + (h2 / co).toFixed(0) + ' : 1';
      if (p.shift && st.shift) msg += '<br>' + L("CO ক ৱাটাৰ গেছ সৰণ বিক্ৰিয়াৰে (673 K, আইৰন ক্ৰ'মেট অনুঘটক) আৰু H₂ লৈ পৰিৱৰ্তন কৰা হ'ল; CO₂ ছ'ডিয়াম আৰ্ছেনাইট দ্ৰৱেৰে আঁতৰোৱা হয়।", 'The CO was converted to more H₂ by the water-gas shift reaction (673 K, iron chromate catalyst); the CO₂ is removed by scrubbing with sodium arsenite solution.');
      if (st.i === 0) msg += '<br>' + L('H₂ আৰু O₂ ৰ আয়তন 2 : 1। গৰম Ba(OH)₂ দ্ৰৱ নিকেল বিদ্যুৎদ্বাৰেৰে বিশ্লেষণ কৰিলে > 99.95% বিশুদ্ধ H₂ পোৱা যায়।', 'H₂ and O₂ come out in a 2 : 1 volume ratio. Electrolysing warm Ba(OH)₂ solution between nickel electrodes gives > 99.95% pure H₂.');
      if (st.i === 1) msg += '<br>' + L("H₂ ইয়াত উপজাত দ্ৰব্য: এন'ডত Cl₂, কেথ'ডত H₂ আৰু দ্ৰৱত NaOH।", 'Here H₂ is a by-product: Cl₂ at the anode, H₂ at the cathode, NaOH left in solution.');
      msg += '<br>' + L('আজিকালি প্ৰায় 77% ঔদ্যোগিক H₂ পেট্ৰ\'কেমিকেলৰ পৰা, 18% কয়লাৰ পৰা, 4% জলীয় দ্ৰৱৰ বিদ্যুৎবিশ্লেষণৰ পৰা আৰু 1% অন্যান্য উৎসৰ পৰা আহে।', 'Today about 77% of industrial H₂ comes from petrochemicals, 18% from coal, 4% from electrolysis of aqueous solutions and 1% from other sources.');
      info.innerHTML = msg;
    }
    var lp = k.loop(root, function (dt) {
      st.t = (st.t + dt * 0.6) % 1;
      clear(dots);
      for (var j = 0; j < 3; j++) {
        var u = (st.t + j / 3) % 1;
        dots.appendChild(s('circle', { cx: 62 + u * 28, cy: 78, r: 2.5, style: 'fill:var(--muted)' }));
        dots.appendChild(s('circle', { cx: 164 + u * 20, cy: 70, r: 2.5, style: 'fill:var(--brand)' }));
      }
    });
    var shiftBtn = k.button(L('CO সৰণ: বন্ধ', 'Shift the CO: off'), function () {
      st.shift = !st.shift; shiftBtn.textContent = st.shift ? L('CO সৰণ: চালু', 'Shift the CO: on') : L('CO সৰণ: বন্ধ', 'Shift the CO: off'); draw();
    });
    var sel = k.select('Process', opts(P, function (o) { return o.n; }), '2', function (v) { st.i = +v; shiftBtn.disabled = !P[st.i].shift; draw(); });
    var sl = k.slider(L('যোগান (mol)', 'Feed (mol)'), 1, 10, 1, 1, function (v) { st.n = v; draw(); });
    root.appendChild(row(h, [sel.el, sl.el, shiftBtn, playButton(k, lp)]));
    root.appendChild(info);
    draw();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 5. H2 ⇌ 2H with temperature */
  A.register('h2-dissociate', function (root, k) {
    var h = k.h, W = 380, HT = 200;
    var cv = h('canvas', { 'class': 'anim-canvas', role: 'img', 'aria-label': L("উষ্ণতাৰ লগত H₂ ৰ পাৰমাণৱিক হাইড্ৰ'জেনলৈ বিয়োজন", 'Dissociation of H₂ into atoms with temperature') });
    root.appendChild(cv);
    var ctx = k.hiDpiCanvas(cv, W, HT);
    /* book: 0.081 % at 2000 K and 95.5 % at 5000 K (1 bar). Kp = 4a²/(1-a²); fit ln Kp = a - b/T through both points */
    function kp(a) { return 4 * a * a / (1 - a * a); }
    var K1 = kp(0.00081), K2 = kp(0.955), B = Math.log(K2 / K1) / (1 / 2000 - 1 / 5000), Aa = Math.log(K1) + B / 2000;
    function alpha(T) { var K = Math.exp(Aa - B / T); return Math.sqrt(K / (4 + K)); }
    var NM = 24, st = { T: 2000, parts: [] };
    var info = readout(h);
    function build() {
      var a = alpha(st.T), d = Math.round(a * NM), sp = Math.sqrt(st.T) * 1.2, i;
      st.parts = [];
      for (i = 0; i < NM - d; i++) st.parts.push({ m: true, x: 20 + Math.random() * (W - 40), y: 20 + Math.random() * (HT - 40), a: Math.random() * 6.28 });
      for (i = 0; i < 2 * d; i++) st.parts.push({ m: false, x: 20 + Math.random() * (W - 40), y: 20 + Math.random() * (HT - 40) });
      st.parts.forEach(function (p) { var th = Math.random() * 6.28; p.vx = Math.cos(th) * sp; p.vy = Math.sin(th) * sp; p.w = (Math.random() - 0.5) * 4; });
      text(a, d);
    }
    function text(a, d) {
      var pct = a * 100, ps = pct < 0.01 ? pct.toExponential(1) : pct < 10 ? pct.toFixed(3) : pct.toFixed(1);
      info.innerHTML = 'T = <b>' + st.T + ' K</b> · ' + L('বিয়োজনৰ মাত্ৰা ', 'degree of dissociation ') + '<b>' + ps + ' %</b>' +
        L(' (ছবিত ' + NM + 'টা অণুৰ ভিতৰত ' + d + 'টা ভাঙিছে)', ' (' + d + ' of the ' + NM + ' molecules in the picture have split)') + '<br>' +
        L("H–H বান্ধনি বিয়োজন এনথালপি 435.88 kJ mol⁻¹ — এটা মৌলৰ দুটা পৰমাণুৰ মাজৰ একবান্ধনিৰ ভিতৰত আটাইতকৈ বেছি। সেয়েহে সাধাৰণ উষ্ণতাত H₂ তুলনামূলকভাৱে নিষ্ক্ৰিয়।", 'The H–H bond dissociation enthalpy is 435.88 kJ mol⁻¹, the highest for a single bond between two atoms of any element, so H₂ is fairly unreactive at ordinary temperatures.') + '<br>' +
        L('কিতাপৰ মান: 2000 K ত 0.081%, 5000 K ত 95.5%। বক্ৰটো এই দুটা মানৰ মাজেৰে টনা (1 bar)।', "Book values: 0.081% at 2000 K and 95.5% at 5000 K. The curve is drawn through these two values (1 bar).");
    }
    function draw() {
      ctx.fillStyle = k.cssVar('--canvas'); ctx.fillRect(0, 0, W, HT);
      var cH = k.cssVar('--electron'), cA = k.cssVar('--alpha');
      st.parts.forEach(function (p) {
        if (p.m) {
          var dx = Math.cos(p.a) * 6, dy = Math.sin(p.a) * 6;
          ctx.fillStyle = cH;
          ctx.beginPath(); ctx.arc(p.x - dx, p.y - dy, 6, 0, 6.29); ctx.fill();
          ctx.beginPath(); ctx.arc(p.x + dx, p.y + dy, 6, 0, 6.29); ctx.fill();
        } else {
          ctx.fillStyle = cA; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, 6.29); ctx.fill();
        }
      });
      ctx.fillStyle = k.cssVar('--text'); ctx.font = '12px system-ui';
      ctx.fillText('H₂', 10, 16); ctx.fillStyle = cA; ctx.fillText('H', 40, 16);
    }
    var lp = k.loop(root, function (dt) {
      st.parts.forEach(function (p) {
        p.x += p.vx * dt; p.y += p.vy * dt; if (p.m) p.a += p.w * dt;
        if (p.x < 10 || p.x > W - 10) { p.vx = -p.vx; p.x = clamp(p.x, 10, W - 10); }
        if (p.y < 22 || p.y > HT - 10) { p.vy = -p.vy; p.y = clamp(p.y, 22, HT - 10); }
      });
      draw();
    });
    var sl = k.slider('Temperature (K)', 1000, 6000, 100, 2000, function (v) { st.T = v; build(); draw(); });
    root.appendChild(row(h, [sl.el, playButton(k, lp)]));
    root.appendChild(info);
    build(); draw();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 6. hydride sorter */
  A.register('hydride-sort', function (root, k) {
    var h = k.h, s = k.s;
    var TYPES = [
      { b: L('আয়নীয়', 'Ionic (saline)'), as: 'আয়নীয় বা লৱণসদৃশ', en: 'ionic (saline)' },
      { b: L('e⁻-ঘাটি', 'e⁻-deficient'), as: 'ইলেকট্ৰন-ঘাটি সহযোজী', en: 'electron-deficient covalent' },
      { b: L('e⁻-সম্যক', 'e⁻-precise'), as: 'ইলেকট্ৰন-সম্যক সহযোজী', en: 'electron-precise covalent' },
      { b: L('e⁻-সমৃদ্ধ', 'e⁻-rich'), as: 'ইলেকট্ৰন-সমৃদ্ধ সহযোজী', en: 'electron-rich covalent' },
      { b: L('ধাতৱ', 'Metallic (interstitial)'), as: 'ধাতৱ বা অনাষ্টয়কিঅ\'মিতীয়', en: 'metallic (non-stoichiometric)' }
    ];
    var WHY = [
      L('s-গোষ্ঠীৰ তীব্ৰ বিদ্যুৎধনাত্মক ধাতুৱে H ক ইলেকট্ৰন দি H⁻ বনায়। ক্ৰিষ্টেলীয়, অনুদ্বায়ী; গলিত অৱস্থাত বিদ্যুৎ পৰিবাহী (এন\'ডত H₂ মুক্ত হয়)।', 'A strongly electropositive s-block metal gives an electron to H, forming H⁻. Crystalline and non-volatile; conducts when molten (H₂ is set free at the anode).'),
      L('কেন্দ্ৰীয় পৰমাণুৰ লুইছ গঠনৰ বাবে প্ৰয়োজনতকৈ কম ইলেকট্ৰন থাকে (বৰ্গ 13)। লুইছ এছিডৰ দৰে ইলেকট্ৰন গ্ৰহণ কৰে।', 'The central atom has fewer electrons than a Lewis structure needs (group 13). Acts as a Lewis acid (electron acceptor).'),
      L('লুইছ গঠনৰ বাবে ঠিক প্ৰয়োজনীয় সংখ্যক ইলেকট্ৰন থাকে (বৰ্গ 14); আকৃতি চতুৰ্ফলকীয়।', 'Exactly the electrons a Lewis structure needs (group 14); tetrahedral shape.'),
      L('কেন্দ্ৰীয় পৰমাণুত একাকী যুগ্ম থাকে (বৰ্গ 15–17); লুইছ ক্ষাৰকৰ দৰে ইলেকট্ৰন দান কৰে। N, O, F ৰ ক্ষেত্ৰত অণুবোৰৰ মাজত হাইড্ৰ\'জেন বান্ধনি হয়।', 'The central atom carries lone pairs (groups 15–17); acts as a Lewis base (electron donor). With N, O and F the molecules are hydrogen-bonded.'),
      L('d- আৰু f-গোষ্ঠীৰ ধাতু; H আৰু ধাতুৰ অনুপাত পূৰ্ণ সংখ্যাৰ নহয়। তাপ আৰু বিদ্যুৎ পৰিবাহী (মূল ধাতুতকৈ কম)।', 'd- and f-block metals; the H : metal ratio is not a whole number. They conduct heat and electricity (less than the parent metal).')
    ];
    var ITEMS = [
      { f: 'NaH', t: 0, blk: 0 }, { f: 'B₂H₆', t: 1, blk: 2 }, { f: 'CH₄', t: 2, blk: 2 }, { f: 'NH₃', t: 3, blk: 2 },
      { f: 'LaH₂.₈₇', t: 4, blk: 1 }, { f: 'CaH₂', t: 0, blk: 0 }, { f: 'H₂O', t: 3, blk: 2 }, { f: 'SiH₄', t: 2, blk: 2 },
      { f: 'PdH₀.₆–₀.₈', t: 4, blk: 1 }, { f: 'HF', t: 3, blk: 2 }, { f: 'LiH', t: 0, blk: 0 }, { f: 'TiH₁.₅–₁.₈', t: 4, blk: 1 }, { f: 'GeH₄', t: 2, blk: 2 }
    ];
    var st = { i: 0, ans: -1, right: 0, tried: 0 };
    var svg = s('svg', { viewBox: '0 0 380 170', 'class': 'anim-svg', role: 'img', 'aria-label': L('হাইড্ৰাইডৰ শ্ৰেণী বিভাজন', 'Sorting hydrides') });
    root.appendChild(svg);
    var g = s('g'); svg.appendChild(g);
    var info = readout(h);
    var BLK = [{ x: 30, w: 50, n: 's' }, { x: 90, w: 150, n: 'd / f' }, { x: 250, w: 100, n: 'p' }];
    function draw() {
      clear(g);
      var it = ITEMS[st.i];
      g.appendChild(txt(s, 190, 50, 30, 'middle', 'fill:var(--text)', it.f, 700));
      g.appendChild(txt(s, 190, 76, 11, 'middle', 'fill:var(--muted)', (st.i + 1) + ' / ' + ITEMS.length));
      BLK.forEach(function (b, j) {
        var on = it.blk === j;
        g.appendChild(s('rect', { x: b.x, y: 96, width: b.w, height: 46, rx: 6, style: 'fill:' + (on ? 'var(--brand-soft)' : 'var(--surface)') + ';stroke:' + (on ? 'var(--brand)' : 'var(--border)') + ';stroke-width:' + (on ? 2 : 1) }));
        g.appendChild(txt(s, b.x + b.w / 2, 124, 13, 'middle', on ? 'fill:var(--brand)' : 'fill:var(--muted)', b.n, 700));
      });
      g.appendChild(txt(s, 190, 162, 10, 'middle', 'fill:var(--muted)', L('পৰ্যাবৃত্ত তালিকাৰ খণ্ড', 'Block of the periodic table')));
      var msg;
      if (st.ans < 0) msg = L('এই হাইড্ৰাইডটো কোন শ্ৰেণীৰ? তলৰ এটা বুটাম টিপক।', 'Which type is this hydride? Press one of the buttons below.');
      else {
        var ok = st.ans === it.t, T = TYPES[it.t];
        msg = (ok ? '<b style="color:var(--ok)">' + L('শুদ্ধ!', 'Correct!') + '</b> ' : '<b style="color:var(--bad)">' + L('নহয়।', 'Not quite.') + '</b> ') +
          it.f + L(' — ', ' is ') + '<b>' + L(T.as, T.en) + '</b>' + L(' হাইড্ৰাইড। ', ' hydride. ') + WHY[it.t];
      }
      info.innerHTML = msg + '<br>' + L('নম্বৰ: ', 'Score: ') + st.right + ' / ' + st.tried;
    }
    var btns = TYPES.map(function (T, j) {
      return k.button(T.b, function () { if (st.ans < 0) { st.tried++; if (j === ITEMS[st.i].t) st.right++; } st.ans = j; draw(); });
    });
    root.appendChild(row(h, btns));
    root.appendChild(row(h, [k.button('Next', function () { st.i = (st.i + 1) % ITEMS.length; st.ans = -1; draw(); })]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 7. water molecule, liquid water and ice */
  A.register('water-ice', function (root, k) {
    var h = k.h, s = k.s, W = 380, HT = 240;
    var svg = s('svg', { viewBox: '0 0 380 240', 'class': 'anim-svg', role: 'img', 'aria-label': L('পানী আৰু বৰফৰ গঠন', 'Structure of water and ice') });
    root.appendChild(svg);
    var g = s('g'); svg.appendChild(g);
    var info = readout(h);
    var VIEWS = [{ n: L('এটা অণু', 'One molecule') }, { n: L('জুলীয়া পানী', 'Liquid water') }, { n: L('বৰফ (2-D নক্সা)', 'Ice (2-D sketch)') }];
    var st = { v: 0, mols: [], t: 0 };
    var HALF = 104.5 / 2 * Math.PI / 180;
    function mol(x, y, a, sc, hb) {   /* a: direction of the H-H bisector */
      var r = 15 * sc, out = [];
      [a - HALF, a + HALF].forEach(function (b) { out.push([x + r * Math.cos(b), y + r * Math.sin(b)]); });
      out.forEach(function (p) {
        g.appendChild(s('line', { x1: x, y1: y, x2: p[0], y2: p[1], style: 'stroke:var(--muted);stroke-width:' + 2 * sc }));
      });
      g.appendChild(s('circle', { cx: x, cy: y, r: 8 * sc, style: 'fill:var(--neg)' }));
      out.forEach(function (p) { g.appendChild(s('circle', { cx: p[0], cy: p[1], r: 4.5 * sc, style: 'fill:var(--surface);stroke:var(--text);stroke-width:1' })); });
      return out;
    }
    function buildLiquid() {
      st.mols = [];
      for (var i = 0; i < 16; i++) st.mols.push({ x: 30 + Math.random() * (W - 60), y: 30 + Math.random() * (HT - 60), a: Math.random() * 6.28, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, w: (Math.random() - 0.5) * 2 });
    }
    function drawMolecule() {
      var x = 190, y = 95, r = 95;
      var p1 = [x + r * Math.cos(Math.PI / 2 + HALF), y + r * Math.sin(Math.PI / 2 + HALF)], p2 = [x + r * Math.cos(Math.PI / 2 - HALF), y + r * Math.sin(Math.PI / 2 - HALF)];
      [p1, p2].forEach(function (p) { g.appendChild(s('line', { x1: x, y1: y, x2: p[0], y2: p[1], style: 'stroke:var(--muted);stroke-width:4' })); });
      g.appendChild(s('path', { d: 'M' + (x + 35 * Math.cos(Math.PI / 2 + HALF)) + ' ' + (y + 35 * Math.sin(Math.PI / 2 + HALF)) + ' A35 35 0 0 0 ' + (x + 35 * Math.cos(Math.PI / 2 - HALF)) + ' ' + (y + 35 * Math.sin(Math.PI / 2 - HALF)), style: 'fill:none;stroke:var(--accent);stroke-width:1.5' }));
      g.appendChild(txt(s, x, y + 52, 12, 'middle', 'fill:var(--accent)', '104.5°', 700));
      g.appendChild(s('circle', { cx: x, cy: y, r: 24, style: 'fill:var(--neg)' }));
      g.appendChild(txt(s, x, y + 6, 16, 'middle', 'fill:#fff', 'O', 700));
      [p1, p2].forEach(function (p) {
        g.appendChild(s('circle', { cx: p[0], cy: p[1], r: 14, style: 'fill:var(--surface);stroke:var(--text);stroke-width:1.5' }));
        g.appendChild(txt(s, p[0], p[1] + 5, 13, 'middle', 'fill:var(--text)', 'H', 700));
      });
      g.appendChild(txt(s, x, y - 32, 13, 'middle', 'fill:var(--neg)', '2δ⁻', 700));
      g.appendChild(txt(s, p1[0] - 22, p1[1] - 10, 13, 'middle', 'fill:var(--pos)', 'δ⁺', 700));
      g.appendChild(txt(s, p2[0] + 22, p2[1] - 10, 13, 'middle', 'fill:var(--pos)', 'δ⁺', 700));
      g.appendChild(txt(s, (x + p2[0]) / 2 + 30, (y + p2[1]) / 2, 12, 'start', 'fill:var(--text)', '95.7 pm'));
      g.appendChild(s('path', { d: 'M' + x + ' ' + (y + 120) + ' L' + x + ' ' + (y + 70), style: 'stroke:var(--brand);stroke-width:2.5' }));
      g.appendChild(s('path', { d: 'M' + (x - 6) + ' ' + (y + 80) + ' L' + x + ' ' + (y + 70) + ' L' + (x + 6) + ' ' + (y + 80), style: 'fill:none;stroke:var(--brand);stroke-width:2.5' }));
      g.appendChild(txt(s, x + 10, y + 120, 11, 'start', 'fill:var(--brand)', L('দ্বিমেৰু ভ্ৰামক', 'dipole moment')));
    }
    function drawLiquid() {
      var Hs = st.mols.map(function (m) { return mol(m.x, m.y, m.a, 1, true); }), nb = 0;
      st.mols.forEach(function (m, i) {
        Hs.forEach(function (hs, j) {
          if (i === j) return;
          hs.forEach(function (p) {
            var d = Math.hypot(p[0] - m.x, p[1] - m.y);
            if (d < 34) { nb++; g.insertBefore(s('line', { x1: p[0], y1: p[1], x2: m.x, y2: m.y, style: 'stroke:var(--brand);stroke-width:1.5;stroke-dasharray:3 3' }), g.firstChild); }
          });
        });
      });
      return nb;
    }
    function drawIce() {
      var R = 30, pts = {}, edges = [], i, j;
      for (var r = 0; r < 6; r++) for (var c = 0; c < 8; c++) {
        var cx = 20 + c * R * 1.732 + (r % 2) * R * 0.866, cy = 18 + r * R * 1.5, vs = [];
        for (i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; vs.push([Math.round(cx + R * Math.cos(a)), Math.round(cy + R * Math.sin(a))]); }
        for (i = 0; i < 6; i++) {
          var p = vs[i], q = vs[(i + 1) % 6], kp = p.join(','), kq = q.join(',');
          pts[kp] = p; pts[kq] = q;
          var key = kp < kq ? kp + '|' + kq : kq + '|' + kp;
          if (edges.indexOf(key) < 0) edges.push(key);
        }
      }
      var jig = Math.sin(st.t * 6) * 0.8;
      edges.forEach(function (e, n) {
        var ab = e.split('|').map(function (z) { return z.split(',').map(Number); });
        if (n % 2) ab.reverse();
        var a = ab[0], b = ab[1], hx = a[0] + (b[0] - a[0]) * 0.34, hy = a[1] + (b[1] - a[1]) * 0.34;
        if (a[0] < -10 || a[0] > W + 10 || b[0] < -10 || b[0] > W + 10 || a[1] > HT + 10 || b[1] > HT + 10) return;
        g.appendChild(s('line', { x1: a[0], y1: a[1], x2: hx, y2: hy, style: 'stroke:var(--muted);stroke-width:2' }));
        g.appendChild(s('line', { x1: hx, y1: hy, x2: b[0], y2: b[1], style: 'stroke:var(--brand);stroke-width:1.5;stroke-dasharray:3 3' }));
        g.appendChild(s('circle', { cx: hx + jig, cy: hy, r: 3.5, style: 'fill:var(--surface);stroke:var(--text);stroke-width:1' }));
      });
      Object.keys(pts).forEach(function (kk) {
        var p = pts[kk];
        if (p[0] < -10 || p[0] > W + 10 || p[1] > HT + 10) return;
        g.appendChild(s('circle', { cx: p[0] + jig, cy: p[1], r: 6, style: 'fill:var(--neg)' }));
      });
      g.appendChild(s('rect', { x: 128, y: 104, width: 124, height: 20, rx: 5, style: 'fill:var(--surface);opacity:.9' }));
      g.appendChild(txt(s, 190, 118, 12, 'middle', 'fill:var(--text)', 'O···O = 276 pm', 700));
    }
    function text(nb) {
      var m;
      if (st.v === 0) m = L('গেছীয় অৱস্থাত পানীৰ অণু কৌণিক: H–O–H কোণ 104.5°, O–H বান্ধনি দৈৰ্ঘ্য 95.7 pm। অক্সিজেন বেছি বিদ্যুৎঋণাত্মক, সেয়েহে O ত 2δ⁻ আৰু প্ৰতিটো H ত δ⁺ — অণুটো অত্যন্ত ধ্ৰুৱীয়।', 'In the gas phase the water molecule is bent: H–O–H angle 104.5°, O–H bond length 95.7 pm. Oxygen is more electronegative, so O carries 2δ⁻ and each H δ⁺: the molecule is highly polar.');
      else if (st.v === 1) m = L('জুলীয়া পানীত অণুবোৰ হাইড্ৰ\'জেন বান্ধনিৰে (- - -) লগ লাগি থাকে; এই বান্ধনি অনবৰতে ভাঙে আৰু গঢ় লয়। এতিয়া দেখুওৱা বান্ধনি: ', 'In liquid water the molecules are held together by hydrogen bonds (- - -), which keep breaking and re-forming. Hydrogen bonds shown now: ') + '<b>' + nb + '</b>. ' + L('এই বান্ধনিৰ বাবেই H₂S আৰু H₂Se তকৈ পানীৰ গলনাংক, উতলাংক আৰু বাষ্পীভৱন এনথালপি বেছি।', 'Because of them water has a higher melting point, boiling point and enthalpy of vaporisation than H₂S and H₂Se.');
      else m = L('বৰফত প্ৰতিটো O পৰমাণুক আন চাৰিটা O পৰমাণুৱে চতুৰ্ফলকীয়ভাৱে আগুৰি থাকে (O···O = 276 pm); বায়ুমণ্ডলীয় চাপত ক্ৰিষ্টেল ষড়ভুজীয়। এই খোলা গঠনত ডাঙৰ ছিদ্ৰ থাকে, সেয়েহে বৰফৰ ঘনত্ব পানীতকৈ কম আৰু বৰফ পানীত ওপঙে। (ছবিখন 2-D নক্সা।)', 'In ice each O atom is surrounded tetrahedrally by four other O atoms (O···O = 276 pm); at atmospheric pressure the crystal is hexagonal. This open structure has large holes, so ice is less dense than water and floats. (The picture is a 2-D sketch.)');
      info.innerHTML = m;
    }
    var lastNb = -1;
    function paint() {
      clear(g);
      var nb = 0;
      if (st.v === 0) drawMolecule(); else if (st.v === 1) nb = drawLiquid(); else drawIce();
      if (st.v !== 1 || nb !== lastNb) { lastNb = nb; text(nb); }
    }
    var lp = k.loop(root, function (dt) {
      st.t += dt;
      if (st.v === 1) st.mols.forEach(function (m) {
        m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt;
        if (m.x < 20 || m.x > W - 20) m.vx = -m.vx;
        if (m.y < 20 || m.y > HT - 20) m.vy = -m.vy;
      });
      if (st.v !== 0) paint();
    });
    var sel = k.select('View', opts(VIEWS, function (o) { return o.n; }), '0', function (v) { st.v = +v; if (st.v === 1) buildLiquid(); lastNb = -1; paint(); });
    root.appendChild(row(h, [sel.el, playButton(k, lp)]));
    root.appendChild(info);
    paint();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 8. hard water and its softening */
  A.register('hard-water', function (root, k) {
    var h = k.h, s = k.s, W = 380, HT = 230;
    var svg = s('svg', { viewBox: '0 0 380 230', 'class': 'anim-svg', role: 'img', 'aria-label': L('কঠিন পানী আৰু ইয়াৰ কোমলকৰণ', 'Hard water and its softening') });
    root.appendChild(svg);
    svg.appendChild(s('path', { d: 'M60 30 L60 200 Q60 215 75 215 L305 215 Q320 215 320 200 L320 30', style: 'fill:none;stroke:var(--text);stroke-width:2' }));
    svg.appendChild(s('rect', { x: 62, y: 60, width: 256, height: 153, style: 'fill:var(--electron);opacity:.10' }));
    var ions = s('g'), top = s('g'); svg.appendChild(ions); svg.appendChild(top);
    var info = readout(h);
    var SAMPLES = [
      { n: L('অস্থায়ী কঠিনতা', 'Temporary hardness'), c: { Ca: 3, Mg: 2, HCO3: 10, Cl: 0, SO4: 0 } },
      { n: L('স্থায়ী কঠিনতা', 'Permanent hardness'), c: { Ca: 3, Mg: 2, HCO3: 0, Cl: 6, SO4: 2 } },
      { n: L('দুয়ো প্ৰকাৰ', 'Both kinds'), c: { Ca: 3, Mg: 2, HCO3: 4, Cl: 4, SO4: 1 } }
    ];
    var ION = {
      Ca: ['Ca²⁺', 'var(--alpha)'], Mg: ['Mg²⁺', 'var(--proton)'], Na: ['Na⁺', 'var(--electron)'], H: ['H⁺', 'var(--ok)'],
      HCO3: ['HCO₃⁻', 'var(--neutron)'], Cl: ['Cl⁻', 'var(--ok)'], SO4: ['SO₄²⁻', 'var(--accent)'], CaSeq: ['[Na₂CaP₆O₁₈]²⁻', 'var(--muted)'], MgSeq: ['[Na₂MgP₆O₁₈]²⁻', 'var(--muted)']
    };
    var st, smp = 0, last = '', layout = [];
    function reset() {
      var c = SAMPLES[smp].c;
      st = { Ca: c.Ca, Mg: c.Mg, Na: 0, H: 0, HCO3: c.HCO3, Cl: c.Cl, SO4: c.SO4, CaSeq: 0, MgSeq: 0, ppt: { CaCO3: 0, MgOH2: 0, MgCO3: 0 }, soap: '' };
      last = ''; relayout(); text();
    }
    function relayout() {
      layout = [];
      /* the long complex ions go two to a row at the bottom; the small ions fill a shuffled 5-column grid above them */
      var wide = [], small = [], slots = [], seq = st.CaSeq + st.MgSeq;
      Object.keys(ION).forEach(function (key) {
        var cap = key === 'Na' ? (seq ? 6 : 10) : 10;
        for (var i = 0; i < Math.min(st[key], cap); i++) (/Seq$/.test(key) ? wide : small).push(key);
      });
      wide.forEach(function (key, i) { layout.push({ key: key, x: 130 + (i % 2) * 120, y: 176 - Math.floor(i / 2) * 20, ph: Math.random() * 6.28 }); });
      var rows = 6 - Math.ceil(wide.length / 2);
      for (var r = 0; r < rows; r++) for (var c = 0; c < 5; c++) slots.push([90 + c * 50, 76 + r * 20]);
      small.forEach(function (key) {
        var at = slots.length ? slots.splice(Math.floor(Math.random() * slots.length), 1)[0] : [190, 76];
        layout.push({ key: key, x: at[0], y: at[1], ph: Math.random() * 6.28 });
      });
    }
    function draw(t) {
      clear(ions);
      layout.forEach(function (p) {
        var lab = ION[p.key][0], w = lab.length * 6 + 8, x = p.x + Math.sin(t * 1.3 + p.ph) * 4, y = p.y + Math.cos(t + p.ph) * 3;
        ions.appendChild(s('rect', { x: x - w / 2, y: y - 8, width: w, height: 15, rx: 7, style: 'fill:' + ION[p.key][1] + ';opacity:.9' }));
        ions.appendChild(txt(s, x, y + 3.5, 10, 'middle', 'fill:#fff', lab, 700));
      });
    }
    function drawTop() {
      clear(top);
      var pp = [], P = st.ppt;
      if (P.CaCO3) pp.push(P.CaCO3 + ' CaCO₃↓');
      if (P.MgOH2) pp.push(P.MgOH2 + ' Mg(OH)₂↓');
      if (P.MgCO3) pp.push(P.MgCO3 + ' MgCO₃↓');
      if (pp.length) {
        top.appendChild(s('rect', { x: 64, y: 192, width: 252, height: 20, rx: 4, style: 'fill:var(--neutron);opacity:.55' }));
        top.appendChild(txt(s, 190, 206, 11, 'middle', 'fill:var(--text)', pp.join('   '), 700));
      }
      if (st.soap === 'lather') for (var i = 0; i < 18; i++) top.appendChild(s('circle', { cx: 72 + i * 13.5, cy: 54 + (i % 3) * 4, r: 7, style: 'fill:var(--surface);stroke:var(--electron);stroke-width:1' }));
      if (st.soap === 'scum') {
        top.appendChild(s('rect', { x: 64, y: 50, width: 252, height: 14, rx: 4, style: 'fill:var(--neutron);opacity:.7' }));
        top.appendChild(txt(s, 190, 61, 10, 'middle', 'fill:var(--text)', '(C₁₇H₃₅COO)₂M ↓', 700));
      }
      top.appendChild(txt(s, 190, 22, 12, 'middle', 'fill:var(--text)', (st.Ca + st.Mg) ? L('কঠিন পানী', 'Hard water') : L('কোমল পানী', 'Soft water'), 700));
    }
    function hard() { return st.Ca + st.Mg; }
    function text() {
      var tmp = Math.min(hard(), Math.floor(st.HCO3 / 2)), perm = hard() - tmp, kind;
      if (!hard()) kind = L('কোমল পানী — মুক্ত Ca²⁺ বা Mg²⁺ নাই।', 'Soft water: no free Ca²⁺ or Mg²⁺.');
      else kind = L('কঠিন পানী: অস্থায়ী কঠিনতাৰ বাবে দায়ী আয়ন ', 'Hard water: ions responsible for temporary hardness ') + tmp + L(', স্থায়ী কঠিনতাৰ ', ', for permanent hardness ') + perm + '.';
      var soapTxt = st.soap === 'lather' ? L(' চাবোনে সহজে ফেন দিলে।', ' Soap lathers easily.') : st.soap === 'scum' ? L(' চাবোনে ফেন নিদি চামনি (scum) দিলে: Ca/Mg ষ্টিয়েৰেটৰ অধঃক্ষেপ।', ' Soap gives scum instead of lather: a precipitate of Ca/Mg stearate.') : '';
      info.innerHTML = '<b>' + kind + '</b>' + soapTxt + (last ? '<br>' + last : '');
      drawTop();
    }
    function precipTemp(clark) {
      var eqs = [];
      var nCa = Math.min(st.Ca, Math.floor(st.HCO3 / 2)); st.Ca -= nCa; st.HCO3 -= 2 * nCa;
      var nMg = Math.min(st.Mg, Math.floor(st.HCO3 / 2)); st.Mg -= nMg; st.HCO3 -= 2 * nMg;
      st.ppt.CaCO3 += clark ? 2 * nCa + 2 * nMg : nCa; st.ppt.MgOH2 += nMg;
      return nCa + nMg;
    }
    var TREAT = [
      [L('উতলাওক', 'Boil'), function () {
        var n = precipTemp(false);
        last = 'Ca(HCO₃)₂ → CaCO₃↓ + H₂O + CO₂↑ ; Mg(HCO₃)₂ → Mg(OH)₂↓ + 2CO₂↑<br>' + (n ? L('উতলালে অস্থায়ী কঠিনতা আঁতৰে। Mg(OH)₂ ৰ দ্ৰাব্যতা গুণফল MgCO₃ তকৈ কম, সেয়েহে Mg(OH)₂ হে অধঃক্ষিপ্ত হয়।', 'Boiling removes temporary hardness. Mg(OH)₂ has a lower solubility product than MgCO₃, so Mg(OH)₂ is what precipitates.') : L('উতলালে স্থায়ী কঠিনতা (Cl⁻, SO₄²⁻) আঁতৰ নহয়।', 'Boiling does not remove permanent hardness (Cl⁻, SO₄²⁻ salts).'));
      }],
      [L('ক্লাৰ্ক (চূণপানী)', 'Clark\'s (lime)'), function () {
        var n = precipTemp(true);
        last = 'Ca(HCO₃)₂ + Ca(OH)₂ → 2CaCO₃↓ + 2H₂O ; Mg(HCO₃)₂ + 2Ca(OH)₂ → 2CaCO₃↓ + Mg(OH)₂↓ + 2H₂O<br>' + (n ? L('সঠিক পৰিমাণৰ চূণপানী যোগ কৰি অস্থায়ী কঠিনতা আঁতৰোৱা হ\'ল।', 'The right amount of lime water removed the temporary hardness.') : L('আঁতৰাবলগীয়া বাইকাৰ্বনেট নাই।', 'There is no bicarbonate hardness left to remove.'));
      }],
      [L('কাপোৰ ধোৱা ছোডা', 'Washing soda'), function () {
        var n = st.Ca + st.Mg;
        st.ppt.CaCO3 += st.Ca; st.ppt.MgCO3 += st.Mg; st.Na += 2 * n; st.Ca = 0; st.Mg = 0;
        last = 'MCl₂ + Na₂CO₃ → MCO₃↓ + 2NaCl ; MSO₄ + Na₂CO₃ → MCO₃↓ + Na₂SO₄ (M = Ca, Mg)<br>' + L('ছ\'ডিয়াম কাৰ্বনেটে দ্ৰৱণীয় ক্ল\'ৰাইড আৰু ছালফেটক অদ্ৰৱণীয় কাৰ্বনেট হিচাপে অধঃক্ষিপ্ত কৰে — স্থায়ী কঠিনতা আঁতৰে।', 'Sodium carbonate precipitates the soluble chlorides and sulphates as insoluble carbonates, removing permanent hardness.');
      }],
      [L('কেলগন', 'Calgon'), function () {
        var n = st.Ca + st.Mg;
        st.CaSeq += st.Ca; st.MgSeq += st.Mg; st.Na += 4 * n; st.Ca = 0; st.Mg = 0;
        last = 'Na₆P₆O₁₈ → 2Na⁺ + Na₄P₆O₁₈²⁻ ; M²⁺ + Na₄P₆O₁₈²⁻ → [Na₂MP₆O₁₈]²⁻ + 2Na⁺<br>' + L('কেলগনে (ছ\'ডিয়াম হেক্সামেটাফছফেট) Ca²⁺ আৰু Mg²⁺ ক জটিল এনায়নত দ্ৰৱতে ধৰি ৰাখে; অধঃক্ষেপ নহয়, কিন্তু চাবোনৰ লগত বিক্ৰিয়া নকৰে।', "Calgon (sodium hexametaphosphate) holds Ca²⁺ and Mg²⁺ in a complex anion in solution: no precipitate, but they no longer react with soap.");
      }],
      [L('জিঅ\'লাইট', 'Zeolite'), function () {
        var n = st.Ca + st.Mg;
        st.Na += 2 * n; st.Ca = 0; st.Mg = 0;
        last = '2NaZ(s) + M²⁺(aq) → MZ₂(s) + 2Na⁺(aq) ; ' + L('পুনৰ সঞ্জীৱিত: ', 'regenerated: ') + 'MZ₂ + 2NaCl → 2NaZ + MCl₂<br>' + L('জিঅ\'লাইটে (পাৰমুটিট, NaAlSiO₄) Ca²⁺/Mg²⁺ লৈ তাৰ ঠাইত Na⁺ এৰি দিয়ে।', 'The zeolite (permutit, NaAlSiO₄) takes up Ca²⁺/Mg²⁺ and releases Na⁺ in their place.');
      }],
      [L('ৰেজিন (আয়নমুক্ত)', 'Resins (deionise)'), function () {
        ['Ca', 'Mg', 'Na', 'H', 'HCO3', 'Cl', 'SO4', 'CaSeq', 'MgSeq'].forEach(function (key) { st[key] = 0; });
        last = '2RH(s) + M²⁺ ⇌ MR₂(s) + 2H⁺ ; RNH₃⁺OH⁻ + X⁻ ⇌ RNH₃⁺X⁻ + OH⁻ ; H⁺ + OH⁻ → H₂O<br>' + L('কেটায়ন বিনিময় ৰেজিনে সকলো কেটায়নক H⁺ ৰে আৰু এনায়ন বিনিময় ৰেজিনে সকলো এনায়নক OH⁻ ৰে সলনি কৰে; H⁺ আৰু OH⁻ মিলি পানী হয় — খনিজ লৱণমুক্ত (আয়নমুক্ত) পানী।', 'The cation-exchange resin swaps every cation for H⁺ and the anion-exchange resin every anion for OH⁻; H⁺ and OH⁻ join to give water: demineralised (de-ionised) water.');
      }],
      [L('চাবোন পৰীক্ষা', 'Soap test'), function () {
        st.soap = hard() ? 'scum' : 'lather';
        last = hard() ? '2C₁₇H₃₅COONa + M²⁺ → (C₁₇H₃₅COO)₂M↓ + 2Na⁺' : '';
      }]
    ];
    var t0 = 0;
    var lp = k.loop(root, function (dt, t) { t0 = t; draw(t); });
    var sel = k.select(L('নমুনা', 'Sample'), opts(SAMPLES, function (o) { return o.n; }), '0', function (v) { smp = +v; reset(); draw(t0); });
    root.appendChild(row(h, [sel.el, k.button('Reset', function () { reset(); draw(t0); }), playButton(k, lp)]));
    root.appendChild(row(h, TREAT.map(function (tr) { return k.button(tr[0], function () { if (tr[0] !== L('চাবোন পৰীক্ষা', 'Soap test')) st.soap = ''; tr[1](); relayout(); text(); draw(t0); }); })));
    root.appendChild(info);
    reset(); draw(0);
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 9. H2O2 open-book structure */
  A.register('h2o2-structure', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 220', 'class': 'anim-svg', role: 'img', 'aria-label': L("হাইড্ৰ'জেন পেৰক্সাইডৰ গঠন", 'Structure of hydrogen peroxide') });
    root.appendChild(svg);
    var g = s('g'); svg.appendChild(g);
    var info = readout(h);
    var PH = [
      { n: L('গেছীয় অৱস্থা', 'Gas phase'), oo: 147.5, oh: 95.0, ang: 94.8, dih: 111.5, as: 'গেছীয় অৱস্থা', en: 'gas phase' },
      { n: L('কঠিন (110 K)', 'Solid (110 K)'), oo: 145.8, oh: 98.8, ang: 101.9, dih: 90.2, as: 'কঠিন অৱস্থা (110 K)', en: 'solid (110 K)' }
    ];
    var st = { p: 0, rot: 0.6 };
    var SC = 0.9;   /* px per pm */
    function proj(v) {   /* rotate about the O-O (x) axis by rot, then tilt about the y axis, orthographic */
      var c = Math.cos(st.rot), sn = Math.sin(st.rot), y = v[1] * c - v[2] * sn, z = v[1] * sn + v[2] * c;
      var tc = Math.cos(0.35), ts = Math.sin(0.35), x = v[0] * tc + z * ts, z2 = -v[0] * ts + z * tc;
      return [190 + x * SC, 125 - y * SC, z2];
    }
    function draw() {
      clear(g);
      var P = PH[st.p], th = P.ang * Math.PI / 180, ph = P.dih * Math.PI / 180, L2 = P.oo / 2;
      var O1 = [-L2, 0, 0], O2 = [L2, 0, 0];
      var d1 = [Math.cos(th), Math.sin(th), 0], d2 = [-Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)];
      var H1 = [O1[0] + P.oh * d1[0], O1[1] + P.oh * d1[1], O1[2] + P.oh * d1[2]], H2 = [O2[0] + P.oh * d2[0], O2[1] + P.oh * d2[1], O2[2] + P.oh * d2[2]];
      /* the two "pages" of the open book */
      [[O1, O2, d1, 'var(--electron)'], [O2, O1, d2, 'var(--alpha)']].forEach(function (pg) {
        var a = pg[0], b = pg[1], d = pg[2], len = 120;
        var c1 = [a[0] + d[0] * len, a[1] + d[1] * len, a[2] + d[2] * len], c2 = [b[0] + d[0] * len, b[1] + d[1] * len, b[2] + d[2] * len];
        var pts = [a, b, c2, c1].map(proj).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        g.appendChild(s('polygon', { points: pts, style: 'fill:' + pg[3] + ';opacity:.15;stroke:' + pg[3] + ';stroke-opacity:.5' }));
      });
      var atoms = [[O1, 'O', 'var(--neg)', 12], [O2, 'O', 'var(--neg)', 12], [H1, 'H', 'var(--surface)', 8], [H2, 'H', 'var(--surface)', 8]].map(function (a) { var p = proj(a[0]); return { p: p, l: a[1], c: a[2], r: a[3] }; });
      [[0, 1], [0, 2], [1, 3]].forEach(function (b) {
        g.appendChild(s('line', { x1: atoms[b[0]].p[0], y1: atoms[b[0]].p[1], x2: atoms[b[1]].p[0], y2: atoms[b[1]].p[1], style: 'stroke:var(--muted);stroke-width:4' }));
      });
      atoms.slice().sort(function (a, b) { return a.p[2] - b.p[2]; }).forEach(function (a) {
        g.appendChild(s('circle', { cx: a.p[0], cy: a.p[1], r: a.r, style: 'fill:' + a.c + ';stroke:var(--text);stroke-width:1' }));
        g.appendChild(txt(s, a.p[0], a.p[1] + 4, 11, 'middle', a.l === 'O' ? 'fill:#fff' : 'fill:var(--text)', a.l, 700));
      });
      g.appendChild(txt(s, 10, 20, 12, 'start', 'fill:var(--text)', L(P.as, P.en), 700));
      g.appendChild(txt(s, 10, 38, 11, 'start', 'fill:var(--muted)', L('ডাইহেড্ৰেল কোণ ', 'dihedral angle ') + P.dih + '°'));
      g.appendChild(txt(s, 10, 212, 10, 'start', 'fill:var(--muted)', 'O–O ' + P.oo + ' pm · O–H ' + P.oh + ' pm · ∠O–O–H ' + P.ang + '°'));
      info.innerHTML = '<b>' + L(P.as, P.en) + '</b>: ' + tableHTML([
        [L('O–O বান্ধনি দৈৰ্ঘ্য', 'O–O bond length'), P.oo + ' pm'],
        [L('O–H বান্ধনি দৈৰ্ঘ্য', 'O–H bond length'), P.oh + ' pm'],
        [L('O–O–H বান্ধনি কোণ', 'O–O–H bond angle'), P.ang + '°'],
        [L('ডাইহেড্ৰেল কোণ (দুই পৃষ্ঠাৰ মাজৰ কোণ)', 'Dihedral angle (between the two pages)'), P.dih + '°']
      ]) + L("H₂O₂ ৰ গঠন অসমতলীয় (খোলা কিতাপৰ দৰে): দুয়োটা O–H বান্ধনি দুখন বেলেগ সমতলত থাকে। কঠিন অৱস্থাত হাইড্ৰ'জেন বান্ধনিৰ বাবে ডাইহেড্ৰেল কোণ সৰু (90.2°)।", 'H₂O₂ is non-planar (like an open book): the two O–H bonds lie in different planes. In the solid, hydrogen bonding narrows the dihedral angle to 90.2°.');
    }
    var lp = k.loop(root, function (dt) { st.rot = (st.rot + dt * 0.6) % (2 * Math.PI); sl.input.value = Math.round(st.rot * 180 / Math.PI); sl.out.textContent = sl.input.value; draw(); });
    var sel = k.select(L('অৱস্থা', 'Phase'), opts(PH, function (o) { return o.n; }), '0', function (v) { st.p = +v; draw(); });
    var sl = k.slider(L('ঘূৰণ (°)', 'Turn (°)'), 0, 360, 1, 34, function (v) { st.rot = v * Math.PI / 180; draw(); });
    root.appendChild(row(h, [sel.el, sl.el, playButton(k, lp)]));
    root.appendChild(info);
    draw();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 10. H2O2 as oxidant and reductant */
  A.register('h2o2-redox', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 190', 'class': 'anim-svg', role: 'img', 'aria-label': L("H₂O₂ ৰ জাৰক আৰু বিজাৰক ধৰ্ম", 'H₂O₂ as an oxidising and a reducing agent') });
    root.appendChild(svg);
    var g = s('g'), mk = s('g'); svg.appendChild(g); svg.appendChild(mk);
    var info = readout(h);
    /* to: oxidation state that O of H2O2 ends at (-2 oxidant, 0 reductant, both = disproportionation) */
    var RX = [
      { n: L('এছিড: Fe²⁺ → Fe³⁺', 'Acid: Fe²⁺ → Fe³⁺'), eq: '2Fe²⁺ + 2H⁺ + H₂O₂ → 2Fe³⁺ + 2H₂O', to: [-2], other: 'Fe: +2 → +3', med: 0 },
      { n: L('এছিড: PbS → PbSO₄', 'Acid: PbS → PbSO₄'), eq: 'PbS(s) + 4H₂O₂(aq) → PbSO₄(s) + 4H₂O(l)', to: [-2], other: 'S: −2 → +6', med: 0 },
      { n: L('এছিড: MnO₄⁻ → Mn²⁺', 'Acid: MnO₄⁻ → Mn²⁺'), eq: '2MnO₄⁻ + 6H⁺ + 5H₂O₂ → 2Mn²⁺ + 8H₂O + 5O₂', to: [0], other: 'Mn: +7 → +2', med: 0 },
      { n: L('এছিড: HOCl → Cl⁻', 'Acid: HOCl → Cl⁻'), eq: 'HOCl + H₂O₂ → H₃O⁺ + Cl⁻ + O₂', to: [0], other: 'Cl: +1 → −1', med: 0 },
      { n: L('ক্ষাৰ: Fe²⁺ → Fe³⁺', 'Base: Fe²⁺ → Fe³⁺'), eq: '2Fe²⁺ + H₂O₂ → 2Fe³⁺ + 2OH⁻', to: [-2], other: 'Fe: +2 → +3', med: 1 },
      { n: L('ক্ষাৰ: Mn²⁺ → Mn⁴⁺', 'Base: Mn²⁺ → Mn⁴⁺'), eq: 'Mn²⁺ + H₂O₂ → Mn⁴⁺ + 2OH⁻', to: [-2], other: 'Mn: +2 → +4', med: 1 },
      { n: L('ক্ষাৰ: I₂ → I⁻', 'Base: I₂ → I⁻'), eq: 'I₂ + H₂O₂ + 2OH⁻ → 2I⁻ + 2H₂O + O₂', to: [0], other: 'I: 0 → −1', med: 1 },
      { n: L('ক্ষাৰ: MnO₄⁻ → MnO₂', 'Base: MnO₄⁻ → MnO₂'), eq: '2MnO₄⁻ + 3H₂O₂ → 2MnO₂ + 3O₂ + 2H₂O + 2OH⁻', to: [0], other: 'Mn: +7 → +4', med: 1 },
      { n: L('বিযোজন', 'Decomposition'), eq: '2H₂O₂(l) → 2H₂O(l) + O₂(g)', to: [-2, 0], other: '', med: 2 }
    ];
    var st = { i: 0, u: 1 };
    function X(ox) { return 70 + (ox + 2) * 120; }
    function draw() {
      clear(g);
      var r = RX[st.i];
      g.appendChild(s('line', { x1: 50, y1: 100, x2: 330, y2: 100, style: 'stroke:var(--text);stroke-width:2' }));
      [[-2, 'H₂O / OH⁻'], [-1, 'H₂O₂'], [0, 'O₂']].forEach(function (q) {
        g.appendChild(s('line', { x1: X(q[0]), y1: 94, x2: X(q[0]), y2: 106, style: 'stroke:var(--text);stroke-width:2' }));
        g.appendChild(txt(s, X(q[0]), 124, 14, 'middle', 'fill:var(--text)', (q[0] > 0 ? '+' : q[0] < 0 ? '−' : '') + Math.abs(q[0]), 700));
        g.appendChild(txt(s, X(q[0]), 142, 12, 'middle', 'fill:var(--muted)', q[1]));
      });
      g.appendChild(txt(s, 190, 168, 11, 'middle', 'fill:var(--muted)', L("অক্সিজেনৰ জাৰণ সংখ্যা", 'Oxidation number of oxygen')));
      g.appendChild(txt(s, 190, 22, 12, 'middle', 'fill:var(--text)', r.eq, 700));
      if (r.other) g.appendChild(txt(s, 190, 42, 11, 'middle', 'fill:var(--muted)', r.other));
      var role = r.to.length > 1 ? L('একেলগে জাৰক আৰু বিজাৰক (অসমানুপাতন)', 'both oxidant and reductant (disproportionation)') : r.to[0] === -2 ? L('জাৰক — O: −1 → −2', 'oxidising agent: O goes −1 → −2') : L('বিজাৰক — O: −1 → 0 (O₂ মুক্ত হয়)', 'reducing agent: O goes −1 → 0 (O₂ is given off)');
      var med = [L('এছিড মাধ্যম', 'acidic medium'), L('ক্ষাৰকীয় মাধ্যম', 'basic medium'), L('মাধ্যম নিৰপেক্ষ', 'any medium')][r.med];
      info.innerHTML = '<b>' + r.eq + '</b><br>' + med + ' · H₂O₂ = <b>' + role + '</b>' + (r.other ? '<br>' + L('আনটো বিক্ৰিয়কৰ পৰিৱৰ্তন: ', 'The other reactant: ') + r.other : '') +
        '<br>' + L('H₂O₂ ত O ৰ জাৰণ সংখ্যা −1, −2 আৰু 0 ৰ মাজত; সেয়েহে ই দুয়োটা দিশলৈ যাব পাৰে।', 'In H₂O₂ oxygen is at −1, between −2 and 0, so it can go either way.');
    }
    function arrows() {
      clear(mk);
      var r = RX[st.i], u = st.u;
      mk.appendChild(s('circle', { cx: X(-1), cy: 100, r: 7, style: 'fill:var(--brand)' }));
      r.to.forEach(function (to) {
        var x = X(-1) + (X(to) - X(-1)) * u, col = to < -1 ? 'var(--neg)' : 'var(--pos)';
        mk.appendChild(s('path', { d: 'M' + X(-1) + ' 80 Q' + ((X(-1) + x) / 2) + ' 58 ' + x + ' 80', style: 'fill:none;stroke:' + col + ';stroke-width:2.5' }));
        mk.appendChild(s('circle', { cx: x, cy: 80, r: 5, style: 'fill:' + col }));
      });
    }
    var lp = k.loop(root, function (dt) { st.u = Math.min(1, st.u + dt * 0.8); arrows(); if (st.u >= 1) lp.stop(); });
    var sel = k.select('Reaction', opts(RX, function (o) { return o.n; }), '0', function (v) { st.i = +v; st.u = k.reduceMotion ? 1 : 0; draw(); arrows(); if (!k.reduceMotion) lp.start(); });
    root.appendChild(row(h, [sel.el, k.button(L('পুনৰ চলাওক', 'Replay'), function () { st.u = 0; arrows(); lp.start(); })]));
    root.appendChild(info);
    draw(); arrows();
  });

  /* ================================================================== 11. volume strength of H2O2 */
  A.register('vol-strength', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 210', 'class': 'anim-svg', role: 'img', 'aria-label': L("H₂O₂ দ্ৰৱৰ আয়তন তীব্ৰতা", 'Volume strength of H₂O₂ solution') });
    root.appendChild(svg);
    var g = s('g'); svg.appendChild(g);
    var info = readout(h);
    var st = { V: 10 };
    function draw() {
      clear(g);
      var V = st.V, gpl = V * 68 / VM, M = gpl / 34;
      /* 1 L bottle */
      g.appendChild(s('path', { d: 'M40 70 L40 190 L110 190 L110 70 L95 55 L95 40 L55 40 L55 55 Z', style: 'fill:var(--surface);stroke:var(--text);stroke-width:2' }));
      var fill = clamp(gpl / 310, 0, 1) * 110;
      g.appendChild(s('rect', { x: 42, y: 188 - fill, width: 66, height: fill, style: 'fill:var(--electron);opacity:.35' }));
      g.appendChild(txt(s, 75, 125, 12, 'middle', 'fill:var(--text)', '1 L', 700));
      g.appendChild(txt(s, 75, 142, 11, 'middle', 'fill:var(--text)', 'H₂O₂'));
      g.appendChild(txt(s, 75, 205, 11, 'middle', 'fill:var(--muted)', gpl.toFixed(2) + ' g'));
      g.appendChild(s('path', { d: 'M120 115 L160 115', style: 'stroke:var(--muted);stroke-width:2' }));
      g.appendChild(s('path', { d: 'M152 109 L160 115 L152 121', style: 'fill:none;stroke:var(--muted);stroke-width:2' }));
      g.appendChild(txt(s, 140, 105, 10, 'middle', 'fill:var(--muted)', 'STP'));
      /* O2 gas: a 10 x 10 grid where each cell = 1 L */
      for (var i = 0; i < 100; i++) {
        var x = 172 + (i % 10) * 19, y = 190 - Math.floor(i / 10) * 17 - 15, on = i < V;
        g.appendChild(s('rect', { x: x, y: y, width: 16, height: 14, rx: 2, style: 'fill:' + (on ? 'var(--brand)' : 'none') + ';stroke:var(--border)' }));
      }
      g.appendChild(txt(s, 267, 22, 12, 'middle', 'fill:var(--text)', V + ' L O₂  (' + L('প্ৰতিটো ঘৰ = 1 L', 'each box = 1 L') + ')', 700));
      info.innerHTML = '2H₂O₂(l) → 2H₂O(l) + O₂(g) : 68 g H₂O₂ → 22.4 L O₂ (STP)<br>' +
        '<b>' + V + L(' আয়তন', ' volume') + '</b>' + L(' মানে 1 L দ্ৰৱে STP ত ', ' means 1 L of solution gives ') + V + L(' L O₂ দিয়ে।', ' L of O₂ at STP.') + '<br>' +
        L('তীব্ৰতা', 'Strength') + ' = ' + V + ' × 68 / 22.4 = <b>' + gpl.toFixed(2) + ' g L⁻¹</b> · ' +
        L('মোলাৰিটি', 'molarity') + ' = <b>' + M.toFixed(2) + ' M</b> (= V / 11.2) · ' + L('প্ৰায়', 'about') + ' <b>' + (gpl / 10).toFixed(1) + ' %</b> (w/v)' +
        (V === 10 ? '<br>' + L('কিতাপৰ উদাহৰণ 9.5: 10 আয়তন = 30.36 g L⁻¹ (প্ৰায় 3%)।', 'Book Example 9.5: 10 volume = 30.36 g L⁻¹ (about 3%).') : '') +
        (V === 100 ? '<br>' + L('বজাৰৰ প্ৰায় 30% H₂O₂ ক "100 আয়তন" বুলি বিক্ৰী কৰা হয়।', 'Commercial ~30% H₂O₂ is sold as "100 volume".') : '');
    }
    var sl = k.slider(L('আয়তন তীব্ৰতা', 'Volume strength'), 1, 100, 1, 10, function (v) { st.V = v; draw(); });
    root.appendChild(row(h, [sl.el, k.button(L('10 আয়তন', '10 volume'), function () { st.V = 10; sl.input.value = 10; sl.out.textContent = '10'; draw(); }), k.button(L('100 আয়তন', '100 volume'), function () { st.V = 100; sl.input.value = 100; sl.out.textContent = '100'; draw(); })]));
    root.appendChild(info);
    draw();
  });

  /* ================================================================== 12. energy from fuels (Table 9.5) */
  A.register('fuel-energy', function (root, k) {
    var h = k.h, s = k.s;
    var svg = s('svg', { viewBox: '0 0 380 220', 'class': 'anim-svg', role: 'img', 'aria-label': L('বিভিন্ন ইন্ধনৰ দহনত নিৰ্গত শক্তি', 'Energy released by burning different fuels') });
    root.appendChild(svg);
    var g = s('g'); svg.appendChild(g);
    var info = readout(h);
    var F = [
      { s: 'H₂ (g)', as: "ডাইহাইড্ৰ'জেন (গেছ)", en: 'dihydrogen (gas)', v: [286, 143, 12], c: 'var(--brand)' },
      { s: 'H₂ (l)', as: "ডাইহাইড্ৰ'জেন (জুলীয়া)", en: 'dihydrogen (liquid)', v: [285, 142, 9968], c: 'var(--electron)' },
      { s: 'LPG', as: 'এল পি জি', en: 'LPG', v: [2220, 53, 25590], c: 'var(--alpha)' },
      { s: 'CH₄ (g)', as: 'মিথেন গেছ', en: 'methane gas', v: [880, 53, 35], c: 'var(--neutron)' },
      { s: 'C₈H₁₈ (l)', as: 'অক্টেন (জুলীয়া)', en: 'octane (liquid)', v: [5511, 47, 34005], c: 'var(--proton)' }
    ];
    var BASES = [{ n: L('প্ৰতি ম\'লত (kJ/mol)', 'Per mole (kJ/mol)'), u: 'kJ mol⁻¹' }, { n: L('প্ৰতি গ্ৰামত (kJ/g)', 'Per gram (kJ/g)'), u: 'kJ g⁻¹' }, { n: L('প্ৰতি লিটাৰত (kJ/L, log স্কেল)', 'Per litre (kJ/L, log scale)'), u: 'kJ L⁻¹' }];
    var st = { b: 1, grow: 1 };
    function draw() {
      clear(g);
      var b = st.b, max = Math.max.apply(null, F.map(function (f) { return f.v[b]; })), base = 185, top = 30;
      F.forEach(function (f, i) {
        var v = f.v[b], frac = b === 2 ? Math.log10(v) / Math.log10(max) : v / max, hh = (base - top) * frac * st.grow, x = 30 + i * 68;
        g.appendChild(s('rect', { x: x, y: base - hh, width: 46, height: hh, rx: 4, style: 'fill:' + f.c }));
        g.appendChild(txt(s, x + 23, base - hh - 5, 11, 'middle', 'fill:var(--text)', String(v), 700));
        g.appendChild(txt(s, x + 23, base + 16, 11, 'middle', 'fill:var(--text)', f.s, 700));
      });
      g.appendChild(s('line', { x1: 20, y1: base, x2: 370, y2: base, style: 'stroke:var(--text)' }));
      g.appendChild(txt(s, 20, 16, 11, 'start', 'fill:var(--muted)', BASES[b].u + (b === 2 ? ' (log)' : '')));
      var msg = [
        L('প্ৰতি ম\'লত অক্টেন আৰু এল পি জি আগত, কাৰণ এটা অণুত বহুতো C আৰু H থাকে।', 'Per mole, octane and LPG lead, because each molecule contains many C and H atoms.'),
        L('প্ৰতি গ্ৰামত ডাইহাইড্ৰ\'জেনে আটাইতকৈ বেছি শক্তি দিয়ে: 143 kJ g⁻¹, অক্টেনৰ (47) প্ৰায় তিনিগুণ।', 'Per gram, dihydrogen releases the most energy: 143 kJ g⁻¹, about three times octane (47).'),
        L('প্ৰতি লিটাৰত গেছীয় H₂ অতি দুৰ্বল (12 kJ L⁻¹), কাৰণ গেছৰ ঘনত্ব অতি কম। সেয়েহে H₂ ক চেঁচা কৰি জুলীয়া (20 K) বা ধাতৱ হাইড্ৰাইডত সঞ্চয় কৰিব লাগে।', 'Per litre, gaseous H₂ is very poor (12 kJ L⁻¹) because the gas is so light. So H₂ has to be liquefied (20 K) or stored in metal hydrides.')
      ][b];
      info.innerHTML = F.map(function (f) { return L(f.as, f.en) + ': <b>' + f.v[b] + '</b> ' + BASES[b].u; }).join(' · ') + '<br>' + msg +
        '<br>' + L('H₂ জ্বলিলে কেৱল পানী হয়; প্ৰদূষণ বুলিলে কেৱল অলপ নাইট্ৰ\'জেনৰ অক্সাইড।', 'Burning H₂ gives only water; the only pollutant is a little nitrogen oxide.');
    }
    var lp = k.loop(root, function (dt) { st.grow = Math.min(1, st.grow + dt * 1.5); draw(); if (st.grow >= 1) lp.stop(); });
    var sel = k.select(L('শক্তি', 'Energy'), opts(BASES, function (o) { return o.n; }), '1', function (v) { st.b = +v; st.grow = k.reduceMotion ? 1 : 0; draw(); if (!k.reduceMotion) lp.start(); });
    root.appendChild(row(h, [sel.el]));
    root.appendChild(info);
    draw();
  });
})();
