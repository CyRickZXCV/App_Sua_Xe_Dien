(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var containerRef = null;
  var state = {
    mode: 'tree', // 'tree' | 'issues'
    vehicleFilter: 'all',
    searchQuery: '',
    // Decision tree state
    activeBranchId: null,
    currentNodeId: null,
    history: [], // [{ nodeId, title, answerLabel }]
    // Issue detail state
    activeIssueId: null,
    // Safety gate state per targetKey ('branch:no_power' or 'issue:issue_01_no_power')
    safetyChecks: {}, // { [key]: { cb_off: bool, vom_dc: bool } }
    safetyUnlocked: {} // { [key]: true }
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

  function getVehicleLabelMap() {
    var filters = (window.App.Data && window.App.Data.vehicleFilters) || [];
    var map = {};
    filters.forEach(function (f) {
      map[f.id] = f.label;
    });
    return map;
  }

  function getSafetyState(gateKey) {
    if (!state.safetyChecks[gateKey]) {
      state.safetyChecks[gateKey] = {};
    }
    return state.safetyChecks[gateKey];
  }

  function isGateReady(gateKey) {
    var cfg = window.App.Data && window.App.Data.safetyGateChecklist;
    var items = (cfg && cfg.items) || [];
    var checkedMap = getSafetyState(gateKey);
    return items.length > 0 && items.every(function (item) {
      return Boolean(checkedMap[item.id]);
    });
  }

  function renderSafetyGate(gateKey, targetTitle) {
    var cfg = (window.App.Data && window.App.Data.safetyGateChecklist) || {
      title: 'KHÓA AN TOÀN BẮT BUỘC',
      subtitle: 'Tích đủ các mục xác nhận an toàn trước khi đo:',
      items: [],
      unlockButtonLabel: 'Mở khóa hướng dẫn đo'
    };
    var checkedMap = getSafetyState(gateKey);
    var ready = isGateReady(gateKey);

    var itemsHtml = (cfg.items || [])
      .map(function (item) {
        var inputId = 'sg-' + gateKey.replace(/[^a-zA-Z0-9_-]/g, '_') + '-' + item.id;
        var isChecked = Boolean(checkedMap[item.id]);
        return (
          '<label for="' + esc(inputId) + '" ' +
          'class="min-h-[52px] flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-colors ' +
          (isChecked
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100'
            : 'border-red-300 dark:border-red-700/80 bg-white dark:bg-vscode-bg text-slate-900 dark:text-slate-100 hover:bg-red-50/70 dark:hover:bg-red-950/30') +
          '">' +
          '  <input id="' + esc(inputId) + '" type="checkbox" data-action="safety-checkbox" ' +
          '    data-gate-key="' + esc(gateKey) + '" data-item-id="' + esc(item.id) + '" ' +
          (isChecked ? 'checked ' : '') +
          '    class="mt-0.5 w-6 h-6 shrink-0 rounded accent-emerald-600 cursor-pointer">' +
          '  <span class="text-sm sm:text-base font-semibold leading-snug select-none">' + esc(item.text) + '</span>' +
          '</label>'
        );
      })
      .join('');

    return (
      '<section role="alert" aria-labelledby="safety-gate-heading" ' +
      'class="rounded-2xl border-2 border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-950/40 p-4 sm:p-5 space-y-4 shadow-sm">' +
      '  <div class="flex items-start gap-3">' +
      '    <div class="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 font-extrabold text-lg" aria-hidden="true">⚠</div>' +
      '    <div>' +
      '      <p class="text-xs font-extrabold uppercase tracking-wider text-red-700 dark:text-red-300">' + esc(cfg.title) + '</p>' +
      '      <h3 id="safety-gate-heading" class="text-base sm:text-lg font-extrabold text-red-950 dark:text-red-100 mt-0.5">' + esc(targetTitle) + '</h3>' +
      '      <p class="text-xs sm:text-sm text-red-900 dark:text-red-200 mt-1">' + esc(cfg.subtitle) + '</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="space-y-2.5">' + itemsHtml + '</div>' +
      '  <button type="button" data-action="unlock-safety-gate" data-gate-key="' + esc(gateKey) + '" ' +
      (ready ? '' : 'disabled ') +
      '    class="w-full min-h-[52px] px-4 rounded-xl font-extrabold text-base transition-colors ' +
      (ready
        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer'
        : 'bg-slate-300 dark:bg-vscode-elevated text-slate-500 dark:text-slate-400 cursor-not-allowed') +
      '">' +
      (ready ? '✓ ' + esc(cfg.unlockButtonLabel) : '🔒 Hãy tích đủ 2 mục an toàn ở trên để mở khóa') +
      '  </button>' +
      '</section>'
    );
  }

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function bindSafeImages() {
    if (window.App.Utils && typeof window.App.Utils.bindSafeImages === 'function') {
      window.App.Utils.bindSafeImages(containerRef);
    }
  }

  function renderHeroBanner() {
    var branchCount = ((window.App.Data && window.App.Data.decisionTree && window.App.Data.decisionTree.branches) || []).length;
    var issueCount = ((window.App.Data && window.App.Data.commonIssues) || []).length;
    var lessonCount = ((window.App.Data && window.App.Data.lessons) || []).length;

    return (
      '<section data-img-card="1" aria-label="Tổng quan nhanh EV Cockpit" ' +
      'class="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-cyan-500/25 bg-[#0B1120] text-white shadow-lg">' +
      '  <img data-safe-img="1" src="assets/hero_ebike.jpg" data-fallback-src="assets/hero_ebike.png" data-zoom-btn="[data-hero-zoom]" ' +
      '    data-lightbox-src="assets/hero_ebike.jpg" data-lightbox-caption="Mô hình 3D tổng thể xe điện — EV Cockpit V2.5" ' +
      '    alt="Minh họa 3D xe điện tại xưởng sửa chữa" ' +
      '    class="absolute inset-0 w-full h-full object-cover object-center opacity-55 dark:opacity-50 cursor-zoom-in transition-transform duration-500 hover:scale-[1.02]">' +
      '  <div class="absolute inset-0 bg-gradient-to-r from-[#0B1120]/95 via-[#0B1120]/80 to-[#0B1120]/45 pointer-events-none" aria-hidden="true"></div>' +
      '  <div class="relative z-10 p-5 sm:p-6 space-y-4">' +
      '    <div class="flex items-start justify-between gap-3 flex-wrap">' +
      '      <div class="space-y-1.5 max-w-xl">' +
      '        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-400/35 backdrop-blur-sm">' +
      '          <i data-lucide="cpu" aria-hidden="true" class="w-3.5 h-3.5"></i><span>EV Cockpit • V2.5</span>' +
      '        </span>' +
      '        <h2 class="text-xl sm:text-2xl font-extrabold leading-tight text-white">Bắt bệnh chuẩn VOM — Sửa xe an toàn</h2>' +
      '        <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">Chọn đúng nhánh hỏi đáp loại trừ, tra nhanh bệnh phổ biến hoặc chụp ảnh bó dây / VOM gửi Trợ lý AI soi ngay tại bàn sửa.</p>' +
      '      </div>' +
      '      <button type="button" data-hero-zoom hidden data-lightbox-src="assets/hero_ebike.jpg" data-lightbox-caption="Mô hình 3D tổng thể xe điện — EV Cockpit V2.5" ' +
      '        class="min-h-[48px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-md inline-flex items-center gap-1.5 shrink-0 transition-colors">' +
      '        <i data-lucide="maximize-2" aria-hidden="true" class="w-4 h-4"></i><span>Xem ảnh 3D</span>' +
      '      </button>' +
      '    </div>' +
      '    <div class="grid grid-cols-3 gap-2.5">' +
      '      <div class="rounded-2xl bg-[#111C33]/80 backdrop-blur-md border border-cyan-500/25 p-3 text-center">' +
      '        <p class="text-xl sm:text-2xl font-extrabold font-mono text-cyan-400">' + branchCount + '</p>' +
      '        <p class="text-[11px] sm:text-xs font-semibold text-slate-300 mt-0.5">Nhánh bắt bệnh</p>' +
      '      </div>' +
      '      <div class="rounded-2xl bg-[#111C33]/80 backdrop-blur-md border border-emerald-500/25 p-3 text-center">' +
      '        <p class="text-xl sm:text-2xl font-extrabold font-mono text-emerald-400">' + issueCount + '</p>' +
      '        <p class="text-[11px] sm:text-xs font-semibold text-slate-300 mt-0.5">Ca bệnh mẫu</p>' +
      '      </div>' +
      '      <div class="rounded-2xl bg-[#111C33]/80 backdrop-blur-md border border-sky-500/25 p-3 text-center">' +
      '        <p class="text-xl sm:text-2xl font-extrabold font-mono text-sky-400">' + lessonCount + '</p>' +
      '        <p class="text-[11px] sm:text-xs font-semibold text-slate-300 mt-0.5">Bài thực chiến</p>' +
      '      </div>' +
      '    </div>' +
      '    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
      '      <button type="button" data-action="hero-open-ai" ' +
      '        class="min-h-[48px] px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-cyan-500/20 transition-all">' +
      '        <i data-lucide="sparkles" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Mở AI Soi Ảnh &amp; VOM</span>' +
      '      </button>' +
      '      <button type="button" data-action="hero-go-learn" ' +
      '        class="min-h-[48px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-emerald-400/40 text-emerald-200 font-bold text-sm backdrop-blur-md flex items-center justify-center gap-2 transition-colors">' +
      '        <i data-lucide="graduation-cap" aria-hidden="true" class="w-4 h-4 shrink-0"></i><span>Vào học lộ trình ' + lessonCount + ' bài</span>' +
      '      </button>' +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderFilterAndModeBar() {
    var filters = (window.App.Data && window.App.Data.vehicleFilters) || [];
    var issuesCount = ((window.App.Data && window.App.Data.commonIssues) || []).length;

    var filterButtonsHtml = filters
      .map(function (f) {
        var active = state.vehicleFilter === f.id;
        return (
          '<button type="button" data-action="select-vehicle-filter" data-filter-id="' + esc(f.id) + '" ' +
          'aria-pressed="' + (active ? 'true' : 'false') + '" ' +
          'class="min-h-[48px] px-3.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap ' +
          (active
            ? 'bg-sky-600 dark:bg-gradient-to-r dark:from-cyan-600 dark:to-sky-600 text-white border-sky-600 dark:border-cyan-400/50 shadow-sm'
            : 'bg-white dark:bg-[#111C33]/90 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-cyan-500/20 hover:border-cyan-500/50 shadow-sm') +
          '">' +
          esc(f.label) +
          '</button>'
        );
      })
      .join('');

    var activeFilterObj = filters.find(function (f) {
      return f.id === state.vehicleFilter;
    });
    var hintBannerHtml =
      activeFilterObj && activeFilterObj.id !== 'all' && activeFilterObj.voltageHint
        ? '<p class="text-xs sm:text-sm text-sky-900 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 rounded-xl px-3 py-2.5">' +
          '<strong class="font-bold">' + esc(activeFilterObj.label) + ':</strong> ' + esc(activeFilterObj.voltageHint) +
          '</p>'
        : '';

    return (
      '<div class="space-y-3">' +
      '  <div>' +
      '    <p class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-vscode-muted mb-1.5">Lọc theo dòng xe</p>' +
      '    <div class="flex flex-wrap gap-2">' + filterButtonsHtml + '</div>' +
      '  </div>' +
      hintBannerHtml +
      '  <div class="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-[#111C33]/90 dark:backdrop-blur-md border border-slate-200/80 dark:border-cyan-500/20 shadow-sm">' +
      '    <button type="button" data-action="switch-diag-mode" data-mode="tree" ' +
      '      aria-pressed="' + (state.mode === 'tree' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl text-sm font-extrabold transition-colors ' +
      (state.mode === 'tree'
        ? 'bg-white dark:bg-gradient-to-r dark:from-cyan-600 dark:to-sky-600 text-sky-700 dark:text-white shadow-sm'
        : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-[#182744]') +
      '">Cây hỏi đáp (Loại trừ)</button>' +
      '    <button type="button" data-action="switch-diag-mode" data-mode="issues" ' +
      '      aria-pressed="' + (state.mode === 'issues' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl text-sm font-extrabold transition-colors ' +
      (state.mode === 'issues'
        ? 'bg-white dark:bg-gradient-to-r dark:from-cyan-600 dark:to-sky-600 text-sky-700 dark:text-white shadow-sm'
        : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-[#182744]') +
      '">' + issuesCount + ' Ca bệnh phổ biến</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderDecisionTreeView() {
    var treeData = window.App.Data && window.App.Data.decisionTree;
    var branches = (treeData && treeData.branches) || [];
    if (branches.length === 0) {
      return '<div class="p-4 rounded-xl border border-red-300 bg-red-50 text-red-800">Không tìm thấy dữ liệu cây hỏi đáp (data/decision_tree.js).</div>';
    }

    // If no branch selected -> show branch chooser
    if (!state.activeBranchId) {
      var cardsHtml = branches
        .map(function (b) {
          return (
            '<button type="button" data-action="start-branch" data-branch-id="' + esc(b.id) + '" ' +
            'class="w-full h-full min-h-[76px] text-left p-4 rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 ' +
            'bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md hover:border-cyan-500 dark:hover:border-cyan-400/60 transition-all shadow-sm flex flex-col justify-between gap-2">' +
            '  <div class="space-y-2">' +
            '    <div class="flex items-center justify-between gap-2 flex-wrap">' +
            '      <span class="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/30">' + esc(b.code) + '</span>' +
            (b.requiresSafetyGate
              ? '<span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300 border border-red-300 dark:border-red-800">⚠ Khóa an toàn VOM</span>'
              : '<span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">Kiểm tra ngoài trước</span>') +
            '    </div>' +
            '    <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">' + esc(b.title) + '</h2>' +
            '    <p class="text-sm text-slate-600 dark:text-slate-300">' + esc(b.shortDesc) + '</p>' +
            '  </div>' +
            '  <p class="text-xs font-bold text-sky-700 dark:text-cyan-400 pt-1">Bấm để bắt đầu hỏi đáp từng bước →</p>' +
            '</button>'
          );
        })
        .join('');

      return (
        '<div class="space-y-4">' +
        '  <div class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm">' +
        '    <h2 class="text-base font-extrabold text-slate-900 dark:text-white">Chọn tình trạng xe đang gặp phải (' + branches.length + ' nhánh)</h2>' +
        '    <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">Trả lời lần lượt [Có] / [Không] theo từng bước đo để loại trừ chính xác nguyên nhân, tránh thay nhầm linh kiện.</p>' +
        '  </div>' +
        '  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' + cardsHtml + '</div>' +
        '</div>'
      );
    }

    var branch = branches.find(function (b) {
      return b.id === state.activeBranchId;
    });
    if (!branch) {
      state.activeBranchId = null;
      return renderDecisionTreeView();
    }

    var gateKey = 'branch:' + branch.id;
    var topNav =
      '<div class="flex items-center justify-between gap-2 flex-wrap">' +
      '  <button type="button" data-action="exit-branch" class="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-surface hover:bg-slate-100 dark:hover:bg-vscode-elevated font-semibold text-sm text-slate-800 dark:text-slate-100">← Chọn nhánh khác</button>' +
      '  <span class="text-xs font-bold px-3 py-1.5 rounded-lg bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-300 border border-sky-300 dark:border-sky-700">' + esc(branch.code) + '</span>' +
      '</div>';

    // Safety Gate check before starting high-voltage branch
    if (branch.requiresSafetyGate && !state.safetyUnlocked[gateKey]) {
      return (
        '<div class="space-y-4">' +
        topNav +
        renderSafetyGate(gateKey, branch.title) +
        '</div>'
      );
    }

    var nodeId = state.currentNodeId || branch.startNodeId;
    var node = branch.nodes && branch.nodes[nodeId];
    if (!node) {
      return topNav + '<p class="p-4 text-red-600">Lỗi nút cây quyết định.</p>';
    }

    var historyTrailHtml =
      state.history.length > 0
        ? '<details class="rounded-xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface p-3">' +
          '  <summary class="min-h-[40px] flex items-center text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 cursor-pointer">Các bước đã kiểm tra (' + state.history.length + ')</summary>' +
          '  <ol class="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-vscode-border pt-2">' +
          state.history
            .map(function (h, idx) {
              return (
                '<li class="flex items-start justify-between gap-2">' +
                '  <span><strong>' + (idx + 1) + '.</strong> ' + esc(h.title) + '</span>' +
                '  <span class="font-bold px-2 py-0.5 rounded shrink-0 ' +
                (h.answer === 'yes'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300') +
                '">' + esc(h.answerLabel) + '</span>' +
                '</li>'
              );
            })
            .join('') +
          '  </ol>' +
          '</details>'
        : '';

    // RESULT NODE (Conclusion)
    if (node.type === 'result') {
      var actionsHtml = (node.actions || [])
        .map(function (act) {
          return '<li class="leading-relaxed">' + esc(act) + '</li>';
        })
        .join('');

      return (
        '<div class="space-y-4">' +
        topNav +
        '  <article class="rounded-2xl border-2 border-emerald-500 dark:border-emerald-600 bg-white dark:bg-vscode-surface p-4 sm:p-5 space-y-4 shadow-sm">' +
        '    <div class="flex items-start gap-3">' +
        '      <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg shrink-0" aria-hidden="true">✓</div>' +
        '      <div>' +
        '        <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Chốt nguyên nhân</p>' +
        '        <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">' + esc(node.diagnosis) + '</h2>' +
        '      </div>' +
        '    </div>' +
        '    <p class="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-vscode-bg p-3.5 rounded-xl border border-slate-200 dark:border-vscode-border">' + esc(node.summary) + '</p>' +
        '    <div class="space-y-2">' +
        '      <h3 class="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">Hướng xử lý tiếp theo</h3>' +
        '      <ol class="list-decimal pl-5 space-y-2 text-sm text-slate-800 dark:text-slate-200">' + actionsHtml + '</ol>' +
        '    </div>' +
        (node.safetyNote
          ? '<div role="alert" class="p-3.5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs sm:text-sm text-red-900 dark:text-red-200">' +
            '  <strong class="font-bold">⚠ Lưu ý an toàn: </strong>' + esc(node.safetyNote) +
            '</div>'
          : '') +
        '    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">' +
        '      <button type="button" data-action="prefill-case-log" data-symptom="' + esc(branch.title) + '" data-cause="' + esc(node.diagnosis) + '" ' +
        '        class="min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm">Ghi ca này vào Nhật ký</button>' +
        '      <button type="button" data-action="restart-branch" ' +
        '        class="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-vscode-border bg-slate-100 dark:bg-vscode-elevated hover:bg-slate-200 dark:hover:bg-[#38383d] text-slate-800 dark:text-slate-100 font-bold text-sm">Đo lại nhánh này</button>' +
        '    </div>' +
        '  </article>' +
        (state.history.length > 0
          ? '<button type="button" data-action="tree-back" class="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-surface hover:bg-slate-100 dark:hover:bg-vscode-elevated font-semibold text-sm text-slate-800 dark:text-slate-200">← Quay lại câu hỏi trước</button>'
          : '') +
        historyTrailHtml +
        '</div>'
      );
    }

    // QUESTION NODE
    return (
      '<div class="space-y-4">' +
      topNav +
      '  <article class="rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface p-4 sm:p-5 space-y-4 shadow-sm">' +
      '    <div class="flex items-center justify-between gap-2 flex-wrap">' +
      '      <span class="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">' + esc(node.stepLabel) + '</span>' +
      '      <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold border bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700">' + esc(node.vomRange) + '</span>' +
      '    </div>' +
      '    <div>' +
      '      <h2 class="text-base font-bold text-slate-700 dark:text-slate-300">' + esc(node.title) + '</h2>' +
      '      <p class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 leading-snug">' + esc(node.question) + '</p>' +
      '    </div>' +
      '    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">' +
      '      <div class="p-3 rounded-xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200">' +
      '        <span class="font-extrabold uppercase text-[11px] block text-emerald-700 dark:text-emerald-400">✓ Thông số chuẩn</span>' +
      '        <span>' + esc(node.normalSpec) + '</span>' +
      '      </div>' +
      '      <div class="p-3 rounded-xl border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200">' +
      '        <span class="font-extrabold uppercase text-[11px] block text-red-700 dark:text-red-400">✕ Thông số lỗi</span>' +
      '        <span>' + esc(node.faultSpec) + '</span>' +
      '      </div>' +
      '    </div>' +
      (node.hint
        ? '<p class="text-xs sm:text-sm text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/70 rounded-xl p-3">' +
          '  <strong class="font-bold">Mẹo thợ mới:</strong> ' + esc(node.hint) +
          '</p>'
        : '') +
      '    <div class="grid grid-cols-2 gap-3 pt-1">' +
      '      <button type="button" data-action="tree-answer" data-answer="yes" ' +
      '        class="min-h-[56px] px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg shadow-sm transition-colors">✓ CÓ</button>' +
      '      <button type="button" data-action="tree-answer" data-answer="no" ' +
      '        class="min-h-[56px] px-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-lg shadow-sm transition-colors">✕ KHÔNG</button>' +
      '    </div>' +
      (state.history.length > 0
        ? '<button type="button" data-action="tree-back" class="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-vscode-border bg-slate-50 dark:bg-vscode-elevated hover:bg-slate-100 dark:hover:bg-[#38383d] font-semibold text-sm text-slate-800 dark:text-slate-200">← Quay lại bước trước</button>'
        : '') +
      '  </article>' +
      historyTrailHtml +
      '</div>'
    );
  }

  function getFilteredIssues() {
    var issues = (window.App.Data && window.App.Data.commonIssues) || [];
    var q = normalizeText(state.searchQuery).trim();

    return issues.filter(function (issue) {
      if (state.vehicleFilter !== 'all') {
        if (!Array.isArray(issue.vehicles) || issue.vehicles.indexOf(state.vehicleFilter) === -1) {
          return false;
        }
      }
      if (!q) return true;
      var hay = normalizeText(
        [
          issue.number,
          issue.title,
          issue.shortSymptom,
          (issue.keywords || []).join(' '),
          (issue.quickCauses || []).join(' ')
        ].join(' ')
      );
      return hay.indexOf(q) !== -1;
    });
  }

  function renderIssuesListMarkup(filteredIssues) {
    var vehicleLabels = getVehicleLabelMap();
    if (filteredIssues.length === 0) {
      return (
        '<div class="p-6 text-center rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface">' +
        '  <p class="font-semibold text-slate-700 dark:text-slate-200">Không tìm thấy ca bệnh khớp từ khóa.</p>' +
        '  <button type="button" data-action="clear-issue-search" class="mt-3 min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm">Xóa tìm kiếm</button>' +
        '</div>'
      );
    }

    return (
      '<ul class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
      filteredIssues
        .map(function (issue) {
          var vBadges = (issue.vehicles || [])
            .map(function (vid) {
              return (
                '<span class="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#182744] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-cyan-500/20">' +
                esc(vehicleLabels[vid] || vid) +
                '</span>'
              );
            })
            .join('');

          return (
            '<li class="h-full">' +
            '  <button type="button" data-action="open-issue" data-issue-id="' + esc(issue.id) + '" ' +
            '    class="w-full h-full min-h-[64px] text-left rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 ' +
            '    bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md hover:border-cyan-500 dark:hover:border-cyan-400/60 p-4 shadow-sm transition-all">' +
            '    <div class="flex items-start justify-between gap-3">' +
            '      <div class="flex items-start gap-3 min-w-0">' +
            '        <span class="w-9 h-9 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 ' +
            (issue.requiresSafetyGate
              ? 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 border border-red-300 dark:border-red-800'
              : 'bg-sky-100 text-sky-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/30') +
            '">#' + esc(issue.number) + '</span>' +
            '        <div class="min-w-0 space-y-1">' +
            '          <div class="flex flex-wrap items-center gap-1.5">' +
            '            <h3 class="font-bold text-base text-slate-900 dark:text-white leading-snug">' + esc(issue.title) + '</h3>' +
            (issue.requiresSafetyGate
              ? '<span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300 border border-red-300 dark:border-red-800">⚠ Khóa an toàn</span>'
              : '') +
            '          </div>' +
            '          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">' + esc(issue.shortSymptom) + '</p>' +
            '          <div class="flex flex-wrap gap-1 pt-1">' + vBadges + '</div>' +
            '        </div>' +
            '      </div>' +
            '      <span class="text-slate-400 dark:text-cyan-400/70 font-bold text-lg shrink-0 mt-1" aria-hidden="true">›</span>' +
            '    </div>' +
            '  </button>' +
            '</li>'
          );
        })
        .join('') +
      '</ul>'
    );
  }

  function renderIssueDetailView(issue) {
    var gateKey = 'issue:' + issue.id;
    var topNav =
      '<div class="flex items-center justify-between gap-2 flex-wrap">' +
      '  <button type="button" data-action="back-to-issues" class="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-surface hover:bg-slate-100 dark:hover:bg-vscode-elevated font-semibold text-sm text-slate-800 dark:text-slate-100">← Danh sách ca bệnh</button>' +
      '  <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-vscode-elevated text-slate-800 dark:text-slate-200">Ca bệnh #' + esc(issue.number) + '</span>' +
      '</div>';

    var headerCard =
      '<article class="rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface p-4 space-y-2 shadow-sm">' +
      '  <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">' + esc(issue.title) + '</h2>' +
      '  <p class="text-sm text-slate-700 dark:text-slate-300">' + esc(issue.shortSymptom) + '</p>' +
      (issue.decisionBranchId
        ? '<div class="pt-1">' +
          '  <button type="button" data-action="jump-to-branch" data-branch-id="' + esc(issue.decisionBranchId) + '" ' +
          '    class="w-full sm:w-auto min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm">' +
          '    Chạy Cây hỏi đáp từng bước cho bệnh này →' +
          '  </button>' +
          '</div>'
        : '') +
      '</article>';

    if (issue.requiresSafetyGate && !state.safetyUnlocked[gateKey]) {
      return (
        '<div class="space-y-4">' +
        topNav +
        headerCard +
        renderSafetyGate(gateKey, 'Bệnh #' + issue.number + ': ' + issue.title) +
        '</div>'
      );
    }

    var causesHtml = (issue.quickCauses || [])
      .map(function (c) {
        return '<li class="leading-relaxed">' + esc(c) + '</li>';
      })
      .join('');

    var checksHtml = (issue.vomChecks || [])
      .map(function (chk, idx) {
        return (
          '<li class="rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface p-4 space-y-3 shadow-sm">' +
          '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
          '    <h4 class="text-base font-bold text-slate-900 dark:text-slate-100">Bước ' + (idx + 1) + ': ' + esc(chk.stepTitle) + '</h4>' +
          '    <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold border bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700 shrink-0">' + esc(chk.vomRange) + '</span>' +
          '  </div>' +
          '  <p class="text-sm text-slate-700 dark:text-slate-300"><strong class="text-slate-900 dark:text-slate-100">Cách đặt que / kiểm tra:</strong> ' + esc(chk.probeSetup) + '</p>' +
          '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">' +
          '    <div class="p-3 rounded-xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200">' +
          '      <span class="font-extrabold uppercase text-[11px] block text-emerald-700 dark:text-emerald-400">✓ Thông số chuẩn</span>' +
          '      <span>' + esc(chk.normalSpec) + '</span>' +
          '    </div>' +
          '    <div class="p-3 rounded-xl border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200">' +
          '      <span class="font-extrabold uppercase text-[11px] block text-red-700 dark:text-red-400">✕ Thông số lỗi</span>' +
          '      <span>' + esc(chk.faultSpec) + '</span>' +
          '    </div>' +
          '  </div>' +
          '  <p class="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-vscode-bg p-3 rounded-xl border border-slate-200 dark:border-vscode-border">' +
          '    <strong class="text-sky-700 dark:text-sky-400">Xử lý:</strong> ' + esc(chk.action) +
          '  </p>' +
          '</li>'
        );
      })
      .join('');

    return (
      '<div class="space-y-4">' +
      topNav +
      headerCard +
      (issue.requiresSafetyGate
        ? '<div class="px-3.5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-xs font-bold text-emerald-800 dark:text-emerald-300">✓ Đã xác nhận Khóa an toàn VOM cho ca bệnh này.</div>'
        : '') +
      '  <section class="rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface p-4 space-y-2 shadow-sm">' +
      '    <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-vscode-muted">Nguyên nhân thường gặp</h3>' +
      '    <ul class="list-disc pl-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">' + causesHtml + '</ul>' +
      '  </section>' +
      '  <section class="space-y-2.5">' +
      '    <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-vscode-muted">Checklist đo VOM từng bước</h3>' +
      '    <ol class="space-y-3">' + checksHtml + '</ol>' +
      '  </section>' +
      (issue.workshopTip
        ? '<div class="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-950 dark:text-amber-100">' +
          '  <p class="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">Kinh nghiệm tại xưởng</p>' +
          '  <p class="leading-relaxed">' + esc(issue.workshopTip) + '</p>' +
          '</div>'
        : '') +
      '  <button type="button" data-action="prefill-case-log" data-symptom="' + esc(issue.title + ' - ' + issue.shortSymptom) + '" data-cause="" ' +
      '    class="w-full min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm">Ghi ca bệnh này vào Nhật ký</button>' +
      '</div>'
    );
  }

  function renderIssuesModeView() {
    var allIssues = (window.App.Data && window.App.Data.commonIssues) || [];
    if (state.activeIssueId) {
      var found = allIssues.find(function (it) {
        return it.id === state.activeIssueId;
      });
      if (found) {
        return renderIssueDetailView(found);
      }
      state.activeIssueId = null;
    }

    var filtered = getFilteredIssues();
    return (
      '<div class="space-y-3">' +
      '  <search>' +
      '    <label for="issue-search-input" class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-vscode-muted mb-1.5">Tìm nhanh trong ' + allIssues.length + ' ca bệnh phổ biến</label>' +
      '    <div class="relative">' +
      '      <input id="issue-search-input" type="search" value="' + esc(state.searchQuery) + '" ' +
      '        placeholder="Nhập triệu chứng: mất nguồn, khựng bánh, sạc xanh, lỗi M..." ' +
      '        class="w-full min-h-[48px] pl-4 pr-14 rounded-xl border border-slate-300 dark:border-cyan-500/25 ' +
      '        bg-white dark:bg-[#111C33]/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 ' +
      '        focus:outline-none focus:ring-2 focus:ring-cyan-500 text-base sm:text-sm [&::-webkit-search-cancel-button]:hidden">' +
      '      <button type="button" data-action="clear-issue-search" aria-label="Xóa tìm kiếm"' +
      (state.searchQuery ? '' : ' hidden') +
      ' class="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center font-bold">✕</button>' +
      '    </div>' +
      '  </search>' +
      '  <div id="diagnoser-issues-list">' + renderIssuesListMarkup(filtered) + '</div>' +
      '</div>'
    );
  }

  function renderContent() {
    if (!containerRef) return;
    var showHero = !state.activeBranchId && !state.activeIssueId;
    containerRef.innerHTML =
      '<div class="space-y-4">' +
      (showHero ? renderHeroBanner() : '') +
      renderFilterAndModeBar() +
      (state.mode === 'tree' ? renderDecisionTreeView() : renderIssuesModeView()) +
      '</div>';
    refreshIcons();
    bindSafeImages();
  }

  function updateIssuesListOnly() {
    if (!containerRef) return;
    var listEl = containerRef.querySelector('#diagnoser-issues-list');
    if (listEl) {
      listEl.innerHTML = renderIssuesListMarkup(getFilteredIssues());
    }
    var clearBtn = containerRef.querySelector('[data-action="clear-issue-search"]');
    if (clearBtn) {
      clearBtn.hidden = !state.searchQuery;
    }
    refreshIcons();
  }

  window.App.Modules.diagnoser = {
    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;
      renderContent();
    },

    init: function () {
      if (!containerRef || containerRef.dataset.diagnoserBound === '1') return;
      containerRef.dataset.diagnoserBound = '1';

      containerRef.addEventListener('change', function (e) {
        var checkbox = e.target.closest('[data-action="safety-checkbox"]');
        if (checkbox) {
          var cbId = checkbox.id;
          var gateKey = checkbox.getAttribute('data-gate-key');
          var itemId = checkbox.getAttribute('data-item-id');
          if (gateKey && itemId) {
            var map = getSafetyState(gateKey);
            map[itemId] = checkbox.checked;
            renderContent();
            if (cbId) {
              var restored = document.getElementById(cbId);
              if (restored) restored.focus();
            }
          }
        }
      });

      containerRef.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'issue-search-input') {
          state.searchQuery = e.target.value;
          updateIssuesListOnly();
        }
      });

      containerRef.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');

        if (action === 'select-vehicle-filter') {
          state.vehicleFilter = btn.getAttribute('data-filter-id') || 'all';
          renderContent();
          return;
        }

        if (action === 'switch-diag-mode') {
          state.mode = btn.getAttribute('data-mode') || 'tree';
          renderContent();
          return;
        }

        if (action === 'start-branch' || action === 'jump-to-branch') {
          var branchId = btn.getAttribute('data-branch-id');
          var branches = (window.App.Data && window.App.Data.decisionTree && window.App.Data.decisionTree.branches) || [];
          var branch = branches.find(function (b) { return b.id === branchId; });
          if (branch) {
            state.mode = 'tree';
            state.activeBranchId = branch.id;
            state.currentNodeId = branch.startNodeId;
            state.history = [];
            renderContent();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }

        if (action === 'exit-branch') {
          state.activeBranchId = null;
          state.currentNodeId = null;
          state.history = [];
          renderContent();
          return;
        }

        if (action === 'restart-branch') {
          var allBranches = (window.App.Data && window.App.Data.decisionTree && window.App.Data.decisionTree.branches) || [];
          var activeB = allBranches.find(function (b) { return b.id === state.activeBranchId; });
          if (activeB) {
            state.currentNodeId = activeB.startNodeId;
            state.history = [];
            renderContent();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }

        if (action === 'tree-answer') {
          var ans = btn.getAttribute('data-answer');
          var treeBranches = (window.App.Data && window.App.Data.decisionTree && window.App.Data.decisionTree.branches) || [];
          var curBranch = treeBranches.find(function (b) { return b.id === state.activeBranchId; });
          if (!curBranch || !curBranch.nodes) return;
          var curNode = curBranch.nodes[state.currentNodeId];
          if (!curNode || curNode.type !== 'question') return;
          var nextId = ans === 'yes' ? curNode.yes : curNode.no;
          if (nextId && curBranch.nodes[nextId]) {
            state.history.push({
              nodeId: state.currentNodeId,
              title: curNode.title,
              answer: ans,
              answerLabel: ans === 'yes' ? 'Có' : 'Không'
            });
            state.currentNodeId = nextId;
            renderContent();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }

        if (action === 'tree-back') {
          if (state.history.length > 0) {
            var prev = state.history.pop();
            state.currentNodeId = prev.nodeId;
            renderContent();
          }
          return;
        }

        if (action === 'unlock-safety-gate') {
          var gKey = btn.getAttribute('data-gate-key');
          if (gKey && isGateReady(gKey)) {
            state.safetyUnlocked[gKey] = true;
            renderContent();
            if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
              window.App.Utils.announce('Đã mở khóa các bước đo an toàn VOM.');
            }
          }
          return;
        }

        if (action === 'open-issue') {
          state.activeIssueId = btn.getAttribute('data-issue-id');
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        if (action === 'back-to-issues') {
          state.activeIssueId = null;
          renderContent();
          return;
        }

        if (action === 'clear-issue-search') {
          state.searchQuery = '';
          renderContent();
          var input = containerRef.querySelector('#issue-search-input');
          if (input) input.focus();
          return;
        }

        if (action === 'hero-go-learn') {
          window.dispatchEvent(
            new CustomEvent('app:navigate', {
              detail: { tab: 'learn', subtab: 'lessons' }
            })
          );
          return;
        }

        if (action === 'hero-open-ai') {
          window.dispatchEvent(new CustomEvent('app:open-ai'));
          return;
        }

        if (action === 'prefill-case-log') {
          var symptom = btn.getAttribute('data-symptom') || '';
          var cause = btn.getAttribute('data-cause') || '';
          var vehicleLabels = getVehicleLabelMap();
          var vehicleName = state.vehicleFilter !== 'all' ? (vehicleLabels[state.vehicleFilter] || '') : '';
          window.dispatchEvent(
            new CustomEvent('app:prefill-case', {
              detail: {
                vehicleFilter: state.vehicleFilter,
                vehicle: vehicleName,
                symptom: symptom,
                cause: cause,
                parts: '',
                notes: ''
              }
            })
          );
        }
      });
    }
  };
})();
