/* The Divine Quest — production service worker (v5 real-assets).
 *
 * The built site (dist/) is deployed to the site root, so precache URLs are
 * root-relative. Every entry is added individually with a catch so a missing
 * optional file (e.g. in dev, where the un-bundled sources are served) never
 * fails the whole install.
 *
 * Vendored (offline): Kenney/OpenGameArt CC0 SFX (8 OGG), Edge-TTS voice
 * MP3 (free, no key, build-time), free.bible WEB chapters (8 JSON, PD),
 * Kenney art sprites + UI icons (CC0).
 * esbuild copies assets/ -> dist/assets/ so these URLs resolve in prod.
 */
const CACHE_VERSION = 'v7';
const CACHE_NAME = `divine-quest-${CACHE_VERSION}`;
const OFFLINE_URL = './offline.html';

const PRECACHE_URLS = [
  './',
  './index.html',
  './offline.html',
  './manifest.webmanifest',
  './bundle.js',
  './styles.css',
  './ascension.css',
  './assets/vendor/tailwind.min.css',
  './assets/vendor/fontawesome/css/all.min.css',
  './assets/vendor/fonts/fonts.css',
  './assets/vendor/audio/click.ogg',
  './assets/vendor/audio/pickup.ogg',
  './assets/vendor/audio/codex.ogg',
  './assets/vendor/audio/swing.ogg',
  './assets/vendor/audio/hit.ogg',
  './assets/vendor/audio/quest.ogg',
  './assets/vendor/audio/portal.ogg',
  './assets/vendor/audio/wrong.ogg',
  './assets/vendor/voice/crossroads.mp3',
  './assets/vendor/voice/ch00s0.mp3',
  './assets/vendor/voice/ch00s1.mp3',
  './assets/vendor/voice/ch00s2.mp3',
  './assets/vendor/voice/ch00s3.mp3',
  './assets/vendor/voice/ch00s4.mp3',
  './assets/vendor/voice/ch01s0.mp3',
  './assets/vendor/voice/ch01s1.mp3',
  './assets/vendor/voice/ch01s2.mp3',
  './assets/vendor/voice/ch01s3.mp3',
  './assets/vendor/voice/ch01s4.mp3',
  './assets/vendor/voice/ch02s0.mp3',
  './assets/vendor/voice/ch02s1.mp3',
  './assets/vendor/voice/ch02s2.mp3',
  './assets/vendor/voice/ch02s3.mp3',
  './assets/vendor/voice/ch02s4.mp3',
  './assets/vendor/voice/ch03s0.mp3',
  './assets/vendor/voice/ch03s1.mp3',
  './assets/vendor/voice/ch03s2.mp3',
  './assets/vendor/voice/ch03s3.mp3',
  './assets/vendor/voice/ch03s4.mp3',
  './assets/bible/genesis-1.json',
  './assets/bible/exodus-14.json',
  './assets/bible/psalms-23.json',
  './assets/bible/john-1.json',
  './assets/bible/john-3.json',
  './assets/bible/romans-1.json',
  './assets/bible/ephesians-2.json',
  './assets/bible/hebrews-11.json',
  './assets/vendor/art/glow.png',
  './assets/vendor/art/slash.png',
  './assets/vendor/art/star.png',
  './assets/vendor/icons/trophy.png',
  './assets/vendor/icons/star.png',
  './assets/vendor/icons/music-on.png',
  './assets/vendor/icons/music-off.png',
  './assets/vendor/icons/audio-on.png',
  './assets/vendor/icons/audio-off.png',
  './assets/vendor/icons/gear.png',
  './assets/vendor/icons/check.png',
  './assets/vendor/icons/map.png',
  './assets/vendor/icons/close.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        PRECACHE_URLS.map(function (url) {
          return cache.add(url).catch(function () {
            // Ignore individual prefetch failures (optional assets / dev layout).
          });
        })
      ).then(function () {
        return self.skipWaiting();
      });
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) { return key !== CACHE_NAME; })
            .map(function (key) { return caches.delete(key); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  // Never intercept non-http(s) schemes retrievable by the SW.
  var parsed = new URL(request.url);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;

  // Let range/media requests and cross-origin go straight to network (but
  // still cache successful same-origin responses).
  if (request.mode === 'navigate') {
    // Navigation: network-first with precached/offline fallback so the
    // player always can reach the game.
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.status === 200 && response.type === 'basic') {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put('./index.html', clone);
          });
        }
        return response;
      }).catch(function () {
        return caches.match('./index.html').then(function (cached) {
          return cached || caches.match(OFFLINE_URL);
        });
      })
    );
    return;
  }

  // Assets: stale-while-revalidate for speed + freshness.
  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.status === 200 && response.type === 'basic') {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, clone);
          });
        }
        return response;
      }).catch(function () {
        if (cached) return cached;
        if (request.headers.get('accept') && request.headers.get('accept').indexOf('text/html') !== -1) {
          return caches.match(OFFLINE_URL);
        }
      });
      return cached || network;
    })
  );
});