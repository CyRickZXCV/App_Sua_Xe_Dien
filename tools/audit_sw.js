'use strict';

// Real Chrome CDP tests for:
// 1) Service Worker precache + real Offline reload (4 tabs + lessons + quiz + glossary + AI offline banner)
// 2) Simulated SW version update (banner shown without auto-reload -> click reload -> old cache deleted)
// 3) Legacy client (V2.8 without banner) upgrading to current SW -> auto-activates without getting stuck in waiting
// 4) Blocked localStorage (Private Mode SecurityError) -> 0 uncaught exceptions
// 5) Real browser Gemini API CORS preflight + POST using 'x-goog-api-key' header
// Usage: node tools/audit_sw.js

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium'
];

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  for (const p of CHROME_CANDIDATES) if (fs.existsSync(p)) return p;
  throw new Error('Không tìm thấy Chrome. Đặt biến CHROME_PATH.');
}

function startConfigurableServer() {
  let swOverride = null;
  let indexOverride = null;
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/' || p.endsWith('/')) p += 'index.html';
      if (p === '/sw.js' && swOverride !== null) {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(swOverride);
      }
      if (p === '/index.html' && indexOverride !== null) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(indexOverride);
      }
      const full = path.resolve(ROOT, '.' + p);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({
        server,
        port: server.address().port,
        setSwOverride(code) { swOverride = code; },
        setIndexOverride(html) { indexOverride = html; }
      });
    });
  });
}

async function waitForWsUrl(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timeout waiting for Chrome CDP');
}

function createCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    const listeners = new Map();
    ws.onopen = () => resolve({
      send(method, params = {}) {
        return new Promise((res, rej) => {
          const id = ++seq;
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      on(method, fn) {
        if (!listeners.has(method)) listeners.set(method, []);
        listeners.get(method).push(fn);
      },
      async eval(expression) {
        const out = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (out.exceptionDetails) {
          throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text || 'Eval failed');
        }
        return out.result?.value;
      },
      close() { ws.close(); }
    });
    ws.onerror = reject;
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method && listeners.has(msg.method)) {
        for (const fn of listeners.get(msg.method)) fn(msg.params);
      }
    };
  });
}

async function runChromeSession(cdpPort, fn) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-sw-'));
  const proc = spawn(
    findChrome(),
    ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' }
  );
  try {
    const wsUrl = await waitForWsUrl(cdpPort);
    const cdp = await createCdp(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    const result = await fn(cdp);
    cdp.close();
    return result;
  } finally {
    proc.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function main() {
  const { server, port, setSwOverride, setIndexOverride } = await startConfigurableServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const report = {};

  try {
    // Session 1: Precache, Offline Reload, SW Update Flow, Gemini CORS Preflight
    await runChromeSession(9344, async (cdp) => {
      const exceptions = [];
      let pageLoads = 0;
      cdp.on('Runtime.exceptionThrown', (e) => exceptions.push(e.exceptionDetails?.text || 'exception'));
      cdp.on('Page.loadEventFired', () => { pageLoads++; });

      // 1A. First load & SW precache
      await cdp.send('Page.navigate', { url: baseUrl });
      await new Promise((r) => setTimeout(r, 1500));
      const precacheInfo = await cdp.eval(`(async () => {
        const reg = await navigator.serviceWorker.ready;
        const keys = await caches.keys();
        const items = {};
        for (const k of keys) {
          const c = await caches.open(k);
          items[k] = (await c.keys()).map(r => new URL(r.url).pathname);
        }
        return { scope: reg.scope, state: reg.active?.state, caches: items };
      })()`);

      // Reload once so SW actively controls the page
      await cdp.send('Page.reload', { ignoreCache: false });
      await new Promise((r) => setTimeout(r, 1000));
      await cdp.eval(`(() => { localStorage.setItem('ev_app_onboarded', '1'); document.querySelectorAll('dialog[open]').forEach(d => d.close()); })()`);

      // 1B. Real Browser Gemini CORS test using 'x-goog-api-key' header
      const corsTest = await cdp.eval(`(async () => {
        try {
          const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': 'TEST_CORS_PREFLIGHT_INVALID_KEY'
            },
            body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'ping' }] }] })
          });
          const body = await res.text();
          return { corsBlocked: false, status: res.status, hasJsonError: body.includes('error') };
        } catch (err) {
          return { corsBlocked: true, message: String(err && err.message || err) };
        }
      })()`);

      // 1C. Real Offline Reload test
      await cdp.send('Network.emulateNetworkConditions', {
        offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
      });
      await cdp.send('Page.reload', { ignoreCache: true });
      await new Promise((r) => setTimeout(r, 1400));

      const offlineCheck = await cdp.eval(`(() => {
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        const mainBannerVisible = !document.getElementById('app-offline-banner')?.hidden;
        const tabIds = ['diagnoser', 'wiring', 'learn', 'caselog'];
        const tabLengths = {};
        for (const id of tabIds) {
          document.getElementById('tab-btn-' + id)?.click();
          const panel = document.getElementById('panel-' + id);
          tabLengths[id] = panel ? panel.innerText.trim().length : 0;
        }
        // Check lesson + glossary + quiz offline
        document.getElementById('tab-btn-learn')?.click();
        document.querySelector('[data-action="open-lesson"][data-lesson-id="lesson_02_vom"]')?.click();
        const lessonLen = document.getElementById('learning-container')?.innerText.trim().length || 0;
        document.querySelector('[data-action="open-glossary"]')?.click();
        const glossaryOpen = Boolean(document.querySelector('dialog#glossary-modal-dialog[open], dialog[open]'));
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        document.getElementById('subtab-btn-quiz')?.click();
        const quizLen = document.getElementById('quiz-container')?.innerText.trim().length || 0;
        // Check AI modal offline banner upfront
        document.querySelector('[data-action="open-ai-modal"]')?.click();
        const aiOfflineBannerVisible = !document.getElementById('ai-offline-banner')?.hidden;
        const aiOfflineBannerText = document.getElementById('ai-offline-banner')?.innerText.trim() || '';
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        return { mainBannerVisible, tabLengths, lessonLen, glossaryOpen, quizLen, aiOfflineBannerVisible, aiOfflineBannerText };
      })()`);

      // Restore online for SW update test
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1
      });
      await new Promise((r) => setTimeout(r, 300));

      // 1D. Simulated SW Version Update test
      const origSw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
      const nextSw = origSw.replace(/ev-workshop-v[\d.]+/, 'ev-workshop-sim-next');
      setSwOverride(nextSw);
      const loadsBeforeUpdate = pageLoads;
      await cdp.eval(`(async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg.update();
      })()`);
      await new Promise((r) => setTimeout(r, 1200));

      const beforeClick = await cdp.eval(`(() => ({
        bannerVisible: !document.getElementById('app-update-banner')?.hidden,
        bannerText: document.getElementById('app-update-banner')?.innerText.trim() || ''
      }))()`);
      const autoReloadedBeforeClick = pageLoads > loadsBeforeUpdate;

      // Click "Tải lại ngay"
      const loadsBeforeClick = pageLoads;
      await cdp.eval(`(() => { document.getElementById('app-update-reload-btn')?.click(); })()`);
      await new Promise((r) => setTimeout(r, 1500));

      const reloadsAfterClick = pageLoads - loadsBeforeClick;
      const cachesAfterUpdate = await cdp.eval(`(async () => await caches.keys())()`);
      setSwOverride(null);

      report.precache = precacheInfo;
      report.geminiCorsHeaderTest = corsTest;
      report.offlineReload = offlineCheck;
      report.swUpdateSimulation = {
        beforeClick,
        autoReloadedBeforeClick,
        reloadsAfterClick,
        cachesAfterUpdate,
        oldCacheDeleted: cachesAfterUpdate.length === 1 && cachesAfterUpdate[0] === 'ev-workshop-sim-next'
      };
      report.session1Exceptions = exceptions;
    });

    // Session 2: Blocked localStorage (Private Mode)
    await runChromeSession(9345, async (cdp) => {
      const exceptions = [];
      cdp.on('Runtime.exceptionThrown', (e) => exceptions.push(e.exceptionDetails?.text || 'exception'));
      await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
        source: `Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Blocked by private mode', 'SecurityError'); } });`
      });
      await cdp.send('Page.navigate', { url: baseUrl });
      for (let w = 0; w < 30; w++) {
        await new Promise((r) => setTimeout(r, 150));
        const ready = await cdp.eval(`(() => document.readyState === 'complete' && Boolean(document.getElementById('onboarding-welcome-dialog')?.open))()`);
        if (ready) break;
      }

      const privateCheck = await cdp.eval(`(() => {
        let throwsSecurityError = false;
        try { void window.localStorage.getItem('x'); } catch (e) { throwsSecurityError = true; }
        const welcomeOpen = Boolean(document.querySelector('dialog#onboarding-welcome-dialog[open]'));
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        document.getElementById('tab-btn-wiring')?.click();
        const wiringVisible = !document.getElementById('panel-wiring')?.hidden;
        const wasDark = document.documentElement.classList.contains('dark');
        document.querySelector('[data-action="toggle-theme"]')?.click();
        const toggledTheme = document.documentElement.classList.contains('dark') !== wasDark;
        return { throwsSecurityError, welcomeOpen, wiringVisible, toggledTheme };
      })()`);

      report.blockedLocalStorage = { ...privateCheck, exceptions };
    });

    // Session 3: Legacy client (V2.8 without EV_BANNER_PING / update banner) upgrading to current sw.js
    await runChromeSession(9346, async (cdp) => {
      const exceptions = [];
      cdp.on('Runtime.exceptionThrown', (e) => exceptions.push(e.exceptionDetails?.text || 'exception'));
      const legacyHtml = '<!doctype html><html lang="vi"><body><p>Legacy V2.8</p><script>navigator.serviceWorker.register("./sw.js");</script></body></html>';
      const legacySw = `
        var CACHE_NAME = 'ev-workshop-v2.8-legacy-test';
        self.addEventListener('install', function (e) {
          e.waitUntil(caches.open(CACHE_NAME).then(function (c) { return c.add('./index.html'); }));
          self.skipWaiting();
        });
        self.addEventListener('activate', function (e) {
          e.waitUntil(self.clients.claim());
        });
      `;
      setIndexOverride(legacyHtml);
      setSwOverride(legacySw);

      await cdp.send('Page.navigate', { url: baseUrl });
      for (let w = 0; w < 40; w++) {
        await new Promise((r) => setTimeout(r, 150));
        const ready = await cdp.eval(`(async () => Boolean(navigator.serviceWorker.controller && (await caches.keys()).includes('ev-workshop-v2.8-legacy-test')))()`);
        if (ready) break;
      }

      // Now deploy real current sw.js + index.html (without closing legacy tab)
      setSwOverride(null);
      setIndexOverride(null);
      await cdp.eval(`(async () => { const reg = await navigator.serviceWorker.getRegistration(); await reg.update(); })()`);

      let legacyResult = null;
      for (let w = 0; w < 35; w++) {
        await new Promise((r) => setTimeout(r, 200));
        legacyResult = await cdp.eval(`(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          const keys = await caches.keys();
          return {
            hasWaiting: Boolean(reg && reg.waiting),
            activeState: reg && reg.active ? reg.active.state : null,
            caches: keys
          };
        })()`);
        if (!legacyResult.hasWaiting && legacyResult.caches.length === 1 && !legacyResult.caches.includes('ev-workshop-v2.8-legacy-test')) {
          break;
        }
      }

      report.legacyClientUpgrade = {
        ...legacyResult,
        autoActivatedWithoutStuckWaiting: Boolean(legacyResult && !legacyResult.hasWaiting && legacyResult.caches.length === 1 && !legacyResult.caches.includes('ev-workshop-v2.8-legacy-test')),
        exceptions
      };
    });
  } finally {
    server.close();
  }

  const ok =
    report.session1Exceptions.length === 0 &&
    !report.geminiCorsHeaderTest.corsBlocked &&
    report.offlineReload.mainBannerVisible &&
    report.offlineReload.aiOfflineBannerVisible &&
    Object.values(report.offlineReload.tabLengths).every((n) => n > 100) &&
    report.swUpdateSimulation.beforeClick.bannerVisible &&
    !report.swUpdateSimulation.autoReloadedBeforeClick &&
    report.swUpdateSimulation.reloadsAfterClick === 1 &&
    report.swUpdateSimulation.oldCacheDeleted &&
    report.blockedLocalStorage.throwsSecurityError &&
    report.blockedLocalStorage.wiringVisible &&
    report.blockedLocalStorage.toggledTheme &&
    report.blockedLocalStorage.exceptions.length === 0 &&
    report.legacyClientUpgrade.autoActivatedWithoutStuckWaiting &&
    report.legacyClientUpgrade.exceptions.length === 0;

  console.log(JSON.stringify({ ok, ...report }, null, 2));
  if (!ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
