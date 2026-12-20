(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var containerRef = null;
  var state = {
    selectedGroupId: null,
    searchQuery: ''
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

  function renderWireSwatch(wire) {
    var bgStyle = wire.stripeHex
      ? 'background: linear-gradient(135deg, ' + esc(wire.hex) + ' 50%, ' + esc(wire.stripeHex) + ' 50%);'
      : 'background-color: ' + esc(wire.hex) + ';';

    return (
      '<span class="inline-block w-7 h-7 rounded-full shrink-0 border-2 border-slate-400 dark:border-slate-500 shadow-sm" ' +
      'style="' + bgStyle + '" aria-hidden="true"></span>'
    );
  }

  function filterClusters(clusters, query) {
    var q = normalizeText(query).trim();
    if (!q) return clusters;

    return clusters
      .map(function (cluster) {
        var clusterMatches =
          normalizeText(cluster.title).indexOf(q) !== -1 ||
          normalizeText(cluster.desc).indexOf(q) !== -1;

        if (clusterMatches) {
          return cluster;
        }

        var matchedWires = (cluster.wires || []).filter(function (w) {
          var haystack = normalizeText(
            [w.colorName, w.function, w.vomRange, w.normalSpec, w.faultSpec, w.note].join(' ')
          );
          return haystack.indexOf(q) !== -1;
        });

        if (matchedWires.length === 0) return null;
        return {
          id: cluster.id,
          title: cluster.title,
          desc: cluster.desc,
          wires: matchedWires
        };
      })
      .filter(Boolean);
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

  function renderIcBatteryCard() {
    return (
      '<figure data-img-card="1" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-3.5 sm:p-4 shadow-sm space-y-2.5">' +
      '  <div class="flex items-center justify-between gap-2 flex-wrap">' +
      '    <div class="flex items-center gap-2">' +
      '      <span class="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="cpu" aria-hidden="true" class="w-4 h-4"></i>' +
      '      </span>' +
      '      <div>' +
      '        <p class="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">Minh họa 3D: IC điều tốc &amp; Bộ bình ắc quy</p>' +
      '        <p class="text-xs text-slate-500 dark:text-slate-400">Chạm vào ảnh để phóng to soi rõ cụm dây trước khi đo VOM</p>' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" data-zoom-ic data-lightbox-src="assets/ic_battery.jpg" data-lightbox-caption="Minh họa 3D: IC điều tốc &amp; Bộ bình ắc quy xe điện" ' +
      '      class="min-h-[48px] px-3.5 rounded-xl border border-cyan-400/50 dark:border-cyan-500/30 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-500/15 dark:hover:bg-cyan-500/25 text-sky-800 dark:text-cyan-300 font-bold text-xs flex items-center gap-1.5">' +
      '      <i data-lucide="maximize-2" aria-hidden="true" class="w-4 h-4"></i><span>Phóng to</span>' +
      '    </button>' +
      '  </div>' +
      '  <div class="rounded-xl overflow-hidden border border-slate-200/80 dark:border-cyan-500/20 bg-slate-100 dark:bg-[#080E1A]">' +
      '    <img data-safe-img="1" src="assets/ic_battery.jpg" data-fallback-src="assets/ic_battery.png" data-hide-target="[data-img-card]" data-zoom-btn="[data-zoom-ic]" ' +
      '      data-lightbox-src="assets/ic_battery.jpg" data-lightbox-caption="Minh họa 3D: IC điều tốc &amp; Bộ bình ắc quy xe điện" ' +
      '      alt="Hình minh họa 3D bộ bình ắc quy và IC điều tốc xe điện" loading="lazy" ' +
      '      class="w-full max-h-72 object-cover cursor-zoom-in transition-transform duration-300 hover:scale-[1.01]">' +
      '  </div>' +
      '</figure>'
    );
  }

  function renderReferenceTables(data) {
    var specs = Array.isArray(data.batteryChargerSpecs) ? data.batteryChargerSpecs : [];
    var codes = Array.isArray(data.dashboardErrorCodes) ? data.dashboardErrorCodes : [];

    var specsHtml = '';
    if (specs.length > 0) {
      var rowsHtml = specs
        .map(function (row) {
          return (
            '<tr class="border-t border-slate-200 dark:border-vscode-border">' +
            '  <th scope="row" class="py-2.5 px-2.5 text-left font-extrabold text-slate-900 dark:text-white whitespace-nowrap">' +
            '    <div>' + esc(row.type) + '</div>' +
            '    <div class="text-[11px] font-normal text-slate-500 dark:text-slate-400 whitespace-normal">' + esc(row.vehicles) + '</div>' +
            '  </th>' +
            '  <td class="py-2.5 px-2 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">' + esc(row.batteryCount) + '</td>' +
            '  <td class="py-2.5 px-2 font-mono font-bold text-xs text-emerald-700 dark:text-emerald-400 whitespace-nowrap">' + esc(row.fullVoltage) + '</td>' +
            '  <td class="py-2.5 px-2 font-mono font-bold text-xs text-red-700 dark:text-red-400 whitespace-nowrap">' + esc(row.cutoffVoltage) + '</td>' +
            '  <td class="py-2.5 px-2 font-mono font-bold text-xs text-sky-700 dark:text-sky-300 whitespace-nowrap">' + esc(row.chargerOutput) + '</td>' +
            '</tr>'
          );
        })
        .join('');

      specsHtml =
        '<section aria-labelledby="batt-specs-heading" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
        '  <div class="flex items-center gap-2.5">' +
        '    <span class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">' +
        '      <i data-lucide="battery-charging" aria-hidden="true" class="w-5 h-5"></i>' +
        '    </span>' +
        '    <div>' +
        '      <h2 id="batt-specs-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Bảng tra thông số Ắc quy &amp; Bộ sạc chuẩn</h2>' +
        '      <p class="text-xs text-slate-500 dark:text-slate-400">Đối chiếu nhanh khi đo VOM (Thang DC 200V) tại bàn sửa xe</p>' +
        '    </div>' +
        '  </div>' +
        '  <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-vscode-border">' +
        '    <table class="w-full text-xs sm:text-sm border-collapse">' +
        '      <caption class="sr-only">Bảng thông số điện áp đầy, áp cắt thấp và điện áp bộ sạc chuẩn cho ắc quy xe điện</caption>' +
        '      <thead class="bg-slate-100 dark:bg-vscode-elevated text-slate-700 dark:text-slate-200 text-[11px] uppercase tracking-wider">' +
        '        <tr>' +
        '          <th scope="col" class="py-2.5 px-2.5 text-left">Loại bộ bình</th>' +
        '          <th scope="col" class="py-2.5 px-2 text-left">Số bình</th>' +
        '          <th scope="col" class="py-2.5 px-2 text-left">Áp khi đầy</th>' +
        '          <th scope="col" class="py-2.5 px-2 text-left">Áp cắt thấp</th>' +
        '          <th scope="col" class="py-2.5 px-2 text-left">Đầu ra sạc chuẩn</th>' +
        '        </tr>' +
        '      </thead>' +
        '      <tbody>' + rowsHtml + '</tbody>' +
        '    </table>' +
        '  </div>' +
        '</section>';
    }

    var codesHtml = '';
    if (codes.length > 0) {
      var cardsHtml = codes
        .map(function (c) {
          return (
            '<li class="p-3.5 rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg/70 space-y-1.5">' +
            '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
            '    <div class="flex items-center gap-2">' +
            '      <span class="px-2.5 py-1 rounded-lg font-mono font-extrabold text-xs bg-slate-800 text-amber-300 border border-slate-600 shrink-0">' + esc(c.symbol) + '</span>' +
            '      <p class="font-bold text-sm text-slate-900 dark:text-white">' + esc(c.name) + '</p>' +
            '    </div>' +
            '    <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-200 dark:bg-vscode-elevated text-slate-600 dark:text-slate-300">' + esc(c.appliesTo) + '</span>' +
            '  </div>' +
            '  <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300"><strong class="text-amber-700 dark:text-amber-400">Ý nghĩa: </strong>' + esc(c.meaning) + '</p>' +
            '  <p class="text-xs sm:text-sm text-slate-800 dark:text-slate-200"><strong class="text-emerald-700 dark:text-emerald-400">Kiểm tra ngay: </strong>' + esc(c.firstCheck) + '</p>' +
            '</li>'
          );
        })
        .join('');

      codesHtml =
        '<section aria-labelledby="error-codes-heading" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
        '  <div class="flex items-center gap-2.5">' +
        '    <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">' +
        '      <i data-lucide="alert-triangle" aria-hidden="true" class="w-5 h-5"></i>' +
        '    </span>' +
        '    <div>' +
        '      <h2 id="error-codes-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Bảng tra mã lỗi &amp; biểu tượng đồng hồ</h2>' +
        '      <p class="text-xs text-slate-500 dark:text-slate-400">Ký hiệu YADEA, VinFast, đồng hồ điện tử &amp; số lần nháy đèn IC</p>' +
        '    </div>' +
        '  </div>' +
        '  <ul class="grid grid-cols-1 md:grid-cols-2 gap-3">' + cardsHtml + '</ul>' +
        '</section>';
    }

    return specsHtml + codesHtml;
  }

  function renderContent() {
    if (!containerRef) return;
    var data = window.App.Data && window.App.Data.wiringData;
    if (!data || !Array.isArray(data.groups) || data.groups.length === 0) {
      containerRef.innerHTML =
        '<div class="p-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300">' +
        'Không tìm thấy dữ liệu sơ đồ dây (data/wiring_data.js).' +
        '</div>';
      return;
    }

    if (!state.selectedGroupId) {
      state.selectedGroupId = data.groups[0].id;
    }

    var activeGroup = data.groups.find(function (g) {
      return g.id === state.selectedGroupId;
    }) || data.groups[0];

    var filteredClusters = filterClusters(activeGroup.clusters || [], state.searchQuery);

    var groupButtonsHtml = data.groups
      .map(function (g) {
        var isSelected = g.id === activeGroup.id;
        return (
          '<button type="button" data-action="select-wiring-group" data-group-id="' + esc(g.id) + '" ' +
          'aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
          'class="min-h-[48px] px-3.5 py-2 rounded-xl font-bold text-sm border transition-colors text-left sm:text-center ' +
          (isSelected
            ? 'bg-sky-600 dark:bg-gradient-to-r dark:from-cyan-600 dark:to-sky-600 text-white border-sky-600 dark:border-cyan-400/50 shadow-sm'
            : 'bg-white dark:bg-[#111C33]/90 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-cyan-500/20 hover:border-cyan-500/50 shadow-sm') +
          '">' +
          esc(g.name) +
          '</button>'
        );
      })
      .join('');

    var clustersHtml = '';
    if (filteredClusters.length === 0) {
      clustersHtml =
        '<div class="p-6 text-center rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface">' +
        '  <p class="font-semibold text-slate-700 dark:text-slate-200">Không thấy cụm dây khớp từ khóa "' + esc(state.searchQuery) + '".</p>' +
        '  <button type="button" data-action="clear-wiring-search" class="mt-3 min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm">Xóa bộ lọc tìm kiếm</button>' +
        '</div>';
    } else {
      clustersHtml = filteredClusters
        .map(function (cluster) {
          var wiresHtml = (cluster.wires || [])
            .map(function (wire) {
              return (
                '<li class="p-3.5 rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg/70 space-y-2.5">' +
                '  <div class="flex items-start justify-between gap-3 flex-wrap">' +
                '    <div class="flex items-center gap-3 min-w-0">' +
                renderWireSwatch(wire) +
                '      <div class="min-w-0">' +
                '        <p class="font-bold text-base text-slate-900 dark:text-slate-100 leading-tight">' + esc(wire.colorName) + '</p>' +
                '        <p class="text-sm text-slate-700 dark:text-slate-300 mt-0.5">' + esc(wire.function) + '</p>' +
                '      </div>' +
                '    </div>' +
                '    <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ' +
                '      bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700 shrink-0">' +
                esc(wire.vomRange) +
                '    </span>' +
                '  </div>' +
                '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">' +
                '    <div class="p-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200">' +
                '      <span class="font-bold uppercase tracking-wide text-[11px] block text-emerald-700 dark:text-emerald-400">✓ Chuẩn</span>' +
                '      <span>' + esc(wire.normalSpec) + '</span>' +
                '    </div>' +
                '    <div class="p-2.5 rounded-lg border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200">' +
                '      <span class="font-bold uppercase tracking-wide text-[11px] block text-red-700 dark:text-red-400">✕ Lỗi</span>' +
                '      <span>' + esc(wire.faultSpec) + '</span>' +
                '    </div>' +
                '  </div>' +
                (wire.note
                  ? '<p class="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">' +
                    '<span class="font-bold text-amber-600 dark:text-amber-400 shrink-0">Lưu ý:</span>' +
                    '<span>' + esc(wire.note) + '</span>' +
                    '</p>'
                  : '') +
                '</li>'
              );
            })
            .join('');

          return (
            '<article class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
            '  <div>' +
            '    <h3 class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(cluster.title) + '</h3>' +
            '    <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">' + esc(cluster.desc) + '</p>' +
            '  </div>' +
            '  <ul class="space-y-2.5">' + wiresHtml + '</ul>' +
            '</article>'
          );
        })
        .join('');
    }

    containerRef.innerHTML =
      '<div class="space-y-4">' +
      '  <div role="note" class="rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/50 p-4 shadow-sm">' +
      '    <div class="flex items-start gap-3">' +
      '      <i data-lucide="shield-alert" aria-hidden="true" class="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"></i>' +
      '      <div>' +
      '        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">Quy tắc vàng tại xưởng</p>' +
      '        <p class="text-sm sm:text-base font-bold text-amber-950 dark:text-amber-100 mt-0.5">' + esc(data.goldenRule) + '</p>' +
      '        <p class="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/85 mt-1">' + esc(data.goldenRuleSub) + '</p>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <div id="wiring-bike-map-slot"></div>' +

      renderIcBatteryCard() +

      '  <section aria-labelledby="wiring-group-heading" class="space-y-2">' +
      '    <h2 id="wiring-group-heading" class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Chọn nhóm xe / hệ thống cần tra cứu (' + data.groups.length + ' nhóm)</h2>' +
      '    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">' + groupButtonsHtml + '</div>' +
      '  </section>' +

      '  <div class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-2">' +
      '    <div class="flex flex-wrap items-center justify-between gap-2">' +
      '      <h3 class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(activeGroup.name) + '</h3>' +
      '      <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-cyan-500/15 text-slate-800 dark:text-cyan-300 border border-slate-300 dark:border-cyan-500/30">' + esc(activeGroup.systemVoltage) + '</span>' +
      '    </div>' +
      '    <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">' + esc(activeGroup.subtitle) + '</p>' +
      '    <p class="text-xs sm:text-sm text-sky-900 dark:text-cyan-200 bg-sky-50 dark:bg-cyan-950/40 border border-sky-200 dark:border-cyan-500/30 rounded-xl p-3">' +
      '      <strong class="font-bold">Đặc điểm hệ điện:</strong> ' + esc(activeGroup.generalNote) +
      '    </p>' +
      '  </div>' +

      '  <search>' +
      '    <label for="wiring-search-input" class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Tìm nhanh cụm dây hoặc màu dây</label>' +
      '    <div class="relative">' +
      '      <input id="wiring-search-input" type="search" value="' + esc(state.searchQuery) + '" ' +
      '        placeholder="Ví dụ: tay ga, hall, học lệnh, phanh, màu cam..." ' +
      '        class="w-full min-h-[48px] pl-4 pr-14 rounded-xl border border-slate-300 dark:border-cyan-500/25 ' +
      '        bg-white dark:bg-[#111C33]/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 ' +
      '        focus:outline-none focus:ring-2 focus:ring-cyan-500 text-base sm:text-sm [&::-webkit-search-cancel-button]:hidden">' +
      '      <button type="button" data-action="clear-wiring-search" aria-label="Xóa từ khóa tìm kiếm"' +
      (state.searchQuery ? '' : ' hidden') +
      ' class="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center font-bold">✕</button>' +
      '    </div>' +
      '  </search>' +

      '  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start" id="wiring-clusters-list">' + clustersHtml + '</div>' +
      renderReferenceTables(data) +
      '</div>';

    if (window.App.Modules && window.App.Modules.visuals && typeof window.App.Modules.visuals.renderBikeMap === 'function') {
      window.App.Modules.visuals.renderBikeMap('wiring-bike-map-slot');
    }
    refreshIcons();
    bindSafeImages();
  }

  function updateListOnly() {
    if (!containerRef) return;
    var clearBtn = containerRef.querySelector('[data-action="clear-wiring-search"]');
    if (clearBtn) {
      clearBtn.hidden = !state.searchQuery;
    }
    var listEl = containerRef.querySelector('#wiring-clusters-list');
    var data = window.App.Data && window.App.Data.wiringData;
    if (!listEl || !data) return;

    var activeGroup = data.groups.find(function (g) {
      return g.id === state.selectedGroupId;
    }) || data.groups[0];

    var filteredClusters = filterClusters(activeGroup.clusters || [], state.searchQuery);
    if (filteredClusters.length === 0) {
      listEl.innerHTML =
        '<div class="p-6 text-center rounded-2xl border border-slate-200 dark:border-vscode-border bg-white dark:bg-vscode-surface">' +
        '  <p class="font-semibold text-slate-700 dark:text-slate-200">Không thấy cụm dây khớp từ khóa "' + esc(state.searchQuery) + '".</p>' +
        '  <button type="button" data-action="clear-wiring-search" class="mt-3 min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm">Xóa bộ lọc tìm kiếm</button>' +
        '</div>';
      return;
    }

    // Re-render clusters HTML cleanly without losing input focus
    var html = filteredClusters
      .map(function (cluster) {
        var wiresHtml = (cluster.wires || [])
          .map(function (wire) {
            return (
              '<li class="p-3.5 rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg/70 space-y-2.5">' +
              '  <div class="flex items-start justify-between gap-3 flex-wrap">' +
              '    <div class="flex items-center gap-3 min-w-0">' +
              renderWireSwatch(wire) +
              '      <div class="min-w-0">' +
              '        <p class="font-bold text-base text-slate-900 dark:text-slate-100 leading-tight">' + esc(wire.colorName) + '</p>' +
              '        <p class="text-sm text-slate-700 dark:text-slate-300 mt-0.5">' + esc(wire.function) + '</p>' +
              '      </div>' +
              '    </div>' +
              '    <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ' +
              '      bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700 shrink-0">' +
              esc(wire.vomRange) +
              '    </span>' +
              '  </div>' +
              '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">' +
              '    <div class="p-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200">' +
              '      <span class="font-bold uppercase tracking-wide text-[11px] block text-emerald-700 dark:text-emerald-400">✓ Chuẩn</span>' +
              '      <span>' + esc(wire.normalSpec) + '</span>' +
              '    </div>' +
              '    <div class="p-2.5 rounded-lg border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200">' +
              '      <span class="font-bold uppercase tracking-wide text-[11px] block text-red-700 dark:text-red-400">✕ Lỗi</span>' +
              '      <span>' + esc(wire.faultSpec) + '</span>' +
              '    </div>' +
              '  </div>' +
              (wire.note
                ? '<p class="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">' +
                  '<span class="font-bold text-amber-600 dark:text-amber-400 shrink-0">Lưu ý:</span>' +
                  '<span>' + esc(wire.note) + '</span>' +
                  '</p>'
                : '') +
              '</li>'
            );
          })
          .join('');

        return (
          '<article class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
          '  <div>' +
          '    <h3 class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(cluster.title) + '</h3>' +
          '    <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">' + esc(cluster.desc) + '</p>' +
          '  </div>' +
          '  <ul class="space-y-2.5">' + wiresHtml + '</ul>' +
          '</article>'
        );
      })
      .join('');

    listEl.innerHTML = html;
    refreshIcons();
  }

  window.App.Modules.wiring = {
    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;
      renderContent();
    },

    init: function () {
      if (!containerRef || containerRef.dataset.wiringBound === '1') return;
      containerRef.dataset.wiringBound = '1';

      containerRef.addEventListener('click', function (e) {
        var groupBtn = e.target.closest('[data-action="select-wiring-group"]');
        if (groupBtn) {
          state.selectedGroupId = groupBtn.getAttribute('data-group-id');
          renderContent();
          return;
        }

        var clearBtn = e.target.closest('[data-action="clear-wiring-search"]');
        if (clearBtn) {
          state.searchQuery = '';
          renderContent();
          var input = containerRef.querySelector('#wiring-search-input');
          if (input) input.focus();
        }
      });

      containerRef.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'wiring-search-input') {
          state.searchQuery = e.target.value;
          updateListOnly();
        }
      });
    }
  };
})();
