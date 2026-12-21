'use strict';

// Verifies an exported technician measurements JSON file against stable IDs in data/*.js.
// Warns/fails if any exported ID does not exist in data/*.js or required review fields are missing.
// Usage: node tools/check_measurements.js <path-to-exported-json>

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_FILES = [
  'data/decision_tree.js',
  'data/common_issues.js',
  'data/wiring_data.js',
  'data/lessons.js'
];

function loadDataCatalog() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of DATA_FILES) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  }
  const D = ctx.window.App.Data;
  const catalog = new Map();

  for (const br of (D.decisionTree && D.decisionTree.branches) || []) {
    for (const [nid, node] of Object.entries(br.nodes || {})) {
      if (node && node.type === 'question' && node.id) {
        catalog.set(node.id, {
          id: node.id,
          file: 'data/decision_tree.js',
          location: `${br.id}.${nid}`,
          label: `${br.code || br.id} — ${node.title || nid}`,
          currentConfidence: node.confidence || 'unverified',
          currentSpec: node.normalSpec || ''
        });
      }
    }
  }

  for (const iss of D.commonIssues || []) {
    (iss.vomChecks || []).forEach((chk, idx) => {
      if (chk && chk.id) {
        catalog.set(chk.id, {
          id: chk.id,
          file: 'data/common_issues.js',
          location: `${iss.id}.vomChecks[${idx}]`,
          label: `Ca #${iss.number}: ${chk.stepTitle || iss.title}`,
          currentConfidence: chk.confidence || 'unverified',
          currentSpec: chk.normalSpec || ''
        });
      }
    });
  }

  const wd = D.wiringData || {};
  for (const grp of wd.groups || []) {
    for (const cl of grp.clusters || []) {
      (cl.wires || []).forEach((w, idx) => {
        if (w && w.id) {
          catalog.set(w.id, {
            id: w.id,
            file: 'data/wiring_data.js',
            location: `${grp.id}.${cl.id}.wires[${idx}]`,
            label: `${grp.name} • ${w.colorName}`,
            currentConfidence: w.confidence || 'unverified',
            currentSpec: w.normalSpec || ''
          });
        }
      });
    }
  }
  (wd.batteryChargerSpecs || []).forEach((row, idx) => {
    if (row && row.id) {
      catalog.set(row.id, {
        id: row.id,
        file: 'data/wiring_data.js',
        location: `batteryChargerSpecs[${idx}]`,
        label: `Thông số bình/sạc ${row.type}`,
        currentConfidence: row.confidence || 'unverified',
        currentSpec: `Đầy: ${row.fullVoltage} | Cắt: ${row.cutoffVoltage} | Sạc: ${row.chargerOutput}`
      });
    }
  });
  (wd.dashboardErrorCodes || []).forEach((row, idx) => {
    if (row && row.id) {
      catalog.set(row.id, {
        id: row.id,
        file: 'data/wiring_data.js',
        location: `dashboardErrorCodes[${idx}]`,
        label: `Mã lỗi ${row.symbol}`,
        currentConfidence: row.confidence || 'unverified',
        currentSpec: row.meaning || ''
      });
    }
  });
  (D.bikeHotspots || []).forEach((h, idx) => {
    if (h && h.id) {
      catalog.set(h.id, {
        id: h.id,
        file: 'data/wiring_data.js',
        location: `bikeHotspots[${idx}]`,
        label: `Bản đồ xe • ${h.shortLabel || h.title}`,
        currentConfidence: h.confidence || 'unverified',
        currentSpec: h.quickSpec || ''
      });
    }
  });

  for (const l of D.lessons || []) {
    (l.sections || []).forEach((sec, idx) => {
      if (sec && sec.vomBox && sec.vomBox.id) {
        catalog.set(sec.vomBox.id, {
          id: sec.vomBox.id,
          file: 'data/lessons.js',
          location: `${l.id}.sections[${idx}].vomBox`,
          label: `Bài ${l.number} • ${sec.heading || l.title}`,
          currentConfidence: sec.vomBox.confidence || 'unverified',
          currentSpec: sec.vomBox.normal || ''
        });
      }
    });
  }

  return catalog;
}

function main() {
  const inputArg = process.argv[2];
  if (!inputArg) {
    console.error('Cách dùng: node tools/check_measurements.js <duong_dan_file_so_do.json>');
    process.exit(2);
  }

  const filePath = path.resolve(process.cwd(), inputArg);
  if (!fs.existsSync(filePath)) {
    console.error(`Không tìm thấy file: ${filePath}`);
    process.exit(2);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`Lỗi cú pháp JSON trong ${filePath}: ${err.message}`);
    process.exit(1);
  }

  const list = Array.isArray(parsed)
    ? parsed
    : (parsed && Array.isArray(parsed.measurements) ? parsed.measurements : null);

  if (!list) {
    console.error('File JSON không đúng định dạng (cần mảng hoặc object có thuộc tính "measurements").');
    process.exit(1);
  }

  const catalog = loadDataCatalog();
  const warnings = [];
  const unknownIds = [];
  const validItems = [];
  const seenIds = new Set();

  list.forEach((entry, idx) => {
    const rowLabel = `measurements[${idx}]`;
    if (!entry || typeof entry !== 'object') {
      warnings.push(`[INVALID_ROW] ${rowLabel}: phần tử không phải object`);
      return;
    }

    const id = typeof entry.id === 'string' ? entry.id.trim() : '';
    const value = String(entry.measuredValue || entry.value || '').trim();
    const appliesTo = String(entry.appliesTo || '').trim();
    const technician = String(entry.technician || '').trim();
    const measuredDate = String(entry.measuredDate || '').trim();

    if (!id) {
      warnings.push(`[MISSING_ID] ${rowLabel}: thiếu trường "id"`);
      return;
    }

    if (seenIds.has(id)) {
      warnings.push(`[DUPLICATE_IN_EXPORT] ${rowLabel}: trùng lặp ID "${id}" trong cùng file export`);
    }
    seenIds.add(id);

    const target = catalog.get(id);
    if (!target) {
      unknownIds.push(id);
      warnings.push(`[UNKNOWN_ID] ${rowLabel}: ID "${id}" KHÔNG TỒN TẠI trong data/*.js — không thể tự động merge!`);
      return;
    }

    const missingFields = [];
    if (!value) missingFields.push('value/measuredValue');
    if (!appliesTo) missingFields.push('appliesTo');
    if (!technician) missingFields.push('technician');
    if (!measuredDate) missingFields.push('measuredDate');
    if (missingFields.length > 0) {
      warnings.push(`[MISSING_FIELD] ${rowLabel} (${id}): thiếu ${missingFields.join(', ')}`);
      return;
    }

    validItems.push({
      id,
      file: target.file,
      location: target.location,
      label: target.label,
      currentConfidence: target.currentConfidence,
      currentSpec: target.currentSpec,
      newMeasuredValue: value,
      appliesTo,
      technician,
      measuredDate,
      note: String(entry.note || '').trim(),
      suggestedSource: `đo tại Hồng Sơn ${measuredDate} (${technician})`
    });
  });

  const result = {
    ok: warnings.length === 0,
    checkedFile: filePath,
    knownCatalogIds: catalog.size,
    totalExported: list.length,
    validCount: validItems.length,
    unknownIdCount: unknownIds.length,
    warningCount: warnings.length,
    unknownIds,
    warnings,
    readyForOwnerReview: validItems
  };

  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exit(1);
  }
}

main();
