/* Omni Rides service worker — app-shell cache so Omni Rides installs and opens fast.
   Created by OPS' Broker */
var CACHE = 'omni-rides-v3';
var SHELL = ['./', './index.html', './requests.html', './earnings.html', './preferences.html',
             './admin.html', './auth.html', './messages.html', './assistant.html',
             './install.html', './connections.html', './tartarian.html', './notfound.html',
             './need-car.html', './driver-agreement.html', './driveaway.html', './dispatch.html',
             './auth.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
             './vendor/qrcode.js', './vendor/gsap.min.js',
             './vendor/maplibre-gl.js', './vendor/maplibre-gl.css'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(function(hit){
    return hit || fetch(e.request).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      return res;
    });
  }));
});
