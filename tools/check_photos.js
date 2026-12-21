'use strict';

// Compares data/media_manifest.js against actual files in assets/photos/ and sw.js CORE_ASSETS.
// Checks missing files, extra untracked files, file sizes (>300KB), and WebP/JPG pairing.
// Usage: node tools/check_photos.js

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PHOTOS_DIR = path.join(ROOT, 'assets', 'photos');
const MAX_RECOMMENDED_BYTES = 300 * 1024; // 300KB
const IGNORED_FILES = new Set(['README.md', '.gitkeep', 'Thumbs.db', '.DS_Store']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.webp', '.png']);

function main() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(
    fs.readFileSync(path.join(ROOT, 'data', 'media_manifest.js'), 'utf8'),
    ctx,
    { filename: 'data/media_manifest.js' }
  );

  const swCtx = { self: { addEventListener() {} } };
  vm.createContext(swCtx);
  vm.runInContext(
    fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'),
    swCtx,
    { filename: 'sw.js' }
  );
  const coreAssets = new Set((swCtx.CORE_ASSETS || []).map((a) => a.replace(/^\.\//, '')));

  const mediaList = (ctx.window.App && ctx.window.App.Data && ctx.window.App.Data.media) || [];
  const declaredRelFiles = new Map();
  const pendingCapture = [];
  const brokenAvailable = [];
  const presentPhotos = [];
  const uncachedAvailable = [];
  const oversizedFiles = [];
  const formatAdvice = [];

  for (const item of mediaList) {
    const rel = String(item.file || '').replace(/^\.\//, '');
    if (!rel) continue;
    declaredRelFiles.set(rel, item);

    const ext = path.extname(rel).toLowerCase();
    const baseNoExt = rel.slice(0, rel.length - ext.length);
    const webpRel = baseNoExt + '.webp';
    const jpgRel = baseNoExt + '.jpg';

    const abs = path.join(ROOT, rel);
    const absWebp = path.join(ROOT, webpRel);
    const absJpg = path.join(ROOT, jpgRel);

    const existsMain = fs.existsSync(abs);
    const existsWebp = fs.existsSync(absWebp);
    const existsJpg = fs.existsSync(absJpg);

    // Track paired .webp/.jpg variants as expected files so they are not flagged as extra
    if (existsWebp) declaredRelFiles.set(webpRel, item);
    if (existsJpg) declaredRelFiles.set(jpgRel, item);

    if (!existsMain) {
      if (item.available) {
        brokenAvailable.push({
          id: item.id,
          file: rel,
          reason: 'media_manifest.js đang đặt available: true nhưng file KHÔNG tồn tại trên đĩa!'
        });
      } else {
        pendingCapture.push({
          id: item.id,
          file: rel,
          caption: item.caption || '',
          recommendedWebp: webpRel
        });
      }
      continue;
    }

    const stat = fs.statSync(abs);
    const sizeKB = Math.round((stat.size / 1024) * 10) / 10;
    presentPhotos.push({
      id: item.id,
      file: rel,
      available: Boolean(item.available),
      verified: Boolean(item.verified),
      sizeKB,
      hasWebp: existsWebp,
      hasJpgFallback: existsJpg,
      inSwCache: coreAssets.has(rel)
    });

    if (stat.size > MAX_RECOMMENDED_BYTES) {
      oversizedFiles.push({
        id: item.id,
        file: rel,
        sizeKB,
        limitKB: 300,
        advice: 'Nén lại cạnh dài tối đa 1600px, chất lượng 78–82% để dưới 300KB.'
      });
    }

    if (ext === '.jpg' && !existsWebp) {
      formatAdvice.push({
        id: item.id,
        file: rel,
        advice: `Nên tạo thêm bản nén nhẹ ${webpRel} (<300KB) giữ ${rel} làm dự phòng.`
      });
    }

    if (item.available && !coreAssets.has(rel)) {
      uncachedAvailable.push({
        id: item.id,
        file: rel,
        advice: `Thêm './${rel}' vào CORE_ASSETS trong sw.js (và tăng CACHE_NAME) để xem được khi mất mạng.`
      });
    }
  }

  // Scan assets/photos/ for extra untracked files
  const extraFiles = [];
  if (fs.existsSync(PHOTOS_DIR)) {
    const entries = fs.readdirSync(PHOTOS_DIR, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isFile() || IGNORED_FILES.has(ent.name)) continue;
      const rel = `assets/photos/${ent.name}`;
      const ext = path.extname(ent.name).toLowerCase();
      const abs = path.join(PHOTOS_DIR, ent.name);
      const sizeKB = Math.round((fs.statSync(abs).size / 1024) * 10) / 10;
      if (!declaredRelFiles.has(rel)) {
        extraFiles.push({
          file: rel,
          sizeKB,
          isImage: IMAGE_EXTS.has(ext),
          advice: 'File có trong assets/photos/ nhưng chưa được khai báo trong data/media_manifest.js.'
        });
      }
      if (IMAGE_EXTS.has(ext) && fs.statSync(abs).size > MAX_RECOMMENDED_BYTES && !oversizedFiles.some((o) => o.file === rel)) {
        oversizedFiles.push({
          id: null,
          file: rel,
          sizeKB,
          limitKB: 300,
          advice: 'Ảnh vượt 300KB — nén lại cạnh dài tối đa 1600px trước khi commit.'
        });
      }
    }
  }

  const hasErrors = brokenAvailable.length > 0 || extraFiles.length > 0 || oversizedFiles.length > 0 || uncachedAvailable.length > 0;

  const report = {
    ok: !hasErrors,
    compressionGuideline: 'Cạnh dài tối đa 1600px, dung lượng < 300KB, ưu tiên định dạng .webp kèm .jpg dự phòng.',
    summary: {
      manifestEntries: mediaList.length,
      presentOnDisk: presentPhotos.length,
      pendingCaptureCount: pendingCapture.length,
      brokenAvailableCount: brokenAvailable.length,
      extraUntrackedCount: extraFiles.length,
      oversizedOver300KBCount: oversizedFiles.length,
      uncachedAvailableCount: uncachedAvailable.length
    },
    presentPhotos,
    pendingCapture,
    brokenAvailable,
    extraFiles,
    oversizedFiles,
    uncachedAvailable,
    formatAdvice
  };

  console.log(JSON.stringify(report, null, 2));
  if (hasErrors) {
    process.exit(1);
  }
}

main();
