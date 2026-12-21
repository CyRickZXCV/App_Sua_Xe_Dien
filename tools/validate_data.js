'use strict';

// Validates all data/*.js files, stable unique IDs, cross-file links,
// confidence metadata, quiz integrity, and index.html/manifest vs sw.js precache.
// Usage: node tools/validate_data.js

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_FILES = [
  'data/decision_tree.js',
  'data/common_issues.js',
  'data/wiring_data.js',
  'data/lessons.js',
  'data/quiz_data.js',
  'data/glossary.js',
  'data/media_manifest.js',
  'data/workshop_tools_data.js'
];

const ctx = { window: {} };
vm.createContext(ctx);

for (const f of DATA_FILES) {
  const full = path.join(ROOT, f);
  vm.runInContext(fs.readFileSync(full, 'utf8'), ctx, { filename: f });
}

const D = ctx.window.App.Data;
const errors = [];
const counts = {};

const globalMeasurementIds = new Map();
function checkStableId(localMap, id, loc, isMeasurement = false) {
  if (!id || typeof id !== 'string' || !id.trim()) {
    errors.push(`[MISSING_ID] ${loc}`);
    return;
  }
  if (localMap) {
    if (localMap.has(id)) {
      errors.push(`[DUPLICATE_ID] ${loc}: "${id}" (first at ${localMap.get(id)})`);
    } else {
      localMap.set(id, loc);
    }
  }
  if (isMeasurement) {
    if (globalMeasurementIds.has(id)) {
      errors.push(`[GLOBAL_MEASUREMENT_ID_DUPLICATE] ${loc}: "${id}" (first at ${globalMeasurementIds.get(id)})`);
    } else {
      globalMeasurementIds.set(id, loc);
    }
  }
}

function checkMeta(obj, loc) {
  const missing = [];
  if (!obj.confidence) missing.push('confidence');
  if (!obj.appliesTo) missing.push('appliesTo');
  if (!obj.source) missing.push('source');
  if (missing.length) {
    errors.push(`[MISSING_META] ${loc}: missing ${missing.join(', ')}`);
    return false;
  }
  if (!['measured', 'typical', 'unverified'].includes(obj.confidence)) {
    errors.push(`[INVALID_CONFIDENCE] ${loc}: "${obj.confidence}"`);
    return false;
  }
  return true;
}

// 1. decision_tree.js
const branchIds = new Map();
let dtQuestions = 0, dtQuestionsMeta = 0, dtQuestionsId = 0, dtResults = 0;
for (const br of D.decisionTree.branches) {
  checkStableId(branchIds, br.id, 'decisionTree.branches');
  const nodes = br.nodes || {};
  if (!nodes[br.startNodeId]) {
    errors.push(`[DT_START_MISSING] branch "${br.id}" startNodeId="${br.startNodeId}"`);
  }
  const visited = new Set();
  const stack = br.startNodeId && nodes[br.startNodeId] ? [br.startNodeId] : [];
  while (stack.length) {
    const cur = stack.pop();
    if (visited.has(cur)) continue;
    visited.add(cur);
    const n = nodes[cur];
    if (n && n.type === 'question') {
      if (n.yes && nodes[n.yes]) stack.push(n.yes);
      if (n.no && nodes[n.no]) stack.push(n.no);
    }
  }
  for (const nid of Object.keys(nodes)) {
    if (!visited.has(nid)) {
      errors.push(`[DT_ORPHAN_NODE] ${br.id}.${nid} unreachable from ${br.startNodeId}`);
    }
  }
  for (const [nid, node] of Object.entries(nodes)) {
    const loc = `decisionTree.${br.id}.${nid}`;
    if (node.type === 'question') {
      dtQuestions++;
      if (node.id) dtQuestionsId++;
      checkStableId(null, node.id, loc, true);
      if (checkMeta(node, loc)) dtQuestionsMeta++;
      if (!node.yes || !nodes[node.yes]) errors.push(`[DT_YES_BROKEN] ${loc} -> yes="${node.yes}"`);
      if (!node.no || !nodes[node.no]) errors.push(`[DT_NO_BROKEN] ${loc} -> no="${node.no}"`);
    } else if (node.type === 'result') {
      dtResults++;
    } else {
      errors.push(`[DT_UNKNOWN_TYPE] ${loc} type="${node.type}"`);
    }
  }
}
counts.decisionTree = { branches: D.decisionTree.branches.length, questionNodes: dtQuestions, withId: dtQuestionsId, withFullMeta: dtQuestionsMeta, resultNodes: dtResults };

// 2. common_issues.js
const issueIds = new Map();
let issVomTotal = 0, issVomId = 0, issVomMeta = 0;
for (const iss of D.commonIssues) {
  checkStableId(issueIds, iss.id, 'commonIssues');
  if (iss.decisionBranchId && !branchIds.has(iss.decisionBranchId)) {
    errors.push(`[ISSUE_BRANCH_BROKEN] ${iss.id} -> decisionBranchId="${iss.decisionBranchId}"`);
  }
  (iss.vomChecks || []).forEach((chk, idx) => {
    const loc = `commonIssues.${iss.id}.vomChecks[${idx}]`;
    issVomTotal++;
    if (chk.id) issVomId++;
    checkStableId(null, chk.id, loc, true);
    if (checkMeta(chk, loc)) issVomMeta++;
  });
}
counts.commonIssues = { issues: D.commonIssues.length, vomChecks: issVomTotal, withId: issVomId, withFullMeta: issVomMeta };

// 3. wiring_data.js
const wiringGroupIds = new Map();
let wireTotal = 0, wireId = 0, wireMeta = 0, groupMeta = 0;
for (const grp of D.wiringData.groups) {
  checkStableId(wiringGroupIds, grp.id, 'wiringData.groups');
  if (checkMeta(grp, `wiringData.groups.${grp.id}`)) groupMeta++;
  const clusterIds = new Map();
  for (const cl of grp.clusters || []) {
    checkStableId(clusterIds, cl.id, `wiringData.${grp.id}.clusters`);
    (cl.wires || []).forEach((w, idx) => {
      const loc = `wiringData.${grp.id}.${cl.id}.wires[${idx}]`;
      wireTotal++;
      if (w.id) wireId++;
      checkStableId(null, w.id, loc, true);
      if (checkMeta(w, loc)) wireMeta++;
    });
  }
}
let battTotal = 0, battId = 0, battMeta = 0;
(D.wiringData.batteryChargerSpecs || []).forEach((row, idx) => {
  const loc = `wiringData.batteryChargerSpecs[${idx}]`;
  battTotal++;
  if (row.id) battId++;
  checkStableId(null, row.id, loc, true);
  if (checkMeta(row, loc)) battMeta++;
});
let errTotal = 0, errId = 0, errMeta = 0;
(D.wiringData.dashboardErrorCodes || []).forEach((row, idx) => {
  const loc = `wiringData.dashboardErrorCodes[${idx}]`;
  errTotal++;
  if (row.id) errId++;
  checkStableId(null, row.id, loc, true);
  if (checkMeta(row, loc)) errMeta++;
});
const hotspotIds = new Map();
let hotspotMeta = 0;
(D.bikeHotspots || []).forEach((h, idx) => {
  const loc = `bikeHotspots[${idx}]`;
  checkStableId(hotspotIds, h.id, loc, true);
  if (checkMeta(h, `${loc}(${h.id})`)) hotspotMeta++;
});
counts.wiringData = {
  bikeHotspots: (D.bikeHotspots || []).length,
  bikeHotspotsWithFullMeta: hotspotMeta,
  groups: D.wiringData.groups.length,
  groupsWithFullMeta: groupMeta,
  wires: wireTotal,
  wiresWithId: wireId,
  wiresWithFullMeta: wireMeta,
  batteryChargerSpecs: battTotal,
  batterySpecsWithId: battId,
  batterySpecsWithFullMeta: battMeta,
  dashboardErrorCodes: errTotal,
  errorCodesWithId: errId,
  errorCodesWithFullMeta: errMeta
};

// 4. lessons.js
const lessonIds = new Map();
const lessonNumbers = new Set();
const mediaIdsSet = new Set((D.media || []).map((m) => m.id));
let lessonVomTotal = 0, lessonVomId = 0, lessonVomMeta = 0;
for (const l of D.lessons) {
  checkStableId(lessonIds, l.id, 'lessons');
  lessonNumbers.add(l.number);
  (l.mediaIds || []).forEach((mid) => {
    if (!mediaIdsSet.has(mid)) {
      errors.push(`[LESSON_MEDIA_BROKEN] ${l.id} -> mediaId="${mid}"`);
    }
  });
  (l.sections || []).forEach((s, idx) => {
    if (s.vomBox) {
      const loc = `lessons.${l.id}.sections[${idx}].vomBox`;
      lessonVomTotal++;
      if (s.vomBox.id) lessonVomId++;
      checkStableId(null, s.vomBox.id, loc, true);
      if (checkMeta(s.vomBox, loc)) lessonVomMeta++;
    }
  });
}
counts.lessons = { lessons: D.lessons.length, vomBoxes: lessonVomTotal, withId: lessonVomId, withFullMeta: lessonVomMeta };

// 5. quiz_data.js
const quizIds = new Map();
let badAnswerCount = 0;
for (const q of D.quizData.questions || []) {
  checkStableId(quizIds, q.id, 'quizData.questions');
  const opts = q.options || [];
  const correctCount = opts.filter((o) => o.isCorrect === true || o.id === q.correctOptionId).length;
  if (correctCount !== 1) {
    badAnswerCount++;
    errors.push(`[QUIZ_CORRECT_COUNT] ${q.id} has ${correctCount} correct options (expected 1)`);
  }
  if (q.lessonRef) {
    const nums = [...String(q.lessonRef).matchAll(/Bài\s+(\d+)/gi)].map((m) => parseInt(m[1], 10));
    for (const n of nums) {
      if (!lessonNumbers.has(n)) {
        errors.push(`[QUIZ_LESSONREF_BROKEN] ${q.id} -> "Bài ${n}" not found in data/lessons.js`);
      }
    }
  }
}
counts.quizData = { questions: (D.quizData.questions || []).length, badAnswerCount };

// 6. glossary.js
const glossaryIds = new Map();
for (const g of D.glossary || []) {
  checkStableId(glossaryIds, g.id, 'glossary');
  if (!Array.isArray(g.matchTerms) || g.matchTerms.length === 0) {
    errors.push(`[GLOSSARY_EMPTY_MATCHTERMS] ${g.id}`);
  }
}
counts.glossary = { terms: (D.glossary || []).length };

// 7. media_manifest.js
const mediaIds = new Map();
for (const m of D.media || []) {
  checkStableId(mediaIds, m.id, 'media');
  (m.relatedLessons || []).forEach((lid) => {
    if (!lessonIds.has(lid)) {
      errors.push(`[MEDIA_LESSON_BROKEN] ${m.id} -> relatedLesson="${lid}" not in data/lessons.js`);
    }
  });
}
counts.media = { total: (D.media || []).length, available: (D.media || []).filter((m) => m.available).length };

// 7B. workshop_tools_data.js
const wt = D.workshopTools || {};
const battSpecIds = new Set((D.wiringData.batteryChargerSpecs || []).map((r) => r.id));
if (wt.batteryBalance) checkMeta(wt.batteryBalance, 'workshopTools.batteryBalance');
if (wt.vomQuickReader) {
  checkMeta(wt.vomQuickReader, 'workshopTools.vomQuickReader');
  for (const p of wt.vomQuickReader.packs || []) {
    if (p.specId && !battSpecIds.has(p.specId)) {
      errors.push(`[WORKSHOP_TOOL_SPEC_BROKEN] vomQuickReader.pack="${p.id}" -> specId="${p.specId}" not in batteryChargerSpecs`);
    }
  }
}
counts.workshopTools = {
  quickSearchChips: (wt.quickSearchChips || []).length,
  balancePresets: (wt.batteryBalance && wt.batteryBalance.presets || []).length,
  vomPacks: (wt.vomQuickReader && wt.vomQuickReader.packs || []).length,
  deliveryChecklist: (wt.deliveryChecklist || []).length
};

// 8. index.html <script src>/<link href> + manifest.webmanifest icons vs sw.js CORE_ASSETS
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));

const swCtx = { self: { addEventListener() {} } };
vm.createContext(swCtx);
vm.runInContext(swSrc, swCtx, { filename: 'sw.js' });
const coreAssets = new Set((swCtx.CORE_ASSETS || []).map((a) => a.replace(/^\.\//, '')));

function checkLocalAsset(rawRef, sourceLabel) {
  if (!rawRef || /^(https?:|data:|mailto:|#)/i.test(rawRef)) return;
  const norm = rawRef.replace(/^\.\//, '').split('?')[0].split('#')[0];
  if (!norm) return;
  if (!fs.existsSync(path.join(ROOT, norm))) {
    errors.push(`[ASSET_MISSING_ON_DISK] ${sourceLabel} references "${rawRef}" (not found)`);
  }
  if (!coreAssets.has(norm)) {
    errors.push(`[PRECACHE_MISSING] ${sourceLabel} references "${rawRef}" but sw.js CORE_ASSETS omits "./${norm}"`);
  }
}

const scriptRe = /<script\b[^>]*\bsrc=["']([^"']+)["']/gi;
const linkRe = /<link\b[^>]*\bhref=["']([^"']+)["']/gi;
let match;
const checkedIndexRefs = new Set();
while ((match = scriptRe.exec(indexHtml)) !== null) {
  if (!checkedIndexRefs.has(match[1])) {
    checkedIndexRefs.add(match[1]);
    checkLocalAsset(match[1], 'index.html <script>');
  }
}
while ((match = linkRe.exec(indexHtml)) !== null) {
  if (!checkedIndexRefs.has(match[1])) {
    checkedIndexRefs.add(match[1]);
    checkLocalAsset(match[1], 'index.html <link>');
  }
}
for (const icon of manifest.icons || []) {
  checkLocalAsset(icon.src, 'manifest.webmanifest icon');
}
for (const asset of swCtx.CORE_ASSETS || []) {
  const norm = asset.replace(/^\.\//, '');
  if (norm && !fs.existsSync(path.join(ROOT, norm))) {
    errors.push(`[SW_ASSET_MISSING_ON_DISK] sw.js CORE_ASSETS lists "${asset}" (not found)`);
  }
}

counts.precache = {
  cacheName: swCtx.CACHE_NAME,
  coreAssetsCount: (swCtx.CORE_ASSETS || []).length,
  checkedHtmlRefs: checkedIndexRefs.size,
  globalUniqueMeasurementIds: globalMeasurementIds.size
};

console.log(JSON.stringify({ ok: errors.length === 0, errorCount: errors.length, counts, errors }, null, 2));
if (errors.length > 0) {
  process.exit(1);
}
