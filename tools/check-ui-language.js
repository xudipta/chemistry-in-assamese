#!/usr/bin/env node
/* UI language check: run `node tools/check-ui-language.js` (needs `playwright`, like tools/check-language.js).
   Opens the home page and every ready chapter in ASSAMESE, exercises every animation control, and lists interface text
   that is still English: buttons, control labels, aria-labels, headings of the fixed sections, breadcrumbs, badges,
   hints, footer. Chapter prose is not checked here (check-language.js covers translations). Text is allowed to stay
   English when it is a unit, a symbol or a chemical formula (see ALLOW), is marked data-keep (names such as the author
   and school) or lang="en".
   Dropdown *options* are listed as a count only (they are content: compound names), unless --options is passed. */
const http = require('http');
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('This check needs playwright: npm i -D playwright'); process.exit(2); }

const root = path.join(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'content/catalog.json'), 'utf8'));
const STRICT_OPTIONS = process.argv.includes('--options');
const LANG = (process.argv.find((a) => a.startsWith('--lang=')) || '--lang=as').slice(7);   /* --lang=en is a sensitivity self-test: it must report lots of English */
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (u.endsWith('/')) u += 'index.html';
  const f = path.join(root, u);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

/* runs in the page: returns [{kind, text}] for English-looking interface text */
function scan(strictOptions) {
  const ALLOW = new Set(['ksp', 'ppb', 'cis', 'trans', 'fac', 'mer', 'mol', 'log', 'bar', 'khz', 'kj', 'hz', 'nm', 'pka', 'pkb', 'pkw', 'dna', 'rna', 'ahsec', 'scert', 'assam', 'ph', 'min', 'atm', 'ppm', 'mmhg', 'exp', 'sec', 'cos', 'sin', 'tan', 'amu', 'dft']);
  const WORD = /[A-Za-z]{3,}/g;
  const out = [];
  const keep = (e) => { const k = e.closest('[data-keep], [lang="en"]'); return !!k && k !== document.documentElement; };   /* <html lang="en"> is the page default, not a marker */
  const EL = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Me Et Ph'.split(' '));   /* Me, Et, Ph: organic abbreviations */
  /* a chemical formula such as NaOH, LiAlH, CHCl or an orbital label such as dsp is not English */
  const formula = (w) => {
    w = w.replace(/^\d+/, '');
    if (/^[spdfxyz]+$/.test(w)) return true;
    const seg = (s) => !s || [2, 1].some((n) => s.length >= n && EL.has(s.slice(0, n)) && seg(s.slice(n)));
    return /^[A-Z]/.test(w) && seg(w);
  };
  const acronym = (w) => /^[A-Z]{3,}$/.test(w);   /* DNA, VBT, CFT */
  const english = (s) => {
    /* an English gloss in brackets after Assamese text, such as the title of a note, is intentional */
    if (/[ঀ-৿]/.test(s)) s = s.replace(/\([^)]*\)/g, ' ');
    return (s.match(WORD) || []).filter((w) => !ALLOW.has(w.toLowerCase()) && !formula(w) && !acronym(w));
  };
  const push = (kind, e, text) => {
    text = (text || '').replace(/\s+/g, ' ').trim();
    if (!text || keep(e)) return;
    const bad = english(text);
    if (bad.length) out.push({ kind, text: text.slice(0, 70) });
  };
  const own = (e) => Array.from(e.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ');
  const noKeep = (e) => { const c = e.cloneNode(true); c.querySelectorAll('[data-keep], [lang="en"]').forEach((k) => k.remove()); return c.textContent; };
  document.querySelectorAll('button, .btn, a.skip, .pill, .badge, .tab, .step-label, .table-hint, .chap-cur, label.ctl > span, .note-head .lbl, .crumbs, .site-footer .wrap, .hero p, .hero h1, .empty, .loading, .box > h2, section.sec > h2 .sec-toggle, .lang-note').forEach((e) => {
    if (e.id === 'theme-btn' || e.closest('.lang-switch') || e.matches('button.opt')) return;   /* quiz answer options are content */
    if (e.closest('figure.anim .anim-body') && !e.matches('button, label.ctl > span')) return;
    if (e.matches('section.sec > h2 .sec-toggle')) { if (!e.closest('section.sec').matches('#summary, #key-terms, #quiz')) return; }
    if (e.matches('.crumbs')) push('ui', e, own(e) + ' ' + Array.from(e.querySelectorAll(':scope > a')).map((a) => a.textContent).join(' '));
    else push('ui', e, e.matches('.hero p, .site-footer .wrap, .empty, .loading') ? noKeep(e) : (e.children.length ? own(e) || e.textContent : e.textContent));
  });
  document.querySelectorAll('[aria-label], [title]').forEach((e) => {
    if (e.closest('svg')) return;
    ['aria-label', 'title'].forEach((a) => { const v = e.getAttribute(a); if (v) push('aria', e, v); });
  });
  document.querySelectorAll('th').forEach((e) => { if (e.closest('#key-terms')) push('ui', e, e.textContent); });
  document.querySelectorAll('figure.anim select option').forEach((e) => { if (strictOptions) push('option', e, e.textContent); else if (english(e.textContent).length && !keep(e)) out.push({ kind: 'option-info', text: e.textContent.slice(0, 40) }); });
  return out;
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  const problems = new Map();
  let optionInfo = 0, pages = 0;
  const add = (where, list) => list.forEach((x) => {
    if (x.kind === 'option-info') { optionInfo++; return; }
    const key = x.kind + '|' + x.text;
    if (!problems.has(key)) problems.set(key, where);
  });

  async function open(url) {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 900 } })).newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(base + url);
    return { page, errs };
  }

  /* home page */
  {
    const { page } = await open('/index.html?lang=' + LANG);
    await page.waitForSelector('.card, .grid li');
    await page.waitForTimeout(500);
    add('home', await page.evaluate(scan, STRICT_OPTIONS)); pages++;
    await page.context().close();
  }

  for (const cls of catalog.classes) for (const ch of cls.chapters) {
    if (ch.status !== 'ready') continue;
    const { page } = await open(`/chapter.html?c=${ch.id}&lang=${LANG}&open=all`);
    await page.waitForSelector('.sec');
    await page.waitForTimeout(700);
    const where = ch.id;
    add(where, await page.evaluate(scan, STRICT_OPTIONS)); pages++;
    const figs = page.locator('figure.anim');
    const n = await figs.count();
    for (let i = 0; i < n; i++) {
      const fig = figs.nth(i);
      await fig.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      add(where + ' anim ' + (i + 1), await page.evaluate(scan, STRICT_OPTIONS));
      for (let s = 0, ns = await fig.locator('select').count(); s < ns; s++) {
        if (!(await fig.locator('select').nth(s).isVisible())) continue;
        const opts = await fig.locator('select').nth(s).locator('option').evaluateAll((o) => o.map((x) => x.value));
        for (const v of opts) { await fig.locator('select').nth(s).selectOption(v); await page.waitForTimeout(40); add(where + ' anim ' + (i + 1), await page.evaluate(scan, STRICT_OPTIONS)); }
      }
      for (let b = 0, nb = await fig.locator('button').count(); b < nb; b++) {
        await fig.locator('button').nth(b).click({ timeout: 1500 }).catch(() => {});
        await page.waitForTimeout(40);
        add(where + ' anim ' + (i + 1), await page.evaluate(scan, STRICT_OPTIONS));
      }
    }
    await page.context().close();
  }
  await browser.close();
  server.close();

  console.log(`checked ${pages} pages in Assamese; English dropdown options (content, informational): ${optionInfo}`);
  if (problems.size) {
    console.log(`\n${problems.size} English interface string(s) in Assamese mode:`);
    problems.forEach((where, key) => console.log(`  - [${key.split('|')[0]}] "${key.split('|').slice(1).join('|')}"  (${where})`));
    process.exit(1);
  }
  console.log('✔ no English interface strings in Assamese mode');
})().catch((e) => { console.error(e); process.exit(2); });
