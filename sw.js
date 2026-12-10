/* Service worker: makes the site work offline.
   Network-first, so a new deploy shows up as soon as you are online; the cache is the offline fallback.
   Bump VERSION to drop old caches after a big change. */
const VERSION = 'chem-as-v44';
const SHELL = [
  './', 'index.html', 'chapter.html', 'manifest.webmanifest',
  'assets/css/base.css',
  'assets/js/core/app.js', 'assets/js/core/i18n.js', 'assets/js/core/home.js', 'assets/js/core/chapter.js',
  'assets/js/anim/engine.js', 'assets/js/anim/elements.js',
  'assets/fonts/atma-bengali-700-normal.woff2', 'assets/fonts/noto-sans-bengali-bengali-wght-normal.woff2', 'assets/fonts/noto-sans-bengali-latin-wght-normal.woff2',
  'assets/favicon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png',
  'content/catalog.json',
  'content/class-11/ch01-basic-concepts/chapter.json',
  'content/class-11/ch01-basic-concepts/quiz.json',
  'content/class-11/ch01-basic-concepts/chapter.en.json',
  'content/class-11/ch01-basic-concepts/quiz.en.json',
  'content/class-11/ch01-basic-concepts/anim.js',
  'content/class-11/ch02-structure-of-atom/chapter.json',
  'content/class-11/ch02-structure-of-atom/quiz.json',
  'content/class-11/ch02-structure-of-atom/chapter.en.json',
  'content/class-11/ch02-structure-of-atom/quiz.en.json',
  'content/class-11/ch02-structure-of-atom/anim.js',
  'content/class-11/ch05-thermodynamics/chapter.json',
  'content/class-11/ch05-thermodynamics/quiz.json',
  'content/class-11/ch05-thermodynamics/chapter.en.json',
  'content/class-11/ch05-thermodynamics/quiz.en.json',
  'content/class-11/ch05-thermodynamics/anim.js',
  'content/class-11/ch03-periodic-classification/chapter.json',
  'content/class-11/ch03-periodic-classification/quiz.json',
  'content/class-11/ch03-periodic-classification/chapter.en.json',
  'content/class-11/ch03-periodic-classification/quiz.en.json',
  'content/class-11/ch03-periodic-classification/anim.js',
  'content/class-11/ch06-equilibrium/chapter.json',
  'content/class-11/ch06-equilibrium/quiz.json',
  'content/class-11/ch06-equilibrium/chapter.en.json',
  'content/class-11/ch06-equilibrium/quiz.en.json',
  'content/class-11/ch06-equilibrium/anim.js',
  'content/class-11/ch08-redox/chapter.json',
  'content/class-11/ch08-redox/quiz.json',
  'content/class-11/ch08-redox/chapter.en.json',
  'content/class-11/ch08-redox/quiz.en.json',
  'content/class-11/ch08-redox/anim.js',
  'content/class-11/ch11-p-block/chapter.json',
  'content/class-11/ch11-p-block/quiz.json',
  'content/class-11/ch11-p-block/chapter.en.json',
  'content/class-11/ch11-p-block/quiz.en.json',
  'content/class-11/ch11-p-block/anim.js',
  'content/class-11/ch04-chemical-bonding/chapter.json',
  'content/class-11/ch04-chemical-bonding/quiz.json',
  'content/class-11/ch04-chemical-bonding/chapter.en.json',
  'content/class-11/ch04-chemical-bonding/quiz.en.json',
  'content/class-11/ch04-chemical-bonding/anim.js',
  'content/class-11/ch12-organic-basics/chapter.json',
  'content/class-11/ch12-organic-basics/quiz.json',
  'content/class-11/ch12-organic-basics/chapter.en.json',
  'content/class-11/ch12-organic-basics/quiz.en.json',
  'content/class-11/ch12-organic-basics/anim.js',
  'content/class-11/ch14-environmental-chemistry/chapter.json',
  'content/class-11/ch14-environmental-chemistry/quiz.json',
  'content/class-11/ch14-environmental-chemistry/chapter.en.json',
  'content/class-11/ch14-environmental-chemistry/quiz.en.json',
  'content/class-11/ch14-environmental-chemistry/anim.js',
  'content/class-12/ch01-solutions/chapter.json',
  'content/class-12/ch01-solutions/quiz.json',
  'content/class-12/ch01-solutions/chapter.en.json',
  'content/class-12/ch01-solutions/quiz.en.json',
  'content/class-12/ch01-solutions/anim.js',
  'content/class-12/ch02-electrochemistry/chapter.json',
  'content/class-12/ch02-electrochemistry/quiz.json',
  'content/class-12/ch02-electrochemistry/chapter.en.json',
  'content/class-12/ch02-electrochemistry/quiz.en.json',
  'content/class-12/ch02-electrochemistry/anim.js',
  'content/class-12/ch03-chemical-kinetics/chapter.json',
  'content/class-12/ch03-chemical-kinetics/quiz.json',
  'content/class-12/ch03-chemical-kinetics/chapter.en.json',
  'content/class-12/ch03-chemical-kinetics/quiz.en.json',
  'content/class-12/ch03-chemical-kinetics/anim.js',
  'content/class-12/ch04-d-f-block/chapter.json',
  'content/class-12/ch04-d-f-block/quiz.json',
  'content/class-12/ch04-d-f-block/chapter.en.json',
  'content/class-12/ch04-d-f-block/quiz.en.json',
  'content/class-12/ch04-d-f-block/anim.js',
  'content/class-12/ch05-coordination-compounds/chapter.json',
  'content/class-12/ch05-coordination-compounds/quiz.json',
  'content/class-12/ch05-coordination-compounds/chapter.en.json',
  'content/class-12/ch05-coordination-compounds/quiz.en.json',
  'content/class-12/ch05-coordination-compounds/anim.js',
  'content/class-12/ch06-haloalkanes-haloarenes/chapter.json',
  'content/class-12/ch06-haloalkanes-haloarenes/quiz.json',
  'content/class-12/ch06-haloalkanes-haloarenes/chapter.en.json',
  'content/class-12/ch06-haloalkanes-haloarenes/quiz.en.json',
  'content/class-12/ch06-haloalkanes-haloarenes/anim.js',
  'content/class-12/ch07-alcohols-phenols-ethers/chapter.json',
  'content/class-12/ch07-alcohols-phenols-ethers/quiz.json',
  'content/class-12/ch07-alcohols-phenols-ethers/chapter.en.json',
  'content/class-12/ch07-alcohols-phenols-ethers/quiz.en.json',
  'content/class-12/ch07-alcohols-phenols-ethers/anim.js',
  'content/class-12/ch08-aldehydes-ketones-acids/chapter.json',
  'content/class-12/ch08-aldehydes-ketones-acids/quiz.json',
  'content/class-12/ch08-aldehydes-ketones-acids/chapter.en.json',
  'content/class-12/ch08-aldehydes-ketones-acids/quiz.en.json',
  'content/class-12/ch08-aldehydes-ketones-acids/anim.js',
  'content/class-12/ch09-amines/chapter.json',
  'content/class-12/ch09-amines/quiz.json',
  'content/class-12/ch09-amines/chapter.en.json',
  'content/class-12/ch09-amines/quiz.en.json',
  'content/class-12/ch09-amines/anim.js',
  'content/class-12/ch10-biomolecules/chapter.json',
  'content/class-12/ch10-biomolecules/quiz.json',
  'content/class-12/ch10-biomolecules/chapter.en.json',
  'content/class-12/ch10-biomolecules/quiz.en.json',
  'content/class-12/ch10-biomolecules/anim.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req)
      .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      .then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
