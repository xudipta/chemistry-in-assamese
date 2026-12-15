/* Home page: class tabs + chapter grid, driven by content/catalog.json. */
(function () {
  'use strict';
  var C = window.Chem, I = C.i18n;
  C.initTheme(document.getElementById('theme-btn'));
  I.mountSwitch(document.getElementById('theme-btn'));
  C.registerServiceWorker();

  var tabsEl = document.getElementById('tabs');
  var gridEl = document.getElementById('grid');
  var emptyEl = document.getElementById('empty');
  var catalog = null;
  var active = null;

  var area = 'all', status = 'all', query = '';
  var glossIndex = null;   /* [{ch, key, as, en, def}] built lazily from the chapters' own glossaries */

  function norm(s) { return String(s || '').toLowerCase().replace(/[\u0300-\u036f]/g, ''); }
  function allChapters() { var out = []; catalog.classes.forEach(function (c) { c.chapters.forEach(function (ch) { out.push({ cls: c, ch: ch }); }); }); return out; }
  function chapterMatches(ch) {
    if (area !== 'all' && ch.area !== area) return false;
    if (status === 'ready' && ch.status !== 'ready') return false;
    if (status === 'soon' && ch.status === 'ready') return false;
    return true;
  }
  /* the chapter you opened most recently that is not finished (else the most recent one) */
  function resumeTarget() {
    var best = null;
    allChapters().forEach(function (x) {
      if (x.ch.status !== 'ready') return;
      var p = C.Progress.get(x.ch.id); if (!p.seen) return;
      var score = (p.done ? 0 : 1e15) + p.seen;
      if (!best || score > best.score) best = { ch: x.ch, p: p, score: score };
    });
    return best;
  }
  function loadGlossary() {
    if (glossIndex) return Promise.resolve(glossIndex);
    var ready = allChapters().filter(function (x) { return x.ch.status === 'ready'; });
    return Promise.all(ready.map(function (x) {
      return C.fetchJSON('content/' + x.ch.id + '/chapter.json').then(function (d) {
        return Object.keys(d.glossary || {}).map(function (k) { var g = d.glossary[k]; return { ch: x.ch, key: k, as: g.as || '', en: g.en || '', def: g.def || '' }; });
      }).catch(function () { return []; });
    })).then(function (lists) { glossIndex = [].concat.apply([], lists); return glossIndex; });
  }

  function pct(ch) {
    var p = C.Progress.get(ch.id);
    if (p.done) return 100;
    var n = p.read ? Object.keys(p.read).length : 0;
    return p.total ? Math.min(100, Math.round(100 * n / p.total)) : 0;
  }
  /* a small progress ring: the percentage of sections read, a tick when the chapter is complete */
  function ring(ch) {
    var p = C.Progress.get(ch.id), v = pct(ch);
    if (ch.status !== 'ready' || (!v && !p.done)) return '';
    var r = 15, c = 2 * Math.PI * r, label = p.done ? I.ui('✔ Completed') : I.t(v + '% পঢ়া হ\'ল', v + '% read');
    return '<span class="ring" role="img" aria-label="' + C.esc(label) + '"><svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><circle cx="18" cy="18" r="' + r + '" class="ring-bg"/><circle cx="18" cy="18" r="' + r + '" class="ring-fg" stroke-dasharray="' + (c * v / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 18 18)"/></svg><span class="ring-txt">' + (p.done ? '\u2713' : v) + '</span></span>';
  }
  function badge(ch) {
    if (ch.status !== 'ready') return '<span class="badge soon">' + I.ui('Coming soon') + '</span>';
    var p = C.Progress.get(ch.id), q = p.quiz ? ' \u00b7 ' + I.ui('Quiz') + ' ' + p.quiz.score + '/' + p.quiz.total : '';
    if (p.done) return '<span class="badge done">' + I.ui('✔ Completed') + q + '</span>';
    if (p.seen) return '<span class="badge ready">' + I.ui('● In progress') + q + '</span>';
    return '<span class="badge ready">' + I.ui('● Ready to read') + '</span>';
  }

  function render() {
    var cls = catalog.classes.filter(function (c) { return c.id === active; })[0];
    gridEl.innerHTML = '';
    emptyEl.hidden = true;
    paintResume();
    tabsEl.hidden = !!query;   /* a search covers all classes */
    if (query) return renderSearch();
    var filtering = area !== 'all' || status !== 'all';
    if (!cls || (!cls.chapters.length && !(cls.parts && cls.parts.length))) { emptyEl.hidden = false; return; }

    function card(ch) { return cardFor(ch); }
    if (filtering) {
      var shownN = 0;
      cls.chapters.forEach(function (ch) { if (chapterMatches(ch)) { gridEl.appendChild(card(ch)); shownN++; } });
      if (!shownN) { var none = document.createElement('li'); none.className = 'empty'; none.textContent = I.ui('No chapters match your filters.'); gridEl.appendChild(none); }
      return;
    }

    if (cls.parts && cls.parts.length) {
      /* a class split into parts: heading, then that part's chapters (or a "coming soon" note) */
      cls.parts.forEach(function (part) {
        var items = cls.chapters.filter(function (ch) { return ch.part === part.n; });
        var head = document.createElement('li');
        head.className = 'part-head';
        head.innerHTML = '<h2>' + C.esc(I.ui(part.title)) + '</h2>' +
          (items.length ? (part.note ? '<span class="en">' + C.esc(I.ui(part.note)) + '</span>' : '') : '<span class="badge soon">' + I.ui('Coming soon') + '</span>');
        gridEl.appendChild(head);
        if (!items.length) {
          var note = document.createElement('li');
          note.className = 'part-note';
          note.textContent = I.t(I.ui(part.title) + ' ৰ অধ্যায়বোৰ সোনকালে যোগ কৰা হ\'ব।', part.title + ' chapters will be added soon.');
          gridEl.appendChild(note);
        }
        items.forEach(function (ch) { gridEl.appendChild(card(ch)); });
      });
    } else {
      cls.chapters.forEach(function (ch) { gridEl.appendChild(card(ch)); });
    }
  }

  function cardFor(ch) {
      var li = document.createElement('li');
      /* the reader's language first, the other title as the subtitle; EN tag = English version available */
      var en = I.get() === 'en', has = (ch.langs || ['as']).indexOf('en') >= 0;
      var main = en ? ch.title.en : ch.title.as, other = en ? ch.title.as : ch.title.en;
      var area = C.AREAS[ch.area] ? ch.area : 'general';
      var inner =
        '<span class="card-top"><span class="ico">' + C.icon(ch.icon) + '</span><span class="no">' + I.ui('Chapter ' + ch.no) + (has ? '<span class="langtag" title="' + I.ui('English version available') + '">EN</span>' : '') + '</span>' + ring(ch) + '</span>' +
        '<h3>' + C.esc(main) + '</h3>' +
        '<span class="sub"' + (en ? ' lang="as"' : '') + '>' + C.esc(other) + '</span>' +
        '<span class="area-chip">' + I.ui(C.AREAS[area]) + '</span>' +
        (en && !has && ch.status === 'ready' ? '<span class="badge soon">' + I.ui('English coming soon') + '</span>' : '') + badge(ch);
      if (ch.status === 'ready') {
        li.innerHTML = '<a class="card" data-area="' + area + '" href="chapter.html?c=' + encodeURIComponent(ch.id) + '">' + inner + '</a>';
      } else {
        li.innerHTML = '<div class="card soon" data-area="' + area + '">' + inner + '</div>';
      }
      return li;
  }

  /* ---- search over chapter titles and glossary terms (all classes) ---- */
  function renderSearch() {
    var q = norm(query), hits = allChapters().filter(function (x) {
      return norm(x.ch.title.as + ' ' + x.ch.title.en).indexOf(q) >= 0 && chapterMatches(x.ch);
    });
    if (hits.length) {
      var h = document.createElement('li'); h.className = 'part-head'; h.innerHTML = '<h2>' + I.ui('Matching chapters') + '</h2>'; gridEl.appendChild(h);
      hits.forEach(function (x) { gridEl.appendChild(cardFor(x.ch)); });
    }
    var gh = document.createElement('li'); gh.className = 'part-head'; gh.innerHTML = '<h2>' + I.ui('Matching terms') + '</h2>'; gridEl.appendChild(gh);
    var holder = document.createElement('li'); holder.className = 'term-hits'; holder.textContent = I.ui('Loading…'); gridEl.appendChild(holder);
    var myQuery = query;
    loadGlossary().then(function (idx) {
      if (myQuery !== query || !holder.isConnected) return;
      var en = I.get() === 'en';
      var m = idx.filter(function (g) { return chapterMatches(g.ch) && norm(g.as + ' ' + g.en + ' ' + g.def).indexOf(q) >= 0; }).slice(0, 30);
      if (!m.length) { holder.textContent = I.ui('No matching terms.'); if (!hits.length) holder.textContent = I.ui('No chapters match your filters.'); return; }
      var ul = document.createElement('ul'); ul.className = 'term-list';
      m.forEach(function (g) {
        var li = document.createElement('li');
        li.innerHTML = '<a href="chapter.html?c=' + encodeURIComponent(g.ch.id) + '#key-terms"><strong' + (en ? '' : '') + '>' + C.esc(en ? g.en : g.as) + '</strong> <span class="sub"' + (en ? ' lang="as"' : '') + '>' + C.esc(en ? g.as : g.en) + '</span><span class="term-ch">' + C.esc(en ? g.ch.title.en : g.ch.title.as) + '</span></a>';
        ul.appendChild(li);
      });
      holder.textContent = ''; holder.appendChild(ul);
    });
  }

  /* ---- "continue where you left off" card ---- */
  var resumeEl = document.getElementById('resume');
  function paintResume() {
    if (!resumeEl) return;
    var r = resumeTarget();
    if (!r || query) { resumeEl.hidden = true; resumeEl.innerHTML = ''; return; }
    var en = I.get() === 'en', title = en ? r.ch.title.en : r.ch.title.as, v = pct(r.ch);
    resumeEl.hidden = false;
    resumeEl.innerHTML = '<span class="resume-label">' + I.ui(r.p.done ? 'Last opened chapter' : 'Continue where you left off') + '</span>' +
      '<a class="resume-link" href="chapter.html?c=' + encodeURIComponent(r.ch.id) + '"><span class="resume-title">' + C.esc(title) + '</span>' +
      '<span class="resume-meta">' + I.ui('Chapter ' + r.ch.no) + ' \u00b7 ' + I.t(v + '% পঢ়া হ\'ল', v + '% read') + '</span>' +
      '<span class="resume-go">' + I.ui(r.p.done ? 'Open again →' : 'Continue →') + '</span></a>';
  }

  /* ---- search box and filters ---- */
  var toolsEl = document.getElementById('tools');
  function buildTools() {
    if (!toolsEl) return;
    toolsEl.innerHTML = '<label class="search"><span class="sr-only" data-t="Search chapters and terms"></span><input type="search" id="q" autocomplete="off" data-ph="Search chapters and terms"></label>' +
      '<div class="filters"><label>' + '<span data-t="Subject area"></span> <select id="f-area"></select></label>' +
      '<label><span data-t="Status"></span> <select id="f-status"></select></label></div>';
    var qEl = toolsEl.querySelector('#q'), aEl = toolsEl.querySelector('#f-area'), sEl = toolsEl.querySelector('#f-status'), tm = null;
    qEl.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { query = qEl.value.trim(); render(); }, 150); });
    aEl.addEventListener('change', function () { area = aEl.value; render(); });
    sEl.addEventListener('change', function () { status = sEl.value; render(); });
    paintTools();
  }
  function paintTools() {
    if (!toolsEl) return;
    [].forEach.call(toolsEl.querySelectorAll('[data-t]'), function (n) { n.textContent = I.ui(n.getAttribute('data-t')); });
    [].forEach.call(toolsEl.querySelectorAll('[data-ph]'), function (n) { n.placeholder = I.ui(n.getAttribute('data-ph')); });
    var aEl = toolsEl.querySelector('#f-area'), sEl = toolsEl.querySelector('#f-status');
    aEl.innerHTML = '<option value="all">' + I.ui('All areas') + '</option>' + Object.keys(C.AREAS).filter(function (k) { return k !== 'general'; }).map(function (k) { return '<option value="' + k + '">' + I.ui(C.AREAS[k]) + '</option>'; }).join('');
    sEl.innerHTML = [['all', 'All'], ['ready', 'Ready'], ['soon', 'Coming soon']].map(function (o) { return '<option value="' + o[0] + '">' + I.ui(o[1]) + '</option>'; }).join('');
    aEl.value = area; sEl.value = status;
  }

  function renderTabs() {
    tabsEl.innerHTML = '';
    catalog.classes.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(c.id === active));
      b.textContent = I.ui(c.title);
      b.addEventListener('click', function () { active = c.id; renderTabs(); render(); });
      tabsEl.appendChild(b);
    });
  }

  var resetBtn = document.getElementById('reset-progress');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (window.confirm(I.ui('Delete the saved progress (sections read, completed chapters and quiz scores) from this browser?'))) { C.Progress.reset(); if (catalog) render(); }
  });
  I.on(function () { if (catalog) { paintTools(); renderTabs(); render(); } });

  C.fetchJSON('content/catalog.json').then(function (data) {
    catalog = data;
    active = data.classes[0].id;
    buildTools(); renderTabs(); render();
  }).catch(function (err) {
    console.error(err);
    gridEl.innerHTML = '<li class="empty">' + I.ui('Could not load the chapter list. Check your connection and try again.') + '</li>';
  });
})();
