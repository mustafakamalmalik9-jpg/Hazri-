// Keeps a copy of the page on the phone so it still opens without internet (network first, copy only as fallback).
var C = 'hazri-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return c.addAll(['./']); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  var u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /kaam/i.test(u.pathname)) return; // only the Hazri page, never the kaam page
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var cp = res.clone(); caches.open(C).then(function (c) { c.put(r, cp); }); } return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match('./'); });
  }));
});
