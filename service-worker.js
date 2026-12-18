/*
 * Service worker — saves every file of the site on the first visit,
 * so the whole site keeps working with no internet afterwards.
 *
 * If you ADD A NEW FILE to the site, add it to the ASSETS list below
 * and change CACHE_VERSION (for example "v2" → "v3").
 */
var CACHE_VERSION = "v3";
var CACHE_NAME = "ichan-kala-" + CACHE_VERSION;

var ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/config.js",
  "./js/data.js",
  "./js/app.js",
  "./js/vendor/qrcode.js",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

// 1. Install: download and save all files
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // "reload" skips the browser's HTTP cache so we save fresh copies
      return cache.addAll(ASSETS.map(function (url) { return new Request(url, { cache: "reload" }); }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

// 2. Activate: delete old versions of the cache
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf("ichan-kala-") === 0 && key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// 3. Fetch: answer from the saved copy first (works offline).
//    When online, quietly download a fresh copy for next time.
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // e.g. the Google Form link

  var isPage = req.mode === "navigate";

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      var lookup = isPage ? cache.match("./index.html") : cache.match(req, { ignoreSearch: true });
      return lookup.then(function (cached) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok && res.type === "basic") {
            cache.put(isPage ? "./index.html" : req, res.clone());
          }
          return res;
        }).catch(function () {
          return null;
        });

        if (cached) {
          event.waitUntil(network);
          return cached;
        }
        return network.then(function (res) {
          return res || new Response("Offline and this file was not saved yet.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        });
      });
    })
  );
});

// 4. The page asks: "is everything saved?" — we check every file.
self.addEventListener("message", function (event) {
  if (!event.data || event.data.type !== "CHECK_CACHE") return;
  var port = event.ports && event.ports[0];
  if (!port) return;
  caches.open(CACHE_NAME).then(function (cache) {
    // Find files that are not saved yet and try to download them again (if online)
    return Promise.all(ASSETS.map(function (url) {
      return cache.match(url).then(function (hit) {
        if (hit) return true;
        return cache.add(new Request(url, { cache: "reload" }))
          .then(function () { return true; })
          .catch(function () { return false; });
      });
    })).then(function (results) {
      // Photos from config.js: save them too, but a missing photo does not block offline mode
      var extra = (event.data.extra || []).filter(function (u) {
        try { return new URL(u, self.registration.scope).origin === self.location.origin; } catch (e) { return false; }
      });
      return Promise.all(extra.map(function (url) {
        return cache.match(url, { ignoreSearch: true }).then(function (hit) {
          if (!hit) return cache.add(url).catch(function () {});
        });
      })).then(function () { return results; });
    });
  }).then(function (results) {
    var missing = results.filter(function (ok) { return !ok; }).length;
    port.postMessage({ ok: missing === 0, missing: missing, version: CACHE_VERSION });
  }).catch(function () {
    port.postMessage({ ok: false, version: CACHE_VERSION });
  });
});
