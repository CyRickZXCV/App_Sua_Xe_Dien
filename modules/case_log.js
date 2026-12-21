(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var STORAGE_KEY = 'ev_app_case_logs';
  var DELETE_DIALOG_ID = 'case-log-delete-dialog';
  var containerRef = null;
  var pendingDeleteId = null;
  var prefillBound = false;

  var state = {
    logs: [],
    searchQuery: '',
    formOpen: true,
    statusMessage: null, // { type: 'success'|'error', text: string }
    draft: {
      vehicle: '',
      symptom: '',
      cause: '',
      parts: '',
      notes: ''
    }
  };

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

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function formatDateTime(isoStr) {
    try {
      var d = isoStr ? new Date(isoStr) : new Date();
      if (isNaN(d.getTime())) d = new Date();
      var pad = function (n) { return n < 10 ? '0' + n : String(n); };
      return (
        pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
        ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
      );
    } catch (e) {
      return '';
    }
  }

  function loadLogs() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && typeof item === 'object' && typeof item.id === 'string';
      });
    } catch (e) {
      return [];
    }
  }

  function saveLogs(logs) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getVehicleSuggestions() {
    var filters = (window.App.Data && window.App.Data.vehicleFilters) || [];
    var list = filters
      .filter(function (f) { return f.id !== 'all'; })
      .map(function (f) { return f.label; });
    if (list.length === 0) {
      list = ['Xe đạp điện 48V', 'Xe máy điện YADEA', 'Xe máy điện VinFast'];
    }
    return list;
  }

  function setStatus(type, text) {
    state.statusMessage = { type: type, text: text };
    if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
      window.App.Utils.announce(text);
    }
  }

  function ensureDeleteDialog() {
    var existing = document.getElementById(DELETE_DIALOG_ID);
    if (existing) return existing;

    var dialog = document.createElement('dialog');
    dialog.id = DELETE_DIALOG_ID;
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'delete-case-heading');
    dialog.className =
      'w-[calc(100%-2rem)] max-w-sm rounded-2xl p-0 border border-slate-200/80 dark:border-cyan-500/25 ' +
      'bg-white dark:bg-[#111C33] text-slate-900 dark:text-slate-100 shadow-2xl';

    dialog.innerHTML =
      '<div class="p-5 space-y-4">' +
      '  <h2 id="delete-case-heading" class="text-lg font-extrabold text-slate-900 dark:text-white">Xác nhận xóa ca bệnh?</h2>' +
      '  <p id="delete-case-desc" class="text-base text-slate-700 dark:text-slate-200 leading-relaxed">Ca bệnh này sẽ bị xóa khỏi nhật ký trên máy. Bạn nên bấm Export JSON định kỳ để sao lưu.</p>' +
      '  <form method="dialog" class="grid grid-cols-2 gap-2.5 pt-1">' +
      '    <button type="submit" value="cancel" autofocus class="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#182744] hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-sm text-slate-900 dark:text-white">Hủy</button>' +
      '    <button type="submit" value="confirm" class="min-h-[48px] px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-sm">Xóa ca này</button>' +
      '  </form>' +
      '</div>';

    document.body.appendChild(dialog);

    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialog);
    }

    dialog.addEventListener('close', function () {
      var result = dialog.returnValue;
      dialog.returnValue = '';

      if (result === 'confirm' && pendingDeleteId) {
        state.logs = state.logs.filter(function (item) {
          return item.id !== pendingDeleteId;
        });
        saveLogs(state.logs);
        setStatus('success', 'Đã xóa ca bệnh khỏi nhật ký.');
        renderContent();
      }
      pendingDeleteId = null;
    });

    return dialog;
  }

  function exportJson() {
    try {
      var payload = {
        app: 'App_Sua_Xe_Dien',
        version: '3.1',
        exportedAt: new Date().toISOString(),
        cases: state.logs
      };
      var json = JSON.stringify(payload, null, 2);
      var blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'nhat_ky_xe_dien.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      setStatus('success', 'Đã tải xuống file nhat_ky_xe_dien.json (' + state.logs.length + ' ca bệnh).');
      renderContent();
    } catch (e) {
      setStatus('error', 'Không thể xuất file JSON trên trình duyệt này.');
      renderContent();
    }
  }

  function getRecordSignature(rec) {
    return normalizeText(
      [rec.vehicle || '', rec.symptom || '', rec.cause || '', rec.createdAt || ''].join('|')
    ).trim();
  }

  function handleImportFile(file) {
    if (!file) return;
    try {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ''));
          var incoming = Array.isArray(parsed)
            ? parsed
            : parsed && Array.isArray(parsed.cases)
            ? parsed.cases
            : null;

          if (!incoming) {
            setStatus('error', 'File JSON không đúng định dạng nhật ký (cần mảng ca bệnh hoặc thuộc tính "cases").');
            renderContent();
            return;
          }

          var existingIds = {};
          var existingSigs = {};
          state.logs.forEach(function (item) {
            if (item && item.id) existingIds[item.id] = true;
            if (item) existingSigs[getRecordSignature(item)] = true;
          });

          var addedCount = 0;
          var skippedCount = 0;

          incoming.forEach(function (raw, idx) {
            if (!raw || typeof raw !== 'object') {
              skippedCount += 1;
              return;
            }
            var symptom = String(raw.symptom || '').trim();
            var cause = String(raw.cause || '').trim();
            var vehicle = String(raw.vehicle || 'Chưa rõ dòng xe').trim();
            if (!symptom && !cause) {
              skippedCount += 1;
              return;
            }

            var createdAt = raw.createdAt || new Date().toISOString();
            var candidate = {
              vehicle: vehicle,
              symptom: symptom || '(Không ghi triệu chứng)',
              cause: cause || '(Chưa ghi nguyên nhân)',
              createdAt: createdAt
            };
            var sig = getRecordSignature(candidate);

            var id = typeof raw.id === 'string' && raw.id.trim()
              ? raw.id.trim()
              : 'imp_' + Date.now() + '_' + idx;

            if (existingIds[id] || existingSigs[sig]) {
              skippedCount += 1;
              return;
            }

            state.logs.push({
              id: id,
              vehicle: candidate.vehicle,
              symptom: candidate.symptom,
              cause: candidate.cause,
              parts: String(raw.parts || '').trim(),
              notes: String(raw.notes || '').trim(),
              createdAt: createdAt,
              displayDate: raw.displayDate || formatDateTime(createdAt)
            });
            existingIds[id] = true;
            existingSigs[sig] = true;
            addedCount += 1;
          });

          state.logs.sort(function (a, b) {
            return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
          });

          saveLogs(state.logs);
          setStatus(
            'success',
            'Import hoàn tất: đã thêm ' + addedCount + ' ca mới' +
              (skippedCount > 0 ? ' (bỏ qua ' + skippedCount + ' mục trùng/không hợp lệ).' : '.')
          );
          renderContent();
        } catch (err) {
          setStatus('error', 'File JSON bị lỗi cú pháp, không thể đọc được.');
          renderContent();
        }
      };
      reader.onerror = function () {
        setStatus('error', 'Không thể đọc file đã chọn.');
        renderContent();
      };
      reader.readAsText(file, 'utf-8');
    } catch (outerErr) {
      setStatus('error', 'Trình duyệt không thể mở file JSON này.');
      renderContent();
    }
  }

  function getFilteredLogs() {
    var q = normalizeText(state.searchQuery).trim();
    if (!q) return state.logs;

    return state.logs.filter(function (item) {
      var hay = normalizeText(
        [item.vehicle, item.symptom, item.cause, item.parts, item.notes, item.displayDate].join(' ')
      );
      return hay.indexOf(q) !== -1;
    });
  }

  function formatCaseForZalo(item) {
    if (!item) return '';
    var lines = [
      '=== CA SỬA XE ĐIỆN — HỒNG SƠN & XUÂN NGUYỆT ===',
      '• Xe: ' + (item.vehicle || ''),
      '• Ngày: ' + (item.displayDate || formatDateTime(item.createdAt)),
      '• Triệu chứng: ' + (item.symptom || ''),
      '• Nguyên nhân thật: ' + (item.cause || '')
    ];
    if (item.parts) lines.push('• Linh kiện/Xử lý: ' + item.parts);
    if (item.notes) lines.push('• Ghi chú/Đo VOM: ' + item.notes);
    return lines.join('\n');
  }

  function legacyCopyText(text) {
    var previousFocus = document.activeElement;
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch (e) {
      return false;
    } finally {
      field.remove();
      if (previousFocus && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus({ preventScroll: true }); } catch (e2) {}
      }
    }
  }

  var copyLogTimers = new WeakMap();
  var lastCopyMsg = '';

  function copyLogToClipboard(btn, item) {
    var text = formatCaseForZalo(item);
    if (!text) return;
    var card = btn && btn.closest ? btn.closest('li') : null;
    var tip = card ? card.querySelector('[data-copy-status]') : null;

    function finish(ok) {
      if (!btn || !tip) return;
      clearTimeout(copyLogTimers.get(btn));
      var msg = ok ? 'Đã sao chép gửi Zalo!' : 'Không thể sao chép';
      if (msg === lastCopyMsg) msg += '\u00A0';
      lastCopyMsg = msg;
      tip.textContent = '';
      requestAnimationFrame(function () {
        tip.textContent = msg;
      });
      copyLogTimers.set(btn, setTimeout(function () {
        tip.textContent = '';
      }, 2400));
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        finish(true);
      }).catch(function () {
        finish(legacyCopyText(text));
      });
    } else {
      finish(legacyCopyText(text));
    }
  }

  function renderDeliveryChecklistHtml() {
    var wt = window.App.Data && window.App.Data.workshopTools;
    var items = (wt && Array.isArray(wt.deliveryChecklist)) ? wt.deliveryChecklist : [];
    if (!items.length) return '';
    return (
      '<details class="rounded-xl border border-emerald-300 dark:border-emerald-500/35 bg-emerald-50/60 dark:bg-emerald-950/25">' +
      '  <summary class="min-h-[48px] px-3.5 py-2.5 font-extrabold text-sm text-emerald-950 dark:text-emerald-200 cursor-pointer flex items-center justify-between gap-2">' +
      '    <span class="flex items-center gap-2"><i data-lucide="shield-check" aria-hidden="true" class="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"></i><span>Checklist an toàn bàn giao xe (' + items.length + ' mục)</span></span>' +
      '    <span class="text-xs font-bold text-emerald-800 dark:text-emerald-300 shrink-0">Mở</span>' +
      '  </summary>' +
      '  <div class="p-3 pt-1 space-y-2 border-t border-emerald-200 dark:border-emerald-500/20">' +
      items.map(function (it) {
        return (
          '<label class="min-h-[48px] flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-[#0B1120] border border-emerald-200 dark:border-emerald-500/25 cursor-pointer">' +
          '  <input type="checkbox" name="deliveryCheck" value="' + esc(it.label) + '" class="w-5 h-5 accent-emerald-600 shrink-0">' +
          '  <span class="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">' + esc(it.label) + '</span>' +
          '</label>'
        );
      }).join('') +
      '  </div>' +
      '</details>'
    );
  }

  function renderLogsListMarkup(logs) {
    if (logs.length === 0) {
      if (state.logs.length === 0) {
        return (
          '<div class="p-6 text-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md shadow-sm space-y-2">' +
          '  <p class="text-base font-extrabold text-slate-900 dark:text-white">Chưa có ca bệnh nào được lưu</p>' +
          '  <p class="text-base text-slate-700 dark:text-slate-300 leading-relaxed">Mỗi lần sửa xong 1 chiếc xe, điền nhanh form ở trên (hoặc bấm "Lưu vào Nhật ký" sau khi bắt bệnh) để lần sau gặp lại bệnh cũ chỉ mất 5 giây tra!</p>' +
          '</div>'
        );
      }
      return (
        '<div class="p-6 text-center rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md shadow-sm space-y-2">' +
        '  <p class="text-base font-bold text-slate-800 dark:text-slate-100">Không tìm thấy ca bệnh khớp "' + esc(state.searchQuery) + '".</p>' +
        '  <button type="button" data-action="clear-log-search" class="mt-2 min-h-[48px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm">Xóa tìm kiếm</button>' +
        '</div>'
      );
    }

    return (
      '<ul class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
      logs
        .map(function (item) {
          return (
            '<li class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-2.5 flex flex-col justify-between">' +
            '  <div class="space-y-2.5">' +
            '    <div class="flex items-start justify-between gap-2">' +
            '      <div class="flex flex-wrap items-center gap-2">' +
            '        <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 dark:bg-cyan-500/15 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/30">' + esc(item.vehicle) + '</span>' +
            '        <time class="text-xs font-mono text-slate-600 dark:text-slate-400">' + esc(item.displayDate || formatDateTime(item.createdAt)) + '</time>' +
            '      </div>' +
            '      <div class="flex items-center gap-1.5 shrink-0">' +
            '        <button type="button" data-action="copy-log-zalo" data-log-id="' + esc(item.id) + '" ' +
            '          aria-label="Sao chép ca bệnh ' + esc(item.symptom) + ' gửi Zalo" ' +
            '          class="min-h-[48px] px-3 rounded-xl border border-sky-400 dark:border-cyan-500/40 bg-sky-50 hover:bg-sky-100 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-sky-900 dark:text-cyan-200 font-bold text-xs flex items-center gap-1 shrink-0">' +
            '          <i data-lucide="copy" aria-hidden="true" class="w-3.5 h-3.5 shrink-0"></i><span>Copy</span>' +
            '        </button>' +
            '        <button type="button" data-action="request-delete-log" data-log-id="' + esc(item.id) + '" ' +
            '          aria-label="Xóa ca bệnh ' + esc(item.symptom) + '" ' +
            '          class="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 text-red-700 dark:text-red-300 font-bold text-xs shrink-0">' +
            '          Xóa' +
            '        </button>' +
            '      </div>' +
            '    </div>' +
            '    <p data-copy-status="1" role="status" aria-live="polite" class="text-xs font-bold text-emerald-800 dark:text-emerald-300 empty:hidden"></p>' +
            '    <div class="space-y-2 text-base leading-relaxed">' +
            '      <p class="text-slate-900 dark:text-slate-100"><strong class="text-slate-700 dark:text-slate-300">Triệu chứng:</strong> ' + esc(item.symptom) + '</p>' +
            '      <p class="text-emerald-950 dark:text-emerald-100 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/35 rounded-xl p-3">' +
            '        <strong class="text-emerald-800 dark:text-emerald-300">Nguyên nhân thật:</strong> ' + esc(item.cause) +
            '      </p>' +
            (item.parts
              ? '<p class="text-slate-800 dark:text-slate-100"><strong class="text-slate-700 dark:text-slate-300">Linh kiện đã thay:</strong> ' + esc(item.parts) + '</p>'
              : '') +
            (item.notes
              ? '<p class="text-sm sm:text-base text-slate-700 dark:text-slate-300 whitespace-pre-line"><strong class="text-slate-800 dark:text-slate-200">Ghi chú:</strong> ' + esc(item.notes) + '</p>'
              : '') +
            '    </div>' +
            '  </div>' +
            '</li>'
          );
        })
        .join('') +
      '</ul>'
    );
  }

  function renderContent() {
    if (!containerRef) return;
    var vehicleOptions = getVehicleSuggestions()
      .map(function (v) {
        return '<option value="' + esc(v) + '"></option>';
      })
      .join('');

    var statusHtml = state.statusMessage
      ? '<div role="' + (state.statusMessage.type === 'error' ? 'alert' : 'status') + '" ' +
        'class="p-3.5 rounded-xl border text-sm font-semibold flex items-center justify-between gap-2 ' +
        (state.statusMessage.type === 'error'
          ? 'border-red-400 bg-red-50 text-red-900 dark:border-red-700 dark:bg-red-950/50 dark:text-red-200'
          : 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200') +
        '">' +
        '  <span>' + esc(state.statusMessage.text) + '</span>' +
        '  <button type="button" data-action="dismiss-status" aria-label="Đóng thông báo" class="min-h-[48px] min-w-[48px] rounded-xl font-bold shrink-0">✕</button>' +
        '</div>'
      : '';

    var filteredLogs = getFilteredLogs();
    var mMod = window.App.Modules && window.App.Modules.measurements;
    var pendingMeasurements = (mMod && typeof mMod.listAll === 'function') ? mMod.listAll() : [];

    var pendingMeasurementsListHtml = pendingMeasurements.length > 0
      ? '<details class="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120]">' +
        '  <summary class="min-h-[48px] px-3.5 py-2.5 font-bold text-sm text-slate-800 dark:text-slate-100 cursor-pointer flex items-center justify-between gap-2">' +
        '    <span>Xem danh sách ' + pendingMeasurements.length + ' số đo đang chờ duyệt trên máy này</span>' +
        '    <span class="text-xs font-mono text-sky-800 dark:text-cyan-300">Mở / Thu gọn</span>' +
        '  </summary>' +
        '  <ul class="p-3 pt-0 space-y-2.5 border-t border-slate-200 dark:border-cyan-500/15">' +
        pendingMeasurements.map(function (m) {
          return (
            '<li class="p-3 rounded-xl border border-sky-300 dark:border-sky-600/50 bg-white dark:bg-[#111C33] space-y-1.5">' +
            '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
            '    <div class="min-w-0">' +
            '      <span class="inline-block px-2 py-0.5 rounded-md text-xs font-extrabold bg-sky-100 text-sky-900 dark:bg-sky-900/70 dark:text-sky-100 border border-sky-300 dark:border-sky-500/60">Đã đo (máy này, chờ duyệt)</span>' +
            '      <p class="text-sm font-extrabold text-slate-900 dark:text-white mt-1 leading-snug">' + esc(m.itemLabel || m.id) + '</p>' +
            '      <p class="text-xs font-mono text-slate-600 dark:text-slate-400 break-all">' + esc(m.id) + '</p>' +
            '    </div>' +
            '    <button type="button" data-action="open-measure-modal" data-measure-id="' + esc(m.id) + '" ' +
            '      class="min-h-[48px] px-3.5 rounded-xl border border-sky-500 dark:border-cyan-400/50 bg-sky-50 hover:bg-sky-100 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-sky-900 dark:text-cyan-100 font-bold text-xs shrink-0">Sửa / Xóa</button>' +
            '  </div>' +
            '  <p class="text-base font-bold text-slate-900 dark:text-white">' + esc(m.measuredValue || m.value) + '</p>' +
            '  <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300"><strong>Xe:</strong> ' + esc(m.appliesTo) + ' • <strong>Thợ:</strong> ' + esc(m.technician) + ' • <strong>Ngày:</strong> ' + esc(m.measuredDate) + '</p>' +
            '</li>'
          );
        }).join('') +
        '  </ul>' +
        '</details>'
      : '<p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">Chưa có số đo chờ duyệt — bấm <strong>"Tôi đã đo thực tế"</strong> trên các thẻ đo VOM để lưu vào đây.</p>';

    var verificationSectionHtml =
      '<section aria-labelledby="verify-measurements-heading" class="rounded-2xl border border-sky-300 dark:border-cyan-500/30 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-3.5 sm:p-4 shadow-sm space-y-2.5">' +
      '  <div class="flex items-center justify-between gap-2.5 flex-wrap">' +
      '    <div class="min-w-0">' +
      '      <h2 id="verify-measurements-heading" class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">Số đo xác minh tại tiệm (' + pendingMeasurements.length + ' chờ duyệt)</h2>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-300 mt-0.5">Chỉ lưu trên máy này cho tới khi chủ tiệm duyệt.</p>' +
      '    </div>' +
      '    <button type="button" data-action="export-measurements-json" ' +
      '      class="w-full sm:w-auto min-h-[48px] px-4 rounded-xl border border-sky-600 dark:border-cyan-400/60 bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm flex items-center justify-center gap-2 shrink-0">' +
      '      <i data-lucide="file-check-2" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>Export số đo xác minh (JSON)</span>' +
      '    </button>' +
      '  </div>' +
      pendingMeasurementsListHtml +
      '</section>';

    containerRef.innerHTML =
      '<div class="space-y-4">' +
      '  <section aria-label="Sao lưu và khôi phục nhật ký" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
      '    <div class="flex items-center justify-between gap-2 flex-wrap">' +
      '      <div>' +
      '        <h2 class="text-base font-extrabold text-slate-900 dark:text-white">Nhật ký ca bệnh thực tế (' + state.logs.length + ')</h2>' +
      '        <p class="text-xs text-slate-600 dark:text-slate-400">Lưu trên máy &amp; hỗ trợ sao lưu sang file JSON.</p>' +
      '      </div>' +
      '      <button type="button" data-action="toggle-case-form" aria-expanded="' + (state.formOpen ? 'true' : 'false') + '" ' +
      '        class="min-h-[48px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm">' +
      (state.formOpen ? '− Thu gọn form' : '+ Ghi ca bệnh mới') +
      '      </button>' +
      '    </div>' +
      '    <div class="grid grid-cols-2 gap-2.5">' +
      '      <button type="button" data-action="export-json" ' +
      '        class="min-h-[48px] px-3 rounded-xl border border-emerald-400 dark:border-emerald-500/40 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 text-emerald-900 dark:text-emerald-300 font-bold text-sm flex items-center justify-center gap-1.5">' +
      '        <i data-lucide="download" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Export JSON</span>' +
      '      </button>' +
      '      <button type="button" data-action="trigger-import-json" ' +
      '        class="min-h-[48px] px-3 rounded-xl border border-amber-400 dark:border-amber-500/40 bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-900 dark:text-amber-300 font-bold text-sm flex items-center justify-center gap-1.5">' +
      '        <i data-lucide="upload" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Import JSON</span>' +
      '      </button>' +
      '      <input id="case-import-input" type="file" accept=".json,application/json" class="sr-only" aria-label="Chọn file JSON nhật ký để nhập">' +
      '    </div>' +
      '  </section>' +

      verificationSectionHtml +

      statusHtml +

      (state.formOpen
        ? '<form id="case-log-form" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/25 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 sm:p-5 shadow-sm space-y-3">' +
          '  <h3 class="text-sm font-extrabold uppercase tracking-wider text-sky-700 dark:text-cyan-400">Thêm ca bệnh mới tại xưởng</h3>' +
          '  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
          '    <div>' +
          '      <label for="case-vehicle" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Dòng xe <span class="text-red-500">*</span></label>' +
          '      <input id="case-vehicle" name="vehicle" type="text" required list="case-vehicle-list" value="' + esc(state.draft.vehicle) + '" ' +
          '        placeholder="Ví dụ: YADEA Xmen Neo, Xe đạp điện 133S, VinFast Feliz S..." ' +
          '        class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">' +
          '      <datalist id="case-vehicle-list">' + vehicleOptions + '</datalist>' +
          '    </div>' +
          '    <div>' +
          '      <label for="case-parts" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Linh kiện đã thay / xử lý</label>' +
          '      <input id="case-parts" name="parts" type="text" value="' + esc(state.draft.parts) + '" ' +
          '        placeholder="Ví dụ: Thay tay ga mới, bấm lại đầu cốt dây pha..." ' +
          '        class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">' +
          '    </div>' +
          '  </div>' +
          '  <div>' +
          '    <label for="case-symptom" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Triệu chứng khách mang vào <span class="text-red-500">*</span></label>' +
          '    <input id="case-symptom" name="symptom" type="text" required value="' + esc(state.draft.symptom) + '" ' +
          '      placeholder="Ví dụ: Lên điện nhưng vặn ga không chạy, báo lỗi M..." ' +
          '      class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">' +
          '  </div>' +
          '  <div>' +
          '    <label for="case-cause" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nguyên nhân thật đã tìm ra <span class="text-red-500">*</span></label>' +
          '    <input id="case-cause" name="cause" type="text" required value="' + esc(state.draft.cause) + '" ' +
          '      placeholder="Ví dụ: Nước vào giắc 5 dây Hall / Đứt dây sau khóa..." ' +
          '      class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">' +
          '  </div>' +
          '  <div>' +
          '    <label for="case-notes" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Ghi chú &amp; thông số đo VOM</label>' +
          '    <textarea id="case-notes" name="notes" rows="3" ' +
          '      placeholder="Ví dụ: Đo bình không tải 50V, kéo tải tụt còn 39V..." ' +
          '      class="w-full min-h-[84px] p-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">' + esc(state.draft.notes) + '</textarea>' +
          '  </div>' +
          renderDeliveryChecklistHtml() +
          '  <button type="submit" class="w-full min-h-[52px] px-4 rounded-xl bg-gradient-to-r from-emerald-700 to-sky-700 hover:from-emerald-800 hover:to-sky-800 text-white font-extrabold text-base shadow-sm transition-all">✓ Lưu vào Nhật ký</button>' +
          '</form>'
        : '') +

      '  <search>' +
      '    <label for="case-search-input" class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Tìm kiếm trong nhật ký đã lưu</label>' +
      '    <div class="relative">' +
      '      <input id="case-search-input" type="search" value="' + esc(state.searchQuery) + '" ' +
      '        placeholder="Tìm theo tên xe, triệu chứng, nguyên nhân, linh kiện..." ' +
      '        class="w-full min-h-[48px] pl-4 pr-14 rounded-xl border border-slate-300 dark:border-cyan-500/25 ' +
      '        bg-white dark:bg-[#111C33]/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-400 ' +
      '        focus:outline-none focus:ring-2 focus:ring-cyan-500 text-base sm:text-sm [&::-webkit-search-cancel-button]:hidden">' +
      '      <button type="button" data-action="clear-log-search" aria-label="Xóa tìm kiếm"' +
      (state.searchQuery ? '' : ' hidden') +
      ' class="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center justify-center font-bold">✕</button>' +
      '    </div>' +
      '  </search>' +

      '  <div id="case-logs-list">' + renderLogsListMarkup(filteredLogs) + '</div>' +
      '</div>';

    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function updateLogsListOnly() {
    if (!containerRef) return;
    var listEl = containerRef.querySelector('#case-logs-list');
    if (listEl) {
      listEl.innerHTML = renderLogsListMarkup(getFilteredLogs());
    }
    var clearBtn = containerRef.querySelector('[data-action="clear-log-search"]');
    if (clearBtn) {
      clearBtn.hidden = !state.searchQuery;
    }
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  window.App.Modules.caseLog = {
    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;
      state.logs = loadLogs();
      ensureDeleteDialog();
      renderContent();
    },

    init: function () {
      state.logs = loadLogs();
      var dialog = ensureDeleteDialog();

      if (!prefillBound) {
        prefillBound = true;
        window.addEventListener('app:prefill-case', function (e) {
          var detail = (e && e.detail) || {};
          var vehicleMap = {};
          ((window.App.Data && window.App.Data.vehicleFilters) || []).forEach(function (f) {
            if (f.id !== 'all') vehicleMap[f.id] = f.label;
          });
          var resolvedVehicle = detail.vehicle
            ? String(detail.vehicle).trim()
            : (vehicleMap[detail.vehicleFilter] || state.draft.vehicle || '');

          state.draft.vehicle = resolvedVehicle;
          state.draft.symptom = detail.symptom != null ? String(detail.symptom) : '';
          state.draft.cause = detail.cause != null ? String(detail.cause) : '';
          state.draft.parts = detail.parts != null ? String(detail.parts) : '';
          state.draft.notes = detail.notes != null ? String(detail.notes) : '';
          state.formOpen = true;
          setStatus('success', 'Đã tự động điền thông tin ca bệnh vào biểu mẫu. Kiểm tra lại rồi bấm "Lưu vào Nhật ký" nhé!');
          if (containerRef) {
            renderContent();
            window.setTimeout(function () {
              var formEl = containerRef.querySelector('#case-log-form');
              if (formEl && typeof formEl.scrollIntoView === 'function') {
                formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
              var firstTarget = !state.draft.vehicle
                ? containerRef.querySelector('#case-vehicle')
                : (!state.draft.cause ? containerRef.querySelector('#case-cause') : containerRef.querySelector('#case-parts'));
              if (firstTarget && typeof firstTarget.focus === 'function') {
                firstTarget.focus();
              }
            }, 80);
          }
        });
      }

      if (!containerRef || containerRef.dataset.caselogBound === '1') return;
      containerRef.dataset.caselogBound = '1';

      window.addEventListener('app:measurements-updated', function () {
        if (containerRef) {
          renderContent();
        }
      });

      containerRef.addEventListener('submit', function (e) {
        if (!e.target || e.target.id !== 'case-log-form') return;
        e.preventDefault();

        var form = e.target;
        var vehicle = (form.elements.vehicle ? form.elements.vehicle.value : '').trim();
        var symptom = (form.elements.symptom ? form.elements.symptom.value : '').trim();
        var cause = (form.elements.cause ? form.elements.cause.value : '').trim();
        var parts = (form.elements.parts ? form.elements.parts.value : '').trim();
        var notes = (form.elements.notes ? form.elements.notes.value : '').trim();
        var checkedSafety = Array.prototype.slice.call(form.querySelectorAll('input[name="deliveryCheck"]:checked'))
          .map(function (cb) { return '✓ ' + cb.value; });
        if (checkedSafety.length > 0) {
          notes = (notes ? notes + '\n' : '') + 'Bàn giao an toàn:\n' + checkedSafety.join('\n');
        }

        if (!vehicle || !symptom || !cause) {
          setStatus('error', 'Vui lòng điền đủ Dòng xe, Triệu chứng và Nguyên nhân thật.');
          renderContent();
          return;
        }

        var now = new Date().toISOString();
        var newRecord = {
          id: 'case_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
          vehicle: vehicle,
          symptom: symptom,
          cause: cause,
          parts: parts,
          notes: notes,
          createdAt: now,
          displayDate: formatDateTime(now)
        };

        state.logs.unshift(newRecord);
        saveLogs(state.logs);
        state.draft = { vehicle: '', symptom: '', cause: '', parts: '', notes: '' };
        setStatus('success', 'Đã lưu ca bệnh mới thành công!');
        renderContent();
      });

      containerRef.addEventListener('input', function (e) {
        if (!e.target) return;
        if (e.target.id === 'case-search-input') {
          state.searchQuery = e.target.value;
          updateLogsListOnly();
          return;
        }
        if (e.target.name && Object.prototype.hasOwnProperty.call(state.draft, e.target.name)) {
          state.draft[e.target.name] = e.target.value;
        }
      });

      containerRef.addEventListener('change', function (e) {
        if (e.target && e.target.id === 'case-import-input') {
          var file = e.target.files && e.target.files[0];
          if (file) {
            handleImportFile(file);
          }
          e.target.value = '';
        }
      });

      containerRef.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');

        if (action === 'toggle-case-form') {
          state.formOpen = !state.formOpen;
          renderContent();
          return;
        }

        if (action === 'export-json') {
          exportJson();
          return;
        }

        if (action === 'export-measurements-json') {
          var mApi = window.App.Modules && window.App.Modules.measurements;
          if (!mApi || typeof mApi.exportVerificationJson !== 'function') {
            setStatus('error', 'Không tìm thấy module số đo xác minh.');
            renderContent();
            return;
          }
          var result = mApi.exportVerificationJson();
          setStatus(result.ok ? 'success' : 'error', result.message);
          renderContent();
          return;
        }

        if (action === 'trigger-import-json') {
          var fileInput = containerRef.querySelector('#case-import-input');
          if (fileInput) fileInput.click();
          return;
        }

        if (action === 'copy-log-zalo') {
          var copyId = btn.getAttribute('data-log-id');
          var targetLog = state.logs.find(function (l) { return l.id === copyId; });
          if (targetLog) copyLogToClipboard(btn, targetLog);
          return;
        }

        if (action === 'request-delete-log') {
          pendingDeleteId = btn.getAttribute('data-log-id');
          if (pendingDeleteId && dialog && typeof dialog.showModal === 'function') {
            dialog.showModal();
          }
          return;
        }

        if (action === 'dismiss-status') {
          state.statusMessage = null;
          renderContent();
          return;
        }

        if (action === 'clear-log-search') {
          state.searchQuery = '';
          renderContent();
          var input = containerRef.querySelector('#case-search-input');
          if (input) input.focus();
        }
      });
    }
  };
})();
