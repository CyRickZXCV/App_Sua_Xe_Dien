'use strict';

var CACHE_NAME = 'ev-workshop-v2.6-phase2';
var CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/vendor/driver.css',
  './assets/vendor/tailwindcss-3.4.17.js',
  './assets/vendor/lucide.min.js',
  './assets/vendor/driver.js.iife.js',
  './assets/hero_ebike.jpg',
  './assets/ic_battery.jpg',
  './assets/vom_guide.jpg',
  './data/decision_tree.js',
  './data/common_issues.js',
  './data/wiring_data.js',
  './data/lessons.js',
  './data/quiz_data.js',
  './data/glossary.js',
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

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS).catch(function () {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') return;

  var url = req.url || '';
  if (url.indexOf('generativelanguage.googleapis.com') !== -1) {
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      var networkFetch = fetch(req)
        .then(function (res) {
          if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
            var clone = res.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(req, clone).catch(function () {});
            });
          }
          return res;
        })
        .catch(function () {
          return cached;
        });

      return cached || networkFetch;
    })
  );
});
