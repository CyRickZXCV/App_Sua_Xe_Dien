'use strict';

// Audits touch target sizes (>=48px), horizontal overflow (scrollWidth <= innerWidth),
// and conditional RULES.md compliance for inline <mark class="ev-term-mark"> across
// 360x640, 390x844, and 768x1024 on all 4 tabs, sub-tabs, and modals.
// Usage: node tools/audit_touch.js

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

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/' || p.endsWith('/')) p += 'index.html';
      const full = path.resolve(ROOT, '.' + p);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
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
    ws.onopen = () => resolve({
      send(method, params = {}) {
        return new Promise((res, rej) => {
          const id = ++seq;
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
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
      }
    };
  });
}

const INSPECT_EXPR = `(() => {
  const vw = window.innerWidth;
  const sw = document.documentElement.scrollWidth;
  const openDialog = document.querySelector('dialog[open]');
  const root = openDialog || document;

  // 1. Standard controls must be >= 48px height (and >=48px width for icon-only)
  const selector = 'button, a[href], summary, select, input:not([type="hidden"]), textarea, [role="tab"], [role="button"]';
  const els = Array.from(root.querySelectorAll(selector));
  const undersizedControls = [];
  const markIssues = [];
  let markCount = 0;

  for (const el of els) {
    if (el.closest('[hidden]')) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
    if (el.classList.contains('sr-only')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    if (el.tagName === 'MARK' && el.classList.contains('ev-term-mark')) {
      markCount++;
      // Verify 3 conditional RULES.md requirements:
      // (a) paired >=48px chip in same card/container, (b) keyboard operable, (c) not nested inside interactive
      const termId = el.getAttribute('data-glossary-term');
      const hasTab = el.getAttribute('tabindex') === '0' && el.getAttribute('role') === 'button';
      const nestedInteractive = Boolean(el.closest('button, a[href], summary, label'));
      const container = el.closest('[data-tab-panel], dialog') || document;
      const pairedChips = Array.from(container.querySelectorAll('button[data-glossary-term="' + termId + '"]'))
        .filter((b) => !b.closest('[hidden]') && getComputedStyle(b).display !== 'none');
      const chipOk = pairedChips.some((b) => b.getBoundingClientRect().height >= 47.5);
      if (!hasTab || nestedInteractive || !chipOk) {
        markIssues.push({
          termId,
          text: el.textContent.trim().slice(0, 30),
          hasTab,
          nestedInteractive,
          chipOk: Boolean(chipOk)
        });
      }
      continue;
    }

    let effectiveW = rect.width;
    let effectiveH = rect.height;
    if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
      const assocLabel = el.closest('label') || (el.id ? document.querySelector('label[for="' + el.id + '"]') : null);
      if (assocLabel) {
        const lr = assocLabel.getBoundingClientRect();
        effectiveW = Math.max(effectiveW, lr.width);
        effectiveH = Math.max(effectiveH, lr.height);
      }
    }

    if (effectiveH < 47.5 || effectiveW < 47.5) {
      undersizedControls.push({
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 45),
        w: Math.round(effectiveW * 10) / 10,
        h: Math.round(effectiveH * 10) / 10
      });
    }
  }

  return {
    vw,
    sw,
    overflowPx: Math.max(0, sw - vw),
    undersizedControls,
    markCount,
    markIssues
  };
})()`;

const STATES = [
  { name: 'tab1_home', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.getElementById('tab-btn-diagnoser')?.click(); document.querySelector('[data-action="exit-branch"]')?.click(); document.querySelector('[data-action="back-to-issues"]')?.click(); document.querySelector('[data-action="switch-diag-mode"][data-mode="tree"]')?.click(); })()` },
  { name: 'tab1_tree_question', setup: `(() => { document.querySelector('[data-action="start-branch"][data-branch-id="no_power"]')?.click(); for (let k = 0; k < 6; k++) { const cb = document.querySelector('[data-action="safety-checkbox"]:not(:checked)'); if (!cb) break; cb.click(); } document.querySelector('[data-action="unlock-safety-gate"]')?.click(); })()` },
  { name: 'tab1_issues_detail', setup: `(() => { document.querySelector('[data-action="exit-branch"]')?.click(); document.querySelector('[data-action="switch-diag-mode"][data-mode="issues"]')?.click(); document.querySelector('[data-action="open-issue"][data-issue-id="issue_02_no_throttle"]')?.click(); })()` },
  { name: 'tab2_wiring', setup: `(() => { document.getElementById('tab-btn-wiring')?.click(); })()` },
  { name: 'modal_local_measurement', setup: `(() => { document.querySelector('#panel-wiring [data-action="open-measure-modal"]')?.click(); })()` },
  { name: 'tab3_lessons_list', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.getElementById('tab-btn-learn')?.click(); document.getElementById('subtab-btn-lessons')?.click(); document.querySelector('[data-action="back-to-lessons"]')?.click(); })()` },
  { name: 'tab3_lesson_detail', setup: `(() => { document.querySelector('[data-action="open-lesson"][data-lesson-id="lesson_02_vom"]')?.click(); })()` },
  { name: 'tab3_glossary_modal', setup: `(() => { document.querySelector('[data-action="open-glossary"]')?.click(); })()` },
  { name: 'tab3_quiz', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.getElementById('subtab-btn-quiz')?.click(); })()` },
  { name: 'tab4_caselog', setup: `(() => { document.getElementById('tab-btn-caselog')?.click(); })()` },
  { name: 'modal_quick_search', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); window.App.Modules.quickSearch.open('hall'); })()` },
  { name: 'modal_workshop_tools_balance', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); window.App.Modules.workshopTools.open('balance'); document.querySelector('[data-wt-fill-sample]')?.click(); })()` },
  { name: 'modal_workshop_tools_vom', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); window.App.Modules.workshopTools.open('vom'); })()` },
  { name: 'ai_modal', setup: `(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.querySelector('[data-action="open-ai-modal"]')?.click(); })()` }
];

async function main() {
  const { server, port: httpPort } = await startStaticServer();
  const cdpPort = 9342;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-touch-'));
  const proc = spawn(
    findChrome(),
    ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' }
  );

  const viewports = [
    { name: '360x640', width: 360, height: 640, mobile: true },
    { name: '390x844', width: 390, height: 844, mobile: true },
    { name: '768x1024', width: 768, height: 1024, mobile: false }
  ];

  const results = [];
  let totalFailures = 0;

  try {
    const wsUrl = await waitForWsUrl(cdpPort);
    const cdp = await createCdp(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/` });
    for (let w = 0; w < 40; w++) {
      await new Promise((r) => setTimeout(r, 150));
      const ready = await cdp.eval(`(() => document.readyState === 'complete' && Boolean(document.getElementById('diagnoser-container')?.innerHTML.length))()`);
      if (ready) break;
    }
    // Mark onboarded so welcome dialog closes cleanly after testing
    await cdp.eval(`(() => { localStorage.setItem('ev_app_onboarded', '1'); document.querySelectorAll('dialog[open]').forEach(d => d.close()); })()`);

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: vp.mobile
      });
      await new Promise((r) => setTimeout(r, 120));

      for (const st of STATES) {
        await cdp.eval(st.setup);
        await new Promise((r) => setTimeout(r, 150));
        const res = await cdp.eval(INSPECT_EXPR);
        const failed = res.overflowPx > 0 || res.undersizedControls.length > 0 || res.markIssues.length > 0;
        if (failed) totalFailures++;
        results.push({ viewport: vp.name, state: st.name, ...res });
      }
    }

    cdp.close();
  } finally {
    proc.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  const failures = results.filter((r) => r.overflowPx > 0 || r.undersizedControls.length > 0 || r.markIssues.length > 0);
  console.log(JSON.stringify({
    ok: totalFailures === 0,
    checkedCount: results.length,
    failureCount: totalFailures,
    failures
  }, null, 2));

  if (totalFailures > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
