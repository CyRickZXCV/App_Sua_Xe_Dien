(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var STORAGE_KEY = 'ev_app_local_measurements_v1';
  var TECH_KEY = 'ev_app_last_technician';
  var DIALOG_ID = 'ev-local-measure-dialog';

  var memoryMap = {};
  var memoryTech = '';
  var storageBlocked = false;
  var activeMeasureId = null;

  function esc(str) {
    if (window.App.Utils && typeof window.App.Utils.escapeHtml === 'function') {
      return window.App.Utils.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function announce(msg) {
    if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
      window.App.Utils.announce(msg);
    }
  }

  function todayIsoDate() {
    var d = new Date();
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    var parts = String(isoDate).split('-');
    if (parts.length === 3) {
      return parts[2] + '/' + parts[1] + '/' + parts[0];
    }
    return String(isoDate);
  }

  function loadAllMap() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      storageBlocked = false;
      if (!raw) return Object.assign({}, memoryMap);
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return Object.assign({}, memoryMap);
      }
      var clean = {};
      Object.keys(parsed).forEach(function (k) {
        var rec = parsed[k];
        if (rec && typeof rec === 'object' && typeof rec.id === 'string' && rec.id.trim()) {
          clean[rec.id] = rec;
        }
      });
      memoryMap = clean;
      return clean;
    } catch (e) {
      storageBlocked = true;
      return Object.assign({}, memoryMap);
    }
  }

  function saveAllMap(map) {
    memoryMap = Object.assign({}, map || {});
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryMap));
      storageBlocked = false;
      return true;
    } catch (e) {
      storageBlocked = true;
      return false;
    }
  }

  function loadLastTechnician() {
    try {
      var saved = window.localStorage.getItem(TECH_KEY);
      if (saved) {
        memoryTech = saved;
        return saved;
      }
    } catch (e) {
      storageBlocked = true;
    }
    return memoryTech || '';
  }

  function saveLastTechnician(name) {
    memoryTech = String(name || '').trim();
    try {
      if (memoryTech) {
        window.localStorage.setItem(TECH_KEY, memoryTech);
      }
    } catch (e) {
      storageBlocked = true;
    }
  }

  // Build lookup index dynamically from window.App.Data (zero hardcoded technical data!)
  function buildItemCatalog() {
    var D = (window.App && window.App.Data) || {};
    var catalog = {};

    // 1. decision_tree.js
    var branches = (D.decisionTree && Array.isArray(D.decisionTree.branches)) ? D.decisionTree.branches : [];
    branches.forEach(function (br) {
      var nodes = (br && br.nodes) || {};
      Object.keys(nodes).forEach(function (nid) {
        var n = nodes[nid];
        if (n && n.type === 'question' && n.id) {
          catalog[n.id] = {
            id: n.id,
            label: (br.code ? br.code + ' — ' : '') + (n.title || n.stepLabel || nid),
            sourceFile: 'data/decision_tree.js',
            vomRange: n.vomRange || '',
            referenceSpec: n.normalSpec || '',
            appliesTo: n.appliesTo || '',
            confidence: n.confidence || 'unverified'
          };
        }
      });
    });

    // 2. common_issues.js
    var issues = Array.isArray(D.commonIssues) ? D.commonIssues : [];
    issues.forEach(function (iss) {
      (iss.vomChecks || []).forEach(function (chk) {
        if (chk && chk.id) {
          catalog[chk.id] = {
            id: chk.id,
            label: 'Ca #' + iss.number + ': ' + (chk.stepTitle || iss.title),
            sourceFile: 'data/common_issues.js',
            vomRange: chk.vomRange || '',
            referenceSpec: chk.normalSpec || '',
            appliesTo: chk.appliesTo || '',
            confidence: chk.confidence || 'unverified'
          };
        }
      });
    });

    // 3. wiring_data.js (wires, batteryChargerSpecs, dashboardErrorCodes, bikeHotspots)
    var wd = D.wiringData || {};
    (wd.groups || []).forEach(function (grp) {
      (grp.clusters || []).forEach(function (cl) {
        (cl.wires || []).forEach(function (w) {
          if (w && w.id) {
            catalog[w.id] = {
              id: w.id,
              label: grp.name + ' • ' + w.colorName + ' (' + w.function + ')',
              sourceFile: 'data/wiring_data.js',
              vomRange: w.vomRange || '',
              referenceSpec: w.normalSpec || '',
              appliesTo: w.appliesTo || grp.appliesTo || grp.name,
              confidence: w.confidence || 'unverified'
            };
          }
        });
      });
    });
    (wd.batteryChargerSpecs || []).forEach(function (row) {
      if (row && row.id) {
        catalog[row.id] = {
          id: row.id,
          label: 'Thông số bình & sạc ' + row.type,
          sourceFile: 'data/wiring_data.js',
          vomRange: 'V⎓ DC 200V',
          referenceSpec: 'Đầy: ' + row.fullVoltage + ' | Cắt thấp: ' + row.cutoffVoltage + ' | Sạc: ' + row.chargerOutput,
          appliesTo: row.appliesTo || row.vehicles || '',
          confidence: row.confidence || 'unverified'
        };
      }
    });
    (wd.dashboardErrorCodes || []).forEach(function (row) {
      if (row && row.id) {
        catalog[row.id] = {
          id: row.id,
          label: 'Mã lỗi ' + row.symbol + ' — ' + row.name,
          sourceFile: 'data/wiring_data.js',
          vomRange: 'Quan sát taplo / LED IC + VOM',
          referenceSpec: row.meaning || '',
          appliesTo: row.appliesTo || '',
          confidence: row.confidence || 'unverified'
        };
      }
    });
    (D.bikeHotspots || []).forEach(function (h) {
      if (h && h.id) {
        catalog[h.id] = {
          id: h.id,
          label: 'Bản đồ xe • ' + (h.title || h.shortLabel),
          sourceFile: 'data/wiring_data.js',
          vomRange: h.vomRange || '',
          referenceSpec: h.quickSpec || '',
          appliesTo: h.appliesTo || '',
          confidence: h.confidence || 'unverified'
        };
      }
    });

    // 4. lessons.js (vomBoxes)
    var lessons = Array.isArray(D.lessons) ? D.lessons : [];
    lessons.forEach(function (l) {
      (l.sections || []).forEach(function (sec) {
        if (sec && sec.vomBox && sec.vomBox.id) {
          var vb = sec.vomBox;
          catalog[vb.id] = {
            id: vb.id,
            label: 'Bài ' + l.number + ' • ' + (sec.heading || l.title),
            sourceFile: 'data/lessons.js',
            vomRange: vb.range || '',
            referenceSpec: vb.normal || '',
            appliesTo: vb.appliesTo || '',
            confidence: vb.confidence || 'unverified'
          };
        }
      });
    });

    return catalog;
  }

  function getItemMeta(id) {
    if (!id) return null;
    var cat = buildItemCatalog();
    return cat[id] || {
      id: id,
      label: id,
      sourceFile: 'data/*.js',
      vomRange: '',
      referenceSpec: '',
      appliesTo: '',
      confidence: 'unverified'
    };
  }

  function getById(id) {
    if (!id) return null;
    var map = loadAllMap();
    return map[id] || null;
  }

  function listAll() {
    var map = loadAllMap();
    return Object.keys(map)
      .map(function (k) { return map[k]; })
      .sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
  }

  function notifyUpdated(id, actionType) {
    window.dispatchEvent(
      new CustomEvent('app:measurements-updated', {
        detail: { id: id, action: actionType || 'save' }
      })
    );
  }

  function ensureDialog() {
    var existing = document.getElementById(DIALOG_ID);
    if (existing) return existing;

    var dialog = document.createElement('dialog');
    dialog.id = DIALOG_ID;
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'ev-measure-modal-title');
    dialog.className =
      'w-[calc(100%-1.5rem)] max-w-lg max-h-[90dvh] rounded-2xl p-0 border border-slate-300 dark:border-cyan-500/35 ' +
      'bg-white dark:bg-[#111C33] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden';

    dialog.innerHTML =
      '<div class="flex flex-col max-h-[90dvh]">' +
      '  <div class="px-4 py-3.5 border-b border-slate-200 dark:border-cyan-500/20 flex items-center justify-between gap-2 shrink-0">' +
      '    <div class="flex items-center gap-2.5 min-w-0">' +
      '      <span class="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-cyan-300 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="ruler" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <div class="min-w-0">' +
      '        <h2 id="ev-measure-modal-title" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">Ghi số đo thực tế tại tiệm</h2>' +
      '        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">Lưu cục bộ chờ chủ tiệm duyệt</p>' +
      '      </div>' +
      '    </div>' +
      '    <form method="dialog">' +
      '      <button type="submit" value="close" aria-label="Đóng biểu mẫu ghi số đo" ' +
      '        class="min-h-[48px] min-w-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 hover:bg-slate-200 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-900 dark:text-white font-bold text-sm">Đóng</button>' +
      '    </form>' +
      '  </div>' +
      '  <form id="ev-local-measure-form" class="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3.5">' +
      '    <div id="ev-measure-item-summary" class="p-3.5 rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] space-y-1 text-sm"></div>' +
      '    <div role="note" class="p-3 rounded-xl border border-sky-300 dark:border-sky-600/60 bg-sky-50 dark:bg-sky-950/40 text-xs sm:text-sm font-semibold text-sky-950 dark:text-sky-100 leading-relaxed">' +
      '      Số đo bạn nhập sẽ hiện nhãn <strong>"Đã đo (máy này, chờ duyệt)"</strong> và <strong>KHÔNG</strong> tự đổi dữ liệu gốc toàn app. Khi xong, vào <strong>Tab Nhật ký → Export số đo xác minh (JSON)</strong> để chủ tiệm kiểm tra và duyệt.' +
      '    </div>' +
      '    <div id="ev-measure-storage-warn" hidden role="alert" class="p-3 rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-xs sm:text-sm font-semibold text-amber-950 dark:text-amber-100">' +
      '      Trình duyệt đang chặn lưu localStorage (chế độ ẩn danh) — số đo chỉ tạm giữ trong phiên hiện tại, nhớ bấm Export JSON trước khi đóng tab!' +
      '    </div>' +
      '    <div id="ev-measure-error" hidden role="alert" class="p-3 rounded-xl border border-red-400 bg-red-50 dark:bg-red-950/50 text-sm font-bold text-red-900 dark:text-red-200"></div>' +
      '    <div>' +
      '      <label for="ev-m-value" class="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Giá trị đo được thực tế <span class="text-red-600 dark:text-red-400">*</span></label>' +
      '      <input id="ev-m-value" name="measuredValue" type="text" required ' +
      '        placeholder="VD: 51.8V (nghỉ 2h) hoặc 0.4Ω sau trừ que đo 0.2Ω" ' +
      '        class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-sky-600">' +
      '    </div>' +
      '    <div>' +
      '      <label for="ev-m-applies" class="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Dòng xe / Đời xe áp dụng <span class="text-red-600 dark:text-red-400">*</span></label>' +
      '      <input id="ev-m-applies" name="appliesTo" type="text" required ' +
      '        placeholder="VD: YADEA Odora 2024 — 5 bình Graphene 60V-20Ah" ' +
      '        class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-sky-600">' +
      '    </div>' +
      '    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
      '      <div>' +
      '        <label for="ev-m-date" class="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Ngày đo <span class="text-red-600 dark:text-red-400">*</span></label>' +
      '        <input id="ev-m-date" name="measuredDate" type="date" required ' +
      '          class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-sky-600">' +
      '      </div>' +
      '      <div>' +
      '        <label for="ev-m-tech" class="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Tên thợ đo <span class="text-red-600 dark:text-red-400">*</span></label>' +
      '        <input id="ev-m-tech" name="technician" type="text" required ' +
      '          placeholder="VD: Khánh — Tiệm Hồng Sơn" ' +
      '          class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-sky-600">' +
      '      </div>' +
      '    </div>' +
      '    <div>' +
      '      <label for="ev-m-note" class="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Điều kiện đo / Ghi chú thêm (tùy chọn)</label>' +
      '      <textarea id="ev-m-note" name="note" rows="2" ' +
      '        placeholder="VD: Đo bằng VOM Victor VC97, bình mới sạc đầy nghỉ 2 giờ..." ' +
      '        class="w-full min-h-[72px] p-3 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-sky-600"></textarea>' +
      '    </div>' +
      '    <div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
      '      <button type="button" id="ev-measure-delete-btn" hidden ' +
      '        class="min-h-[48px] px-4 rounded-xl border border-red-400 dark:border-red-700 bg-red-50 hover:bg-red-100 dark:bg-red-950/50 dark:hover:bg-red-950/80 text-red-800 dark:text-red-200 font-bold text-sm">' +
      '        Xóa số đo này' +
      '      </button>' +
      '      <div class="flex items-center gap-2 ml-auto w-full sm:w-auto">' +
      '        <button type="submit" class="w-full sm:w-auto min-h-[48px] px-5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-base shadow-sm transition-colors">' +
      '          ✓ Lưu số đo (chờ duyệt)' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '  </form>' +
      '</div>';

    document.body.appendChild(dialog);
    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialog);
    }

    var form = dialog.querySelector('#ev-local-measure-form');
    var delBtn = dialog.querySelector('#ev-measure-delete-btn');
    var errBox = dialog.querySelector('#ev-measure-error');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeMeasureId) return;

      var val = (form.elements.measuredValue ? form.elements.measuredValue.value : '').trim();
      var applies = (form.elements.appliesTo ? form.elements.appliesTo.value : '').trim();
      var mDate = (form.elements.measuredDate ? form.elements.measuredDate.value : '').trim() || todayIsoDate();
      var tech = (form.elements.technician ? form.elements.technician.value : '').trim();
      var note = (form.elements.note ? form.elements.note.value : '').trim();

      if (!val || !applies || !tech) {
        if (errBox) {
          errBox.textContent = 'Vui lòng điền đủ Giá trị đo được, Dòng xe/đời xe và Tên thợ đo.';
          errBox.hidden = false;
        }
        return;
      }

      if (errBox) errBox.hidden = true;
      var meta = getItemMeta(activeMeasureId);
      var map = loadAllMap();
      map[activeMeasureId] = {
        id: activeMeasureId,
        itemLabel: meta ? meta.label : activeMeasureId,
        sourceFile: meta ? meta.sourceFile : 'data/*.js',
        measuredValue: val,
        value: val,
        appliesTo: applies,
        measuredDate: mDate,
        technician: tech,
        note: note,
        status: 'pending_review',
        updatedAt: new Date().toISOString()
      };
      saveAllMap(map);
      saveLastTechnician(tech);

      var savedId = activeMeasureId;
      dialog.close();
      announce('Đã lưu số đo cục bộ (máy này, chờ duyệt).');
      notifyUpdated(savedId, 'save');
    });

    if (delBtn) {
      delBtn.addEventListener('click', function () {
        if (!activeMeasureId) return;
        var map = loadAllMap();
        var deletedId = activeMeasureId;
        delete map[deletedId];
        saveAllMap(map);
        dialog.close();
        announce('Đã xóa số đo chờ duyệt của mục này.');
        notifyUpdated(deletedId, 'delete');
      });
    }

    refreshIcons();
    return dialog;
  }

  function openModal(id) {
    if (!id) return;
    var dialog = ensureDialog();
    activeMeasureId = id;

    var meta = getItemMeta(id);
    var existing = getById(id);

    var summaryEl = dialog.querySelector('#ev-measure-item-summary');
    if (summaryEl) {
      summaryEl.innerHTML =
        '<p class="font-extrabold text-slate-900 dark:text-white leading-snug">' + esc(meta.label) + '</p>' +
        '<p class="text-xs font-mono text-slate-600 dark:text-slate-300 break-all">ID mục: <strong>' + esc(meta.id) + '</strong></p>' +
        (meta.vomRange
          ? '<p class="text-xs text-slate-700 dark:text-slate-300"><strong>Thang đo:</strong> ' + esc(meta.vomRange) + '</p>'
          : '') +
        (meta.referenceSpec
          ? '<p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Tham khảo hiện có:</strong> ' + esc(meta.referenceSpec) + '</p>'
          : '');
    }

    var errBox = dialog.querySelector('#ev-measure-error');
    if (errBox) errBox.hidden = true;

    var warnBox = dialog.querySelector('#ev-measure-storage-warn');
    if (warnBox) warnBox.hidden = !storageBlocked;

    var valInput = dialog.querySelector('#ev-m-value');
    var appliesInput = dialog.querySelector('#ev-m-applies');
    var dateInput = dialog.querySelector('#ev-m-date');
    var techInput = dialog.querySelector('#ev-m-tech');
    var noteInput = dialog.querySelector('#ev-m-note');
    var delBtn = dialog.querySelector('#ev-measure-delete-btn');

    if (valInput) valInput.value = existing ? (existing.measuredValue || existing.value || '') : '';
    if (appliesInput) appliesInput.value = existing ? (existing.appliesTo || '') : (meta.appliesTo || '');
    if (dateInput) dateInput.value = existing ? (existing.measuredDate || todayIsoDate()) : todayIsoDate();
    if (techInput) techInput.value = existing ? (existing.technician || loadLastTechnician()) : loadLastTechnician();
    if (noteInput) noteInput.value = existing ? (existing.note || '') : '';
    if (delBtn) delBtn.hidden = !existing;

    refreshIcons();
    if (typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
      if (valInput && typeof valInput.focus === 'function') {
        valInput.focus();
      }
    }
  }

  function renderActionBar(id, opts) {
    if (!id) return '';
    var compact = Boolean(opts && opts.compact);
    var rec = getById(id);

    if (rec) {
      return (
        '<div class="pt-2 mt-1 border-t border-slate-200/80 dark:border-cyan-500/20 space-y-2">' +
        '  <div class="p-3 rounded-xl border border-sky-400 dark:border-sky-500/60 bg-sky-50 dark:bg-sky-950/45 space-y-1.5">' +
        '    <div class="flex flex-wrap items-center justify-between gap-2">' +
        '      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold border border-sky-400 dark:border-sky-500/60 bg-sky-100 dark:bg-sky-900/70 text-sky-900 dark:text-sky-100">' +
        '        <i data-lucide="clipboard-check" aria-hidden="true" class="w-3.5 h-3.5 shrink-0"></i>' +
        '        <span>Đã đo (máy này, chờ duyệt)</span>' +
        '      </span>' +
        '      <button type="button" data-action="open-measure-modal" data-measure-id="' + esc(id) + '" ' +
        '        class="min-h-[48px] px-3.5 rounded-xl border border-sky-500 dark:border-cyan-400/50 bg-white hover:bg-sky-100 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-sky-900 dark:text-cyan-100 font-bold text-sm inline-flex items-center gap-1.5 transition-colors">' +
        '        <i data-lucide="pencil" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Sửa số đo</span>' +
        '      </button>' +
        '    </div>' +
        '    <p class="text-base font-bold text-slate-900 dark:text-white leading-snug">' + esc(rec.measuredValue || rec.value) + '</p>' +
        '    <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">' +
        '      <strong>Xe:</strong> ' + esc(rec.appliesTo) + ' • <strong>Thợ:</strong> ' + esc(rec.technician) + ' • <strong>Ngày:</strong> ' + esc(formatDisplayDate(rec.measuredDate)) +
        '    </p>' +
        (rec.note
          ? '<p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Ghi chú:</strong> ' + esc(rec.note) + '</p>'
          : '') +
        '  </div>' +
        '</div>'
      );
    }

    return (
      '<div class="' + (compact ? 'pt-1' : 'pt-2 mt-1 border-t border-slate-200/80 dark:border-cyan-500/15') + ' flex items-center justify-end">' +
      '  <button type="button" data-action="open-measure-modal" data-measure-id="' + esc(id) + '" ' +
      '    class="min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/35 bg-slate-100 hover:bg-sky-50 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-800 dark:text-cyan-100 font-bold text-sm inline-flex items-center gap-2 transition-colors">' +
      '    <i data-lucide="ruler" aria-hidden="true" class="w-4 h-4 shrink-0 text-sky-700 dark:text-cyan-300"></i>' +
      '    <span>Tôi đã đo thực tế</span>' +
      '  </button>' +
      '</div>'
    );
  }

  function exportVerificationJson() {
    var list = listAll();
    if (list.length === 0) {
      return {
        ok: false,
        count: 0,
        message: 'Chưa có số đo thực tế nào trên máy này. Hãy bấm nút "Tôi đã đo thực tế" trên các thẻ đo VOM/màu dây trước rồi quay lại Export!'
      };
    }

    try {
      var payload = {
        schema: 'ev_workshop_verification_measurements',
        schemaVersion: 1,
        app: 'App_Sua_Xe_Dien',
        version: '2.9',
        exportedAt: new Date().toISOString(),
        reviewNote: 'Số đo thực tế thu thập trên máy thợ (status: pending_review). Chủ tiệm kiểm tra bằng tools/check_measurements.js rồi duyệt merge vào data/*.js (đổi confidence thành measured).',
        measurements: list.map(function (r) {
          return {
            id: r.id,
            itemLabel: r.itemLabel || '',
            sourceFile: r.sourceFile || '',
            value: r.measuredValue || r.value || '',
            measuredValue: r.measuredValue || r.value || '',
            appliesTo: r.appliesTo || '',
            technician: r.technician || '',
            measuredDate: r.measuredDate || '',
            note: r.note || '',
            status: 'pending_review',
            updatedAt: r.updatedAt || ''
          };
        })
      };
      var filename = 'so_do_xac_minh_' + todayIsoDate() + '.json';
      var json = JSON.stringify(payload, null, 2);
      var blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      return {
        ok: true,
        count: list.length,
        filename: filename,
        payload: payload,
        message: 'Đã tải xuống file ' + filename + ' (' + list.length + ' số đo chờ duyệt). Gửi file này cho chủ tiệm kiểm tra trước khi cập nhật vào data/*.js!'
      };
    } catch (e) {
      return {
        ok: false,
        count: list.length,
        message: 'Không thể tải file JSON trên trình duyệt này.'
      };
    }
  }

  window.App.Modules.measurements = {
    STORAGE_KEY: STORAGE_KEY,

    render: function () {
      // Dialog mounts lazily on first interaction or init()
    },

    init: function () {
      loadAllMap();
      loadLastTechnician();
      if (document.documentElement.dataset.evMeasureBound === '1') return;
      document.documentElement.dataset.evMeasureBound = '1';

      document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-action="open-measure-modal"]') : null;
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        var id = btn.getAttribute('data-measure-id');
        if (id) {
          openModal(id);
        }
      });
    },

    getById: getById,
    listAll: listAll,
    count: function () { return listAll().length; },
    getItemMeta: getItemMeta,
    openModal: openModal,
    renderActionBar: renderActionBar,
    exportVerificationJson: exportVerificationJson,
    removeById: function (id) {
      if (!id) return false;
      var map = loadAllMap();
      if (!map[id]) return false;
      delete map[id];
      saveAllMap(map);
      notifyUpdated(id, 'delete');
      return true;
    }
  };
})();
