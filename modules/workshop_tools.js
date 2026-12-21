(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var dialogEl = null;
  var boundGlobal = false;
  var copyTimer = null;
  var lastCopyAnnouncement = '';

  var state = {
    activeTab: 'balance', // 'balance' | 'vom'
    packCount: 4,
    cells: ['', '', '', ''],
    vomPackId: '48v',
    vomStateId: 'rest',
    vomValue: 51.2
  };

  function esc(str) {
    if (window.App.Utils && typeof window.App.Utils.escapeHtml === 'function') {
      return window.App.Utils.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function getToolData() {
    return (window.App.Data && window.App.Data.workshopTools) || {};
  }

  function renderConfBadge(item) {
    if (window.App.Utils && typeof window.App.Utils.renderConfidenceSummaryBadge === 'function') {
      return window.App.Utils.renderConfidenceSummaryBadge([item]);
    }
    return '';
  }

  function legacyCopy(text) {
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

  function copyTextWithFeedback(text, statusEl) {
    if (!text) return;
    function announce(ok) {
      if (!statusEl) return;
      clearTimeout(copyTimer);
      var msg = ok ? 'Đã sao chép — dán gửi Zalo ngay!' : 'Không thể tự sao chép trên trình duyệt này.';
      if (msg === lastCopyAnnouncement) msg += '\u00A0';
      lastCopyAnnouncement = msg;
      statusEl.textContent = '';
      requestAnimationFrame(function () {
        statusEl.textContent = msg;
      });
      copyTimer = setTimeout(function () {
        statusEl.textContent = '';
      }, 2800);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        announce(true);
      }).catch(function () {
        announce(legacyCopy(text));
      });
    } else {
      announce(legacyCopy(text));
    }
  }

  function analyzeBalance() {
    var cfg = getToolData().batteryBalance || {};
    var th = cfg.thresholds || { spreadOkMax: 0.3, spreadWarnMax: 0.6, lowCellV: 11.8, criticalCellV: 10.8, highCellV: 14.8 };
    var parsed = [];
    for (var i = 0; i < state.packCount; i++) {
      var raw = String(state.cells[i] == null ? '' : state.cells[i]).replace(',', '.').trim();
      var num = raw === '' ? NaN : parseFloat(raw);
      if (isFinite(num) && num >= 0 && num <= 25) {
        parsed.push({ idx: i, val: Math.round(num * 100) / 100 });
      }
    }
    if (parsed.length === 0) return null;

    var sum = 0;
    var minObj = parsed[0];
    var maxObj = parsed[0];
    parsed.forEach(function (p) {
      sum += p.val;
      if (p.val < minObj.val) minObj = p;
      if (p.val > maxObj.val) maxObj = p;
    });
    var spread = Math.round((maxObj.val - minObj.val) * 100) / 100;
    var total = Math.round(sum * 100) / 100;

    var severity = 'ok';
    var headline = 'Các bình đang tương đối đều nhau (ΔV = ' + spread.toFixed(2) + 'V)';
    var advice = 'Áp không tải khá cân bằng. Để chắc chắn không bị chai ẩn, nên đo thêm khi kéo ga có tải nặng (Bài 7).';

    if (maxObj.val > th.highCellV) {
      severity = 'warn';
      headline = 'Bình ' + (maxObj.idx + 1) + ' đọc cao bất thường (' + maxObj.val.toFixed(2) + 'V)';
      advice = 'Kiểm tra xem xe có đang cắm sạc không, hoặc kiểm tra lại thang đo VOM (phải là DC 20V) và pin bên trong đồng hồ VOM.';
    } else if (minObj.val <= th.criticalCellV) {
      severity = 'danger';
      headline = 'Bình ' + (minObj.idx + 1) + ' tụt rất sâu (' + minObj.val.toFixed(2) + 'V) — nghi chết ngăn / chai nặng';
      advice = 'Độ lệch ΔV = ' + spread.toFixed(2) + 'V. Kiểm tra kỹ cọc bình, cầu nối rồi đo có tải (Bài 7). Không thay trộn 1 bình mới tinh vào bộ bình đã quá cũ mà không báo khách.';
    } else if (spread > th.spreadWarnMax) {
      severity = 'danger';
      headline = 'Lệch áp lớn (ΔV = ' + spread.toFixed(2) + 'V) — Bình ' + (minObj.idx + 1) + ' yếu nhất (' + minObj.val.toFixed(2) + 'V)';
      advice = 'Bình ' + (minObj.idx + 1) + ' đang kéo tụt cả bộ và làm cục sạc khó ngắt đầy. Cần đo tải từng bình (Bài 7) và kiểm tra dây lấy 12V (Bài 13 nếu là xe đời cũ).';
    } else if (spread > th.spreadOkMax || minObj.val < th.lowCellV) {
      severity = 'warn';
      headline = 'Bắt đầu lệch áp nhẹ (ΔV = ' + spread.toFixed(2) + 'V) — theo dõi Bình ' + (minObj.idx + 1) + ' (' + minObj.val.toFixed(2) + 'V)';
      advice = 'Nên sạc cân bằng hoặc đo kiểm khi kéo ga có tải để xem Bình ' + (minObj.idx + 1) + ' có tụt nhanh hơn các bình còn lại không.';
    }

    return {
      countEntered: parsed.length,
      total: total,
      minObj: minObj,
      maxObj: maxObj,
      spread: spread,
      parsed: parsed,
      severity: severity,
      headline: headline,
      advice: advice
    };
  }

  function buildBalanceSummaryText(res) {
    if (!res) return '';
    var cellsLine = res.parsed.map(function (p) {
      return 'Bình ' + (p.idx + 1) + ': ' + p.val.toFixed(2) + 'V';
    }).join(' | ');
    return (
      '[Kiểm tra lệch áp ' + state.packCount + ' bình 12V (' + (state.packCount * 12) + 'V)]\n' +
      cellsLine + '\n' +
      'Tổng: ' + res.total.toFixed(2) + 'V • Cao nhất: ' + res.maxObj.val.toFixed(2) + 'V • Thấp nhất: ' + res.minObj.val.toFixed(2) + 'V (Bình ' + (res.minObj.idx + 1) + ') • Lệch ΔV: ' + res.spread.toFixed(2) + 'V\n' +
      'Nhận định tham khảo: ' + res.headline
    );
  }

  function renderBalanceTabHtml() {
    var cfg = getToolData().batteryBalance || {};
    var presets = cfg.presets || [];
    var res = analyzeBalance();

    var presetBtns = presets.map(function (p) {
      var active = state.packCount === p.count;
      return (
        '<button type="button" data-wt-preset="' + p.count + '" aria-pressed="' + (active ? 'true' : 'false') + '" ' +
        'class="min-h-[48px] px-3 rounded-xl font-bold text-sm border transition-colors ' +
        (active
          ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
          : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25 hover:border-sky-600') +
        '">' + esc(p.label) + '</button>'
      );
    }).join('');

    var inputsHtml = '';
    for (var i = 0; i < state.packCount; i++) {
      var isWeakest = res && res.parsed.length >= 2 && res.minObj.idx === i && res.severity !== 'ok';
      inputsHtml +=
        '<div class="p-2.5 rounded-xl border ' +
        (isWeakest
          ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/35'
          : 'border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120]') +
        '">' +
        '  <label for="wt-cell-' + i + '" class="block text-xs font-extrabold ' +
        (isWeakest ? 'text-amber-900 dark:text-amber-300' : 'text-slate-700 dark:text-slate-300') +
        ' mb-1">Bình ' + (i + 1) + (isWeakest ? ' (Thấp nhất)' : '') + '</label>' +
        '  <div class="relative">' +
        '    <input id="wt-cell-' + i + '" data-wt-cell="' + i + '" type="number" step="0.1" min="0" max="20" inputmode="decimal" ' +
        '      value="' + esc(state.cells[i]) + '" placeholder="vd: 12.6" ' +
        '      class="w-full min-h-[48px] pl-3 pr-8 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#111C33] text-slate-900 dark:text-white font-mono font-bold text-base focus:outline-none focus:ring-2 focus:ring-cyan-500">' +
        '    <span aria-hidden="true" class="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-600 dark:text-slate-400">V</span>' +
        '  </div>' +
        '</div>';
    }

    var resultHtml = '';
    if (!res) {
      resultHtml =
        '<div class="p-4 rounded-xl border border-dashed border-slate-300 dark:border-cyan-500/30 bg-slate-50 dark:bg-[#0B1120] text-sm text-slate-700 dark:text-slate-300 leading-relaxed">' +
        '  Nhập điện áp từng bình 12V bạn vừa đo (hoặc bấm <strong>Điền mẫu thử</strong>) để app tính ngay <strong>Tổng áp</strong>, <strong>Độ lệch ΔV</strong> và chỉ ra bình yếu nhất.' +
        '</div>';
    } else {
      var boxTone = res.severity === 'danger'
        ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100'
        : res.severity === 'warn'
        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
        : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100';

      var barsHtml = res.parsed.map(function (p) {
        var pct = Math.max(8, Math.min(100, Math.round(((p.val - 9) / 5.5) * 100)));
        var isWeak = res.parsed.length >= 2 && p.idx === res.minObj.idx && res.severity !== 'ok';
        var barColor = isWeak
          ? 'bg-red-600 dark:bg-red-500'
          : p.val < 11.8
          ? 'bg-amber-500'
          : 'bg-emerald-600 dark:bg-emerald-500';
        return (
          '<div class="flex items-center gap-2 text-xs font-mono">' +
          '  <span class="w-14 font-bold shrink-0">Bình ' + (p.idx + 1) + '</span>' +
          '  <div class="flex-1 h-3 rounded-full bg-slate-200 dark:bg-[#0B1120] overflow-hidden">' +
          '    <div class="h-full rounded-full ' + barColor + '" style="width:' + pct + '%"></div>' +
          '  </div>' +
          '  <span class="w-14 text-right font-extrabold shrink-0">' + p.val.toFixed(2) + 'V</span>' +
          '</div>'
        );
      }).join('');

      resultHtml =
        '<div id="wt-balance-result" class="rounded-2xl border-2 p-4 space-y-3 ' + boxTone + '">' +
        '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
        '    <p class="text-base font-extrabold leading-snug">' + esc(res.headline) + '</p>' +
        renderConfBadge(cfg) +
        '  </div>' +
        '  <div class="grid grid-cols-3 gap-2 text-center">' +
        '    <div class="p-2 rounded-xl bg-white/80 dark:bg-[#0B1120]/70 border border-slate-200/80 dark:border-white/10">' +
        '      <p class="text-[11px] font-bold text-slate-600 dark:text-slate-300">Tổng (' + res.countEntered + ' bình)</p>' +
        '      <p class="text-base font-mono font-extrabold text-slate-900 dark:text-white">' + res.total.toFixed(1) + 'V</p>' +
        '    </div>' +
        '    <div class="p-2 rounded-xl bg-white/80 dark:bg-[#0B1120]/70 border border-slate-200/80 dark:border-white/10">' +
        '      <p class="text-[11px] font-bold text-slate-600 dark:text-slate-300">Thấp nhất</p>' +
        '      <p class="text-base font-mono font-extrabold text-slate-900 dark:text-white">' + res.minObj.val.toFixed(2) + 'V</p>' +
        '    </div>' +
        '    <div class="p-2 rounded-xl bg-white/80 dark:bg-[#0B1120]/70 border border-slate-200/80 dark:border-white/10">' +
        '      <p class="text-[11px] font-bold text-slate-600 dark:text-slate-300">Độ lệch ΔV</p>' +
        '      <p class="text-base font-mono font-extrabold text-slate-900 dark:text-white">' + res.spread.toFixed(2) + 'V</p>' +
        '    </div>' +
        '  </div>' +
        '  <div class="space-y-1.5">' + barsHtml + '</div>' +
        '  <p class="text-sm leading-relaxed">' + esc(res.advice) + '</p>' +
        '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">' +
        '    <button type="button" data-wt-prefill-case="1" class="min-h-[48px] px-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-sm flex items-center justify-center gap-1.5">' +
        '      <i data-lucide="clipboard-plus" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Lưu kết quả sang Nhật ký</span>' +
        '    </button>' +
        '    <button type="button" data-wt-copy-balance="1" class="min-h-[48px] px-3.5 rounded-xl border border-slate-400 dark:border-cyan-400/50 bg-white hover:bg-slate-100 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-900 dark:text-white font-extrabold text-sm flex items-center justify-center gap-1.5">' +
        '      <i data-lucide="copy" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Copy gửi Zalo</span>' +
        '    </button>' +
        '  </div>' +
        '  <p id="wt-copy-status" role="status" aria-live="polite" class="text-xs font-bold text-sky-900 dark:text-cyan-200 min-h-[1rem]"></p>' +
        '</div>';
    }

    return (
      '<div class="space-y-3.5">' +
      '  <div role="alert" class="p-3.5 rounded-xl border-2 border-red-500 bg-red-50 dark:bg-red-950/45 text-red-950 dark:text-red-100 text-sm font-semibold leading-relaxed">' +
      esc(cfg.safetyWarning || '') +
      '  </div>' +
      '  <div class="grid grid-cols-3 gap-2">' + presetBtns + '</div>' +
      '  <div class="grid grid-cols-2 gap-2.5">' + inputsHtml + '</div>' +
      '  <div class="grid grid-cols-2 gap-2">' +
      '    <button type="button" data-wt-fill-sample="1" class="min-h-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 hover:bg-slate-100 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-800 dark:text-slate-100 font-bold text-sm">Điền mẫu thử</button>' +
      '    <button type="button" data-wt-clear-cells="1" class="min-h-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 hover:bg-slate-100 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-800 dark:text-slate-100 font-bold text-sm">Xóa trắng</button>' +
      '  </div>' +
      resultHtml +
      '</div>'
    );
  }

  function renderVomReaderTabHtml() {
    var cfg = getToolData().vomQuickReader || {};
    var packs = cfg.packs || [];
    var states = cfg.states || [];
    var pack = packs.find(function (p) { return p.id === state.vomPackId; }) || packs[0];
    if (!pack) return '';

    var v = isFinite(state.vomValue) ? state.vomValue : pack.defaultV;
    var verdict = '';
    var detail = '';
    var tone = 'ok';

    if (state.vomStateId === 'just_charged') {
      if (v > pack.justChargedMaxV + 3.0) {
        tone = 'danger';
        verdict = v.toFixed(1) + 'V — Quá áp sạc! Dừng kiểm tra cục sạc ngay';
        detail = 'Điện áp vượt ngưỡng sạc chuẩn (' + pack.justChargedMaxV + 'V). Nghi cục sạc lỗi quá áp hoặc chọn nhầm cục sạc hệ cao hơn (vd sạc 60V cắm cho xe 48V) dễ phồng bình.';
      } else if (v >= pack.restFullMaxV) {
        tone = 'ok';
        verdict = v.toFixed(1) + 'V — Vừa rút sạc đầy (áp mặt)';
        detail = 'Khi vừa rút sạc điện áp thường nhích cao (~' + pack.restFullMaxV + 'V–' + pack.justChargedMaxV + 'V). Để bình nghỉ vài giờ rồi đo lại và kiểm tra độ lệch từng bình.';
      } else if (v >= pack.restLowV) {
        tone = 'warn';
        verdict = v.toFixed(1) + 'V — Chưa sạc no hoặc sạc ngắt sớm';
        detail = 'Vừa rút sạc nhưng áp còn dưới mức đầy. Kiểm tra điện áp đầu ra cục sạc và đo từng bình 12V xem có bình lệch áp không.';
      } else {
        tone = 'danger';
        verdict = v.toFixed(1) + 'V — Sạc không vào hoặc bộ bình tụt sâu';
        detail = 'Kiểm tra cầu chì/giắc sạc, dây cầu nối giữa các bình và nguồn ra cục sạc (Nhánh D trong Tab Bắt bệnh).';
      }
    } else if (state.vomStateId === 'under_load') {
      if (v <= pack.cutoffV) {
        tone = 'danger';
        verdict = v.toFixed(1) + 'V — Tụt dưới ngưỡng cắt IC (~' + pack.cutoffV + 'V)!';
        detail = 'Xe sẽ tự ngắt điện đột ngột khi vặn ga. Rất điển hình của bình chai/yếu tải hoặc mô-ve dây nguồn tổng (xem Bài 7).';
      } else if (v <= pack.loadDropDangerV + 1.5) {
        tone = 'warn';
        verdict = v.toFixed(1) + 'V — Sụt áp mạnh khi kéo tải';
        detail = 'Áp kéo gần sát ngưỡng cắt IC (~' + pack.cutoffV + 'V). Nên đo từng bình 12V lúc đang kéo ga để tìm đúng bình bị tụt áp lẻ.';
      } else {
        tone = 'ok';
        verdict = v.toFixed(1) + 'V — Giữ áp tốt dưới tải';
        detail = 'Bộ bình vẫn giữ trên ngưỡng cắt IC khi có tải. Nếu xe vẫn yếu/ì, kiểm tra kẹt phanh cơ khí hoặc dây pha/IC.';
      }
    } else {
      // rest
      if (v <= pack.cutoffV) {
        tone = 'danger';
        verdict = v.toFixed(1) + 'V — Cạn sâu / dưới ngưỡng cắt (~' + pack.cutoffV + 'V)';
        detail = 'IC sẽ khóa không cho chạy. Cần đo từng bình lẻ để tìm bình chết ngăn hoặc kích sạc kiểm tra (nếu là Pin Lithium có thể BMS đang tự ngắt bảo vệ).';
      } else if (v < pack.restLowV) {
        tone = 'warn';
        verdict = v.toFixed(1) + 'V — Bình yếu, cần sạc & kiểm tra lệch áp';
        detail = 'Dưới mức trung bình (' + pack.restLowV + 'V). Sạc đầy rồi đo tải nặng để phân biệt hết điện bình thường hay chai bình.';
      } else if (v <= pack.restFullMaxV + 1.0) {
        tone = 'ok';
        verdict = v.toFixed(1) + 'V — Mức khỏe khi nghỉ (~' + pack.restFullMinV + 'V–' + pack.restFullMaxV + 'V)';
        detail = 'Lưu ý bẫy thợ mới: bình chai vẫn có thể báo ' + v.toFixed(1) + 'V khi đo không tải! Hãy chuyển sang chế độ "Đang kéo ga có tải" để kiểm tra thật (Bài 7).';
      } else {
        tone = 'warn';
        verdict = v.toFixed(1) + 'V — Cao hơn mức nghỉ thông thường';
        detail = 'Có thể xe vừa rút sạc chưa nghỉ đủ lâu, hoặc xe đang dùng hệ bình điện áp cao hơn (kiểm tra lại số bình 4 / 5 / 6 bình).';
      }
    }

    var specRow = ((window.App.Data && window.App.Data.wiringData && window.App.Data.wiringData.batteryChargerSpecs) || [])
      .find(function (r) { return r.id === pack.specId; });

    var toneClass = tone === 'danger'
      ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100'
      : tone === 'warn'
      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
      : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100';

    return (
      '<div class="space-y-3.5">' +
      '  <div role="alert" class="p-3.5 rounded-xl border-2 border-red-500 bg-red-50 dark:bg-red-950/45 text-red-950 dark:text-red-100 text-sm font-semibold leading-relaxed">' +
      esc(cfg.safetyWarning || '') +
      '  </div>' +
      '  <div class="grid grid-cols-3 gap-2">' +
      packs.map(function (p) {
        var active = p.id === pack.id;
        return (
          '<button type="button" data-wt-vom-pack="' + esc(p.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '" ' +
          'class="min-h-[48px] px-2.5 rounded-xl font-bold text-xs sm:text-sm border transition-colors ' +
          (active ? 'bg-sky-700 text-white border-sky-700' : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25') +
          '">' + esc(p.label) + '</button>'
        );
      }).join('') +
      '  </div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      states.map(function (st) {
        var active = st.id === state.vomStateId;
        return (
          '<button type="button" data-wt-vom-state="' + esc(st.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '" ' +
          'class="min-h-[48px] px-3 rounded-xl font-bold text-sm border transition-colors ' +
          (active ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25') +
          '">' + esc(st.label) + '</button>'
        );
      }).join('') +
      '  </div>' +
      '  <div class="p-3.5 rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] space-y-2.5">' +
      '    <div class="flex items-center justify-between gap-2">' +
      '      <label for="wt-vom-num" class="text-sm font-extrabold text-slate-900 dark:text-white">Số Volt đo được trên VOM:</label>' +
      '      <div class="flex items-center gap-1.5">' +
      '        <input id="wt-vom-num" type="number" step="0.1" min="0" max="100" inputmode="decimal" value="' + esc(v.toFixed(1)) + '" ' +
      '          class="w-24 min-h-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/35 bg-white dark:bg-[#111C33] text-slate-900 dark:text-cyan-200 font-mono font-extrabold text-lg text-center focus:outline-none focus:ring-2 focus:ring-cyan-500">' +
      '        <span class="text-base font-extrabold text-slate-700 dark:text-slate-300">V</span>' +
      '      </div>' +
      '    </div>' +
      '    <label for="wt-vom-range" class="sr-only">Kéo chọn số Volt đo được</label>' +
      '    <input id="wt-vom-range" type="range" min="' + pack.minSliderV + '" max="' + pack.maxSliderV + '" step="0.2" value="' + esc(Math.max(pack.minSliderV, Math.min(pack.maxSliderV, v))) + '" ' +
      '      class="w-full min-h-[48px] accent-sky-600 cursor-pointer">' +
      '    <div class="flex justify-between text-xs font-mono font-bold text-slate-600 dark:text-slate-400">' +
      '      <span>' + pack.minSliderV + 'V</span>' +
      '      <span>Cắt IC ~' + pack.cutoffV + 'V</span>' +
      '      <span>Nghỉ đầy ~' + pack.restFullMinV + '–' + pack.restFullMaxV + 'V</span>' +
      '      <span>' + pack.maxSliderV + 'V</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="rounded-2xl border-2 p-4 space-y-2.5 ' + toneClass + '">' +
      '    <div class="flex items-start justify-between gap-2 flex-wrap">' +
      '      <p class="text-base font-extrabold leading-snug">' + esc(verdict) + '</p>' +
      renderConfBadge(cfg) +
      '    </div>' +
      '    <p class="text-sm leading-relaxed">' + esc(detail) + '</p>' +
      (specRow
        ? '<p class="text-xs sm:text-sm opacity-90 border-t border-slate-300/70 dark:border-white/15 pt-2"><strong>Bảng đối chiếu (' + esc(specRow.type) + '):</strong> ' + esc(specRow.fullVoltage) + ' • Ngắt thấp: ' + esc(specRow.cutoffVoltage) + '</p>'
        : '') +
      '    <button type="button" data-wt-open-lesson7="1" class="min-h-[48px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm">Mở Bài 7: Cách đo tải ắc quy chuẩn</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderDialogBody() {
    if (!dialogEl) return;
    var tabs = dialogEl.querySelectorAll('[data-wt-tab]');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute('data-wt-tab') === state.activeTab;
      tabs[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      tabs[i].className =
        'min-h-[48px] px-3 rounded-xl font-extrabold text-sm transition-colors ' +
        (active
          ? 'bg-sky-700 text-white shadow-sm'
          : 'text-slate-800 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-[#182744]');
    }
    var body = dialogEl.querySelector('#ev-wt-body');
    if (body) {
      body.innerHTML = state.activeTab === 'balance' ? renderBalanceTabHtml() : renderVomReaderTabHtml();
      refreshIcons();
    }
  }

  function updateBalanceResultOnly() {
    if (!dialogEl || state.activeTab !== 'balance') return;
    renderDialogBody();
  }

  function ensureDialog() {
    if (dialogEl) return dialogEl;
    dialogEl = document.createElement('dialog');
    dialogEl.id = 'ev-workshop-tools-dialog';
    dialogEl.setAttribute('closedby', 'any');
    dialogEl.setAttribute('aria-labelledby', 'ev-wt-title');
    dialogEl.className =
      'w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] rounded-2xl p-0 border border-slate-300 dark:border-cyan-500/35 ' +
      'bg-white dark:bg-[#111C33] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden m-auto';

    dialogEl.innerHTML =
      '<div class="flex flex-col max-h-[90vh]">' +
      '  <div class="px-4 py-3.5 border-b border-slate-200 dark:border-cyan-500/20 flex items-center justify-between gap-2">' +
      '    <h2 id="ev-wt-title" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">' +
      '      <i data-lucide="calculator" aria-hidden="true" class="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0"></i>' +
      '      <span>Công cụ đo nhanh tại xưởng</span>' +
      '    </h2>' +
      '    <button type="button" data-wt-close="1" aria-label="Đóng công cụ xưởng" ' +
      '      class="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#182744] text-slate-800 dark:text-slate-100 font-bold text-sm">Đóng</button>' +
      '  </div>' +
      '  <div class="px-4 pt-3 pb-2 border-b border-slate-200 dark:border-cyan-500/20 bg-slate-50/80 dark:bg-[#0B1120]/50">' +
      '    <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-200/90 dark:bg-[#0B1120] border border-slate-300 dark:border-cyan-500/25">' +
      '      <button type="button" data-wt-tab="balance" aria-pressed="true" class="min-h-[48px] px-3 rounded-xl font-extrabold text-sm">Soi lệch áp bình</button>' +
      '      <button type="button" data-wt-tab="vom" aria-pressed="false" class="min-h-[48px] px-3 rounded-xl font-extrabold text-sm">Đọc nhanh số VOM</button>' +
      '    </div>' +
      '  </div>' +
      '  <div id="ev-wt-body" class="p-4 overflow-y-auto flex-1"></div>' +
      '</div>';

    document.body.appendChild(dialogEl);

    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialogEl);
    }

    dialogEl.addEventListener('click', function (event) {
      if (event.target.closest('[data-wt-close]')) {
        dialogEl.close();
        return;
      }
      var tabBtn = event.target.closest('[data-wt-tab]');
      if (tabBtn) {
        state.activeTab = tabBtn.getAttribute('data-wt-tab') === 'vom' ? 'vom' : 'balance';
        renderDialogBody();
        return;
      }
      var presetBtn = event.target.closest('[data-wt-preset]');
      if (presetBtn) {
        var cnt = parseInt(presetBtn.getAttribute('data-wt-preset'), 10) || 4;
        state.packCount = cnt;
        var nextCells = [];
        for (var i = 0; i < cnt; i++) nextCells.push(state.cells[i] || '');
        state.cells = nextCells;
        renderDialogBody();
        return;
      }
      if (event.target.closest('[data-wt-fill-sample]')) {
        var presets = (getToolData().batteryBalance && getToolData().batteryBalance.presets) || [];
        var match = presets.find(function (p) { return p.count === state.packCount; }) || presets[0];
        if (match && Array.isArray(match.sample)) {
          state.cells = match.sample.map(function (n) { return String(n); });
          renderDialogBody();
        }
        return;
      }
      if (event.target.closest('[data-wt-clear-cells]')) {
        state.cells = new Array(state.packCount).fill('');
        renderDialogBody();
        return;
      }
      if (event.target.closest('[data-wt-copy-balance]')) {
        var res = analyzeBalance();
        copyTextWithFeedback(buildBalanceSummaryText(res), dialogEl.querySelector('#wt-copy-status'));
        return;
      }
      if (event.target.closest('[data-wt-prefill-case]')) {
        var r2 = analyzeBalance();
        if (r2) {
          dialogEl.close();
          window.dispatchEvent(new CustomEvent('app:prefill-case', {
            detail: {
              vehicle: 'Xe hệ ' + (state.packCount * 12) + 'V (' + state.packCount + ' bình 12V)',
              symptom: 'Kiểm tra bộ bình — lệch áp ΔV = ' + r2.spread.toFixed(2) + 'V',
              cause: r2.headline,
              parts: '',
              notes: buildBalanceSummaryText(r2)
            }
          }));
        }
        return;
      }
      var packBtn = event.target.closest('[data-wt-vom-pack]');
      if (packBtn) {
        var pid = packBtn.getAttribute('data-wt-vom-pack');
        var packs = (getToolData().vomQuickReader && getToolData().vomQuickReader.packs) || [];
        var found = packs.find(function (p) { return p.id === pid; });
        if (found) {
          state.vomPackId = found.id;
          state.vomValue = found.defaultV;
          renderDialogBody();
        }
        return;
      }
      var stBtn = event.target.closest('[data-wt-vom-state]');
      if (stBtn) {
        state.vomStateId = stBtn.getAttribute('data-wt-vom-state') || 'rest';
        renderDialogBody();
        return;
      }
      if (event.target.closest('[data-wt-open-lesson7]')) {
        dialogEl.close();
        window.dispatchEvent(new CustomEvent('app:navigate', { detail: { tab: 'learn', subtab: 'lessons' } }));
        window.dispatchEvent(new CustomEvent('app:quick-jump', { detail: { kind: 'lesson', id: 'lesson_07_load_test_lithium' } }));
      }
    });

    dialogEl.addEventListener('input', function (event) {
      var target = event.target;
      if (target && target.hasAttribute('data-wt-cell')) {
        var idx = parseInt(target.getAttribute('data-wt-cell'), 10);
        if (!isNaN(idx) && idx >= 0 && idx < state.packCount) {
          state.cells[idx] = target.value;
          // Preserve focus & cursor while updating live summary below
          var activeId = target.id;
          var pos = target.selectionStart;
          updateBalanceResultOnly();
          var restored = dialogEl.querySelector('#' + activeId);
          if (restored) {
            restored.focus();
            try { if (pos != null) restored.setSelectionRange(pos, pos); } catch (e) {}
          }
        }
        return;
      }
      if (target && (target.id === 'wt-vom-num' || target.id === 'wt-vom-range')) {
        var num = parseFloat(String(target.value || '').replace(',', '.'));
        if (isFinite(num) && num >= 0 && num <= 100) {
          state.vomValue = num;
          var focusId = target.id;
          renderDialogBody();
          var el = dialogEl.querySelector('#' + focusId);
          if (el) el.focus();
        }
      }
    });

    return dialogEl;
  }

  function openModal(tabName) {
    var d = ensureDialog();
    if (tabName === 'vom' || tabName === 'balance') {
      state.activeTab = tabName;
    }
    renderDialogBody();
    if (!d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
  }

  window.App.Modules.workshopTools = {
    render: function () {},

    init: function () {
      if (boundGlobal) return;
      boundGlobal = true;

      window.addEventListener('app:open-workshop-tools', function (event) {
        var tab = event && event.detail && event.detail.tab;
        openModal(tab);
      });

      document.addEventListener('click', function (event) {
        var trigger = event.target.closest('[data-action="open-workshop-tools"]');
        if (!trigger) return;
        openModal(trigger.getAttribute('data-wt-open-tab') || 'balance');
      });
    },

    open: openModal
  };
})();
