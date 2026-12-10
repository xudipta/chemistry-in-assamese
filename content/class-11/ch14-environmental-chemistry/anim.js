/* Animations for Class 11, Chapter 14: Environmental Chemistry (পৰিৱেশ ৰসায়ন).
   Registered: atm-layers, pollutant-explorer, co-hb, greenhouse, acid-rain, particle-size, smog,
               ozone-cycle, do-bod, water-checker, biomagnification, green-chem
   Control labels and read-outs follow the reader's language: L("assamese", "english"). */
(function () {
  'use strict';
  var A = window.ChemAnim;
  var L = A.t;   /* L(assamese, english): the string for the reader's language */

  function txt(s, x, y, size, anchor, style, text, weight) {
    return s('text', { x: x, y: y, 'font-size': size, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--text)', text: text });
  }
  function rect(s, x, y, w, h, style, rx) { return s('rect', { x: x, y: y, width: w, height: h, rx: rx || 0, style: style }); }
  function line(s, x1, y1, x2, y2, style) { return s('line', { x1: x1, y1: y1, x2: x2, y2: y2, style: style }); }
  function circ(s, cx, cy, r, style) { return s('circle', { cx: cx, cy: cy, r: r, style: style }); }
  function row(h, kids) { return h('div', { 'class': 'row' }, kids); }
  function readout(h) { return h('div', { 'class': 'readout', 'aria-live': 'polite' }); }
  function svgEl(k, w, hgt, label) { return k.s('svg', { viewBox: '0 0 ' + w + ' ' + hgt, 'class': 'anim-svg', role: 'img', 'aria-label': label }); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function f(x, d) { return Number(x).toFixed(d); }
  function opts(list, fn) { return list.map(function (o, i) { return { value: String(i), label: fn(o, i) }; }); }
  function interp(pts, x) {
    for (var i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) { var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    }
    return pts[pts.length - 1][1];
  }

  /* ================================================================== 1. layers of the atmosphere */
  A.register('atm-layers', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 270;
    /* approximate standard-atmosphere profile (km, °C) */
    var PROF = [[0, 15], [10, -50], [20, -55], [32, -45], [47, -2], [51, -2], [60, -20]];
    var svg = svgEl(k, W, H, L("বায়ুমণ্ডলৰ স্তৰ আৰু উষ্ণতা", "Atmospheric layers and temperature"));
    root.appendChild(svg);
    var out = readout(h);
    var st = { z: 5 };
    var X0 = 44, X1 = 190, Y0 = 245, Y1 = 15, ZMAX = 60;
    function yz(z) { return Y0 - (Y0 - Y1) * z / ZMAX; }
    var PX0 = 230, PX1 = 390;
    function xt(t) { return PX0 + (PX1 - PX0) * (t + 70) / 100; }   /* −70 … +30 °C */
    function draw() {
      clear(svg);
      svg.appendChild(rect(s, X0, yz(10), X1 - X0, yz(0) - yz(10), 'fill:var(--electron);opacity:.22'));
      svg.appendChild(rect(s, X0, yz(50), X1 - X0, yz(10) - yz(50), 'fill:var(--electron);opacity:.10'));
      svg.appendChild(rect(s, X0, yz(60), X1 - X0, yz(50) - yz(60), 'fill:var(--neutron);opacity:.12'));
      svg.appendChild(rect(s, X0, yz(35), X1 - X0, yz(15) - yz(35), 'fill:var(--alpha);opacity:.22'));
      svg.appendChild(txt(s, X0 + 6, yz(1.2), 11, 'start', 'fill:var(--text)', L("ট্ৰ'পস্ফিয়াৰ", 'Troposphere'), 700));
      svg.appendChild(txt(s, X0 + 6, yz(44), 11, 'start', 'fill:var(--text)', L("ষ্ট্ৰেট'স্ফিয়াৰ", 'Stratosphere'), 700));
      svg.appendChild(txt(s, X0 + 6, yz(25) + 4, 10, 'start', 'fill:var(--alpha)', L("অ'জন স্তৰ", 'Ozone layer'), 700));
      svg.appendChild(txt(s, X0 + 6, yz(55) + 4, 10, 'start', 'fill:var(--muted)', '> 50 km'));
      /* clouds in troposphere */
      [[80, 6.5], [135, 8]].forEach(function (c) {
        var cx = c[0], cy = yz(c[1]);
        [[-9, 0, 7], [0, -4, 9], [10, 0, 7]].forEach(function (b) { svg.appendChild(circ(s, cx + b[0], cy + b[1], b[2], 'fill:var(--surface);stroke:var(--muted);stroke-width:.6')); });
      });
      /* axis */
      svg.appendChild(line(s, X0, Y0, X0, Y1, 'stroke:var(--muted)'));
      for (var z = 0; z <= 60; z += 10) {
        svg.appendChild(line(s, X0 - 4, yz(z), X0, yz(z), 'stroke:var(--muted)'));
        svg.appendChild(txt(s, X0 - 7, yz(z) + 4, 10, 'end', 'fill:var(--muted)', String(z)));
      }
      svg.appendChild(txt(s, 6, Y1 - 2, 10, 'start', 'fill:var(--muted)', 'km'));
      /* balloon */
      var by = yz(st.z);
      svg.appendChild(line(s, X0, by, X1, by, 'stroke:var(--accent);stroke-dasharray:4 3'));
      svg.appendChild(circ(s, 172, by - 8, 7, 'fill:var(--accent)'));
      svg.appendChild(line(s, 172, by - 1, 172, by + 6, 'stroke:var(--accent)'));
      /* temperature plot */
      svg.appendChild(line(s, PX0, Y0, PX1, Y0, 'stroke:var(--muted)'));
      svg.appendChild(line(s, PX0, Y0, PX0, Y1, 'stroke:var(--muted)'));
      [-60, -30, 0, 30].forEach(function (t) {
        svg.appendChild(line(s, xt(t), Y0, xt(t), Y1, 'stroke:var(--grid)'));
        svg.appendChild(txt(s, xt(t), Y0 + 13, 10, 'middle', 'fill:var(--muted)', String(t)));
      });
      svg.appendChild(txt(s, (PX0 + PX1) / 2, Y0 + 24, 10, 'middle', 'fill:var(--muted)', L('উষ্ণতা (°C)', 'Temperature (°C)')));
      svg.appendChild(line(s, PX0, yz(10), PX1, yz(10), 'stroke:var(--muted);stroke-dasharray:2 3'));
      svg.appendChild(line(s, PX0, yz(50), PX1, yz(50), 'stroke:var(--muted);stroke-dasharray:2 3'));
      var d = PROF.map(function (p, i) { return (i ? 'L' : 'M') + xt(p[1]).toFixed(1) + ' ' + yz(p[0]).toFixed(1); }).join(' ');
      svg.appendChild(s('path', { d: d, style: 'fill:none;stroke:var(--neg);stroke-width:2.2' }));
      var T = interp(PROF, st.z);
      svg.appendChild(circ(s, xt(T), by, 5, 'fill:var(--accent)'));
      var layer, note;
      if (st.z <= 10) { layer = L("ট্ৰ'পস্ফিয়াৰ", 'troposphere'); note = L("ইয়াত বায়ু অশান্ত; জলীয় বাষ্প, ধূলি আৰু ডাৱৰ থাকে। ওপৰলৈ গ'লে উষ্ণতা কমে। আমি এই স্তৰতে বাস কৰোঁ আৰু ইয়াৰ প্ৰদূষণক ট্ৰ'পস্ফেৰীয় প্ৰদূষণ বোলে।", 'The air here is turbulent, with water vapour, dust and clouds. Temperature falls with height. We live in this layer; its pollution is tropospheric pollution.'); }
      else if (st.z <= 50) { layer = L("ষ্ট্ৰেট'স্ফিয়াৰ", 'stratosphere'); note = L("N₂, O₂, O₃ আৰু অলপ জলীয় বাষ্প। অ'জনে প্ৰায় 99.5% UV শোষে আৰু সেই শক্তিয়ে স্তৰটো গৰম কৰে, সেয়ে ওপৰলৈ উষ্ণতা বাঢ়ে।", 'N₂, O₂, O₃ and a little water vapour. Ozone absorbs about 99.5% of UV, and that energy warms the layer, so temperature rises with height.'); }
      else { layer = L("ষ্ট্ৰেট'স্ফিয়াৰৰ ওপৰৰ স্তৰ", 'above the stratosphere'); note = L("এই অধ্যায়ত ট্ৰ'পস্ফিয়াৰ আৰু ষ্ট্ৰেট'স্ফিয়াৰৰ প্ৰদূষণহে আলোচনা কৰা হৈছে।", 'This chapter deals only with pollution of the troposphere and the stratosphere.'); }
      out.innerHTML = L('উচ্চতা ', 'Height ') + '<b>' + st.z + ' km</b> · ' + L('স্তৰ: ', 'layer: ') + '<b>' + layer + '</b> · ' + L('উষ্ণতা প্ৰায় ', 'temperature about ') + '<b>' + Math.round(T) + ' °C</b><br>' + note +
        (st.z >= 15 && st.z <= 35 ? '<br>' + L("তুমি অ'জন স্তৰৰ ভিতৰত আছা।", 'You are inside the ozone layer.') : '') +
        '<br><small>' + L('উষ্ণতাৰ বক্ৰৰেখা প্ৰামাণিক বায়ুমণ্ডলৰ আনুমানিক মান।', 'The temperature curve is an approximate standard atmosphere.') + '</small>';
    }
    var sl = k.slider(L("উচ্চতা (km)", "Height (km)"), 0, 60, 1, st.z, function (v) { st.z = v; draw(); });
    root.appendChild(row(h, [sl.el]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 2. gaseous pollutants explorer */
  A.register('pollutant-explorer', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 220;
    var P = [
      { f: 'SO₂', src: L('ছালফাৰযুক্ত কয়লা-তেল জ্বলোৱা (শক্তি কেন্দ্ৰ, উদ্যোগ)', 'Burning sulphur-containing coal and oil (power plants, industry)'),
        rx: '2SO₂ + O₂ → 2SO₃;  SO₂ + H₂O₂ → H₂SO₄',
        hum: L('এজমা, ব্ৰংকাইটিছ; চকু খজুৱা, চকুপানী, চকু ৰঙা', 'Asthma, bronchitis; eye irritation, watering, redness'),
        pl: L('ফুলৰ কলি টান হৈ সৰি পৰে', 'Flower buds stiffen and fall'), mat: L('এছিড বৰষুণৰ জৰিয়তে শিল-ধাতু ক্ষয়', 'Corrodes stone and metal via acid rain'), hit: [1, 1, 1] },
      { f: 'NOₓ', src: L('গাড়ীৰ ইঞ্জিনৰ উচ্চ উষ্ণতা (N₂ + O₂ → 2NO, 1483 K), বিজুলী', 'High temperature in engines (N₂ + O₂ → 2NO, 1483 K), lightning'),
        rx: '2NO + O₂ → 2NO₂;  NO + O₃ → NO₂ + O₂',
        hum: L('হাঁওফাঁও খজুৱায়; শিশুৰ তীব্ৰ শ্বাস-প্ৰশ্বাসৰ ৰোগ', 'Lung irritant; acute respiratory disease in children'),
        pl: L('পাত নষ্ট, সালোক-সংশ্লেষণ কমে', 'Leaves damaged, photosynthesis slows'), mat: L('বস্ত্ৰৰ সূতা আৰু ধাতুৰ ক্ষতি', 'Damages textile fibres and metals'), hit: [1, 1, 1] },
      { f: 'CₓHᵧ', src: L('গাড়ীৰ ইন্ধনৰ অসম্পূৰ্ণ দহন', 'Incomplete combustion of fuel in vehicles'),
        rx: L('O₃ আৰু NO₂ ৰ সৈতে → ফৰ্মেলডিহাইড, এক্ৰ\'লিন, PAN', 'With O₃ and NO₂ → formaldehyde, acrolein, PAN'),
        hum: L('কেন্সাৰ কাৰক (carcinogenic)', 'Carcinogenic'), pl: L('সোনকালে বাৰ্ধক্য; পাত, ফুল, ঠাল সৰি পৰে', 'Early ageing; leaves, flowers and twigs shed'), mat: '—', hit: [1, 1, 0] },
      { f: 'CO', src: L('কাৰ্বনৰ অসম্পূৰ্ণ দহন; ভালদৰে চম্ভালি নৰখা গাড়ী, ধূমপান', 'Incomplete combustion of carbon; badly maintained vehicles, smoking'),
        rx: L('CO + হিম\'গ্ল\'বিন → কাৰ্বক্সিহিম\'গ্ল\'বিন (≈300 গুণ সুস্থিৰ)', 'CO + haemoglobin → carboxyhaemoglobin (≈300 times more stable)'),
        hum: L('O₂ বহন বাধা: মূৰৰ বিষ, দৃষ্টিশক্তি কমা, হৃদ্‌ৰোগ', 'Blocks O₂ transport: headache, poor eyesight, heart disorders'), pl: '—', mat: '—', hit: [1, 0, 0] },
      { f: 'CO₂', src: L('শ্বসন, জীৱাশ্ম ইন্ধন, চিমেণ্টৰ বাবে চূণশিল বিয়োজন, আগ্নেয়গিৰি', 'Respiration, fossil fuels, limestone decomposed for cement, volcanoes'),
        rx: L('স্বাভাৱিক ≈ 0.03% (আয়তন); গছে সালোক-সংশ্লেষণত লয়', 'Normally ≈ 0.03% by volume; plants take it up in photosynthesis'),
        hum: L('পোনপটীয়া বিষাক্ত নহয়, কিন্তু গোলকীয় উত্তাপ বৃদ্ধিৰ মুখ্য কাৰক', 'Not directly toxic, but the main cause of global warming'), pl: '—', mat: '—', hit: [0, 0, 0] },
    ];
    var svg = svgEl(k, W, H, L('প্ৰদূষকৰ উৎস আৰু প্ৰভাৱ', 'Sources and effects of pollutants'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { i: 0, puffs: [] };
    var static_;
    function draw() {
      clear(svg);
      var p = P[st.i];
      /* source: factory + car */
      svg.appendChild(rect(s, 20, 150, 44, 50, 'fill:var(--neutron);opacity:.6'));
      svg.appendChild(rect(s, 48, 112, 10, 40, 'fill:var(--neutron)'));
      svg.appendChild(rect(s, 80, 178, 46, 16, 'fill:var(--electron);opacity:.7', 4));
      svg.appendChild(circ(s, 90, 196, 5, 'fill:var(--text)'));
      svg.appendChild(circ(s, 116, 196, 5, 'fill:var(--text)'));
      svg.appendChild(txt(s, 70, 214, 10, 'middle', 'fill:var(--muted)', L('উৎস', 'Source')));
      /* cloud with formula */
      [[175, 70, 30], [210, 58, 34], [245, 72, 28]].forEach(function (b) { svg.appendChild(circ(s, b[0], b[1], b[2], 'fill:var(--neutron);opacity:.25')); });
      svg.appendChild(txt(s, 210, 80, 26, 'middle', 'fill:var(--text)', p.f, 700));
      /* targets */
      var T = [[L('মানুহ', 'People'), 230], [L('উদ্ভিদ', 'Plants'), 290], [L('সামগ্ৰী', 'Materials'), 350]];
      T.forEach(function (t, j) {
        var on = p.hit[j];
        svg.appendChild(circ(s, t[1], 170, 20, on ? 'fill:var(--bad);opacity:.85' : 'fill:var(--grid)'));
        svg.appendChild(txt(s, t[1], 174, 10, 'middle', on ? 'fill:#fff' : 'fill:var(--muted)', on ? '!' : '✓', 700));
        svg.appendChild(txt(s, t[1], 206, 10, 'middle', 'fill:var(--text)', t[0]));
        if (on) svg.appendChild(line(s, 220, 104, t[1], 148, 'stroke:var(--bad);stroke-dasharray:3 3'));
      });
      static_ = svg.childNodes.length;
      out.innerHTML = '<b>' + p.f + '</b><br>' + L('উৎস: ', 'Source: ') + p.src + '<br>' + L('বিক্ৰিয়া: ', 'Reactions: ') + p.rx + '<br>' +
        L('মানুহ: ', 'People: ') + p.hum + '<br>' + L('উদ্ভিদ: ', 'Plants: ') + p.pl + '<br>' + L('সামগ্ৰী: ', 'Materials: ') + p.mat;
    }
    function tick(dt) {
      if (Math.random() < dt * 6) st.puffs.push({ x: 53 + Math.random() * 6, y: 110, vx: 40 + Math.random() * 30, vy: -25 - Math.random() * 15, a: 1 });
      if (Math.random() < dt * 4) st.puffs.push({ x: 80, y: 186, vx: 45 + Math.random() * 20, vy: -45 - Math.random() * 15, a: 1 });
      while (svg.childNodes.length > static_) svg.removeChild(svg.lastChild);
      st.puffs.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.a -= dt * 0.45; });
      st.puffs = st.puffs.filter(function (q) { return q.a > 0 && q.x < 260; });
      st.puffs.forEach(function (q) { svg.appendChild(circ(s, q.x, q.y, 3.5, 'fill:var(--neutron);opacity:' + q.a.toFixed(2))); });
    }
    var lp = k.loop(root, tick);
    var sel = k.select(L("প্ৰদূষক", "Pollutant"), opts(P, function (o) { return o.f; }), '0', function (v) { st.i = +v; st.puffs = []; draw(); });
    var btn = k.button(k.reduceMotion ? 'Play' : 'Pause', function () { if (lp.running) { lp.stop(); btn.textContent = 'Play'; } else { lp.start(); btn.textContent = 'Pause'; } });
    root.appendChild(row(h, [sel.el, btn]));
    root.appendChild(out);
    draw();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 3. CO and haemoglobin */
  A.register('co-hb', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 220, M = 300, PO2 = 210000;   /* book: COHb ~300× more stable; O₂ = 21% = 210000 ppm */
    var svg = svgEl(k, W, H, L("হিম'গ্ল'বিনত CO আৰু O₂", 'CO and O₂ on haemoglobin'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { c: 30 };
    function draw() {
      clear(svg);
      var r = M * st.c / PO2, fr = r / (1 + r), n = Math.round(fr * 100);
      for (var i = 0; i < 100; i++) {
        var x = 20 + (i % 10) * 19, y = 20 + Math.floor(i / 10) * 19;
        svg.appendChild(circ(s, x + 8, y + 8, 7.5, i < n ? 'fill:var(--neutron)' : 'fill:var(--neg);opacity:.8'));
      }
      svg.appendChild(rect(s, 220, 30, 14, 14, 'fill:var(--neg);opacity:.8', 7));
      svg.appendChild(txt(s, 240, 42, 11, 'start', 'fill:var(--text)', L("অক্সিহিম'গ্ল'বিন (HbO₂)", 'Oxyhaemoglobin (HbO₂)')));
      svg.appendChild(rect(s, 220, 54, 14, 14, 'fill:var(--neutron)', 7));
      svg.appendChild(txt(s, 240, 66, 11, 'start', 'fill:var(--text)', L("কাৰ্বক্সিহিম'গ্ল'বিন (HbCO)", 'Carboxyhaemoglobin (HbCO)')));
      /* gauge */
      var gx = 220, gw = 160, gy = 110;
      svg.appendChild(rect(s, gx, gy, gw, 16, 'fill:var(--grid)', 4));
      var pc = fr * 100, sc = function (p) { return gx + gw * Math.min(p, 20) / 20; };
      svg.appendChild(rect(s, gx, gy, sc(pc) - gx, 16, pc >= 3 ? 'fill:var(--bad)' : 'fill:var(--ok)', 4));
      svg.appendChild(line(s, sc(3), gy - 4, sc(3), gy + 20, 'stroke:var(--text);stroke-width:1.5'));
      svg.appendChild(txt(s, sc(3), gy + 32, 10, 'middle', 'fill:var(--text)', '3%'));
      svg.appendChild(txt(s, gx, gy + 32, 10, 'start', 'fill:var(--muted)', '0'));
      svg.appendChild(txt(s, gx + gw, gy + 32, 10, 'end', 'fill:var(--muted)', '20%'));
      svg.appendChild(txt(s, gx, gy - 8, 11, 'start', 'fill:var(--text)', 'HbCO: ' + f(pc, 1) + '%', 700));
      var msg = pc >= 3 ? L("3–4% তকৈ বেছি: তেজৰ O₂ বহন ক্ষমতা বহু কমিছে — মূৰৰ বিষ, দৃষ্টিশক্তি কমা, স্নায়বিক দুৰ্বলতা, হৃদ্‌বাহিকা তন্ত্ৰৰ বিসংগতি।", 'Above 3–4%: the blood carries much less O₂, causing headache, weak eyesight, nervousness and cardiovascular disorder.')
        : L('এই মাত্ৰাত বিশেষ লক্ষণ দেখা নাযায়, কিন্তু দীৰ্ঘদিনৰ সংস্পৰ্শ ক্ষতিকাৰক।', 'No marked symptoms at this level, but long exposure is harmful.');
      out.innerHTML = L('বায়ুত CO = ', 'CO in air = ') + '<b>' + st.c + ' ppm</b> · O₂ = 210000 ppm<br>' +
        'HbCO/HbO₂ = 300 × ' + st.c + ' / 210000 = <b>' + f(r, 3) + '</b> → HbCO ≈ <b>' + f(pc, 1) + '%</b><br>' + msg +
        '<br><small>' + L("কিতাপৰ মান (CO ৰ বান্ধনি ≈ 300 গুণ সুস্থিৰ) লৈ দীৰ্ঘ সময়ৰ সাম্য অৱস্থাৰ আনুমানিক হিচাপ।", "An estimate of the long-exposure steady state, using the book's factor of about 300.") + '</small>';
    }
    var sl = k.slider(L("বায়ুত CO (ppm)", "CO in air (ppm)"), 0, 200, 5, st.c, function (v) { st.c = v; draw(); });
    root.appendChild(row(h, [sl.el]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 4. greenhouse effect */
  A.register('greenhouse', function (root, k) {
    var h = k.h, W = 400, H = 240, C0 = 300;   /* book: CO₂ ≈ 0.03% = 300 ppm */
    var cv = h('canvas', { 'class': 'anim-canvas', role: 'img', 'aria-label': L('সেউজগৃহ প্ৰভাৱ', 'The greenhouse effect') });
    root.appendChild(cv);
    var ctx = k.hiDpiCanvas(cv, W, H);
    var out = readout(h);
    var st = { c: 300, ph: [], trapped: 0, escaped: 0 };
    var ATM = 70, GROUND = 205;
    function pTrap() { return clamp(0.35 + 0.22 * Math.log(st.c / C0) / Math.LN2, 0.05, 0.95); }   /* illustrative */
    function text() {
      var F = 5.35 * Math.log(st.c / C0), dT = 0.8 * F;
      out.innerHTML = 'CO₂ = <b>' + st.c + ' ppm</b> (' + f(st.c / 10000, 3) + '% ' + L('আয়তন', 'by volume') + ')<br>' +
        L('অতিৰিক্ত তাপ ধৰি ৰখা (বিকিৰণ বল) ≈ 5.35 × ln(', 'Extra heat trapped (radiative forcing) ≈ 5.35 × ln(') + st.c + ' / 300) = <b>' + f(F, 2) + ' W m⁻²</b><br>' +
        L('আনুমানিক উষ্ণতা বৃদ্ধি (0.03% ৰ তুলনাত) ≈ ', 'Estimated warming (compared with 0.03%) ≈ ') + '<b>' + (dT >= 0 ? '+' : '') + f(dT, 1) + ' °C</b>' +
        '<br>' + L('পৃষ্ঠই সৌৰশক্তিৰ প্ৰায় 75% শোষে; গৰম পৃষ্ঠই অৱলোহিত ৰশ্মি এৰে, CO₂ য়ে ইয়াৰ অংশ ঘূৰাই পঠায়।', 'The surface absorbs about 75% of solar energy; the warm surface gives off infrared, and CO₂ sends part of it back.') +
        '<br><small>' + L('বিকিৰণ বলৰ সূত্ৰ আৰু 0.8 °C/(W m⁻²) সংবেদনশীলতা প্ৰচলিত আনুমানিক মান; ফটনৰ ছবিখন কেৱল বুজাবৰ বাবে।', 'The forcing formula and a sensitivity of 0.8 °C per W m⁻² are standard estimates; the photon picture is only illustrative.') + '</small>';
    }
    function spawnSun() { st.ph.push({ x: 30 + Math.random() * 300, y: 0, vx: 40, vy: 140, kind: 'vis' }); }
    function draw() {
      ctx.fillStyle = k.cssVar('--canvas'); ctx.fillRect(0, 0, W, H);
      var alpha = clamp(0.08 + 0.18 * Math.log(st.c / 200), 0.05, 0.5);
      ctx.fillStyle = k.cssVar('--electron'); ctx.globalAlpha = alpha; ctx.fillRect(0, ATM, W, GROUND - ATM); ctx.globalAlpha = 1;
      ctx.fillStyle = k.cssVar('--ok'); ctx.globalAlpha = 0.5; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.globalAlpha = 1;
      /* sun */
      ctx.fillStyle = '#f2c200'; ctx.beginPath(); ctx.arc(360, 30, 18, 0, 6.283); ctx.fill();
      /* CO2 molecules */
      var nm = Math.round(st.c / 40);
      var seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < nm; i++) {
        var mx = 12 + rnd() * (W - 24), my = ATM + 24 + rnd() * (GROUND - ATM - 34);
        ctx.fillStyle = k.cssVar('--neutron'); ctx.beginPath(); ctx.arc(mx, my, 3, 0, 6.283); ctx.fill();
        ctx.fillStyle = k.cssVar('--neg'); ctx.beginPath(); ctx.arc(mx - 5, my, 2.2, 0, 6.283); ctx.arc(mx + 5, my, 2.2, 0, 6.283); ctx.fill();
      }
      st.ph.forEach(function (p) {
        ctx.strokeStyle = p.kind === 'vis' ? '#e0a800' : k.cssVar('--neg'); ctx.lineWidth = 2;
        ctx.beginPath();
        if (p.kind === 'vis') { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08); }
        else {
          var n = 10, L0 = 18, ux = p.vx, uy = p.vy, m = Math.sqrt(ux * ux + uy * uy); ux /= m; uy /= m;
          for (var j = 0; j <= n; j++) { var t = j / n, w = Math.sin(t * 12) * 3; ctx.lineTo(p.x - ux * L0 * t - uy * w, p.y - uy * L0 * t + ux * w); }
        }
        ctx.stroke();
      });
      ctx.fillStyle = k.cssVar('--text'); ctx.font = '12px sans-serif';
      ctx.fillText(L('মহাকাশ', 'Space'), 8, 16);
      ctx.fillText(L('বায়ুমণ্ডল (CO₂)', 'Atmosphere (CO₂)'), 8, ATM + 14);
      ctx.fillText(L('পৃথিৱীপৃষ্ঠ', 'Earth\'s surface'), 8, H - 10);
      ctx.fillStyle = '#e0a800'; ctx.fillText(L('দৃশ্যমান পোহৰ', 'visible light'), 220, 16);
      ctx.fillStyle = k.cssVar('--neg'); ctx.fillText(L('অৱলোহিত (IR)', 'infrared (IR)'), 220, 32);
    }
    var acc = 0;
    var lp = k.loop(root, function (dt) {
      acc += dt;
      if (acc > 0.18) { acc = 0; spawnSun(); }
      st.ph.forEach(function (p) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === 'vis' && p.y >= GROUND) {
          if (Math.random() < 0.75) { p.kind = 'ir'; p.y = GROUND - 1; var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.2; p.vx = Math.cos(a) * 90; p.vy = Math.sin(a) * 90; p.decided = false; }
          else { p.dead = true; }
        }
        if (p.kind === 'ir' && !p.decided && p.vy < 0 && p.y < (ATM + GROUND) / 2) {
          p.decided = true;
          if (Math.random() < pTrap()) { p.vy = -p.vy; p.vx = (Math.random() - 0.5) * 80; }
        }
        if (p.kind === 'ir' && p.vy > 0 && p.y >= GROUND) { p.vy = -Math.abs(p.vy); p.decided = false; }
        if (p.y < -10 || p.x < -20 || p.x > W + 20) p.dead = true;
      });
      st.ph = st.ph.filter(function (p) { return !p.dead; });
      if (st.ph.length > 140) st.ph.splice(0, st.ph.length - 140);
      draw();
    });
    var sl = k.slider('CO₂ (ppm)', 280, 1200, 10, st.c, function (v) { st.c = v; text(); if (!lp.running) draw(); });
    var btn = k.button(k.reduceMotion ? 'Play' : 'Pause', function () { if (lp.running) { lp.stop(); btn.textContent = 'Play'; } else { lp.start(); btn.textContent = 'Pause'; } });
    var dbl = k.button(L("CO₂ দুগুণ (600 ppm)", "Double CO₂ (600 ppm)"), function () { st.c = 600; sl.input.value = 600; sl.out.textContent = '600'; text(); if (!lp.running) draw(); });
    root.appendChild(row(h, [sl.el, btn, dbl]));
    root.appendChild(out);
    text(); draw();
    if (!k.reduceMotion) lp.start();
  });

  /* ================================================================== 5. pH of rain */
  A.register('acid-rain', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 200;
    var KH = 0.034, KA1 = 4.45e-7, KW = 1e-14;   /* mol L⁻¹ atm⁻¹; 298 K */
    var svg = svgEl(k, W, H, L('বৰষুণৰ pH', 'pH of rain'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { co2: 300, s: 0, n: 0 };
    function pH() {
      var c = KH * st.co2 * 1e-6, S = (2 * st.s + st.n) * 1e-6, K = KA1 * c + KW;
      var hh = (S + Math.sqrt(S * S + 4 * K)) / 2;
      return { pH: -Math.log(hh) / Math.LN10, c: c };
    }
    function draw() {
      clear(svg);
      var r = pH(), p = r.pH, x0 = 30, x1 = 370, lo = 3, hi = 7.5;
      function xp(v) { return x0 + (x1 - x0) * (v - lo) / (hi - lo); }
      /* gradient bar */
      for (var v = lo; v < hi; v += 0.25) {
        var hue = Math.round(10 + (v - lo) / (hi - lo) * 110);
        svg.appendChild(rect(s, xp(v), 120, xp(v + 0.25) - xp(v) + 0.5, 22, 'fill:hsl(' + hue + ',70%,55%)'));
      }
      for (var t = 3; t <= 7; t++) svg.appendChild(txt(s, xp(t), 158, 10, 'middle', 'fill:var(--muted)', String(t)));
      svg.appendChild(line(s, xp(5.6), 112, xp(5.6), 148, 'stroke:var(--text);stroke-width:2;stroke-dasharray:3 2'));
      svg.appendChild(txt(s, xp(5.6), 108, 10, 'middle', 'fill:var(--text)', '5.6'));
      svg.appendChild(txt(s, xp(7), 108, 10, 'middle', 'fill:var(--muted)', L('বিশুদ্ধ পানী 7', 'pure water 7')));
      svg.appendChild(s('path', { d: 'M' + xp(p) + ' 146 l-7 14 h14 z', style: 'fill:var(--text)' }));
      svg.appendChild(txt(s, xp(p), 176, 12, 'middle', 'fill:var(--text)', 'pH ' + f(p, 2), 700));
      /* cloud + drops */
      [[150, 34, 22], [180, 26, 26], [212, 36, 20]].forEach(function (b) { svg.appendChild(circ(s, b[0], b[1], b[2], 'fill:var(--neutron);opacity:.3')); });
      var hue2 = Math.round(10 + clamp((p - lo) / (hi - lo), 0, 1) * 110);
      for (var i = 0; i < 9; i++) svg.appendChild(s('path', { d: 'M' + (138 + i * 10) + ' ' + (66 + (i % 3) * 10) + ' q -4 8 0 10 q 4 -2 0 -10 z', style: 'fill:hsl(' + hue2 + ',70%,50%)' }));
      svg.appendChild(txt(s, 250, 30, 10, 'start', 'fill:var(--muted)', 'CO₂ ' + st.co2 + ' ppm'));
      svg.appendChild(txt(s, 250, 44, 10, 'start', 'fill:var(--muted)', 'H₂SO₄ ' + st.s + ' µM'));
      svg.appendChild(txt(s, 250, 58, 10, 'start', 'fill:var(--muted)', 'HNO₃ ' + st.n + ' µM'));
      var acid = p < 5.6 - 0.005;
      out.innerHTML = 'pH = <b>' + f(p, 2) + '</b> — ' + (acid ? '<b>' + L('এছিড বৰষুণ', 'acid rain') + '</b> (pH < 5.6)' : L('সাধাৰণ বৰষুণ (এছিড বৰষুণ নহয়)', 'normal rain (not acid rain)')) + '<br>' +
        L('দ্ৰৱীভূত CO₂ ≈ ', 'Dissolved CO₂ ≈ ') + (r.c * 1e6).toFixed(1) + ' µM: H₂O + CO₂ ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻' +
        (st.s || st.n ? '<br>' + L('প্ৰবল এছিড: ', 'Strong acids: ') + (st.s ? '2SO₂ + O₂ + 2H₂O → 2H₂SO₄ ' : '') + (st.n ? ' 4NO₂ + O₂ + 2H₂O → 4HNO₃' : '') : '') +
        (p < 5 ? '<br>' + L('এনে বৰষুণে মাৰ্বল ক্ষয় কৰে: CaCO₃ + H₂SO₄ → CaSO₄ + H₂O + CO₂', 'Rain like this eats marble: CaCO₃ + H₂SO₄ → CaSO₄ + H₂O + CO₂') : '') +
        '<br><small>' + L('গণনা: CO₂ ৰ দ্ৰাব্যতা 0.034 mol L⁻¹ atm⁻¹, H₂CO₃ ৰ K₁ = 4.45 × 10⁻⁷ (298 K)।', 'Calculated with CO₂ solubility 0.034 mol L⁻¹ atm⁻¹ and K₁ of H₂CO₃ = 4.45 × 10⁻⁷ (298 K).') + '</small>';
    }
    var a = k.slider('CO₂ (ppm)', 0, 1000, 10, st.co2, function (v) { st.co2 = v; draw(); });
    var b = k.slider('H₂SO₄ (µM)', 0, 100, 1, st.s, function (v) { st.s = v; draw(); });
    var c = k.slider('HNO₃ (µM)', 0, 100, 1, st.n, function (v) { st.n = v; draw(); });
    var rs = k.button(L("বিশুদ্ধ বায়ু", "Clean air"), function () { st.co2 = 300; st.s = 0; st.n = 0; a.input.value = 300; a.out.textContent = '300'; b.input.value = 0; b.out.textContent = '0'; c.input.value = 0; c.out.textContent = '0'; draw(); });
    root.appendChild(row(h, [a.el, b.el, c.el, rs]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 6. particle size and the airway */
  A.register('particle-size', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 230;
    var svg = svgEl(k, W, H, L('কণাৰ আকাৰ আৰু শ্বাসনলী', 'Particle size and the airway'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { d: 1, t: 0, run: false };
    /* path through the airway: nose → throat → windpipe → lungs */
    var PATH = [[60, 40], [110, 52], [150, 70], [170, 110], [175, 150], [175, 175], [215, 205]];
    function stopAt() { return st.d > 5 ? 0.22 : (st.d > 1.5 ? 0.62 : 1); }
    function pos(t) {
      var segs = PATH.length - 1, u = clamp(t, 0, 1) * segs, i = Math.min(Math.floor(u), segs - 1), r = u - i;
      return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * r, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * r];
    }
    var base;
    function drawBase() {
      clear(svg);
      svg.appendChild(s('path', { d: 'M40 30 q 30 -20 70 10 q 30 20 45 45 l 15 30 v 70', style: 'fill:none;stroke:var(--proton);stroke-width:16;opacity:.25;stroke-linecap:round' }));
      svg.appendChild(s('ellipse', { cx: 225, cy: 195, rx: 60, ry: 30, style: 'fill:var(--proton);opacity:.18' }));
      svg.appendChild(s('ellipse', { cx: 125, cy: 195, rx: 45, ry: 26, style: 'fill:var(--proton);opacity:.12' }));
      svg.appendChild(txt(s, 40, 18, 11, 'start', 'fill:var(--text)', L('নাক', 'Nose'), 700));
      svg.appendChild(txt(s, 190, 110, 11, 'start', 'fill:var(--text)', L('শ্বাসনলী', 'Windpipe'), 700));
      svg.appendChild(txt(s, 250, 220, 11, 'start', 'fill:var(--text)', L("হাঁওফাঁও", 'Lungs'), 700));
      /* size scale */
      var gx = 270, gy = 40;
      svg.appendChild(txt(s, gx, gy - 14, 10, 'start', 'fill:var(--muted)', L('আকাৰ (µm)', 'Size (µm)')));
      [[1, 'var(--ok)'], [5, 'var(--accent)'], [10, 'var(--bad)']].forEach(function (q, i) {
        svg.appendChild(circ(s, gx + 10 + i * 40, gy + 10, Math.max(1.5, q[0] * 1.2), 'fill:' + q[1]));
        svg.appendChild(txt(s, gx + 10 + i * 40, gy + 38, 10, 'middle', 'fill:var(--muted)', String(q[0])));
      });
      base = svg.childNodes.length;
    }
    function draw() {
      while (svg.childNodes.length > base) svg.removeChild(svg.lastChild);
      var p = pos(st.t);
      svg.appendChild(circ(s, p[0], p[1], clamp(st.d * 1.2, 2, 14), 'fill:' + (st.d > 5 ? 'var(--bad)' : (st.d > 1.5 ? 'var(--accent)' : 'var(--ok)'))));
      var where = st.d > 5 ? L('নাকৰ বিন্ধাতেই আবদ্ধ হয়', 'is trapped in the nasal passage') : (st.d > 1.5 ? L('শ্বাসনলীৰ ওপৰৰ অংশত ৰৈ যোৱাৰ সম্ভাৱনা বেছি', 'is likely to stop in the upper airway') : L('সহজে হাঁওফাঁওলৈ সোমায় — আটাইতকৈ বিপজ্জনক', 'easily enters the lungs, the most dangerous case'));
      out.innerHTML = L('কণাৰ ব্যাস ', 'Particle diameter ') + '<b>' + f(st.d, 1) + ' µm</b>: ' + L('এই কণা ', 'this particle ') + where + '.<br>' +
        L('কিতাপ: 5 µm তকৈ ডাঙৰ কণা নাকত ৰৈ যায়; প্ৰায় 1.0 µm ৰ কণা সহজে হাঁওফাঁওত সোমায়।', 'Book: particles larger than 5 µm lodge in the nose; particles of about 1.0 µm enter the lungs easily.') +
        '<br><small>' + L('1.5–5 µm ৰ মাজৰ সীমা আনুমানিক।', 'The 1.5–5 µm band is approximate.') + '</small>';
    }
    var lp = k.loop(root, function (dt) {
      st.t += dt * 0.45;
      if (st.t >= stopAt()) { st.t = stopAt(); lp.stop(); }
      draw();
    });
    var sl = k.slider(L("ব্যাস (µm)", "Diameter (µm)"), 0.5, 20, 0.5, st.d, function (v) { st.d = v; st.t = 0; lp.stop(); draw(); });
    var go = k.button(L("উশাহ লোৱা", "Breathe in"), function () { st.t = 0; if (k.reduceMotion) { st.t = stopAt(); draw(); } else lp.start(); });
    root.appendChild(row(h, [sl.el, go]));
    root.appendChild(out);
    drawBase(); st.t = stopAt(); draw();
  });

  /* ================================================================== 7. photochemical vs classical smog */
  A.register('smog', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 240;
    function g(x, m, sd) { return Math.exp(-0.5 * (x - m) * (x - m) / (sd * sd)); }
    var SP = [
      { n: 'NO', c: 'var(--electron)', fn: function (t) { return 0.15 + 0.85 * g(t, 7, 1.2) + 0.3 * g(t, 18, 1.2); } },
      { n: L('হাইড্ৰ\'কাৰ্বন', 'Hydrocarbons'), c: 'var(--neutron)', fn: function (t) { return 0.25 + 0.7 * g(t, 7.5, 1.6) + 0.35 * g(t, 18, 1.5); } },
      { n: 'NO₂', c: 'var(--alpha)', fn: function (t) { return 0.12 + 0.8 * g(t, 10, 1.7); } },
      { n: 'O₃', c: 'var(--neg)', fn: function (t) { return 0.05 + 0.95 * g(t, 13.5, 2.2); } },
    ];
    var svg = svgEl(k, W, H, L('আলোকৰাসায়নিক ধুৱলী', 'Photochemical smog'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { m: 0, t: 6 };
    var X0 = 40, X1 = 385, Y0 = 200, Y1 = 50, T0 = 4, T1 = 22;
    function xt(t) { return X0 + (X1 - X0) * (t - T0) / (T1 - T0); }
    function yv(v) { return Y0 - (Y0 - Y1) * v; }
    function draw() {
      clear(svg);
      if (st.m === 1) {
        var rows = [[L('বতৰ', 'Weather'), L('চেঁচা, আৰ্দ্ৰ', 'cool, humid'), L('গৰম, শুকান, ৰ\'দ', 'warm, dry, sunny')],
          [L('উপাদান', 'Contents'), L('ধোঁৱা + কুঁৱলী + SO₂', 'smoke + fog + SO₂'), 'O₃, NO, NO₂, PAN'],
          [L('প্ৰকৃতি', 'Nature'), L('বিজাৰক', 'reducing'), L('জাৰক', 'oxidising')],
          [L('পোহৰ লাগে?', 'Needs light?'), L('নালাগে', 'no'), L('লাগে', 'yes')]];
        svg.appendChild(txt(s, 150, 30, 12, 'middle', 'fill:var(--text)', L('ধ্ৰুপদী', 'Classical'), 700));
        svg.appendChild(txt(s, 300, 30, 12, 'middle', 'fill:var(--text)', L('আলোকৰাসায়নিক', 'Photochemical'), 700));
        rows.forEach(function (r, i) {
          var y = 64 + i * 40;
          svg.appendChild(rect(s, 10, y - 22, 380, 34, i % 2 ? 'fill:var(--surface-2)' : 'fill:none', 4));
          svg.appendChild(txt(s, 16, y, 11, 'start', 'fill:var(--muted)', r[0], 700));
          svg.appendChild(txt(s, 150, y, 11, 'middle', 'fill:var(--text)', r[1]));
          svg.appendChild(txt(s, 300, y, 11, 'middle', 'fill:var(--text)', r[2]));
        });
        out.innerHTML = L('ধ্ৰুপদী ধুৱলী (বিজাৰক): চেঁচা আৰ্দ্ৰ বতৰত ধোঁৱা, কুঁৱলী আৰু SO₂। আলোকৰাসায়নিক ধুৱলী (জাৰক): গৰম ফৰকাল বতৰত NOₓ আৰু হাইড্ৰ\'কাৰ্বনৰ ওপৰত সূৰ্যৰ পোহৰৰ ক্ৰিয়া।', 'Classical smog (reducing): smoke, fog and SO₂ in cool, humid weather. Photochemical smog (oxidising): sunlight acting on NOₓ and hydrocarbons in warm, sunny weather.');
        return;
      }
      /* sun arc */
      var sunU = clamp((st.t - 6) / 12, 0, 1), sx = xt(6) + (xt(18) - xt(6)) * sunU, sy = 40 - Math.sin(sunU * Math.PI) * 25;
      if (st.t >= 6 && st.t <= 18) svg.appendChild(circ(s, sx, sy + 10, 8, 'fill:#f2c200'));
      svg.appendChild(line(s, X0, Y0, X1, Y0, 'stroke:var(--muted)'));
      svg.appendChild(line(s, X0, Y0, X0, Y1 - 5, 'stroke:var(--muted)'));
      for (var t = 6; t <= 22; t += 4) { svg.appendChild(txt(s, xt(t), Y0 + 14, 10, 'middle', 'fill:var(--muted)', t + ':00')); }
      svg.appendChild(txt(s, 4, Y1 - 12, 10, 'start', 'fill:var(--muted)', L('আপেক্ষিক গাঢ়তা', 'relative conc.')));
      SP.forEach(function (sp, j) {
        var d = '';
        for (var tt = T0; tt <= st.t + 1e-9; tt += 0.1) d += (d ? 'L' : 'M') + xt(tt).toFixed(1) + ' ' + yv(sp.fn(tt) * 0.95).toFixed(1);
        if (d) svg.appendChild(s('path', { d: d, style: 'fill:none;stroke:' + sp.c + ';stroke-width:2.2' }));
        var lx = [40, 100, 230, 300][j];
        svg.appendChild(rect(s, lx, 218, 12, 8, 'fill:' + sp.c));
        svg.appendChild(txt(s, lx + 16, 226, 10, 'start', 'fill:var(--text)', sp.n));
      });
      svg.appendChild(line(s, xt(st.t), Y0, xt(st.t), Y1 - 5, 'stroke:var(--text);stroke-dasharray:2 3'));
      var tt2 = st.t, msg;
      if (tt2 < 6) msg = L('ৰাতিপুৱাৰ আগত: পোহৰ নাই, বিক্ৰিয়া প্ৰায় নহয়।', 'Before dawn: no light, so hardly any reaction.');
      else if (tt2 < 9) msg = L('ৰাতিপুৱাৰ যান-বাহন: NO আৰু হাইড্ৰ\'কাৰ্বন বাঢ়ে; NO জাৰিত হৈ NO₂ হ\'বলৈ ধৰে।', 'Morning traffic: NO and hydrocarbons rise; NO begins to be oxidised to NO₂.');
      else if (tt2 < 12) msg = L('NO₂ সৰ্বোচ্চ: NO₂ →(hν) NO + O, তাৰ পিছত O + O₂ ⇌ O₃।', 'NO₂ peaks: NO₂ →(hν) NO + O, then O + O₂ ⇌ O₃.');
      else if (tt2 < 16) msg = L('দুপৰীয়াৰ চৰা ৰ\'দ: O₃ সৰ্বোচ্চ; O₃ আৰু NO₂ য়ে হাইড্ৰ\'কাৰ্বন জাৰিত কৰি ফৰ্মেলডিহাইড, এক্ৰ\'লিন, PAN দিয়ে — চকু খজুৱায়।', 'Strong midday sun: O₃ peaks; O₃ and NO₂ oxidise hydrocarbons to formaldehyde, acrolein and PAN, which sting the eyes.');
      else msg = L('আবেলি পোহৰ কমে: O₃ কমে (NO + O₃ → NO₂ + O₂); সন্ধিয়াৰ যান-বাহনে আকৌ NO দিয়ে।', 'Evening, the light fades: O₃ falls (NO + O₃ → NO₂ + O₂); evening traffic adds NO again.');
      out.innerHTML = L('সময় ', 'Time ') + '<b>' + Math.floor(st.t) + ':' + (st.t % 1 >= 0.5 ? '30' : '00') + '</b> — ' + msg +
        '<br><small>' + L('বক্ৰৰেখাবোৰৰ আকৃতি সাধাৰণ ধৰণৰ, জোখা তথ্য নহয়।', 'The curve shapes are typical, not measured data.') + '</small>';
    }
    var lp = k.loop(root, function (dt) { st.t += dt * 1.6; if (st.t >= T1) { st.t = T1; lp.stop(); btn.textContent = 'Play'; } tsl.input.value = st.t; tsl.out.textContent = f(st.t, 1); draw(); });
    var sel = k.select(L("ধুৱলীৰ প্ৰকাৰ", "Smog type"), [{ value: '0', label: L("আলোকৰাসায়নিক", "Photochemical") }, { value: '1', label: L("ধ্ৰুপদী (তুলনা)", "Classical (compare)") }], '0', function (v) { st.m = +v; draw(); });
    var tsl = k.slider(L("সময় (ঘণ্টা)", "Hour"), T0, T1, 0.5, st.t, function (v) { st.t = v; lp.stop(); btn.textContent = 'Play'; draw(); });
    var btn = k.button('Play', function () { if (lp.running) { lp.stop(); btn.textContent = 'Play'; } else { if (st.t >= T1) st.t = T0; st.m = 0; sel.select.value = '0'; lp.start(); btn.textContent = 'Pause'; } });
    root.appendChild(row(h, [sel.el, tsl.el, btn]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 8. ozone depletion chain */
  A.register('ozone-cycle', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 190;
    var COL = { O: 'var(--neg)', Cl: 'var(--ok)', C: 'var(--neutron)', F: 'var(--electron)', N: 'var(--alpha)', H: 'var(--grid)' };
    var SPEC = {
      'CF₂Cl₂': ['C', 'F', 'F', 'Cl', 'Cl'], 'Cl·': ['Cl'], '·CF₂Cl': ['C', 'F', 'F', 'Cl'], 'O₃': ['O', 'O', 'O'], 'ClO·': ['Cl', 'O'], 'O₂': ['O', 'O'], 'O': ['O'],
      'NO₂': ['N', 'O', 'O'], 'ClONO₂': ['Cl', 'O', 'N', 'O', 'O'], 'CH₄': ['C', 'H', 'H', 'H', 'H'], '·CH₃': ['C', 'H', 'H', 'H'], 'HCl': ['H', 'Cl'],
      'H₂O': ['H', 'O', 'H'], 'HOCl': ['H', 'O', 'Cl'], 'HNO₃': ['H', 'N', 'O', 'O', 'O'], 'Cl₂': ['Cl', 'Cl'], '·OH': ['O', 'H'], '2Cl·': ['Cl', 'Cl'], 'UV': [], 'hν': []
    };
    var MID = [
      { l: ['CF₂Cl₂', 'UV'], r: ['Cl·', '·CF₂Cl'], n: '(i)', d: L('CFC ষ্ট্ৰেট\'স্ফিয়াৰলৈ উঠে; UV য়ে C–Cl বান্ধনি ভাঙি Cl· মুক্ত কৰে।', 'The CFC drifts up to the stratosphere; UV breaks a C–Cl bond and frees Cl·.') },
      { l: ['Cl·', 'O₃'], r: ['ClO·', 'O₂'], n: '(ii)', d: L('Cl· য়ে এটা O₃ অণু ভাঙে।', 'Cl· destroys one O₃ molecule.'), o3: 1 },
      { l: ['ClO·', 'O'], r: ['Cl·', 'O₂'], n: '(iii)', d: L('ClO· য়ে O পৰমাণুৰ সৈতে বিক্ৰিয়া কৰি Cl· পুনৰ মুক্ত কৰে — চক্ৰ আকৌ আৰম্ভ।', 'ClO· reacts with an O atom and gives Cl· back, so the cycle starts again.') },
    ];
    var POLAR = [
      { l: ['ClO·', 'NO₂'], r: ['ClONO₂'], n: '(iv)', d: L('গ্ৰীষ্ম: ClO· আবদ্ধ হৈ ক্ল\'ৰিন নাইট্ৰেট হয় — অ\'জনৰ ক্ষতি নহয়।', 'Summer: ClO· is locked up as chlorine nitrate, so ozone is safe.') },
      { l: ['Cl·', 'CH₄'], r: ['·CH₃', 'HCl'], n: '(v)', d: L('গ্ৰীষ্ম: Cl· আবদ্ধ হৈ HCl হয়।', 'Summer: Cl· is locked up as HCl.') },
      { l: ['ClONO₂', 'H₂O'], r: ['HOCl', 'HNO₃'], n: '(vi)', d: L('শীত: মেৰু অঞ্চলীয় ষ্ট্ৰেট\'স্ফিয়াৰৰ ডাৱৰৰ পৃষ্ঠত জলবিশ্লেষণ।', 'Winter: hydrolysis on the surface of polar stratospheric clouds.') },
      { l: ['ClONO₂', 'HCl'], r: ['Cl₂', 'HNO₃'], n: '(vii)', d: L('শীত: ডাৱৰৰ পৃষ্ঠত Cl₂ জমা হয়।', 'Winter: Cl₂ builds up on the cloud surface.') },
      { l: ['HOCl', 'hν'], r: ['·OH', 'Cl·'], n: '(viii)', d: L('বসন্ত: সূৰ্য উভতি আহে; পোহৰে HOCl ভাঙি Cl· দিয়ে।', 'Spring: the Sun returns; light splits HOCl, giving Cl·.') },
      { l: ['Cl₂', 'hν'], r: ['2Cl·'], n: '(ix)', d: L('বসন্ত: Cl₂ ৰ আলোকবিয়োজন — বহুত Cl· একেলগে মুক্ত হয়।', 'Spring: photolysis of Cl₂ frees a burst of Cl·.') },
      { l: ['Cl·', 'O₃'], r: ['ClO·', 'O₂'], n: '(ii)', d: L('মুক্ত Cl· য়ে অ\'জন দ্ৰুতভাৱে ধ্বংস কৰে — অ\'জন ছিদ্ৰ।', 'The freed Cl· destroys ozone rapidly: the ozone hole.'), o3: 1 },
      { l: ['ClO·', 'O'], r: ['Cl·', 'O₂'], n: '(iii)', d: L('Cl· পুনৰ মুক্ত হয়।', 'Cl· is regenerated.') },
    ];
    var svg = svgEl(k, W, H, L("অ'জন ক্ষয়ৰ বিক্ৰিয়া", 'Ozone depletion reactions'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { m: 0, i: 0, o3: 0 };
    function seq() { return st.m === 0 ? MID : POLAR; }
    function mol(x, y, name) {
      var at = SPEC[name] || [];
      var g = s('g', {});
      if (!at.length) { g.appendChild(txt(s, x, y + 5, 14, 'middle', 'fill:#b8860b', name, 700)); svg.appendChild(g); return; }
      var w = at.length * 13;
      at.forEach(function (a, j) {
        var r = a === 'Cl' ? 9 : (a === 'H' ? 5 : 7.5);
        g.appendChild(circ(s, x - w / 2 + j * 13 + 6, y, r, 'fill:' + COL[a] + ';stroke:var(--text);stroke-width:.6'));
      });
      g.appendChild(txt(s, x, y + 28, 12, 'middle', 'fill:var(--text)', name, 700));
      svg.appendChild(g);
    }
    function draw() {
      clear(svg);
      var sq = seq(), stp = sq[st.i];
      svg.appendChild(txt(s, 200, 22, 12, 'middle', 'fill:var(--muted)', (st.m === 0 ? L('মধ্য-অক্ষাংশ', 'Mid-latitudes') : L('এণ্টাৰ্টিকা', 'Antarctica')) + ' · ' + L('পদক্ষেপ ', 'step ') + (st.i + 1) + '/' + sq.length + ' ' + stp.n));
      var xs = stp.l.length === 2 ? [48, 150] : [95];
      stp.l.forEach(function (n, j) { mol(xs[j], 80, n); if (j) svg.appendChild(txt(s, (xs[0] + xs[1]) / 2, 85, 16, 'middle', 'fill:var(--text)', '+')); });
      svg.appendChild(txt(s, 200, 86, 22, 'middle', 'fill:var(--text)', '→'));
      var xr = stp.r.length === 2 ? [250, 352] : [305];
      stp.r.forEach(function (n, j) { mol(xr[j], 80, n); if (j) svg.appendChild(txt(s, (xr[0] + xr[1]) / 2, 85, 16, 'middle', 'fill:var(--text)', '+')); });
      svg.appendChild(txt(s, 200, 150, 13, 'middle', 'fill:var(--text)', stp.l.join(' + ') + ' → ' + stp.r.join(' + ')));
      svg.appendChild(txt(s, 200, 176, 12, 'middle', 'fill:var(--neg)', L('ধ্বংস হোৱা O₃: ', 'O₃ destroyed: ') + st.o3, 700));
      out.innerHTML = '<b>' + stp.n + '</b> ' + stp.d + '<br>' + L('মুঠ (ii) + (iii): O₃ + O → 2O₂; Cl· শেষত অপৰিৱৰ্তিত থাকে, সেয়ে এটা Cl· য়ে বহুত O₃ ভাঙিব পাৰে।', 'Net (ii) + (iii): O₃ + O → 2O₂; Cl· comes out unchanged, so one Cl· can destroy many O₃ molecules.');
    }
    function next() {
      var sq = seq();
      st.i += 1;
      if (st.i >= sq.length) st.i = st.m === 0 ? 1 : sq.length - 2;   /* keep cycling (ii) → (iii) */
      if (sq[st.i].o3) st.o3 += 1;
      draw();
    }
    var sel = k.select(L("ক'ত", "Where"), [{ value: '0', label: L("মধ্য-অক্ষাংশ", "Mid-latitudes") }, { value: '1', label: L("এণ্টাৰ্টিকা (ঋতু অনুসৰি)", "Antarctic (seasons)") }], '0', function (v) { st.m = +v; st.i = 0; st.o3 = 0; draw(); });
    root.appendChild(row(h, [sel.el, k.button(L("পিছৰ পদক্ষেপ", "Next step"), next), k.button('Reset', function () { st.i = 0; st.o3 = 0; draw(); })]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 9. DO sag and BOD (Streeter–Phelps) */
  A.register('do-bod', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 230;
    var DOS = 10, K1 = 0.23, K2 = 0.5, TMAX = 10;   /* book: DO max ≈ 10 ppm in cold water; k1, k2 typical (per day) */
    var svg = svgEl(k, W, H, L('দ্ৰৱীভূত অক্সিজেন আৰু BOD', 'Dissolved oxygen and BOD'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { L0: 10, t: 0 };
    function DO(t) { var D = K1 * st.L0 / (K2 - K1) * (Math.exp(-K1 * t) - Math.exp(-K2 * t)); return Math.max(0, DOS - D); }
    var X0 = 40, X1 = 300, Y0 = 195, Y1 = 20;
    function xt(t) { return X0 + (X1 - X0) * t / TMAX; }
    function yd(v) { return Y0 - (Y0 - Y1) * v / 11; }
    function draw() {
      clear(svg);
      svg.appendChild(rect(s, X0, yd(6), X1 - X0, yd(0) - yd(6), 'fill:var(--bad);opacity:.08'));
      svg.appendChild(line(s, X0, yd(6), X1, yd(6), 'stroke:var(--bad);stroke-dasharray:4 3'));
      svg.appendChild(txt(s, X1, yd(6) - 4, 10, 'end', 'fill:var(--bad)', L('6 ppm: মাছৰ বৃদ্ধি ব্যাহত', '6 ppm: fish growth suffers')));
      svg.appendChild(line(s, X0, yd(10), X1, yd(10), 'stroke:var(--ok);stroke-dasharray:2 3'));
      svg.appendChild(txt(s, X1, yd(10) - 4, 10, 'end', 'fill:var(--ok)', L('10 ppm: সৰ্বোচ্চ', '10 ppm: maximum')));
      svg.appendChild(line(s, X0, Y0, X1, Y0, 'stroke:var(--muted)'));
      svg.appendChild(line(s, X0, Y0, X0, Y1, 'stroke:var(--muted)'));
      for (var d = 0; d <= 10; d += 2) svg.appendChild(txt(s, xt(d), Y0 + 13, 10, 'middle', 'fill:var(--muted)', String(d)));
      svg.appendChild(txt(s, (X0 + X1) / 2, Y0 + 26, 10, 'middle', 'fill:var(--muted)', L('দিন (আৱৰ্জনা মিহলি হোৱাৰ পিছত)', 'days after the waste enters')));
      for (var v = 0; v <= 10; v += 2) svg.appendChild(txt(s, X0 - 4, yd(v) + 4, 10, 'end', 'fill:var(--muted)', String(v)));
      svg.appendChild(txt(s, 4, Y1 - 6, 10, 'start', 'fill:var(--muted)', 'DO (ppm)'));
      var p = '', mn = 99, tm = 0;
      for (var t = 0; t <= TMAX + 1e-9; t += 0.1) { var y = DO(t); if (y < mn) { mn = y; tm = t; } p += (p ? 'L' : 'M') + xt(t).toFixed(1) + ' ' + yd(y).toFixed(1); }
      svg.appendChild(s('path', { d: p, style: 'fill:none;stroke:var(--electron);stroke-width:2.4' }));
      var cur = DO(st.t);
      svg.appendChild(circ(s, xt(st.t), yd(cur), 5, 'fill:var(--accent)'));
      /* river panel */
      var px = 315, pw = 75;
      svg.appendChild(rect(s, px, 30, pw, 150, 'fill:var(--electron);opacity:' + (0.1 + 0.25 * cur / 10).toFixed(2), 6));
      var fishOk = cur >= 6, alive = cur >= 2;
      for (var i = 0; i < 3; i++) {
        var fy = 60 + i * 40, fx = px + 20 + ((i * 17 + Math.round(st.t * 8)) % 30);
        svg.appendChild(s('path', { d: 'M' + fx + ' ' + fy + ' q 12 -8 24 0 q -12 8 -24 0 z M' + (fx + 24) + ' ' + fy + ' l 8 -6 v 12 z', style: 'fill:' + (fishOk ? 'var(--ok)' : (alive ? 'var(--accent)' : 'var(--neutron)')) + (alive ? '' : ';opacity:.5') }));
      }
      for (var b = 0; b < Math.min(30, Math.round(st.L0)); b++) svg.appendChild(circ(s, px + 6 + (b * 23) % (pw - 12), 170 - (b * 37) % 30, 1.6, 'fill:var(--muted)'));
      svg.appendChild(txt(s, px + pw / 2, 196, 10, 'middle', 'fill:var(--text)', L('নদী', 'River')));
      var cls = st.L0 < 5 ? L('পৰিষ্কাৰ পানী (BOD < 5 ppm)', 'clean water (BOD < 5 ppm)') : (st.L0 >= 17 ? L('অতি প্ৰদূষিত পানী (BOD ≥ 17 ppm)', 'highly polluted water (BOD ≥ 17 ppm)') : L('মধ্যমীয়াভাৱে প্ৰদূষিত (5–17 ppm)', 'moderately polluted (5–17 ppm)'));
      out.innerHTML = 'BOD = <b>' + st.L0 + ' ppm</b> → ' + cls + '<br>' +
        L('দিন ', 'Day ') + f(st.t, 1) + ': DO = <b>' + f(cur, 1) + ' ppm</b> — ' + (fishOk ? L('মাছ সুস্থ', 'fish are fine') : (alive ? L('মাছৰ বৃদ্ধি ব্যাহত', 'fish growth inhibited') : L('প্ৰায় অক্সিজেনহীন: অবাতীয় বেক্টেৰিয়া, দুৰ্গন্ধ', 'almost no oxygen: anaerobic bacteria, foul smell'))) +
        '<br>' + L('আটাইতকৈ কম DO ', 'Lowest DO ') + '<b>' + f(mn, 1) + ' ppm</b> ' + L('প্ৰায় ', 'at about day ') + f(tm, 1) + L(' দিনত', '') +
        '<br><small>' + L('Streeter–Phelps আৰ্হি; বেক্টেৰিয়াৰ অক্সিজেন খৰচৰ হাৰ ধ্ৰুৱক 0.23/দিন আৰু বায়ুৰ পৰা অক্সিজেন সোমোৱাৰ 0.5/দিন ধৰা হৈছে।', 'Streeter–Phelps model, assuming an oxygen-use rate constant of 0.23 per day and re-aeration of 0.5 per day.') + '</small>';
    }
    var lp = k.loop(root, function (dt) { st.t += dt * 1.5; if (st.t >= TMAX) { st.t = TMAX; lp.stop(); btn.textContent = 'Play'; } draw(); });
    var sl = k.slider('BOD (ppm)', 0, 40, 1, st.L0, function (v) { st.L0 = v; draw(); });
    var btn = k.button('Play', function () { if (lp.running) { lp.stop(); btn.textContent = 'Play'; } else { if (st.t >= TMAX) st.t = 0; lp.start(); btn.textContent = 'Pause'; } });
    root.appendChild(row(h, [sl.el, btn, k.button(L("আকৌ আৰম্ভ", "Restart"), function () { st.t = 0; draw(); })]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 10. drinking-water checker */
  A.register('water-checker', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 230;
    var METALS = [['Fe', 0.2], ['Mn', 0.05], ['Al', 0.2], ['Cu', 3.0], ['Zn', 5.0], ['Cd', 0.005]];   /* book Table 14.2, ppm */
    var PRE = [
      { n: L("ভাল নলৰ পানী", "Good tap water"), v: { F: 1.0, Pb: 10, S: 150, N: 10, mi: 0, m: 0.1 } },
      { n: L("ফ্লুৰাইডযুক্ত কুঁৱা", "Fluoride-rich well"), v: { F: 4.5, Pb: 5, S: 200, N: 20, mi: 0, m: 0.15 } },
      { n: L("পুৰণি লেড পাইপ", "Old lead pipes"), v: { F: 0.8, Pb: 120, S: 100, N: 15, mi: 3, m: 1.5 } },
      { n: L("পথাৰৰ কুঁৱা (সাৰ)", "Farm well (fertiliser)"), v: { F: 0.6, Pb: 10, S: 620, N: 95, mi: 1, m: 0.03 } },
      { n: L("উদ্যোগৰ বৰ্জিত পানী", "Industrial outflow"), v: { F: 1.2, Pb: 40, S: 300, N: 30, mi: 5, m: 0.02 } },
    ];
    var svg = svgEl(k, W, H, L('খোৱা পানীৰ মানদণ্ড', 'Drinking-water standards'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { F: 1.0, Pb: 10, S: 150, N: 10, mi: 0, m: 0.1 };
    function draw() {
      clear(svg);
      var met = METALS[st.mi];
      var items = [
        { n: 'F⁻', v: st.F, lim: 2, u: 'ppm', show: f(st.F, 1) },
        { n: 'Pb', v: st.Pb, lim: 50, u: 'ppb', show: String(st.Pb) },
        { n: 'SO₄²⁻', v: st.S, lim: 500, u: 'ppm', show: String(st.S) },
        { n: 'NO₃⁻', v: st.N, lim: 50, u: 'ppm', show: String(st.N) },
        { n: met[0], v: st.m, lim: met[1], u: 'ppm', show: String(parseFloat(st.m.toPrecision(3))) },
      ];
      var bx = 70, bw = 250;
      svg.appendChild(line(s, bx + bw / 2, 12, bx + bw / 2, 205, 'stroke:var(--text);stroke-width:1.5;stroke-dasharray:4 3'));
      svg.appendChild(txt(s, bx + bw / 2, 222, 10, 'middle', 'fill:var(--text)', L('সীমা', 'limit')));
      svg.appendChild(txt(s, bx, 222, 10, 'start', 'fill:var(--muted)', '0'));
      svg.appendChild(txt(s, bx + bw, 222, 10, 'end', 'fill:var(--muted)', '2×'));
      var bad = [];
      items.forEach(function (it, i) {
        var y = 20 + i * 38, r = it.v / it.lim, over = r > 1;
        svg.appendChild(txt(s, bx - 8, y + 13, 12, 'end', 'fill:var(--text)', it.n, 700));
        svg.appendChild(rect(s, bx, y, bw, 18, 'fill:var(--grid)', 4));
        svg.appendChild(rect(s, bx, y, Math.max(2, bw / 2 * Math.min(r, 2)), 18, over ? 'fill:var(--bad)' : 'fill:var(--ok)', 4));
        svg.appendChild(txt(s, bx + bw + 6, y + 13, 10, 'start', 'fill:var(--text)', it.show + ' ' + it.u));
        if (over) bad.push(it.n);
      });
      var msgs = [];
      if (st.F < 0.5) msgs.push(L('F⁻ বহুত কম — দাঁত ক্ষয়ৰ আশংকা (প্ৰায় 1 ppm বাঞ্ছনীয়)।', 'F⁻ too low: risk of tooth decay (about 1 ppm is desirable).'));
      else if (st.F <= 2) msgs.push(L('F⁻ ঠিক আছে (প্ৰায় 1 ppm বাঞ্ছনীয়)।', 'F⁻ fine (about 1 ppm is desirable).'));
      else if (st.F <= 10) msgs.push(L('F⁻ 2 ppm তকৈ বেছি — দাঁতত মুগা বৰণৰ দাগ (mottling)।', 'F⁻ above 2 ppm: brown mottling of teeth.'));
      else msgs.push(L('F⁻ 10 ppm তকৈ বেছি — হাড় আৰু দাঁতৰ ক্ষতি।', 'F⁻ above 10 ppm: harmful to bones and teeth.'));
      if (st.Pb > 50) msgs.push(L('লেড 50 ppb তকৈ বেছি — বৃক্ক, যকৃৎ আৰু প্ৰজনন তন্ত্ৰৰ ক্ষতি।', 'Lead above 50 ppb: damages kidney, liver and reproductive system.'));
      if (st.S > 500) msgs.push(L('ছালফেট 500 ppm তকৈ বেছি — পেটচলা।', 'Sulphate above 500 ppm: laxative effect.'));
      if (st.N > 50) msgs.push(L('নাইট্ৰেট 50 ppm তকৈ বেছি — মেটহিম\'গ্ল\'বিনেমিয়া (ব্লু বেবি ছিনড্ৰ\'ম)।', 'Nitrate above 50 ppm: methemoglobinemia (blue baby syndrome).'));
      if (st.m > met[1]) msgs.push(met[0] + L(' ৰ সৰ্বোচ্চ সীমা ', ' exceeds its limit of ') + met[1] + ' ppm' + L(' অতিক্ৰম কৰিছে।', '.'));
      out.innerHTML = (bad.length ? '<b>' + L('খোৱাৰ উপযোগী নহয়', 'Not fit to drink') + '</b> (' + bad.join(', ') + ')' : '<b>' + L('খোৱাৰ উপযোগী', 'Fit to drink') + '</b>' + L(' — সকলো মান সীমাৰ ভিতৰত', ': all values within the limits')) + '<br>' + msgs.join('<br>') +
        '<br><small>' + L('সীমা: F⁻ 2 ppm (mottling), Pb 50 ppb, SO₄²⁻ 500 ppm, NO₃⁻ 50 ppm, ধাতু — তালিকা 14.2।', 'Limits: F⁻ 2 ppm (mottling), Pb 50 ppb, SO₄²⁻ 500 ppm, NO₃⁻ 50 ppm, metals from Table 14.2.') + '</small>';
    }
    function setS(sl, v, d) { sl.input.value = v; sl.out.textContent = d === undefined ? String(v) : f(v, d); }
    var sF = k.slider('F⁻ (ppm)', 0, 12, 0.1, st.F, function (v) { st.F = v; draw(); });
    var sP = k.slider('Pb (ppb)', 0, 150, 5, st.Pb, function (v) { st.Pb = v; draw(); });
    var sS = k.slider('SO₄²⁻ (ppm)', 0, 800, 10, st.S, function (v) { st.S = v; draw(); });
    var sN = k.slider('NO₃⁻ (ppm)', 0, 150, 5, st.N, function (v) { st.N = v; draw(); });
    var sM = k.slider(L("ধাতু (ppm)", "Metal (ppm)"), 0, 0.4, 0.01, st.m, function (v) { st.m = v; draw(); });
    function metalRange() { var lim = METALS[st.mi][1]; sM.input.max = lim * 2; sM.input.step = lim / 20; }
    var mSel = k.select(L("ধাতু", "Metal"), opts(METALS, function (o) { return o[0]; }), '0', function (v) { st.mi = +v; metalRange(); st.m = METALS[st.mi][1] / 2; setS(sM, st.m); draw(); });
    var pSel = k.select(L("নমুনা", "Sample"), opts(PRE, function (o) { return o.n; }), '0', function (v) {
      var p = PRE[+v].v; Object.keys(p).forEach(function (x) { st[x] = p[x]; });
      mSel.select.value = String(st.mi); metalRange();
      setS(sF, st.F, 1); setS(sP, st.Pb); setS(sS, st.S); setS(sN, st.N); setS(sM, st.m); draw();
    });
    metalRange();
    root.appendChild(row(h, [pSel.el, mSel.el]));
    root.appendChild(row(h, [sF.el, sP.el, sS.el, sN.el, sM.el]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 11. pesticide build-up along the food chain */
  A.register('biomagnification', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 250;
    var LV = [L('পানী', 'Water'), L('জলজ উদ্ভিদ', 'Aquatic plants'), L('সৰু মাছ', 'Small fish'), L('ডাঙৰ মাছ', 'Large fish'), L('অতি ডাঙৰ মাছ', 'Very large fish'), L('মানুহ', 'Humans')];
    var svg = svgEl(k, W, H, L('খাদ্যশৃংখলত কীটনাশক', 'Pesticide in the food chain'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { e: -5, n: 0 };   /* water concentration = 10^e ppm */
    function conc(i) { return Math.pow(10, st.e + i); }
    function fmt(x) {
      if (x >= 0.01) return String(parseFloat(x.toPrecision(3)));
      var e = Math.floor(Math.log10(x) + 1e-9), m = x / Math.pow(10, e);
      return (Math.abs(m - 1) < 1e-6 ? '' : f(m, 1) + ' × ') + '10' + String(e).split('').map(function (c) { return { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }[c]; }).join('');
    }
    function draw() {
      clear(svg);
      var cx = 140, top = 15, bot = 235, n = LV.length;
      for (var i = 0; i < n; i++) {
        var y1 = bot - (i + 1) * (bot - top) / n, y0 = bot - i * (bot - top) / n;
        var w0 = 120 * (1 - i / n) + 8, w1 = 120 * (1 - (i + 1) / n) + 8;
        var on = i <= st.n;
        var heat = Math.round(120 - 120 * i / (n - 1));
        svg.appendChild(s('path', { d: 'M' + (cx - w0) + ' ' + y0 + ' L' + (cx - w1) + ' ' + (y1 + 2) + ' L' + (cx + w1) + ' ' + (y1 + 2) + ' L' + (cx + w0) + ' ' + y0 + ' z',
          style: on ? 'fill:hsl(' + heat + ',70%,55%);opacity:.85' : 'fill:var(--grid)' }));
        svg.appendChild(txt(s, cx, (y0 + y1) / 2 + 5, 11, 'middle', on ? 'fill:#111' : 'fill:var(--muted)', LV[i], 700));
        if (on) {
          svg.appendChild(txt(s, 275, (y0 + y1) / 2 + 5, 11, 'start', 'fill:var(--text)', fmt(conc(i)) + ' ppm', 700));
          if (i) svg.appendChild(txt(s, 262, y0 + 1, 10, 'middle', 'fill:var(--neg)', '×10'));
        }
      }
      var c = conc(st.n);
      out.innerHTML = L('স্তৰ: ', 'Level: ') + '<b>' + LV[st.n] + '</b> · ' + L('গাঢ়তা ', 'concentration ') + '<b>' + fmt(c) + ' ppm</b> (' + L('পানীৰ ', '') + fmt(Math.pow(10, st.n)) + L(' গুণ', ' × the water value') + ')<br>' +
        (st.n === LV.length - 1 ? L('জীৱক্ৰমক্ষয়হীন কীটনাশক (DDT, এলড্ৰিন, ডায়েলড্ৰিন) দেহত জমা হৈ শেষত মানুহৰ বিপাকীয় আৰু শাৰীৰিক বিসংগতি কৰে।', 'Non-biodegradable pesticides (DDT, aldrin, dieldrin) build up in the body and end up causing metabolic and physiological disorders in people.')
          : L('কীটনাশক পানীত অদ্ৰৱণীয় আৰু জীৱক্ৰমক্ষয়হীন; ই খাদ্যৰ লগত ওপৰৰ পৌষ্টিক স্তৰলৈ যায়।', 'The pesticide is insoluble in water and non-biodegradable; it passes up with food to the next trophic level.')) +
        '<br><small>' + L('কিতাপৰ চিত্ৰ 14.3: প্ৰতিটো পৌষ্টিক স্তৰত গাঢ়তা প্ৰায় 10 গুণ বাঢ়ে।', 'Book Fig. 14.3: the concentration rises about 10 times at each trophic level.') + '</small>';
    }
    var sl = k.slider(L("পানীত গাঢ়তাৰ log₁₀ (ppm)", "log₁₀ water conc. (ppm)"), -6, -3, 1, st.e, function (v) { st.e = v; draw(); });
    root.appendChild(row(h, [sl.el, k.button(L("পিছৰ স্তৰ", "Next level"), function () { st.n = Math.min(LV.length - 1, st.n + 1); draw(); }), k.button('Reset', function () { st.n = 0; draw(); })]));
    root.appendChild(out);
    draw();
  });

  /* ================================================================== 12. old versus green methods */
  A.register('green-chem', function (root, k) {
    var h = k.h, s = k.s, W = 400, H = 200;
    var PR = [
      { n: L("শুকান পৰিষ্কাৰকৰণ", "Dry cleaning"), old: ['Cl₂C=CCl₂', L('ভূমিজল প্ৰদূষণ', 'pollutes ground water'), L('কেন্সাৰ কাৰক বুলি সন্দেহ', 'suspected carcinogen')],
        neu: [L('তৰল CO₂ + অপমাৰ্জক', 'liquid CO₂ + detergent'), L('ভূমিজলৰ কম ক্ষতি', 'less harm to ground water'), L('লণ্ড্ৰীত H₂O₂: কম পানী', 'H₂O₂ in laundry: less water')] },
      { n: L("কাগজৰ বিৰঞ্জন", "Paper bleaching"), old: ['Cl₂', L('বিষাক্ত গেছ', 'toxic gas'), ''],
        neu: [L('H₂O₂ + অনুঘটক', 'H₂O₂ + catalyst'), L('দ্ৰুত বিৰঞ্জন', 'faster bleaching'), ''] },
      { n: L("ইথানেল সংশ্লেষণ", "Ethanal synthesis"), old: [L('জৈৱ দ্ৰাৱক মাধ্যম', 'organic solvent medium'), L('বেনজিন, টলুইন, CCl₄: বিষাক্ত', 'benzene, toluene, CCl₄: toxic'), ''],
        neu: [L('জলীয় মাধ্যম, Pd(II)/Cu(II)', 'water, Pd(II)/Cu(II)'), 'CH₂=CH₂ + ½O₂ → CH₃CHO', L('উৎপাদন 90%', 'yield 90%')], ae: true },
      { n: L("ঘোলা পানী পৰিষ্কাৰ", "Clearing turbid water"), old: [L('এলাম (ফিটকিৰি)', 'alum'), L('পানীত বিষাক্ত আয়ন বাঢ়ে', 'leaves toxic ions'), ''],
        neu: [L('তেতেলী গুটিৰ গুড়ি', 'tamarind seed powder'), L('অবিষাক্ত, জৈৱবিভংগনক্ষম', 'non-toxic, biodegradable'), L('সস্তীয়া, কৃষিজ আৱৰ্জনা', 'cheap, farm waste')] },
    ];
    var svg = svgEl(k, W, H, L('সেউজ ৰসায়ন', 'Green chemistry'));
    root.appendChild(svg);
    var out = readout(h);
    var st = { i: 0, g: 0 };
    function card(x, title, lines, colr, on) {
      svg.appendChild(rect(s, x, 14, 180, 150, 'fill:' + colr + ';opacity:' + (on ? '.22' : '.08') + ';stroke:' + colr + ';stroke-width:' + (on ? 2 : 1), 8));
      svg.appendChild(txt(s, x + 90, 36, 13, 'middle', 'fill:var(--text)', title, 700));
      lines.forEach(function (t, j) { if (t) svg.appendChild(txt(s, x + 90, 70 + j * 30, j ? 11 : 12, 'middle', 'fill:var(--text)', t, j ? 400 : 700)); });
    }
    function draw() {
      clear(svg);
      var p = PR[st.i];
      card(10, L('পুৰণি পদ্ধতি', 'Old method'), p.old, 'var(--bad)', st.g === 0);
      card(210, L('সেউজ পদ্ধতি', 'Green method'), p.neu, 'var(--ok)', st.g === 1);
      svg.appendChild(txt(s, 200, 94, 20, 'middle', 'fill:var(--text)', '→'));
      var extra = '';
      if (p.ae) {
        var mE = 2 * 12.01 + 4 * 1.008, mO = 16.00, mP = 2 * 12.01 + 4 * 1.008 + 16.00, ae = 100 * mP / (mE + mO);
        svg.appendChild(rect(s, 210, 172, 180, 10, 'fill:var(--grid)', 3));
        svg.appendChild(rect(s, 210, 172, 180 * 0.9, 10, 'fill:var(--ok)', 3));
        svg.appendChild(txt(s, 205, 181, 10, 'end', 'fill:var(--muted)', L('উৎপাদন 90%', 'yield 90%')));
        extra = '<br>' + L('পৰমাণু-অৰ্থনীতি = উৎপাদৰ ভৰ ÷ বিক্ৰিয়কৰ মুঠ ভৰ = ', 'Atom economy = mass of product ÷ total mass of reactants = ') + f(mP, 2) + ' ÷ (' + f(mE, 2) + ' + ' + f(mO, 2) + ') = <b>' + f(ae, 0) + '%</b> — ' +
          L('সকলো পৰমাণু উৎপাদলৈ যায়, উপজাত নাই।', 'every atom ends up in the product; no by-product.');
      }
      out.innerHTML = '<b>' + (st.g === 0 ? L('পুৰণি: ', 'Old: ') + p.old.filter(Boolean).join('; ') : L('সেউজ: ', 'Green: ') + p.neu.filter(Boolean).join('; ')) + '</b>' + extra +
        '<br>' + L('সেউজ ৰসায়নৰ লক্ষ্য: বিক্ৰিয়কৰ প্ৰায় 100% আকাংক্ষিত উৎপাদলৈ, সম্ভৱ হ\'লে পানী মাধ্যম, কম শক্তি আৰু কম আৱৰ্জনা।', 'The aims of green chemistry: nearly 100% of the reactants into the wanted product, water as the medium where possible, less energy and less waste.');
    }
    var sel = k.select(L("প্ৰক্ৰিয়া", "Process"), opts(PR, function (o) { return o.n; }), '0', function (v) { st.i = +v; st.g = 0; draw(); });
    root.appendChild(row(h, [sel.el, k.button(L("পুৰণি পদ্ধতি", "Old method"), function () { st.g = 0; draw(); }), k.button(L("সেউজ পদ্ধতি", "Green method"), function () { st.g = 1; draw(); })]));
    root.appendChild(out);
    draw();
  });
})();
