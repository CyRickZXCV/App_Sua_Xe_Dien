'use strict';

// Deep axe-core WCAG 2.1 A/AA accessibility audit at 360x640 across BOTH Dark & Light Mode:
// - Welcome modal, Tour popover, AI modal, Glossary modal, Case Log delete modal
// - Tab 1: all 6 Decision Tree final results + Safety Gate locked/unlocked + 6 sample Common Issues
// - Tab 2: Wiring + Priority Media expanded + Reference tables
// - Tab 3: Roadmap + ALL 10 Lessons + Quiz (initial, correct, wrong, final summary)
// Usage: node tools/audit_axe.js [--axe-path=/path/to/axe.min.js]

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const AXE_URL = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js';
const AXE_CACHE = path.join(os.tmpdir(), 'ev-axe-core-4.10.2.min.js');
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

async function loadAxeSource() {
  const arg = process.argv.find((a) => a.startsWith('--axe-path='));
  if (arg) return fs.readFileSync(arg.slice('--axe-path='.length), 'utf8');
  if (fs.existsSync(AXE_CACHE)) return fs.readFileSync(AXE_CACHE, 'utf8');
  const res = await fetch(AXE_URL);
  if (!res.ok) throw new Error(`Không tải được axe-core từ ${AXE_URL} (HTTP ${res.status})`);
  const src = await res.text();
  fs.writeFileSync(AXE_CACHE, src, 'utf8');
  return src;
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

async function runAxe(cdp, label) {
  const res = await cdp.eval(`(async () => {
    const r = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    });
    return r.violations.map(v => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map(n => ({ target: n.target, summary: n.failureSummary }))
    }));
  })()`);
  const seriousOrCritical = res.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  return { label, totalViolations: res.length, seriousOrCriticalCount: seriousOrCritical.length, violations: res };
}

async function runStatesForTheme(cdp, theme) {
  const out = [];
  await cdp.eval(`(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    document.querySelector('.driver-popover-close-btn')?.click();
    const wantDark = ${theme === 'dark'};
    document.documentElement.classList.toggle('dark', wantDark);
    try { localStorage.setItem('ev_app_theme', '${theme}'); } catch (e) {}
  })()`);
  await new Promise((r) => setTimeout(r, 150));

  const check = async (name, setupExpr) => {
    if (setupExpr) {
      await cdp.eval(setupExpr);
      await new Promise((r) => setTimeout(r, 120));
    }
    out.push(await runAxe(cdp, `${theme}:${name}`));
  };

  // 1. Tab 1 Home + Decision Tree all 6 branch final results (including Safety Gate locked + unlocked)
  await check('tab1_home', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    document.getElementById('tab-btn-diagnoser')?.click();
    document.querySelector('[data-action="exit-branch"]')?.click();
    document.querySelector('[data-action="back-to-issues"]')?.click();
    document.querySelector('[data-action="switch-diag-mode"][data-mode="tree"]')?.click();
  })()`);

  // Safety Gate locked on no_power
  await check('tab1_safety_gate_locked', `(() => {
    document.querySelector('[data-action="start-branch"][data-branch-id="no_power"]')?.click();
    if (!document.querySelector('[data-action="unlock-safety-gate"]')) {
      throw new Error('Safety gate did not appear for no_power');
    }
  })()`);

  // Walk each of the 6 branches to a final result node
  const branchIds = await cdp.eval(`(() => (window.App.Data.decisionTree.branches || []).map(b => b.id))()`);
  for (const bid of branchIds) {
    await check(`tab1_branch_result_${bid}`, `(() => {
      document.querySelector('[data-action="exit-branch"]')?.click();
      document.querySelector('[data-action="start-branch"][data-branch-id="${bid}"]')?.click();
      for (let k = 0; k < 6; k++) {
        const cb = document.querySelector('[data-action="safety-checkbox"]:not(:checked)');
        if (!cb) break;
        cb.click();
      }
      document.querySelector('[data-action="unlock-safety-gate"]')?.click();
      for (let i = 0; i < 12; i++) {
        const yesBtn = document.querySelector('[data-action="tree-answer"][data-answer="yes"]');
        if (!yesBtn) break;
        yesBtn.click();
      }
      if (!document.querySelector('[data-action="restart-branch"]')) {
        throw new Error('Did not reach final result node for branch ${bid}');
      }
    })()`);
  }

  // 2. Tab 1 Common Issues (6 representative issues including Safety Gate issues)
  const sampleIssues = [
    'issue_01_no_power',
    'issue_02_no_throttle',
    'issue_03_jerky_motor',
    'issue_08_no_lights_horn',
    'issue_09_power_cut_riding',
    'issue_10_error_code_m_e'
  ];
  await check('tab1_issues_list', `(() => {
    document.querySelector('[data-action="exit-branch"]')?.click();
    document.querySelector('[data-action="back-to-issues"]')?.click();
    document.querySelector('[data-action="switch-diag-mode"][data-mode="issues"]')?.click();
    if (!document.getElementById('diagnoser-issues-list')) {
      throw new Error('Did not enter issues list');
    }
  })()`);
  for (const iid of sampleIssues) {
    await check(`tab1_issue_${iid}`, `(() => {
      document.querySelector('[data-action="back-to-issues"]')?.click();
      document.querySelector('[data-action="open-issue"][data-issue-id="${iid}"]')?.click();
      for (let k = 0; k < 6; k++) {
        const cb = document.querySelector('[data-action="safety-checkbox"]:not(:checked)');
        if (!cb) break;
        cb.click();
      }
      document.querySelector('[data-action="unlock-safety-gate"]')?.click();
      if (!document.querySelector('[data-action="prefill-case-log"]')) {
        throw new Error('Did not unlock issue detail for ${iid}');
      }
    })()`);
  }

  // 3. Tab 2 Wiring (with Priority Media expanded) + Confidence Detail Dialog
  await check('tab2_wiring', `(() => {
    document.getElementById('tab-btn-wiring')?.click();
    const det = document.querySelector('#panel-wiring details');
    if (det) det.open = true;
  })()`);

  await check('modal_confidence_detail', `(() => {
    const badge = document.querySelector('#panel-wiring [data-confidence-badge]');
    if (!badge) throw new Error('Confidence summary badge not found on Tab 2');
    badge.click();
    if (!document.querySelector('dialog#ev-confidence-detail-dialog[open]')) {
      throw new Error('Confidence detail dialog did not open');
    }
  })()`);
  await cdp.eval(`(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); })()`);

  await check('modal_local_measurement', `(() => {
    const btn = document.querySelector('#panel-wiring [data-action="open-measure-modal"]');
    if (!btn) throw new Error('Local measurement button not found on Tab 2');
    btn.click();
    if (!document.querySelector('dialog#ev-local-measure-dialog[open]')) {
      throw new Error('Local measurement dialog did not open');
    }
  })()`);
  await check('tab2_wiring_with_pending_measurement', `(() => {
    const form = document.getElementById('ev-local-measure-form');
    if (!form) throw new Error('Measurement form missing');
    form.elements.measuredValue.value = '51.8V (nghỉ 2h)';
    form.elements.appliesTo.value = 'Xe đạp điện 48V-12Ah (mẫu kiểm thử)';
    form.elements.technician.value = 'Thợ kiểm thử';
    form.requestSubmit();
    if (!document.body.innerText.includes('Đã đo (máy này, chờ duyệt)')) {
      throw new Error('Pending local measurement label did not appear after submit');
    }
  })()`);

  // 4. Tab 3 Lessons Roadmap + ALL 10 Lesson details
  await check('tab3_lessons_roadmap', `(() => {
    document.getElementById('tab-btn-learn')?.click();
    document.getElementById('subtab-btn-lessons')?.click();
    document.querySelector('[data-action="back-to-lessons"]')?.click();
  })()`);

  const lessonIds = await cdp.eval(`(() => (window.App.Data.lessons || []).map(l => l.id))()`);
  for (const lid of lessonIds) {
    await check(`tab3_${lid}`, `(() => {
      document.querySelector('[data-action="back-to-lessons"]')?.click();
      document.querySelector('[data-action="open-lesson"][data-lesson-id="${lid}"]')?.click();
    })()`);
  }

  // 5. Glossary modal
  await check('modal_glossary', `(() => {
    document.querySelector('[data-action="open-glossary"]')?.click();
  })()`);

  // 6. Quiz: initial, correct answer, wrong answer, final summary
  await check('tab3_quiz_initial', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    document.getElementById('subtab-btn-quiz')?.click();
    document.querySelector('[data-action="select-quiz-mode"][data-quiz-mode="quick10"]')?.click();
  })()`);

  await check('tab3_quiz_correct', `(() => {
    const q = window.App.Data.quizData.questions;
    const h2 = document.querySelector('#quiz-container h2')?.textContent || '';
    const match = q.find(item => h2.includes(item.scenario.slice(0, 24)));
    const rightOpt = match && (match.options.find(o => o.isCorrect || o.id === match.correctOptionId));
    const btn = rightOpt ? document.querySelector('[data-action="pick-option"][data-option-id="' + rightOpt.id + '"]') : document.querySelector('[data-action="pick-option"]');
    btn?.click();
  })()`);

  await check('tab3_quiz_wrong', `(() => {
    document.querySelector('[data-action="next-question"]')?.click();
    const q = window.App.Data.quizData.questions;
    const h2 = document.querySelector('#quiz-container h2')?.textContent || '';
    const match = q.find(item => h2.includes(item.scenario.slice(0, 24)));
    const wrongOpt = match && match.options.find(o => !o.isCorrect && o.id !== match.correctOptionId);
    const btn = wrongOpt ? document.querySelector('[data-action="pick-option"][data-option-id="' + wrongOpt.id + '"]') : document.querySelector('[data-action="pick-option"]');
    btn?.click();
  })()`);

  await check('tab3_quiz_final_summary', `(() => {
    for (let i = 0; i < 12; i++) {
      const next = document.querySelector('[data-action="next-question"]');
      if (next) { next.click(); continue; }
      const pick = document.querySelector('[data-action="pick-option"]:not([disabled])');
      if (pick) { pick.click(); continue; }
      break;
    }
  })()`);

  // 7. Tab 4 Case Log + Form + Delete Modal
  await check('tab4_caselog_form', `(() => {
    document.getElementById('tab-btn-caselog')?.click();
    const toggle = document.querySelector('[data-action="toggle-case-form"]');
    if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
    // Ensure at least 1 log exists for delete modal check
    if (!document.querySelector('[data-action="request-delete-log"]')) {
      document.getElementById('case-vehicle').value = 'Xe đạp điện 48V';
      document.getElementById('case-symptom').value = 'Test kiểm thử a11y';
      document.getElementById('case-cause').value = 'Đứt dây sau khóa';
      document.getElementById('case-log-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }
  })()`);

  await check('modal_caselog_delete', `(() => {
    document.querySelector('[data-action="request-delete-log"]')?.click();
  })()`);

  // 8. Quick Search, Workshop Tools & AI Assistant modals
  await check('modal_quick_search_empty', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    window.App.Modules.quickSearch.open('');
  })()`);

  await check('modal_quick_search_results', `(() => {
    window.App.Modules.quickSearch.open('hall');
  })()`);

  await check('modal_workshop_tools_balance', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    window.App.Modules.workshopTools.open('balance');
    document.querySelector('[data-wt-fill-sample]')?.click();
  })()`);

  await check('modal_workshop_tools_vom', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    window.App.Modules.workshopTools.open('vom');
  })()`);

  await check('modal_ai_assistant', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    document.querySelector('[data-action="open-ai-modal"]')?.click();
  })()`);

  // 9. Welcome modal & Driver.js Tour popover
  await check('modal_welcome', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    window.App.Modules.onboarding.openWelcome();
  })()`);

  await check('tour_driver_popover', `(() => {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    document.getElementById('tab-btn-diagnoser')?.click();
    window.App.Modules.onboarding.startTour();
  })()`);

  await cdp.eval(`(() => { document.querySelector('.driver-popover-close-btn')?.click(); })()`);
  return out;
}

async function main() {
  const axeSrc = await loadAxeSource();
  const { server, port: httpPort } = await startStaticServer();
  const cdpPort = 9343;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-axe-'));
  const proc = spawn(
    findChrome(),
    ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' }
  );

  let allReports = [];
  try {
    const wsUrl = await waitForWsUrl(cdpPort);
    const cdp = await createCdp(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 2, mobile: true });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/` });
    for (let w = 0; w < 40; w++) {
      await new Promise((r) => setTimeout(r, 150));
      const ready = await cdp.eval(`(() => document.readyState === 'complete' && Boolean(document.getElementById('diagnoser-container')?.innerHTML.length))()`);
      if (ready) break;
    }
    await cdp.eval(`(() => { localStorage.setItem('ev_app_onboarded', '1'); document.querySelectorAll('dialog[open]').forEach(d => d.close()); })()`);
    const inj = await cdp.send('Runtime.evaluate', { expression: axeSrc + '; typeof window.axe;', returnByValue: true });
    if (inj.exceptionDetails || inj.result?.value !== 'object') {
      throw new Error('Failed to inject axe-core: ' + JSON.stringify(inj));
    }

    const darkRes = await runStatesForTheme(cdp, 'dark');

    // Reload cleanly before Light Mode so Safety Gate locked states are tested in Light Mode too
    await cdp.send('Page.reload', { ignoreCache: false });
    for (let w = 0; w < 40; w++) {
      await new Promise((r) => setTimeout(r, 150));
      const ready = await cdp.eval(`(() => document.readyState === 'complete' && Boolean(document.getElementById('diagnoser-container')?.innerHTML.length))()`);
      if (ready) break;
    }
    await cdp.eval(`(() => { localStorage.setItem('ev_app_onboarded', '1'); document.querySelectorAll('dialog[open]').forEach(d => d.close()); })()`);
    const inj2 = await cdp.send('Runtime.evaluate', { expression: axeSrc + '; typeof window.axe;', returnByValue: true });
    if (inj2.exceptionDetails || inj2.result?.value !== 'object') {
      throw new Error('Failed to re-inject axe-core for light mode');
    }

    const lightRes = await runStatesForTheme(cdp, 'light');
    allReports = darkRes.concat(lightRes);

    cdp.close();
  } finally {
    proc.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  const failed = allReports.filter((r) => r.seriousOrCriticalCount > 0);
  const summary = {
    ok: failed.length === 0,
    totalStatesChecked: allReports.length,
    statesWithSeriousOrCritical: failed.length,
    failedStates: failed
  };
  console.log(JSON.stringify(summary, null, 2));
  if (failed.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
