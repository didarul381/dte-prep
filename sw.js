// Network first, cached copy when offline. Only this app's own files are touched.
const CACHE = 'det-prep-v1';
const SHELL = ['./', 'index.html', 'style.css', 'manifest.json', 'icons/icon-192.png', ...['photos', 'sample', 'store', 'score', 'ai', 'test', 'plan', 'dict', 'push', 'review', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('det-prep-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope) || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
// Daily reminder: show it, and open today's routine when it is tapped.
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data.json(); } catch { }
  e.waitUntil(self.registration.showNotification(m.title || 'DET Prep', { body: m.body || 'আজকের practice বাকি।', icon: 'icons/icon-192.png', lang: 'bn', tag: 'daily', renotify: true, data: m.url || '#prep' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    if (!open) return self.clients.openWindow(new URL(e.notification.data, self.registration.scope).href);
    if (!open.url.includes('#test')) await open.navigate(new URL(e.notification.data, self.registration.scope).href).catch(() => { });   // never interrupt a running test
    return open.focus();
  }));
});
