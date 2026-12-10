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

  function badge(ch) {
    if (ch.status !== 'ready') return '<span class="badge soon">' + I.ui('Coming soon') + '</span>';
    var p = C.Progress.get(ch.id);
    if (p.done) return '<span class="badge done">' + I.ui('✔ Completed') + (p.quiz ? ' · ' + I.ui('Quiz') + ' ' + p.quiz.score + '/' + p.quiz.total : '') + '</span>';
    if (p.seen) return '<span class="badge ready">' + I.ui('● In progress') + '</span>';
    return '<span class="badge ready">' + I.ui('● Ready to read') + '</span>';
  }

  function render() {
    var cls = catalog.classes.filter(function (c) { return c.id === active; })[0];
    gridEl.innerHTML = '';
    emptyEl.hidden = true;
    if (!cls || (!cls.chapters.length && !(cls.parts && cls.parts.length))) { emptyEl.hidden = false; return; }

    function card(ch) {
      var li = document.createElement('li');
      /* the reader's language first, the other title as the subtitle; EN tag = English version available */
      var en = I.get() === 'en', has = (ch.langs || ['as']).indexOf('en') >= 0;
      var main = en ? ch.title.en : ch.title.as, other = en ? ch.title.as : ch.title.en;
      var area = C.AREAS[ch.area] ? ch.area : 'general';
      var inner =
        '<span class="card-top"><span class="ico">' + C.icon(ch.icon) + '</span><span class="no">' + I.ui('Chapter ' + ch.no) + (has ? '<span class="langtag" title="' + I.ui('English version available') + '">EN</span>' : '') + '</span></span>' +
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

  I.on(function () { if (catalog) { renderTabs(); render(); } });

  C.fetchJSON('content/catalog.json').then(function (data) {
    catalog = data;
    active = data.classes[0].id;
    renderTabs(); render();
  }).catch(function (err) {
    console.error(err);
    gridEl.innerHTML = '<li class="empty">' + I.ui('Could not load the chapter list. Check your connection and try again.') + '</li>';
  });
})();
