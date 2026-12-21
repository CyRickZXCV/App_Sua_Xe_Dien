'use strict';

// Generates PWA PNG icons (192x192 and 512x512, both 'any' and 'maskable')
// directly from the existing lightning-bolt SVG favicon in index.html.
// Uses headless Google Chrome (CDP) so zero npm packages are needed.

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'icons');
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium'
];

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Không tìm thấy Google Chrome. Đặt biến môi trường CHROME_PATH nếu cài ở vị trí khác.');
}

function extractFaviconSvg() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const m = html.match(/<link\s+rel="icon"[^>]+href="data:image\/svg\+xml,([^"]+)"/i);
  if (!m) {
    throw new Error('Không tìm thấy thẻ <link rel="icon" href="data:image/svg+xml,..."> trong index.html');
  }
  return decodeURIComponent(m[1]);
}

function buildSvgVariant(baseSvg, isMaskable) {
  if (!isMaskable) return baseSvg;
  // Same exact gradient + lightning path from index.html favicon, full-bleed background
  // with lightning path scaled into the 80% W3C maskable safe zone.
  return baseSvg
    .replace(/rx='16'/g, "rx='0'")
    .replace(/rx="16"/g, 'rx="0"')
    .replace(
      /<path\s+([^>]+)\/>/i,
      "<g transform='translate(32 32) scale(0.76) translate(-32 -32)'><path $1/></g>"
    );
}

async function waitForWsUrl(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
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
    ws.onopen = () => {
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = ++seq;
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          ws.close();
        }
      });
    };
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

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const baseSvg = extractFaviconSvg();
  const chromePath = findChrome();
  const port = 9341;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-icons-'));

  const proc = spawn(
    chromePath,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  try {
    const wsUrl = await waitForWsUrl(port);
    const cdp = await createCdp(wsUrl);
    await cdp.send('Page.enable');

    const targets = [
      { file: 'icon-192.png', size: 192, maskable: false },
      { file: 'icon-512.png', size: 512, maskable: false },
      { file: 'icon-maskable-192.png', size: 192, maskable: true },
      { file: 'icon-maskable-512.png', size: 512, maskable: true }
    ];

    for (const t of targets) {
      const svg = buildSvgVariant(baseSvg, t.maskable);
      const html = `<!DOCTYPE html><html><head><style>html,body{margin:0;padding:0;width:${t.size}px;height:${t.size}px;overflow:hidden;background:transparent;}svg{display:block;width:${t.size}px;height:${t.size}px;}</style></head><body>${svg}</body></html>`;
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: t.size,
        height: t.size,
        deviceScaleFactor: 1,
        mobile: false
      });
      await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
        color: { r: 0, g: 0, b: 0, a: 0 }
      });
      await cdp.send('Page.setDocumentContent', {
        frameId: (await cdp.send('Page.getFrameTree')).frameTree.frame.id,
        html
      });
      await new Promise((r) => setTimeout(r, 80));
      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        clip: { x: 0, y: 0, width: t.size, height: t.size, scale: 1 }
      });
      const outPath = path.join(OUT_DIR, t.file);
      fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
      const stat = fs.statSync(outPath);
      console.log(`Generated ${path.relative(ROOT, outPath)} (${t.size}x${t.size}, ${stat.size} bytes)`);
    }

    cdp.close();
  } finally {
    proc.kill();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch (_) {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
