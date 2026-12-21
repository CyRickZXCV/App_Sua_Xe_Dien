'use strict';

/**
 * audit_coverage.js — Kiểm tra phủ thực tế trên giao diện (Chrome CDP, không cần npm install)
 *
 * Duyệt THẬT qua giao diện:
 *   - 6 nhánh cây hỏi đáp: đi hết mọi node hỏi (DFS bằng nút Có/Không + nút Quay lại), qua Khóa an toàn VOM
 *   - 22 ca bệnh (mở từng ca)
 *   - 5 nhóm sơ đồ dây + 5 điểm bản đồ xe + bảng bình/sạc + mã lỗi
 *   - 17 bài học (mở từng bài)
 *   - Quiz, Nhật ký, modal AI, modal ghi số đo
 * và kiểm tra:
 *   (1) Mọi ID số đo trong data/*.js đều có nút "Tôi đã đo thực tế" (data-measure-id) hiện ra ở đâu đó trên UI.
 *   (2) Mọi class xuất hiện trên DOM đều có trong assets/vendor/tailwind.generated.css (trừ class tự định nghĩa).
 *   (3) Không có lỗi JavaScript (Runtime.exceptionThrown / console.error) và không có request 404.
 *
 * Chạy: node tools/audit_coverage.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CSS_PATH = path.join(ROOT, 'assets', 'vendor', 'tailwind.generated.css');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
};

// Class không thuộc Tailwind (định nghĩa trong <style> của index.html, driver.css, lucide)
const NON_TAILWIND_PREFIXES = ['driver-', 'lucide', 'ev-'];
const NON_TAILWIND_EXACT = new Set(['dark', 'light', 'group', 'peer', 'safe-bottom-pad', 'safe-nav-pad']);

function loadCssClassSet() {
  const cssText = fs.readFileSync(CSS_PATH, 'utf8');
  const set = new Set();
  const re = /\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[A-Za-z0-9_-])+)/g;
  let m;
  while ((m = re.exec(cssText)) !== null) {
    set.add(m[1]
      .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/\\(.)/g, '$1'));
  }
  return { set, bytes: Buffer.byteLength(cssText, 'utf8') };
}

function findChrome() {
  for (const p of [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Không tìm thấy Chrome (đặt biến CHROME_PATH)');
}

function startServer() {
  return new Promise((resolve) => {
    const req404s = [];
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/') urlPath = '/index.html';
      const full = path.join(ROOT, urlPath.replace(/^\/+/, ''));
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        req404s.push(urlPath);
        res.writeHead(404); res.end('404'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port, req404s }));
  });
}

async function waitForWs(port) {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('CDP timeout');
}

function createCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    const events = [];
    ws.onopen = () => resolve({
      events,
      send(method, params = {}) {
        return new Promise((res, rej) => {
          const id = ++seq;
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      async eval(expr) {
        const out = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
        if (out.exceptionDetails) throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text);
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
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      } else if (msg.method) {
        events.push(msg);
      }
    };
  });
}

// Toàn bộ kịch bản duyệt UI chạy trong trang (đồng bộ: các module render ngay khi click)
const IN_PAGE_SCRIPT = `(async () => {
  const D = window.App.Data;
  const classes = new Set();
  const measureIds = new Set();
  const log = { treeQuestionNodesVisited: 0, treeResultsVisited: 0, issuesOpened: 0, lessonsOpened: 0, wiringGroups: 0, hotspots: 0, states: 0 };
  const tick = () => new Promise((r) => setTimeout(r, 30));
  const harvest = () => {
    log.states++;
    document.querySelectorAll('*').forEach((el) => {
      const c = el.getAttribute && el.getAttribute('class');
      if (c) c.split(/\\s+/).filter(Boolean).forEach((x) => classes.add(x));
    });
    document.querySelectorAll('[data-measure-id]').forEach((el) => measureIds.add(el.getAttribute('data-measure-id')));
  };
  const click = async (sel) => {
    let el = sel;
    if (typeof sel === 'string') {
      const all = [...document.querySelectorAll(sel)];
      el = all.find((e) => e instanceof HTMLElement && !e.closest('[hidden]')) || all[0];
    }
    if (!el) return false;
    if (typeof el.click === 'function') el.click();
    else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await tick();
    return true;
  };

  // Catalog ID số đo lấy trực tiếp từ data/*.js
  const catalog = new Set();
  (D.decisionTree.branches || []).forEach((b) => Object.values(b.nodes || {}).forEach((n) => { if (n.type === 'question' && n.id) catalog.add(n.id); }));
  (D.commonIssues || []).forEach((i) => (i.vomChecks || []).forEach((c) => c.id && catalog.add(c.id)));
  (D.wiringData.groups || []).forEach((g) => (g.clusters || []).forEach((cl) => (cl.wires || []).forEach((w) => w.id && catalog.add(w.id))));
  (D.wiringData.batteryChargerSpecs || []).forEach((r) => r.id && catalog.add(r.id));
  (D.wiringData.dashboardErrorCodes || []).forEach((r) => r.id && catalog.add(r.id));
  (D.bikeHotspots || []).forEach((h) => h.id && catalog.add(h.id));
  (D.lessons || []).forEach((l) => (l.sections || []).forEach((s) => s.vomBox && s.vomBox.id && catalog.add(s.vomBox.id)));

  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  harvest();

  // Khóa an toàn VOM: tick từng ô (mỗi lần tick module có thể render lại nên phải query lại), rồi bấm mở khóa
  let safetyGatesPassed = 0;
  async function passSafetyGate() {
    if (!document.querySelector('[data-action="unlock-safety-gate"]')) return;
    for (let k = 0; k < 12; k++) {
      const cb = document.querySelector('[data-action="safety-checkbox"]:not(:checked)');
      if (!cb) break;
      cb.click();
      await tick();
    }
    harvest();
    await click('[data-action="unlock-safety-gate"]');
    if (!document.querySelector('[data-action="unlock-safety-gate"]')) safetyGatesPassed++;
  }

  // ---- TAB 1: Cây hỏi đáp (DFS toàn bộ node) ----
  await click('#tab-btn-diagnoser');
  await click('[data-action="switch-diag-mode"][data-mode="tree"]');
  const visitedQ = new Set();
  const currentQuestionId = () => {
    if (!document.querySelector('[data-action="tree-answer"]')) return null;
    const ids = [...document.querySelectorAll('#diagnoser-container [data-measure-id]')].map((e) => e.getAttribute('data-measure-id'));
    return ids[0] || ('q@' + (document.querySelector('#diagnoser-container h2, #diagnoser-container h3') || {}).textContent);
  };
  async function dfs(depth) {
    if (depth > 25) return;
    const qid = currentQuestionId();
    harvest();
    if (!qid) { log.treeResultsVisited++; return; }
    if (visitedQ.has(qid)) return;
    visitedQ.add(qid);
    for (const ans of ['yes', 'no']) {
      if (await click('[data-action="tree-answer"][data-answer="' + ans + '"]')) {
        await dfs(depth + 1);
        await click('[data-action="tree-back"]');
      }
    }
  }
  for (const br of D.decisionTree.branches) {
    await click('[data-action="switch-diag-mode"][data-mode="tree"]');
    if (document.querySelector('[data-action="exit-branch"]')) await click('[data-action="exit-branch"]');
    await click('[data-action="start-branch"][data-branch-id="' + br.id + '"]');
    harvest();
    await passSafetyGate();
    await dfs(0);
    await click('[data-action="exit-branch"]');
  }
  log.treeQuestionNodesVisited = visitedQ.size;
  log.safetyGatesPassedInTree = safetyGatesPassed;

  // ---- TAB 1: 22 ca bệnh ----
  await click('[data-action="switch-diag-mode"][data-mode="issues"]');
  harvest();
  for (const iss of D.commonIssues) {
    if (await click('[data-action="open-issue"][data-issue-id="' + iss.id + '"]')) {
      log.issuesOpened++;
      harvest();
      await passSafetyGate();
      harvest();
      await click('[data-action="back-to-issues"]');
    }
  }

  log.safetyGatesPassedTotal = safetyGatesPassed;

  // ---- TAB 2: Sơ đồ dây ----
  await click('#tab-btn-wiring');
  harvest();
  for (const g of D.wiringData.groups) {
    if (await click('[data-action="select-wiring-group"][data-group-id="' + g.id + '"]')) { log.wiringGroups++; harvest(); }
  }
  for (const h of (D.bikeHotspots || [])) {
    if (await click('[data-action="select-bike-hotspot"][data-hotspot-id="' + h.id + '"]')) { log.hotspots++; harvest(); }
  }
  if (await click('[data-action="open-measure-modal"]')) { harvest(); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); }

  // ---- TAB 3: 17 bài học + Quiz ----
  await click('#tab-btn-learn');
  await click('[data-subtab="lessons"]');
  harvest();
  for (const l of D.lessons) {
    if (await click('#learning-container [data-action="open-lesson"][data-lesson-id="' + l.id + '"]')) {
      log.lessonsOpened++;
      harvest();
      await click('[data-action="back-to-lessons"]');
    }
  }
  if (await click('[data-action="open-glossary"]')) { harvest(); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); }
  await click('[data-subtab="quiz"]');
  harvest();
  const firstOpt = document.querySelector('#quiz-container button[data-option-id], #quiz-container [data-action="select-option"], #quiz-container [data-action="answer"]');
  if (firstOpt) { firstOpt.click(); await tick(); harvest(); }

  // ---- TAB 4 + modal Quick Search + modal Workshop Tools + modal AI ----
  await click('#tab-btn-caselog');
  const chkDet = document.querySelector('#case-log-form details');
  if (chkDet) chkDet.open = true;
  harvest();
  window.App.Modules.quickSearch.open('');
  await tick();
  harvest();
  window.App.Modules.quickSearch.open('hall');
  await tick();
  harvest();
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  window.App.Modules.workshopTools.open('balance');
  await tick();
  await click('[data-wt-fill-sample]');
  harvest();
  window.App.Modules.workshopTools.open('vom');
  await tick();
  harvest();
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  await click('#ai-assistant-slot button');
  harvest();
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());

  const missingMeasureIds = [...catalog].filter((id) => !measureIds.has(id));
  return {
    log,
    catalogSize: catalog.size,
    measureIdsSeenOnUi: [...measureIds].filter((id) => catalog.has(id)).length,
    missingMeasureIds,
    classes: [...classes]
  };
})()`;

(async () => {
  const { set: cssSet, bytes: cssBytes } = loadCssClassSet();
  const { server, port, req404s } = await startServer();
  const cdpPort = 9387;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-cov-'));
  const proc = spawn(findChrome(), [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let exitCode = 0;
  try {
    const cdp = await createCdp(await waitForWs(cdpPort));
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 1, mobile: true });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 150));
      if (await cdp.eval(`document.readyState === 'complete' && Boolean(document.getElementById('diagnoser-container')?.innerHTML.length)`)) break;
    }

    const res = await cdp.eval(IN_PAGE_SCRIPT);

    const missingCss = res.classes
      .filter((c) => !NON_TAILWIND_EXACT.has(c) && !NON_TAILWIND_PREFIXES.some((p) => c.startsWith(p)))
      .filter((c) => !cssSet.has(c))
      .sort();

    const jsErrors = cdp.events
      .filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error'))
      .map((e) => e.params.exceptionDetails?.exception?.description || e.params.exceptionDetails?.text || (e.params.args || []).map((a) => a.value || a.description).join(' '));

    const out = {
      ok: res.missingMeasureIds.length === 0 && missingCss.length === 0 && jsErrors.length === 0 && req404s.length === 0,
      uiTraversal: res.log,
      measurementButtons: {
        catalogIdsInData: res.catalogSize,
        idsWithButtonOnUi: res.measureIdsSeenOnUi,
        missingCount: res.missingMeasureIds.length,
        missing: res.missingMeasureIds
      },
      css: {
        cssBytes,
        cssSelectors: cssSet.size,
        domClassesObserved: res.classes.length,
        missingCount: missingCss.length,
        missing: missingCss
      },
      jsErrors,
      http404s: req404s
    };
    console.log(JSON.stringify(out, null, 2));
    if (!out.ok) exitCode = 1;
    cdp.close();
  } catch (err) {
    console.error(err);
    exitCode = 1;
  } finally {
    proc.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    process.exit(exitCode);
  }
})();
