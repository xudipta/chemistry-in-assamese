/* Chapter page: loads content/<class>/<chapter>/chapter.json (+ quiz.json) and renders it.
   Other languages sit next to them as chapter.<code>.json / quiz.<code>.json (see assets/js/core/i18n.js).
   Block types: p, list, table, formula, note, anim.  See docs/ADDING_A_CHAPTER.md. */
(function () {
  'use strict';
  var C = window.Chem, I = C.i18n;
  C.initTheme(document.getElementById('theme-btn'));
  I.mountSwitch(document.getElementById('theme-btn'));
  C.registerServiceWorker();

  var root = document.getElementById('chapter');
  var chapterId = new URLSearchParams(location.search).get('c') || '';
  /* only allow ids like class-11/ch02-structure-of-atom */
  if (!/^class-\d+\/[a-z0-9-]+$/.test(chapterId)) {
    root.innerHTML = '<p class="loading">' + I.ui('Chapter not found.') + ' <a href="index.html">' + I.ui('Back to home') + '</a>.</p>';
    return;
  }
  var base = 'content/' + chapterId + '/';
  var glossary = {};
  var shown = 'as';            /* language of the text currently on screen */
  var scriptsReady;

  /* ---- inline markup: **bold**, ^{sup}, _{sub}, [[glossary-key]] (input is escaped first) ---- */
  function inline(text) {
    var x = C.esc(text).replace(/\n/g, '<br>');
    x = x.replace(/\[\[([\w-]+)\]\]/g, function (m, k) {
      var g = glossary[k];
      if (!g) return m;
      /* the reader's language in the line; the other language's name and the meaning appear on tap, hover or keyboard focus */
      var main = shown === 'en' ? C.esc(g.en) : C.esc(g.as);
      var other = shown === 'en' ? '<span lang="as">' + C.esc(g.as) + '</span>' : C.esc(g.en);
      return '<span class="term" tabindex="0">' + main + '<span class="term-pop" role="tooltip"><b>' + other + '</b> \u2014 ' + C.esc(g.def) + '</span></span>';
    });
    x = x.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    x = x.replace(/\^\{(.+?)\}/g, '<sup>$1</sup>').replace(/_\{(.+?)\}/g, '<sub>$1</sub>');
    return x;
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }

  /* keep a glossary popover inside the screen; Escape closes it */
  function placeTermPop(e) {
    var term = e.target.closest && e.target.closest('.term'); if (!term) return;
    var pop = term.querySelector('.term-pop'); if (!pop) return;
    pop.style.left = '0px';
    var r = pop.getBoundingClientRect(), over = r.right - (window.innerWidth - 8);
    if (over > 0) pop.style.left = -Math.min(over, Math.max(0, r.left - 8)) + 'px';
  }
  document.addEventListener('mouseover', placeTermPop);
  document.addEventListener('focusin', placeTermPop);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    [].forEach.call(document.querySelectorAll('.term'), function (t) {
      var pop = t.querySelector('.term-pop');
      if (pop && pop.offsetParent !== null) t.classList.add('dismissed');
    });
    if (document.activeElement && document.activeElement.classList.contains('term')) document.activeElement.blur();
  });
  document.addEventListener('mouseout', function (e) { var t = e.target.closest && e.target.closest('.term'); if (t) t.classList.remove('dismissed'); });
  document.addEventListener('focusin', function (e) { var t = e.target.closest && e.target.closest('.term'); if (t) t.classList.remove('dismissed'); });

  /* callout kinds: key (key idea of a section), example, remember, exam (exam tip), warn, try. A note may set "kind"; otherwise it is read from its label. */
  var NOTE_ICON = {
    key: '<svg class="note-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.4 5.9.9-4.3 4.1 1 5.9L12 16.5 6.8 19.3l1-5.9L3.5 9.3l5.9-.9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    example: '<svg class="note-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7v14a2 2 0 0 1 2-2h5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    remember: '<svg class="note-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    exam: '<svg class="note-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    warn: '<svg class="note-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v5M12 17.5v.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    try: '<svg class="note-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4 11-11 3 3L8 19zM14 7l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>'
  };
  function noteKind(b) {
    if (b.kind && NOTE_ICON[b.kind]) return b.kind;
    var l = b.label || '';
    if (/^(Example|Worked example|উদাহৰণ|সমাধান কৰা উদাহৰণ)/.test(l)) return 'example';
    if (/Exam|পৰীক্ষা/.test(l)) return 'exam';
    if (/Careful|misconception|Limitation|সাৱধান|ভুল ধাৰণা|সীমাবদ্ধতা/.test(l)) return 'warn';
    return 'remember';
  }

  /* A table that is wider than the screen scrolls inside its own box. Show a "swipe" hint until it is scrolled and let
     keyboard users scroll it (the box gets focus and a label only while it actually overflows). */
  function tableBox(wrap) {
    var box = el('div', 'table-box');
    var hint = el('div', 'table-hint', I.ui('Swipe sideways to see more') + ' \u2192');
    hint.hidden = true; hint.setAttribute('aria-hidden', 'true');
    box.appendChild(wrap); box.appendChild(hint);
    var touched = false;
    function measure() {
      var over = wrap.scrollWidth > wrap.clientWidth + 2;
      if (over) { wrap.setAttribute('tabindex', '0'); wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', I.ui('Scrollable table')); }
      else { wrap.removeAttribute('tabindex'); wrap.removeAttribute('role'); wrap.removeAttribute('aria-label'); }
      var atEnd = wrap.scrollLeft + wrap.clientWidth >= wrap.scrollWidth - 2;
      hint.hidden = !over || touched || atEnd;
    }
    wrap.addEventListener('scroll', function () { if (wrap.scrollLeft > 8) touched = true; measure(); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(wrap); else window.addEventListener('resize', measure);
    return box;
  }

  var renderers = {
    p: function (b) { return el('p', '', inline(b.text)); },
    list: function (b) {
      var l = el(b.ordered ? 'ol' : 'ul');
      b.items.forEach(function (i) { l.appendChild(el('li', '', inline(i))); });
      return l;
    },
    table: function (b) {
      var wrap = el('div', 'table-wrap');
      var t = el('table');
      var head = '<thead><tr>' + b.head.map(function (h) { return '<th scope="col">' + inline(h) + '</th>'; }).join('') + '</tr></thead>';
      var body = '<tbody>' + b.rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody>';
      t.innerHTML = head + body;
      wrap.appendChild(t);
      return tableBox(wrap);
    },
    formula: function (b) {
      return el('div', 'formula', (b.label ? '<span class="lbl">' + inline(b.label) + '</span>' : '') + inline(b.text));
    },
    note: function (b) {
      var kind = noteKind(b);
      var label = b.label || ({ key: I.ui('Key idea'), try: I.t('নিজে কৰি চাওক', 'Try it yourself'), exam: I.t('পৰীক্ষাৰ বাবে', 'Exam tip'), warn: I.t('সাৱধান', 'Careful'), example: I.t('উদাহৰণ', 'Example') }[kind] || I.t('মনত ৰাখিব', 'Remember'));
      var n = el('div', 'note ' + kind);
      n.appendChild(el('div', 'note-head', NOTE_ICON[kind] + '<span class="lbl">' + inline(label) + '</span>'));
      n.appendChild(el('div', 'note-body', inline(b.text)));
      return n;
    },
    anim: function (b) {
      /* a collapsed "Try it" card: the animation is mounted the first time it is opened */
      var openAll = /[?&]open=all\b/.test(location.search), mounted = false;
      var fig = el('figure', 'anim');
      var btn = el('button', 'anim-title anim-toggle'); btn.type = 'button';
      btn.innerHTML = '<span class="anim-kicker">' + C.esc(I.ui('Try it')) + '</span><span class="anim-name">' + inline(b.title || '') + '</span><span class="sec-chev"></span>';
      var body = el('div', 'anim-card'); body.id = 'anim-' + (++animCount);
      btn.setAttribute('aria-controls', body.id);
      if (b.caption) body.appendChild(el('p', 'anim-cap', inline(b.caption)));
      var host = el('div', 'anim-host');
      body.appendChild(host);
      fig.appendChild(btn); fig.appendChild(body);
      function set(open) {
        btn.setAttribute('aria-expanded', String(open)); body.hidden = !open; fig.classList.toggle('collapsed', !open);
        if (open && !mounted) { mounted = true; scriptsReady.then(function () { window.ChemAnim.mount(b.name, host); }); }
      }
      btn.addEventListener('click', function () { set(body.hidden); });
      set(openAll);
      return fig;
    }
  };
  var animCount = 0;

  /* scripts are loaded once per page, however many times the chapter is re-rendered */
  var loaded = {};
  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('Failed to load ' + src)); };
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }
  function loadScripts(list) {
    return list.reduce(function (p, src) { return p.then(function () { return loadScript(src); }); }, Promise.resolve());
  }

  /* one question per screen: progress, instant feedback with the explanation, a result screen and "retry wrong answers".
     Keyboard: Tab/Enter on the options, or the number keys 1-4; Enter/Right arrow for the next screen. Only a full run saves a score. */
  function renderQuiz(quiz, container, subset) {
    var all = quiz.questions, total = all.length;
    var order = subset || all.map(function (q, i) { return i; });
    var pos = 0, correct = 0, wrong = [];
    function run() {
      container.innerHTML = '';
      if (pos >= order.length) return result();
      var qi = order[pos], q = all[qi];
      var card = el('div', 'q quiz-step');
      var prog = el('div', 'quiz-prog');
      prog.appendChild(el('span', 'quiz-count', I.t('প্ৰশ্ন ' + (pos + 1) + ' / ' + order.length, 'Question ' + (pos + 1) + ' of ' + order.length)));
      var bar = el('span', 'quiz-bar', '<span></span>'); bar.firstChild.style.width = Math.round(100 * pos / order.length) + '%';
      bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', String(order.length)); bar.setAttribute('aria-valuenow', String(pos));
      bar.setAttribute('aria-label', I.ui('Quiz progress'));
      prog.appendChild(bar); card.appendChild(prog);
      var qt = el('p', 'qt', inline(q.q)); qt.id = 'qt-' + qi; card.appendChild(qt);
      var group = el('div', 'opts'); group.setAttribute('role', 'group'); group.setAttribute('aria-labelledby', qt.id);
      var explain = el('div', 'explain'); explain.hidden = true; explain.setAttribute('aria-live', 'polite');
      var next = el('button', 'btn primary quiz-next', pos + 1 < order.length ? I.t('পৰৱৰ্তী প্ৰশ্ন →', 'Next question →') : I.t('ফলাফল চাওক', 'See result'));
      next.type = 'button'; next.hidden = true;
      var answered = false;
      var buttons = q.options.map(function (o, oi) {
        var b = el('button', 'opt', '<span class="opt-key" aria-hidden="true">' + (oi + 1) + '</span><span class="opt-text">' + inline(o) + '</span>');
        b.type = 'button';
        b.addEventListener('click', function () { choose(oi, b); });
        group.appendChild(b);
        return b;
      });
      function choose(oi, b) {
        if (answered) return; answered = true;
        buttons.forEach(function (x, xi) { x.disabled = true; if (xi === q.answer) x.classList.add('right'); });
        if (oi === q.answer) correct++; else { b.classList.add('wrong'); wrong.push(qi); }
        explain.innerHTML = '<strong>' + (oi === q.answer ? I.t('✔ শুদ্ধ। ', '✔ Correct. ') : I.t('✘ ভুল। ', '✘ Incorrect. ')) + '</strong>' + inline(q.explain || '');
        explain.hidden = false; next.hidden = false; next.focus();
      }
      next.addEventListener('click', function () { pos++; run(); var top = container.querySelector('.quiz-step, .quiz-result'); if (top && top.scrollIntoView) top.scrollIntoView({ block: 'nearest' }); });
      card.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var n = parseInt(e.key, 10);
        if (!answered && n >= 1 && n <= buttons.length) { e.preventDefault(); choose(n - 1, buttons[n - 1]); }
        else if (answered && e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      });
      card.appendChild(group); card.appendChild(explain); card.appendChild(next);
      container.appendChild(card);
    }
    function result() {
      var box = el('div', 'quiz-result'); box.setAttribute('tabindex', '-1');
      var score = el('p', 'score');
      var line = I.t('আপোনাৰ নম্বৰ: ', 'Your score: ') + correct + ' / ' + order.length;
      if (!subset) {
        var prev = C.Progress.get(chapterId).quiz;
        var best = prev && prev.total === total && prev.score > correct ? prev : { score: correct, total: total };
        C.Progress.update(chapterId, { quiz: best });
        if (best.score > correct) line += ' \u00b7 ' + I.ui('Best score') + ': ' + best.score + ' / ' + total;
      }
      score.textContent = line;
      box.appendChild(score);
      box.appendChild(el('p', '', correct === order.length ? I.t('চমৎকাৰ! সকলো শুদ্ধ।', 'Excellent! All correct.') : I.t(wrong.length + 'টা প্ৰশ্ন আকৌ চাব পাৰে।', wrong.length + ' question(s) to review.')));
      if (wrong.length) {
        var rw = el('button', 'btn primary', I.t('ভুল প্ৰশ্নবোৰ আকৌ চেষ্টা কৰক', 'Retry wrong answers')); rw.type = 'button';
        rw.addEventListener('click', function () { renderQuiz(quiz, container, wrong.slice()); });
        box.appendChild(rw);
      }
      var again = el('button', 'btn', I.ui('Try again')); again.type = 'button';
      again.addEventListener('click', function () { renderQuiz(quiz, container); });
      box.appendChild(again);
      container.appendChild(box); box.focus();
    }
    run();
  }

  function glossaryTable() {
    var keys = Object.keys(glossary), en = shown === 'en';
    var cell = function (txt, isAs) { return '<td' + (isAs ? ' lang="as"' : '') + '>' + C.esc(txt) + '</td>'; };
    var head = (en ? ['English', 'Assamese', 'Meaning'] : ['Assamese', 'English', 'Meaning']).map(function (x) { return I.ui(x); });
    var wrap = el('div', 'table-wrap'), t = el('table');
    t.innerHTML = '<thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      keys.map(function (k) {
        var g = glossary[k];
        return '<tr>' + (en ? cell(g.en, false) + cell(g.as, true) : cell(g.as, false) + cell(g.en, false)) + cell(g.def, false).replace('<td>', '<td style="white-space:normal;min-width:240px">') + '</tr>';
      }).join('') + '</tbody>';
    wrap.appendChild(t);
    return tableBox(wrap);
  }

  /* ---- collapsible sections (accordion): the first section starts open, the rest collapsed ---- */
  var openIds = null, accHash = null;   /* open sections survive a language switch within the page */

  function setupAccordion(toc) {
    var secs = [].slice.call(root.querySelectorAll('section.sec'));
    if (!toc || secs.length < 2) return;
    var allOpen = /[?&]open=all\b/.test(location.search);
    if (!openIds) openIds = {};
    var byId = {};
    secs.forEach(function (sec, i) {
      var h2 = sec.querySelector(':scope > h2');
      if (!h2) return;
      var body = el('div', 'sec-body'); body.id = sec.id + '-body';
      while (h2.nextSibling) body.appendChild(h2.nextSibling);
      sec.appendChild(body);
      var btn = el('button', 'sec-toggle'); btn.type = 'button';
      while (h2.firstChild) btn.appendChild(h2.firstChild);
      var rm = el('span', 'read-mark', '\u2713'); rm.setAttribute('role', 'img'); rm.setAttribute('aria-label', I.ui('Read'));
      btn.appendChild(rm);
      btn.appendChild(el('span', 'sec-chev'));
      btn.setAttribute('aria-controls', body.id);
      h2.appendChild(btn);
      byId[sec.id] = { sec: sec, btn: btn };
      btn.addEventListener('click', function () { set(sec.id, sec.classList.contains('collapsed')); });
    });
    function set(id, open) {
      var r = byId[id]; if (!r) return;
      r.sec.classList.toggle('collapsed', !open);
      r.btn.setAttribute('aria-expanded', String(open));
      openIds[id] = open;
    }
    function setAll(open) { secs.forEach(function (s) { set(s.id, open); }); }
    var hashId = decodeURIComponent((location.hash || '').slice(1));
    secs.forEach(function (s, i) {
      var open = allOpen || (s.id in openIds ? openIds[s.id] : (i === 0 || s.id === hashId));
      set(s.id, open);
    });

    var row = el('div', 'read-mode');
    var ex = el('button', 'btn', I.ui('Expand all')), co = el('button', 'btn', I.ui('Collapse all'));
    ex.type = 'button'; co.type = 'button';
    ex.addEventListener('click', function () { setAll(true); });
    co.addEventListener('click', function () { setAll(false); });
    row.appendChild(ex); row.appendChild(co);
    toc.parentNode.insertBefore(row, toc);

    /* contents links and deep links open the section they point to */
    if (accHash) window.removeEventListener('hashchange', accHash);
    accHash = function () { var id = decodeURIComponent((location.hash || '').slice(1)); if (byId[id]) { set(id, true); if (!document.body.classList.contains('stepping')) byId[id].sec.scrollIntoView(); } };
    window.addEventListener('hashchange', accHash);
  }

  /* ---- optional "step by step" reading mode: one section at a time with Previous / Next ---- */
  var MODE_KEY = 'chem-as-readmode', stepHash = null;
  function modeGet() { try { return window.localStorage.getItem(MODE_KEY) === 'step'; } catch (e) { return false; } }
  function modeSet(on) { try { window.localStorage.setItem(MODE_KEY, on ? 'step' : 'full'); } catch (e) { /* storage blocked */ } }

  function setupStepper(toc, chapNav) {
    var secs = [].slice.call(root.querySelectorAll('section.sec'));
    if (secs.length < 2 || !toc) return;
    var last = secs.length - 1, mode = modeGet(), cur = 0;
    var saved = C.Progress.get(chapterId).step;
    if (typeof saved === 'number' && saved >= 0 && saved <= last) cur = saved;
    var fromHash = function () {
      var id = decodeURIComponent((location.hash || '').slice(1)), i;
      for (i = 0; i <= last; i++) if (secs[i].id === id) return i;
      return -1;
    };
    if (fromHash() >= 0) cur = fromHash();

    var row = root.querySelector('.read-mode');
    if (!row) { row = el('div', 'read-mode'); toc.parentNode.insertBefore(row, toc); }
    var toggle = el('button', 'btn');
    toggle.type = 'button';
    row.insertBefore(toggle, row.firstChild);

    var bar = el('nav', 'stepper'); bar.setAttribute('aria-label', I.ui('Section navigation'));
    var prev = el('button', 'btn', I.ui('← Previous')), next = el('button', 'btn primary', I.ui('Next →')), label = el('span', 'step-label');
    prev.type = 'button'; next.type = 'button'; label.setAttribute('aria-live', 'polite');
    bar.appendChild(prev); bar.appendChild(label); bar.appendChild(next);
    root.appendChild(bar);

    function show(i, scroll) {
      cur = Math.max(0, Math.min(last, i));
      secs.forEach(function (s, k) { s.classList.toggle('step-off', mode && k !== cur); });
      chapNav.classList.toggle('step-off', mode && cur !== last);
      var h = secs[cur].querySelector('h2');
      label.textContent = I.t('অংশ ' + (cur + 1) + ' / ' + secs.length, 'Section ' + (cur + 1) + ' of ' + secs.length);
      label.title = h ? h.textContent : '';
      prev.disabled = cur === 0; next.disabled = cur === last;
      C.Progress.update(chapterId, { step: cur });
      if (scroll) window.scrollTo(0, Math.max(0, secs[cur].getBoundingClientRect().top + window.scrollY - 72));
    }
    function setMode(on, scroll) {
      mode = on; modeSet(on);
      document.body.classList.toggle('stepping', on);
      bar.hidden = !on;
      toggle.textContent = I.ui(on ? 'Show full chapter' : 'Read step by step');
      toggle.setAttribute('aria-pressed', String(on));
      show(cur, scroll);
    }
    toggle.addEventListener('click', function () { setMode(!mode, true); });
    prev.addEventListener('click', function () { show(cur - 1, true); });
    next.addEventListener('click', function () { show(cur + 1, true); });

    if (stepHash) window.removeEventListener('hashchange', stepHash);
    stepHash = function () { var i = fromHash(); if (mode && i >= 0) show(i, true); };
    window.addEventListener('hashchange', stepHash);

    document.body.classList.toggle('stepping', mode);
    bar.hidden = !mode;
    toggle.textContent = I.ui(mode ? 'Show full chapter' : 'Read step by step');
    toggle.setAttribute('aria-pressed', String(mode));
    show(cur, false);
  }

  /* ---- reading comfort panel: text size, line spacing, focus mode (settings are remembered, see Chem.comfort) ---- */
  function setupComfort() {
    var row = root.querySelector('.read-mode');
    if (!row) return;
    var K = C.comfort, c = K.get();
    var btn = el('button', 'btn comfort-btn', 'Aa ' + I.ui('Text & spacing')); btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'comfort-panel');
    var panel = el('div', 'comfort'); panel.id = 'comfort-panel'; panel.hidden = true;
    panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', I.ui('Reading comfort settings'));
    row.appendChild(btn); row.parentNode.insertBefore(panel, row.nextSibling);

    function mk(label, cls) { var b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; return b; }
    /* text size */
    var r1 = el('div', 'comfort-row'); r1.appendChild(el('span', 'lbl', I.ui('Text size')));
    var dec = mk('A\u2212'), val = el('span', 'comfort-val'), inc = mk('A+');
    dec.setAttribute('aria-label', I.ui('Smaller text')); inc.setAttribute('aria-label', I.ui('Larger text'));
    val.setAttribute('aria-live', 'polite');
    r1.appendChild(dec); r1.appendChild(val); r1.appendChild(inc);
    /* line spacing */
    var r2 = el('div', 'comfort-row'); r2.appendChild(el('span', 'lbl', I.ui('Line spacing')));
    var lh = { c: mk(I.ui('Compact')), n: mk(I.ui('Normal')), r: mk(I.ui('Relaxed')) };
    Object.keys(lh).forEach(function (k) { r2.appendChild(lh[k]); lh[k].addEventListener('click', function () { c = K.set({ lh: k }); paint(); }); });
    /* focus mode and reset */
    var r3 = el('div', 'comfort-row'); r3.appendChild(el('span', 'lbl', I.ui('Focus mode')));
    var fm = mk(''), reset = mk(I.ui('Reset text settings'));
    r3.appendChild(fm); r3.appendChild(reset);
    panel.appendChild(r1); panel.appendChild(r2); panel.appendChild(r3);

    var exit = document.querySelector('.focus-exit');
    if (!exit) { exit = el('button', 'btn primary focus-exit'); exit.type = 'button'; document.body.appendChild(exit); }
    exit.textContent = I.ui('Exit focus mode');
    exit.onclick = function () { c = K.set({ focus: 0 }); paint(); btn.focus(); };

    function paint() {
      var i = K.STEPS.indexOf(c.fs);
      val.textContent = c.fs + '%';
      dec.disabled = i <= 0; inc.disabled = i >= K.STEPS.length - 1;
      Object.keys(lh).forEach(function (k) { lh[k].setAttribute('aria-pressed', String(c.lh === k)); });
      fm.textContent = I.ui(c.focus ? 'On' : 'Off'); fm.setAttribute('aria-pressed', String(!!c.focus));
      if (c.focus) document.documentElement.setAttribute('data-focus', '1'); else document.documentElement.removeAttribute('data-focus');
    }
    dec.addEventListener('click', function () { var i = K.STEPS.indexOf(c.fs); c = K.set({ fs: K.STEPS[Math.max(0, i - 1)] }); paint(); });
    inc.addEventListener('click', function () { var i = K.STEPS.indexOf(c.fs); c = K.set({ fs: K.STEPS[Math.min(K.STEPS.length - 1, i + 1)] }); paint(); });
    fm.addEventListener('click', function () { c = K.set({ focus: c.focus ? 0 : 1 }); paint(); if (c.focus) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    reset.addEventListener('click', function () { c = K.set({ fs: 100, lh: 'n', focus: 0 }); paint(); });
    btn.addEventListener('click', function () { var open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); });
    paint();
  }

  /* ---- "save this chapter for offline": fetch its files through the service worker (which caches every response), then check the cache ---- */
  function saveOffline(ch, btn, status) {
    function say(msg, cls) { status.textContent = msg; status.className = 'offline-status' + (cls ? ' ' + cls : ''); }
    if (!('serviceWorker' in navigator) || !('caches' in window)) { say(I.t('এই ব্ৰাউজাৰত অফলাইন সংৰক্ষণ সম্ভৱ নহয়।', 'Offline saving is not supported in this browser.'), 'err'); return; }
    if (!navigator.serviceWorker.controller) { say(I.t('অফলাইন সংৰক্ষণ সাজু হোৱা নাই। পৃষ্ঠাটো এবাৰ ৰিফ্ৰেচ কৰি আকৌ চেষ্টা কৰক।', 'Offline saving is not ready yet. Reload this page once and try again.'), 'err'); return; }
    if (navigator.onLine === false) { say(I.t('✘ সংৰক্ষণ কৰিব নোৱাৰিলো। ইণ্টাৰনেট সংযোগ পৰীক্ষা কৰি আকৌ চেষ্টা কৰক।', '✘ Could not save. Check your connection and try again.'), 'err'); return; }
    var base = 'content/' + chapterId + '/';
    var urls = ['chapter.html', 'content/catalog.json', base + 'chapter.json', base + 'chapter.en.json', base + 'quiz.json', base + 'quiz.en.json'];
    (ch.scripts || []).forEach(function (s) { urls.push(base + s); });
    btn.disabled = true; say(I.t('সংৰক্ষণ কৰি আছে…', 'Saving…'));
    Promise.all(urls.map(function (u) {
      return fetch(u, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(u); return caches.match(u, { ignoreSearch: true }); }).then(function (hit) { if (!hit) throw new Error(u); });
    })).then(function () {
      say(I.t('✔ এই অধ্যায় অফলাইনৰ বাবে সংৰক্ষিত হ\'ল।', '✔ Saved. This chapter now works offline.'), 'ok');
    }).catch(function () {
      say(I.t('✘ সংৰক্ষণ কৰিব নোৱাৰিলো। ইণ্টাৰনেট সংযোগ পৰীক্ষা কৰি আকৌ চেষ্টা কৰক।', '✘ Could not save. Check your connection and try again.'), 'err');
    }).then(function () { btn.disabled = false; });
  }

  /* ---- quick revision: a one-screen cheat sheet built from the chapter's own summary, formulas, key notes and glossary ---- */
  function buildRevision(ch) {
    var rev = el('section', 'revision'); rev.id = 'revision'; rev.setAttribute('lang', shown); rev.hidden = true;
    var bar = el('div', 'rev-bar');
    var back = el('button', 'btn', I.ui('← Back to chapter')); back.type = 'button';
    var pr = el('button', 'btn', I.ui('Print')); pr.type = 'button';
    pr.addEventListener('click', function () { window.print(); });
    back.addEventListener('click', function () { setRevision(false); });
    bar.appendChild(back); bar.appendChild(pr); rev.appendChild(bar);
    rev.appendChild(el('h2', '', I.ui('Quick revision')));
    if (ch.summary && ch.summary.length) {
      rev.appendChild(el('h3', '', I.ui('Summary')));
      rev.appendChild(renderers.list({ items: ch.summary }));
    }
    var items = [];
    ch.sections.forEach(function (s) {
      s.blocks.forEach(function (b) {
        if (b.type === 'formula' || (b.type === 'note' && (b.kind === 'key' || b.kind === 'exam'))) items.push(b);
      });
    });
    if (items.length) {
      rev.appendChild(el('h3', '', I.ui('Key formulas, reactions and tips')));
      items.forEach(function (b) { rev.appendChild(renderers[b.type](b)); });
    }
    var keys = Object.keys(glossary);
    if (keys.length) {
      rev.appendChild(el('h3', '', I.ui('Key terms')));
      var dl = el('dl', 'rev-terms');
      keys.forEach(function (k) {
        var g = glossary[k];
        dl.appendChild(el('dt', '', C.esc(shown === 'en' ? g.en : g.as)));
        dl.appendChild(el('dd', '', C.esc(g.def)));
      });
      rev.appendChild(dl);
    }
    return rev;
  }
  function setRevision(on) {
    document.documentElement.classList.toggle('revising', !!on);
    var rev = document.getElementById('revision'); if (rev) rev.hidden = !on;
    [].forEach.call(document.querySelectorAll('.rev-open'), function (b) { b.setAttribute('aria-pressed', String(!!on)); });
    window.scrollTo(0, 0);
    try { sessionStorage.setItem('chem-as-rev', on ? chapterId : ''); } catch (e) {}
  }

  /* ---- reading progress: a section counts as read when its end has stayed on screen for a moment; kept in this browser ---- */
  var progObserver = null;
  function setupProgress() {
    var secs = [].slice.call(root.querySelectorAll('section.sec')).filter(function (s) { return s.id !== 'quiz' && s.querySelector(':scope > .sec-body'); });
    if (!secs.length) return;
    var total = secs.length, K = C.Progress, timers = {};
    function readMap() { return K.get(chapterId).read || {}; }
    function paint() {
      var m = readMap(), n = 0;
      secs.forEach(function (s) { var r = !!m[s.id]; if (r) n++; s.classList.toggle('read', r); });
      [].forEach.call(root.querySelectorAll('nav.toc a, .chap-menu a, .side-toc a'), function (a) {
        var id = (a.getAttribute('href') || '').slice(1); a.classList.toggle('is-read', !!m[id]);
      });
      var txt = root.querySelector('.read-text'), bar = root.querySelector('.read-bar');
      if (txt) txt.textContent = I.t('পঢ়া অংশ: ' + n + ' / ' + total, 'Sections read: ' + n + ' of ' + total);
      if (bar) { var pct = Math.round(100 * n / total); bar.firstChild.style.width = pct + '%'; bar.setAttribute('aria-valuenow', String(pct)); bar.setAttribute('aria-label', I.ui('Reading progress')); }
    }
    function mark(id) {
      var m = Object.assign({}, readMap());
      if (m[id]) return;
      m[id] = 1; K.update(chapterId, { read: m, total: total }); paint();
    }
    K.update(chapterId, { total: total });
    if (progObserver) progObserver.disconnect();
    if ('IntersectionObserver' in window) {
      progObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var id = e.target.getAttribute('data-end');
          if (e.isIntersecting) { if (!timers[id]) timers[id] = setTimeout(function () { mark(id); }, 1200); }
          else if (timers[id]) { clearTimeout(timers[id]); timers[id] = 0; }
        });
      });
      secs.forEach(function (s) {
        var end = el('div', 'sec-end'); end.setAttribute('data-end', s.id); end.setAttribute('aria-hidden', 'true');
        s.querySelector(':scope > .sec-body').appendChild(end); progObserver.observe(end);
      });
    }
    paint();
  }

  /* ---- sticky chapter bar: current section, reading progress and a "Sections" menu (side list on wide screens) ---- */
  var barScroll = null, barKey = null;

  function setupChapterBar(toc) {
    var secs = [].slice.call(root.querySelectorAll('section.sec'));
    if (!toc || secs.length < 2) return;
    var items = secs.map(function (s) {
      var h = s.querySelector('h2');
      return { id: s.id, sec: s, title: h ? h.textContent.trim() : s.id };
    });
    var bar = el('div', 'chap-bar'); bar.hidden = true;
    var menuBtn = el('button', 'btn chap-menu-btn', I.ui('Sections ▾')); menuBtn.type = 'button';
    menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-controls', 'chap-menu');
    var cur = el('span', 'chap-cur'); cur.setAttribute('aria-live', 'polite');
    var prog = el('div', 'chap-progress'), fill = el('span'); prog.appendChild(fill);
    prog.setAttribute('role', 'progressbar'); prog.setAttribute('aria-label', I.ui('Reading progress'));
    prog.setAttribute('aria-valuemin', '0'); prog.setAttribute('aria-valuemax', '100');
    bar.appendChild(menuBtn); bar.appendChild(cur); bar.appendChild(prog);

    function list(cls, id) {
      var nav2 = el('nav', cls); if (id) nav2.id = id;
      nav2.setAttribute('aria-label', I.ui('Chapter sections'));
      items.forEach(function (it) {
        var a = el('a', '', C.esc(it.title)); a.setAttribute('href', '#' + it.id);
        a.addEventListener('click', function (e) {
          e.preventDefault(); closeMenu();
          if (location.hash !== '#' + it.id) location.hash = it.id;
          else window.dispatchEvent(new HashChangeEvent('hashchange'));
        });
        nav2.appendChild(a);
      });
      return nav2;
    }
    var menu = list('chap-menu', 'chap-menu'); menu.hidden = true;
    var side = list('side-toc');
    function closeMenu() { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
    menuBtn.addEventListener('click', function () {
      var open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    });
    root.appendChild(bar); root.appendChild(menu); root.appendChild(side);

    if (barScroll) { window.removeEventListener('scroll', barScroll); window.removeEventListener('resize', barScroll); }
    if (barKey) document.removeEventListener('keydown', barKey);
    barKey = function (e) { if (e.key === 'Escape' && !menu.hidden) { closeMenu(); menuBtn.focus(); } };
    document.addEventListener('keydown', barKey);

    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement, max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.max(0, Math.min(100, Math.round(window.scrollY / max * 100))) : 0;
      fill.style.width = pct + '%'; prog.setAttribute('aria-valuenow', String(pct));
      var shown = toc.getBoundingClientRect().bottom < 56;
      bar.hidden = !shown; if (!shown) closeMenu();
      var now = items[0];
      items.forEach(function (it) {
        if (it.sec.offsetParent !== null && it.sec.getBoundingClientRect().top <= 150) now = it;
      });
      cur.textContent = now.title;
      [].forEach.call(menu.children, function (a, i) { if (items[i] === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      [].forEach.call(side.children, function (a, i) { if (items[i] === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      side.classList.toggle('on', shown);
    }
    barScroll = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } };
    window.addEventListener('scroll', barScroll, { passive: true });
    window.addEventListener('resize', barScroll);
    update();
  }

  function render(ch, quiz, catalog, wanted) {
    var title = ch.title, en = shown === 'en';
    document.title = title.en + ' · Chemistry in Assamese';
    root.innerHTML = '';

    var head = el('header', 'chapter-head');
    head.appendChild(el('div', 'crumbs', '<a href="index.html">' + I.t('অসমীয়াত ৰসায়ন', 'Chemistry in Assamese') + '</a> › ' + I.ui('Class ' + ch.class) + ' › ' + I.ui('Chapter ' + ch.number)));
    var entry = null;
    (catalog.classes || []).forEach(function (c) { c.chapters.forEach(function (x) { if (x.id === chapterId) entry = x; }); });
    var area = entry && C.AREAS[entry.area] ? entry.area : 'general';
    head.setAttribute('data-area', area);
    head.appendChild(el('div', 'area-row', '<span class="ico">' + C.icon(entry && entry.icon) + '</span><span class="area-chip">' + I.ui(C.AREAS[area]) + '</span>'));
    head.appendChild(el('h1', '', C.esc(en ? title.en : title.as)));
    head.appendChild(el('div', 'read-summary', '<span class="read-text"></span><span class="read-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span></span></span>'));
    head.appendChild(el('div', 'en', en ? '<span lang="as">' + C.esc(title.as) + '</span>' : C.esc(title.en)));
    root.appendChild(head);

    if (wanted !== shown) {   /* the reader asked for a language this chapter does not have yet */
      root.appendChild(el('div', 'lang-note', wanted === 'en'
        ? 'The English version of this chapter is coming soon. Showing the Assamese version for now.'
        : 'This chapter is not available in the selected language yet.'));
    }

    var goals = el('div', 'box');
    goals.appendChild(el('h2', '', I.ui('What you will learn')));
    var gl = el('ul');
    ch.goals.forEach(function (g) { gl.appendChild(el('li', '', inline(g))); });
    goals.appendChild(gl);
    root.appendChild(goals);

    var toc = el('nav', 'box toc'); toc.setAttribute('aria-label', I.ui('Chapter contents'));
    toc.appendChild(el('h2', '', I.ui('Contents')));
    ch.sections.forEach(function (s, i) { toc.appendChild(el('a', '', (i + 1) + '. ' + C.esc(s.title))).setAttribute('href', '#' + s.id); });
    toc.appendChild(el('a', '', I.ui('Quiz'))).setAttribute('href', '#quiz');
    root.appendChild(toc);
    var tools = el('div', 'print-tools');
    var rbtn = el('button', 'btn rev-open', I.ui('Quick revision')); rbtn.type = 'button'; rbtn.setAttribute('aria-pressed', 'false');
    rbtn.addEventListener('click', function () { setRevision(true); });
    var prbtn = el('button', 'btn', I.ui('Print chapter')); prbtn.type = 'button';
    prbtn.addEventListener('click', function () { window.print(); });
    var offbtn = el('button', 'btn', I.ui('Save this chapter for offline')); offbtn.type = 'button';
    var offst = el('span', 'offline-status'); offst.setAttribute('role', 'status');
    offbtn.addEventListener('click', function () { saveOffline(ch, offbtn, offst); });
    tools.appendChild(rbtn); tools.appendChild(prbtn); tools.appendChild(offbtn); tools.appendChild(offst);
    toc.parentNode.insertBefore(tools, toc.nextSibling);
    root.appendChild(buildRevision(ch));

    ch.sections.forEach(function (s, i) {
      var sec = el('section', 'sec'); sec.id = s.id; sec.setAttribute('lang', shown);
      sec.appendChild(el('h2', '', (i + 1) + '. ' + inline(s.title)));
      s.blocks.forEach(function (b) {
        var r = renderers[b.type];
        if (r) sec.appendChild(r(b));
      });
      root.appendChild(sec);
    });

    if (ch.summary && ch.summary.length) {
      var sum = el('section', 'sec'); sum.id = 'summary'; sum.setAttribute('lang', shown);
      sum.appendChild(el('h2', '', I.ui('Summary')));
      sum.appendChild(renderers.list({ items: ch.summary }));
      root.appendChild(sum);
    }

    if (Object.keys(glossary).length) {
      var gs = el('section', 'sec'); gs.id = 'key-terms';
      gs.appendChild(el('h2', '', I.ui('Key terms')));
      gs.appendChild(glossaryTable());
      root.appendChild(gs);
    }

    var qs = el('section', 'sec'); qs.id = 'quiz'; qs.setAttribute('lang', shown);
    qs.appendChild(el('h2', '', I.ui('Quiz: test yourself')));
    var qbox = el('div');
    qs.appendChild(qbox);
    root.appendChild(qs);
    if (quiz) renderQuiz(quiz, qbox); else qbox.textContent = I.ui('Coming soon.');

    /* completion + next chapter */
    var nav = el('div', 'chap-nav');
    var done = el('button', 'btn primary');
    done.type = 'button';
    function paintDone() {
      var d = C.Progress.get(chapterId).done;
      done.textContent = I.ui(d ? '✔ Completed (click to undo)' : 'Mark chapter as complete');
      done.setAttribute('aria-pressed', String(!!d));
    }
    done.addEventListener('click', function () { C.Progress.update(chapterId, { done: !C.Progress.get(chapterId).done }); paintDone(); });
    paintDone();
    nav.appendChild(done);
    var cls = (catalog.classes || []).filter(function (c) { return 'class-' + ch.class === c.id; })[0];
    var next = cls && cls.chapters.filter(function (c) { return c.no === ch.number + 1; })[0];
    if (next && next.status === 'ready') {
      nav.appendChild(el('a', 'btn', I.ui('Next chapter →'))).setAttribute('href', 'chapter.html?c=' + encodeURIComponent(next.id));
    } else {
      nav.appendChild(el('a', 'btn', I.ui('← All chapters'))).setAttribute('href', 'index.html');
    }
    root.appendChild(nav);

    setupAccordion(root.querySelector('nav.toc'));
    setupStepper(root.querySelector('nav.toc'), nav);
    setupChapterBar(root.querySelector('nav.toc'));
    setupComfort();
    setupProgress();
    setRevision(/[?&]revision=1\b/.test(location.search));
    C.Progress.update(chapterId, { seen: Date.now() });
  }

  /* languages this chapter is available in (catalog "langs", default Assamese only) */
  function chapterLangs(catalog) {
    var found = null;
    (catalog.classes || []).forEach(function (c) { c.chapters.forEach(function (ch) { if (ch.id === chapterId) found = ch; }); });
    return (found && found.langs) || ['as'];
  }

  function load() {
    var wanted = I.get(), keepY = window.scrollY;
    return C.fetchJSON('content/catalog.json').catch(function () { return { classes: [] }; }).then(function (catalog) {
      shown = chapterLangs(catalog).indexOf(wanted) >= 0 ? wanted : 'as';
      var sfx = shown === 'as' ? '' : '.' + shown;
      return Promise.all([
        C.fetchJSON(base + 'chapter' + sfx + '.json'),
        C.fetchJSON(base + 'quiz' + sfx + '.json').catch(function () { return null; })
      ]).then(function (res) {
        var ch = res[0];
        glossary = ch.glossary || {};
        scriptsReady = loadScripts(['assets/js/anim/engine.js', 'assets/js/anim/elements.js'])
          .then(function () { return loadScripts((ch.scripts || []).map(function (s) { return base + s; })); });
        render(ch, res[1], catalog, wanted);
        if (keepY) window.scrollTo(0, keepY);
      });
    });
  }

  I.on(function () { load().catch(fail); });
  function fail(err) {
    console.error(err);
    root.innerHTML = '<p class="loading">' + I.ui('Could not load this chapter.') + ' <a href="index.html">' + I.ui('Back to home') + '</a>.</p>';
  }
  load().catch(fail);
})();
