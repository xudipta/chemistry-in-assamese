/* Shared helpers: theme toggle, progress storage, tiny utilities. */
(function (global) {
  'use strict';
  var PROGRESS_KEY = 'chem-as-progress-v1';
  var THEME_KEY = 'chem-as-theme';

  function safeGet(key) { try { return global.localStorage.getItem(key); } catch (e) { return null; } }
  function safeSet(key, val) { try { global.localStorage.setItem(key, val); } catch (e) { /* private mode etc. */ } }

  /* ---- progress (kept in this browser only): { chapters: { "<id>": { done: bool, quiz: {score, total} (best), seen: ts, read: {"<section id>": 1}, total: number of sections } } } ---- */
  function readProgress() {
    try { var p = JSON.parse(safeGet(PROGRESS_KEY) || '{}'); if (!p.chapters) p.chapters = {}; return p; }
    catch (e) { return { chapters: {} }; }
  }
  var Progress = {
    get: function (id) { return readProgress().chapters[id] || {}; },
    update: function (id, patch) {
      var p = readProgress();
      p.chapters[id] = Object.assign({}, p.chapters[id], patch);
      safeSet(PROGRESS_KEY, JSON.stringify(p));
      return p.chapters[id];
    },
    reset: function () { safeSet(PROGRESS_KEY, JSON.stringify({ chapters: {} })); },
    exportJSON: function () { return JSON.stringify(readProgress(), null, 2); },
    importJSON: function (text) {
      var p = JSON.parse(text);
      if (!p || typeof p.chapters !== 'object') throw new Error('Invalid backup');
      safeSet(PROGRESS_KEY, JSON.stringify(p));
    }
  };

  /* ---- theme: follows the system unless the user picks one ---- */
  function applyTheme(t) {
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  }
  function currentIsDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function initTheme(btn) {
    applyTheme(safeGet(THEME_KEY));
    function paint() {
      btn.textContent = currentIsDark() ? '☀' : '🌙';
      var u = global.Chem && global.Chem.i18n && global.Chem.i18n.ui ? global.Chem.i18n.ui : function (x) { return x; };
      btn.setAttribute('aria-label', u(currentIsDark() ? 'Switch to light theme' : 'Switch to dark theme'));
    }
    if (global.Chem && global.Chem.i18n) global.Chem.i18n.on(paint);
    btn.addEventListener('click', function () {
      var next = currentIsDark() ? 'light' : 'dark';
      applyTheme(next); safeSet(THEME_KEY, next); paint();
    });
    paint();
  }

  /* ---- reading comfort: text size, line spacing and focus mode, remembered in this browser ---- */
  var COMFORT_KEY = 'chem-as-comfort', FONT_STEPS = [100, 115, 130, 150], LINE = { c: 1.55, n: 1.75, r: 1.95 };
  function readComfort() {
    var v = {};
    try { v = JSON.parse(safeGet(COMFORT_KEY) || '{}') || {}; } catch (e) { v = {}; }
    return { fs: FONT_STEPS.indexOf(v.fs) >= 0 ? v.fs : 100, lh: LINE[v.lh] ? v.lh : 'n', focus: v.focus ? 1 : 0 };
  }
  function applyComfort(c) {
    var r = global.document.documentElement;
    r.style.setProperty('--fs', String(c.fs / 100));
    r.style.setProperty('--lh', String(LINE[c.lh]));
    r.removeAttribute('data-focus');
  }
  var Comfort = {
    STEPS: FONT_STEPS,
    get: readComfort,
    set: function (patch) {
      var c = Object.assign(readComfort(), patch);
      safeSet(COMFORT_KEY, JSON.stringify(c)); applyComfort(c); return c;
    },
    apply: function () { applyComfort(readComfort()); }
  };
  Comfort.apply();

  /* ---- chapter icons (24 px outline icons) and subject areas ---- */
  var ICONS = {"flask": "<path d=\"M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3\"/><path d=\"M7.5 15h9\"/>", "bolt": "<path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/>", "timer": "<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l3 2M9 2h6\"/>", "grid": "<path d=\"M3 4h18v16H3zM3 10h18M3 15h18M9 4v16M15 4v16\"/>", "hub": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"12\" cy=\"4\" r=\"1.8\"/><circle cx=\"20\" cy=\"12\" r=\"1.8\"/><circle cx=\"12\" cy=\"20\" r=\"1.8\"/><circle cx=\"4\" cy=\"12\" r=\"1.8\"/><path d=\"M12 9V6M15 12h3M12 15v3M9 12H6\"/>", "ring": "<path d=\"M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "drop": "<path d=\"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z\"/>", "carbonyl": "<path d=\"M3 12h5M12 8h9M12 16h9\"/><path d=\"M8 12l4-4M8 12l4 4\"/>", "amine": "<circle cx=\"12\" cy=\"11\" r=\"3.5\"/><path d=\"M12 7.5V3M9.5 13.5 5 18M14.5 13.5 19 18\"/>", "dna": "<path d=\"M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12s10 6 10 6M8.5 8h7M8.5 16h7\"/>", "scale": "<path d=\"M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8\"/>", "atom": "<circle cx=\"12\" cy=\"12\" r=\"1.8\"/><ellipse cx=\"12\" cy=\"12\" rx=\"9\" ry=\"3.6\"/><ellipse cx=\"12\" cy=\"12\" rx=\"9\" ry=\"3.6\" transform=\"rotate(60 12 12)\"/><ellipse cx=\"12\" cy=\"12\" rx=\"9\" ry=\"3.6\" transform=\"rotate(120 12 12)\"/>", "link": "<circle cx=\"7\" cy=\"12\" r=\"3.5\"/><circle cx=\"17\" cy=\"12\" r=\"3.5\"/><path d=\"M10.5 12h3\"/>", "thermometer": "<path d=\"M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z\"/>", "equilibrium": "<path d=\"M4 9h14l-3-3M20 15H6l3 3\"/>", "swap": "<path d=\"M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7\"/>", "chain": "<path d=\"M3 15l4-6 4 6 4-6 4 6\"/>", "leaf": "<path d=\"M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8\"/>"};
  function icon(id) {
    var p = ICONS[id] || ICONS.flask;
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
  }
  var AREAS = { physical: 'Physical chemistry', inorganic: 'Inorganic chemistry', organic: 'Organic chemistry', general: 'General chemistry' };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function fetchJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ' → HTTP ' + r.status);
      return r.json();
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline support is optional */ });
    }
  }

  global.Chem = { Progress: Progress, icon: icon, AREAS: AREAS, comfort: Comfort, initTheme: initTheme, esc: esc, fetchJSON: fetchJSON, registerServiceWorker: registerServiceWorker };
})(window);
