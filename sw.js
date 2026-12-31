/* Leads CRM service worker.
   القاعدة: index.html عمره ما يتقدم من الكاش وهو فيه نت.
   الكاش متسمّى بالبيلد، وأي بيلد جديد بيمسح القديم. */
const BUILD = '20261231-2500';
const CACHE = 'crm-' + BUILD;
const SHELL = [
  './index.html',
  './styles.css',
  './i18n.js',
  './app.js',
  './crm-freelancers.js',
  './crm-settings-log.js',
  './crm-export.js',
  './crm-admin.js',
  './crm-intake.js',
  './crm-report.js',
  './crm-people.js',
  './crm-deals.js',
  './crm-deals-resale.js',
  './crm-ops.js',
  './crm-notifs.js',
  './crm-hooks.js',
  './config.js',
  './vendor-supabase.js',
  './vendor-leaflet.js',
  './vendor-leaflet.css',
  './vendor-xlsx.js',
  './bg-gold.png',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* سوبابيز وخلافه: نت وخلاص */

  const isDoc = req.mode === 'navigate' || url.pathname === '/' ||
    url.pathname.endsWith('/index.html');

  if (isDoc) {
    /* نت الأول دايماً. لو النت قطع، آخر نسخة اتخزنت. */
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((r) => {
          if (r && r.ok) {
            const cp = r.clone();
            caches.open(CACHE).then((c) => c.put('./index.html', cp));
          }
          return r;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || Response.error()))
    );
    return;
  }

  /* 0717: a .json (the traceability and test maps) and anything without a ?v= stamp is read
     from the network first. The page counts its figures from those files, so serving one from
     an older cache shows a number that looks current and is not; the versioned assets below
     keep the cache-first path, and every lookup is scoped to this build's own cache rather
     than matching across all caches. */
  const isJson = url.pathname.endsWith('.json');
  const versioned = url.searchParams.has('v');
  if (isJson || !versioned) {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((r) => {
          if (r && r.ok) {
            const cp = r.clone();
            caches.open(CACHE).then((c) => c.put(req, cp));
          }
          return r;
        })
        .catch(() => caches.open(CACHE).then((c) => c.match(req)).then((hit) => hit || Response.error()))
    );
    return;
  }

  /* الملفات الثابتة متسمّاة بالبيلد في ?v=، فالكاش آمن */
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(req)).then((hit) => hit || fetch(req).then((r) => {
      if (r && r.ok) {
        const cp = r.clone();
        caches.open(CACHE).then((c) => c.put(req, cp));
      }
      return r;
    }))
  );
});

/* ===== 0575: البوش ===== */
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {}; }
  const title = d.title || 'Leads CRM';
  const opts = {
    body: d.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.tag || 'crm',
    renotify: false,
    data: { url: d.url || './index.html' }
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
      for (const w of ws) {
        if (w.url.indexOf(self.location.origin) === 0) {
          w.focus();
          if (w.navigate) return w.navigate(url);
          return;
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
