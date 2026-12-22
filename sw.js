'use strict';

var CACHE_NAME = 'ev-workshop-v3.1.1';
var LEGACY_PING_TIMEOUT_MS = 1500;
var NAV_TIMEOUT_MS = 3000;
var CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-192.png',
  './assets/icons/icon-maskable-512.png',
  './assets/vendor/tailwind.generated.css',
  './assets/vendor/driver.css',
  './assets/vendor/lucide.min.js',
  './assets/vendor/driver.js.iife.js',
  './data/decision_tree.js',
  './data/common_issues.js',
  './data/wiring_data.js',
  './data/lessons.js',
  './data/quiz_data.js',
  './data/glossary.js',
  './data/media_manifest.js',
  './data/workshop_tools_data.js',
  './modules/measurements.js',
  './modules/quick_search.js',
  './modules/workshop_tools.js',
  './modules/theme.js',
  './modules/ai_assistant.js',
  './modules/visuals.js',
  './modules/onboarding.js',
  './modules/diagnoser.js',
  './modules/wiring.js',
  './modules/learning.js',
  './modules/quiz.js',
  './modules/case_log.js'
];

// Hỏi 1 tab xem nó có hỗ trợ banner "Có bản cập nhật mới" không (index.html từ V2.8.1 trở đi trả lời).
function pingClientForBanner(client) {
  return new Promise(function (resolve) {
    var done = false;
    function finish(val) {
      if (done) return;
      done = true;
      resolve(val);
    }
    try {
      var channel = new MessageChannel();
      channel.port1.onmessage = function (e) {
        finish(Boolean(e && e.data && e.data.bannerSupport));
      };
      client.postMessage({ type: 'EV_BANNER_PING' }, [channel.port2]);
    } catch (err) {
      finish(false);
    }
    setTimeout(function () { finish(false); }, LEGACY_PING_TIMEOUT_MS);
  });
}

// true nếu đang mở ít nhất 1 tab bản cũ (V2.8 trở về trước) không có banner cập nhật.
function hasLegacyClients() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(function (list) {
      if (!list || !list.length) return false;
      return Promise.all(list.map(pingClientForBanner)).then(function (answers) {
        return answers.some(function (ok) { return !ok; });
      });
    })
    .catch(function () { return false; });
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(CORE_ASSETS);
      })
      .then(hasLegacyClients)
      .then(function (legacyOpen) {
        // Tab bản cũ không có banner nên thợ sẽ không bao giờ thấy nút "Tải lại ngay":
        // khi đó tự kích hoạt bản mới (không ép tải lại trang; lần mở/tải sau sẽ chạy bản mới).
        // Tab bản mới có banner: giữ trạng thái chờ, chỉ kích hoạt khi thợ bấm "Tải lại ngay".
        if (legacyOpen) return self.skipWaiting();
        return undefined;
      })
  );
});

self.addEventListener('message', function (event) {
  if (event && event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function fetchWithTimeout(request, timeoutMs) {
  return new Promise(function (resolve, reject) {
    var settled = false;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true;
      if (controller) {
        try { controller.abort(); } catch (e) {}
      }
      reject(new Error('Network timeout'));
    }, timeoutMs);

    var fetchOpts = controller ? { signal: controller.signal } : undefined;
    fetch(request, fetchOpts)
      .then(function (res) {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        resolve(res);
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        reject(err);
      });
  });
}

function handleNavigateRequest(req) {
  return fetchWithTimeout(req, NAV_TIMEOUT_MS)
    .then(function (res) {
      if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
        var clone = res.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put('./index.html', clone).catch(function () {});
        });
      }
      return res;
    })
    .catch(function () {
      return caches.match(req).then(function (cachedReq) {
        if (cachedReq) return cachedReq;
        return caches.match('./index.html').then(function (cachedIndex) {
          if (cachedIndex) return cachedIndex;
          return caches.match('./');
        });
      });
    });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') return;

  var url = req.url || '';
  if (url.indexOf('generativelanguage.googleapis.com') !== -1) {
    return;
  }

  // HTML navigation: Network-First with 3s timeout -> fallback to cache
  if (req.mode === 'navigate') {
    event.respondWith(handleNavigateRequest(req));
    return;
  }

  // Static assets: Cache-First with network fallback & background refresh
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) {
        return cached;
      }
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, clone).catch(function () {});
          });
        }
        return res;
      });
    })
  );
});
