/* Omni Rides service worker — app-shell cache so Omni Rides installs and opens fast.
   Created by OPS' Broker */
var CACHE = 'omni-rides-v3';
var SHELL = ['./', './index.html', './rider.html', './options.html', './trip.html',
             './activity.html', './payment.html', './members.html', './messages.html',
             './assistant.html', './savings.html', './driveaway.html', './luxury.html',
             './install.html', './connections.html', './tartarian.html',
             './rider-agreement.html', './404.html', './auth.js',
             './manifest.webmanifest', './icon-192.png', './icon-512.png',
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
