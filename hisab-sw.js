// Hisab Kitab: keeps the page on the device so it opens without internet. Only GET requests for the page,
// its icons and fonts; the books themselves are never cached here (they sit encrypted in the page's storage).
var C = 'hisab-v2';
var FILES = ['hisab.html', 'hisab.webmanifest', 'online.html', 'online.webmanifest', 'kaam-icon.svg', 'kaam-icon-192.png', 'kaam-icon-512.png'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /^hisab-/.test(k) && k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin === location.origin) {
    // page: newest from the net, the saved copy when offline
    e.respondWith(fetch(r).then(function (res) {
      if (res.ok) { var cp = res.clone(); caches.open(C).then(function (c) { c.put(r.url.split('#')[0].split('?')[0], cp); }); } return res;
    }).catch(function () { return caches.open(C).then(function (c) { return c.match(r, { ignoreSearch: true }).then(function (m) { return m || c.match(/online/.test(u.pathname) ? 'online.html' : 'hisab.html'); }); }); }));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(C).then(function (c) { return c.match(r).then(function (m) { return m || fetch(r).then(function (res) { c.put(r, res.clone()); return res; }); }); }));
  }
});
