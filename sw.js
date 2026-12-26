/* Service worker : met le jeu en cache pour jouer hors ligne. */
var VERSION = '5';      // identique à APP_VERSION dans index.html
var CACHE = 'oracle-v' + VERSION;
var FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'].concat(/*LISTE*/['style.css', 'js/atlas.js', 'js/donnees.js', 'js/combat.js', 'js/enigme.js', 'js/cartes.js', 'js/son.js', 'js/jeu.js', 'js/exploration.js', 'js/bataille.js', 'js/menus.js', 'img/c_a_entree.png', 'img/c_a_galerie.png', 'img/c_a_geole.png', 'img/c_a_python.png', 'img/c_arcadie.png', 'img/c_atelier.png', 'img/c_auberge.png', 'img/c_autel_athena.png', 'img/c_autel_poseidon.png', 'img/c_boutique.png', 'img/c_halte.png', 'img/c_hospice.png', 'img/c_kalydra.png', 'img/c_l_echo.png', 'img/c_l_entree.png', 'img/c_l_galerie.png', 'img/c_l_minotaure.png', 'img/c_maison.png', 'img/c_route.png', 'img/c_s1.png', 'img/c_s10.png', 'img/c_s2.png', 'img/c_s3.png', 'img/c_s4.png', 'img/c_s5.png', 'img/c_s6.png', 'img/c_s7.png', 'img/c_s8.png', 'img/c_s9.png', 'img/c_sanctuaire.png', 'img/c_temple.png', 'img/d_a_entree.png', 'img/d_a_galerie.png', 'img/d_a_geole.png', 'img/d_arcadie.png', 'img/d_atelier.png', 'img/d_auberge.png', 'img/d_boutique.png', 'img/d_halte.png', 'img/d_hospice.png', 'img/d_kalydra.png', 'img/d_l_galerie.png', 'img/d_l_minotaure.png', 'img/d_maison.png', 'img/d_route.png', 'img/d_sanctuaire.png', 'img/d_temple.png', 'img/dieux.png', 'img/f_antre.png', 'img/f_echo.png', 'img/f_laby.png', 'img/f_montagne.png', 'img/f_prairie.png', 'img/monstres.png', 'img/objets.png', 'img/persos.png']/*FIN*/.map(function (f) { return './' + f + '?v=' + VERSION; }));

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(FILES.map(function (u) { return c.add(new Request(u, { cache: 'reload' })); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('oracle-v') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('./index.html'); }); })
  );
});
