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

  function renderPriorityMediaSection() {
    var visuals = window.App.Modules && window.App.Modules.visuals;
    var mediaList = (window.App.Data && Array.isArray(window.App.Data.media)) ? window.App.Data.media : [];
    var p1Items = mediaList.filter(function (m) { return m.priority === 'P1'; });
    if (!visuals || typeof visuals.renderMediaGallery !== 'function' || p1Items.length === 0) return '';

    var availableCount = p1Items.filter(function (m) { return Boolean(m.available); }).length;
    var p1Ids = p1Items.map(function (m) { return m.id; });

    return (
      '<details class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md shadow-sm overflow-hidden">' +
      '  <summary class="min-h-[56px] px-4 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#182744]/70">' +
      '    <span class="flex items-center gap-2.5 min-w-0">' +
      '      <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="camera" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <span class="min-w-0">' +
      '        <span class="block text-base font-extrabold text-slate-900 dark:text-white leading-snug">Kho 6 ảnh thực tế ưu tiên tại xưởng (' + availableCount + '/' + p1Items.length + ')</span>' +
      '        <span class="block text-xs sm:text-sm text-slate-600 dark:text-slate-300">Bấm mở để xem ảnh thật hoặc hướng dẫn chụp bổ sung — tuyệt đối không dùng ảnh AI bịa dây</span>' +
      '      </span>' +
      '    </span>' +
      '    <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sky-700 text-white shrink-0">Mở xem</span>' +
      '  </summary>' +
      '  <div class="p-4 pt-2 border-t border-slate-200 dark:border-cyan-500/20 space-y-3">' +
      '    <div id="wiring-phase-box-slot"></div>' +
      visuals.renderMediaGallery(p1Ids, { columns: 2 }) +
      '  </div>' +
      '</details>'
    );
  }

  function rich(str) {
    if (window.App.Utils && typeof window.App.Utils.renderGlossaryRichText === 'function') {
      return window.App.Utils.renderGlossaryRichText(str);
    }
    return esc(str);
  }

  function glossaryBar(text) {
    if (window.App.Utils && typeof window.App.Utils.renderGlossaryChipsBar === 'function') {
      return window.App.Utils.renderGlossaryChipsBar(text);
    }
    return '';
  }

  function summarizeBadge(items, title) {
    if (window.App.Utils && typeof window.App.Utils.summarizeConfidence === 'function' && typeof window.App.Utils.renderConfidenceBadge === 'function') {
      return window.App.Utils.renderConfidenceBadge(window.App.Utils.summarizeConfidence(items, title));
    }
    return '';
  }

  function measureBar(id, opts) {
    if (window.App.Modules && window.App.Modules.measurements && typeof window.App.Modules.measurements.renderActionBar === 'function') {
      return window.App.Modules.measurements.renderActionBar(id, opts);
    }
    return '';
  }

  function renderReferenceTables(data) {
    var specs = Array.isArray(data.batteryChargerSpecs) ? data.batteryChargerSpecs : [];
    var codes = Array.isArray(data.dashboardErrorCodes) ? data.dashboardErrorCodes : [];

    var specsHtml = '';
    if (specs.length > 0) {
      // Mobile stacked cards (zero horizontal cut-off on 360px phones!)
      var mobileCardsHtml = specs
        .map(function (row) {
          return (
            '<li class="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] p-3.5 space-y-2">' +
            '  <div class="flex items-start justify-between gap-2">' +
            '    <div>' +
            '      <p class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(row.type) + '</p>' +
            '      <p class="text-sm text-slate-600 dark:text-slate-300">' + esc(row.vehicles) + '</p>' +
            '    </div>' +
            '    <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200 dark:bg-[#182744] text-slate-800 dark:text-slate-100 shrink-0">' + esc(row.batteryCount) + '</span>' +
            '  </div>' +
            '  <div class="grid grid-cols-1 gap-1.5 text-base">' +
            '    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700">' +
            '      <span class="text-sm font-bold text-emerald-900 dark:text-emerald-200">Áp khi đầy:</span>' +
            '      <span class="font-mono font-extrabold text-emerald-800 dark:text-emerald-300">' + esc(row.fullVoltage) + '</span>' +
            '    </div>' +
            '    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-700">' +
            '      <span class="text-sm font-bold text-red-900 dark:text-red-200">Áp cắt thấp:</span>' +
            '      <span class="font-mono font-extrabold text-red-800 dark:text-red-300">' + esc(row.cutoffVoltage) + '</span>' +
            '    </div>' +
            '    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-300 dark:border-cyan-600">' +
            '      <span class="text-sm font-bold text-sky-900 dark:text-cyan-200">Đầu ra sạc chuẩn:</span>' +
            '      <span class="font-mono font-extrabold text-sky-800 dark:text-cyan-300">' + esc(row.chargerOutput) + '</span>' +
            '    </div>' +
            '  </div>' +
            measureBar(row.id) +
            '</li>'
          );
        })
        .join('');

      // Desktop 6-column table (md and above)
      var rowsHtml = specs
        .map(function (row) {
          var rec = window.App.Modules && window.App.Modules.measurements && typeof window.App.Modules.measurements.getById === 'function'
            ? window.App.Modules.measurements.getById(row.id)
            : null;
          var cellAction = rec
            ? '<div class="space-y-1">' +
              '  <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-extrabold bg-sky-100 text-sky-900 dark:bg-sky-900/70 dark:text-sky-100 border border-sky-400 dark:border-sky-500/60">Đã đo (máy này, chờ duyệt)</span>' +
              '  <div class="text-xs font-bold text-slate-900 dark:text-white">' + esc(rec.measuredValue || rec.value) + '</div>' +
              '  <button type="button" data-action="open-measure-modal" data-measure-id="' + esc(row.id) + '" class="min-h-[48px] px-3 rounded-xl border border-sky-500 dark:border-cyan-400/50 bg-white dark:bg-[#182744] text-sky-900 dark:text-cyan-100 font-bold text-xs whitespace-nowrap">Sửa số đo</button>' +
              '</div>'
            : '<button type="button" data-action="open-measure-modal" data-measure-id="' + esc(row.id) + '" class="min-h-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/35 bg-slate-100 hover:bg-sky-50 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-800 dark:text-cyan-100 font-bold text-xs whitespace-nowrap">Tôi đã đo thực tế</button>';
          return (
            '<tr class="border-t border-slate-200 dark:border-cyan-500/20">' +
            '  <th scope="row" class="py-3 px-3 text-left font-extrabold text-slate-900 dark:text-white">' +
            '    <div class="text-base">' + esc(row.type) + '</div>' +
            '    <div class="text-xs font-normal text-slate-600 dark:text-slate-300">' + esc(row.vehicles) + '</div>' +
            '  </th>' +
            '  <td class="py-3 px-2.5 text-sm text-slate-800 dark:text-slate-200 whitespace-nowrap">' + esc(row.batteryCount) + '</td>' +
            '  <td class="py-3 px-2.5 font-mono font-extrabold text-sm text-emerald-800 dark:text-emerald-300">' + esc(row.fullVoltage) + '</td>' +
            '  <td class="py-3 px-2.5 font-mono font-extrabold text-sm text-red-800 dark:text-red-300 whitespace-nowrap">' + esc(row.cutoffVoltage) + '</td>' +
            '  <td class="py-3 px-2.5 font-mono font-extrabold text-sm text-sky-800 dark:text-cyan-300 whitespace-nowrap">' + esc(row.chargerOutput) + '</td>' +
            '  <td class="py-2.5 px-2.5">' + cellAction + '</td>' +
            '</tr>'
          );
        })
        .join('');

      specsHtml =
        '<section aria-labelledby="batt-specs-heading" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
        '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
        '    <div class="flex items-center gap-2.5">' +
        '      <span class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">' +
        '        <i data-lucide="battery-charging" aria-hidden="true" class="w-5 h-5"></i>' +
        '      </span>' +
        '      <div>' +
        '        <h2 id="batt-specs-heading" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Thông số Ắc quy &amp; Bộ sạc chuẩn</h2>' +
        '        <p class="text-sm text-slate-600 dark:text-slate-300">Đối chiếu nhanh khi đo VOM (Thang DC 200V)</p>' +
        '      </div>' +
        '    </div>' +
        summarizeBadge(specs, 'Bảng thông số Ắc quy & Bộ sạc (48V / 60V / 72V)') +
        '  </div>' +
        '  <ul class="space-y-3 md:hidden">' + mobileCardsHtml + '</ul>' +
        '  <div class="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-cyan-500/20">' +
        '    <table class="w-full text-sm border-collapse">' +
        '      <caption class="sr-only">Bảng thông số điện áp đầy, áp cắt thấp và điện áp bộ sạc chuẩn cho ắc quy xe điện</caption>' +
        '      <thead class="bg-slate-100 dark:bg-[#182744] text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider">' +
        '        <tr>' +
        '          <th scope="col" class="py-3 px-3 text-left">Loại bộ bình</th>' +
        '          <th scope="col" class="py-3 px-2.5 text-left">Số bình</th>' +
        '          <th scope="col" class="py-3 px-2.5 text-left">Áp khi đầy</th>' +
        '          <th scope="col" class="py-3 px-2.5 text-left">Áp cắt thấp</th>' +
        '          <th scope="col" class="py-3 px-2.5 text-left">Đầu ra sạc chuẩn</th>' +
        '          <th scope="col" class="py-3 px-2.5 text-left">Đo thực tế</th>' +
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
          var meaningFormatted = String(c.meaning || '').indexOf('•') !== -1
            ? '<ul class="list-disc pl-5 space-y-1 mt-1">' +
              String(c.meaning).split('•').map(function (seg) {
                var clean = seg.trim();
                return clean ? '<li>' + rich(clean) + '</li>' : '';
              }).join('') +
              '</ul>'
            : rich(c.meaning);

          var codeGlossaryText = [c.meaning || '', c.firstCheck || ''].join(' ');

          return (
            '<li class="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120] space-y-2">' +
            '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
            '    <div class="flex items-center gap-2">' +
            '      <span class="px-2.5 py-1 rounded-lg font-mono font-extrabold text-sm bg-slate-900 text-amber-300 border border-slate-600 shrink-0">' + esc(c.symbol) + '</span>' +
            '      <h3 class="font-extrabold text-base text-slate-900 dark:text-white">' + esc(c.name) + '</h3>' +
            '    </div>' +
            '    <span class="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-200 dark:bg-[#182744] text-slate-700 dark:text-slate-200">' + esc(c.appliesTo) + '</span>' +
            '  </div>' +
            '  <div class="text-base text-slate-800 dark:text-slate-200 leading-relaxed"><strong class="text-amber-800 dark:text-amber-300">Ý nghĩa: </strong>' + meaningFormatted + '</div>' +
            '  <p class="text-base text-slate-900 dark:text-slate-100 leading-relaxed"><strong class="text-emerald-800 dark:text-emerald-300">Kiểm tra ngay: </strong>' + rich(c.firstCheck) + '</p>' +
            glossaryBar(codeGlossaryText) +
            measureBar(c.id) +
            '</li>'
          );
        })
        .join('');

      codesHtml =
        '<section aria-labelledby="error-codes-heading" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
        '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
        '    <div class="flex items-center gap-2.5">' +
        '      <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">' +
        '        <i data-lucide="alert-triangle" aria-hidden="true" class="w-5 h-5"></i>' +
        '      </span>' +
        '      <div>' +
        '        <h2 id="error-codes-heading" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Mã lỗi &amp; biểu tượng đồng hồ</h2>' +
        '        <p class="text-sm text-slate-600 dark:text-slate-300">Ký hiệu YADEA, VinFast, đồng hồ điện tử &amp; số lần nháy đèn IC</p>' +
        '      </div>' +
        '    </div>' +
        summarizeBadge(codes, 'Bảng mã lỗi đồng hồ & số nháy đèn IC') +
        '  </div>' +
        '  <ul class="grid grid-cols-1 md:grid-cols-2 gap-3">' + cardsHtml + '</ul>' +
        '</section>';
    }

    return specsHtml + codesHtml;
  }

  function renderClusterCard(cluster) {
    var wiresHtml = (cluster.wires || [])
      .map(function (wire) {
        var isWarningNote = Boolean(wire.note && /cảnh báo|tuyệt đối|chập|cháy|nổ|tắt cb/i.test(wire.note));
        return (
          '<li class="p-3.5 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120] space-y-2.5">' +
          (isWarningNote
            ? '<p role="alert" class="text-sm font-bold text-red-900 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-400 dark:border-red-700 rounded-lg p-2.5">⚠ ' + rich(wire.note) + '</p>'
            : '') +
          '  <div class="flex items-start justify-between gap-3 flex-wrap">' +
          '    <div class="flex items-center gap-3 min-w-0">' +
          renderWireSwatch(wire) +
          '      <div class="min-w-0">' +
          '        <p class="font-extrabold text-base text-slate-900 dark:text-white leading-tight">' + esc(wire.colorName) + '</p>' +
          '        <p class="text-base text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">' + rich(wire.function) + '</p>' +
          '      </div>' +
          '    </div>' +
          '    <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold border ' +
          '      bg-sky-700 text-white border-sky-800 shrink-0">' +
          esc(wire.vomRange) +
          '    </span>' +
          '  </div>' +
          '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-base">' +
          '    <div class="p-2.5 rounded-lg border border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100">' +
          '      <span class="font-extrabold uppercase tracking-wide text-xs block text-emerald-800 dark:text-emerald-300">✓ Chuẩn</span>' +
          '      <span>' + rich(wire.normalSpec) + '</span>' +
          '    </div>' +
          '    <div class="p-2.5 rounded-lg border border-red-400 dark:border-red-700 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100">' +
          '      <span class="font-extrabold uppercase tracking-wide text-xs block text-red-800 dark:text-red-300">✕ Lỗi</span>' +
          '      <span>' + rich(wire.faultSpec) + '</span>' +
          '    </div>' +
          '  </div>' +
          (wire.note && !isWarningNote
            ? '<p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-1.5">' +
              '<span class="font-extrabold text-amber-800 dark:text-amber-300 shrink-0">Lưu ý:</span>' +
              '<span>' + rich(wire.note) + '</span>' +
              '</p>'
            : '') +
          measureBar(wire.id) +
          '</li>'
        );
      })
      .join('');

    var clusterGlossaryText = [cluster.desc || ''].concat(
      (cluster.wires || []).map(function (w) {
        return [w.function || '', w.normalSpec || '', w.faultSpec || '', w.note || ''].join(' ');
      })
    ).join(' ');

    return (
      '<article class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
      '  <div>' +
      '    <h3 class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(cluster.title) + '</h3>' +
      '    <p class="text-sm text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">' + rich(cluster.desc) + '</p>' +
      '  </div>' +
      '  <ul class="space-y-2.5">' + wiresHtml + '</ul>' +
      glossaryBar(clusterGlossaryText) +
      '</article>'
    );
  }

  function renderEmptyClustersHtml() {
    return (
      '<div class="p-6 text-center rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 space-y-2">' +
      '  <p class="text-base font-bold text-slate-800 dark:text-slate-100">Không thấy cụm dây khớp từ khóa "' + esc(state.searchQuery) + '".</p>' +
      '  <p class="text-sm text-slate-600 dark:text-slate-300">Thử gõ ngắn hơn như: tay ga, hall, phanh, sạc, học lệnh.</p>' +
      '  <button type="button" data-action="clear-wiring-search" class="mt-2 min-h-[48px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm">Xóa bộ lọc tìm kiếm</button>' +
      '</div>'
    );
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
            ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
            : 'bg-white dark:bg-[#111C33]/90 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25 hover:border-sky-600 shadow-sm') +
          '">' +
          esc(g.name) +
          '</button>'
        );
      })
      .join('');

    var clustersHtml = filteredClusters.length === 0
      ? renderEmptyClustersHtml()
      : filteredClusters.map(renderClusterCard).join('');

    var activeGroupItems = [activeGroup];
    (activeGroup.clusters || []).forEach(function (cl) {
      (cl.wires || []).forEach(function (w) { activeGroupItems.push(w); });
    });

    var legendHtml = window.App.Utils && typeof window.App.Utils.renderConfidenceLegendBanner === 'function'
      ? window.App.Utils.renderConfidenceLegendBanner()
      : '';

    containerRef.innerHTML =
      '<div class="space-y-3.5">' +
      '  <div role="note" class="rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/50 px-3.5 py-3 shadow-sm">' +
      '    <div class="flex items-start gap-2.5">' +
      '      <i data-lucide="shield-alert" aria-hidden="true" class="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"></i>' +
      '      <div class="space-y-0.5">' +
      '        <p class="text-sm sm:text-base font-extrabold text-amber-950 dark:text-amber-100 leading-snug">' + esc(data.goldenRule) + '</p>' +
      '        <p class="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">' + esc(data.goldenRuleSub) + '</p>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
      '    <button type="button" data-action="open-workshop-tools" data-wt-open-tab="vom" ' +
      '      class="min-h-[48px] px-4 rounded-xl border border-emerald-600/40 dark:border-emerald-400/40 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-950 dark:text-emerald-200 font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors">' +
      '      <i data-lucide="calculator" aria-hidden="true" class="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"></i><span>Soi lệch áp bình &amp; Đọc VOM</span>' +
      '    </button>' +
      '    <button type="button" data-action="jump-to-wire-groups" ' +
      '      class="min-h-[48px] px-4 rounded-xl border border-sky-600/40 dark:border-cyan-400/35 bg-white hover:bg-sky-50 dark:bg-[#111C33]/90 dark:hover:bg-[#182744] text-sky-900 dark:text-cyan-200 font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors">' +
      '      <i data-lucide="arrow-down-circle" aria-hidden="true" class="w-4 h-4 text-sky-700 dark:text-cyan-400 shrink-0"></i><span>Nhảy nhanh tới 5 nhóm màu dây</span>' +
      '    </button>' +
      '  </div>' +
      legendHtml +

      '  <div id="wiring-bike-map-slot"></div>' +

      renderPriorityMediaSection() +

      '  <section id="wiring-groups-section" aria-labelledby="wiring-group-heading" class="space-y-2 scroll-mt-20">' +
      '    <h2 id="wiring-group-heading" class="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Chọn nhóm xe / hệ thống cần tra cứu (' + data.groups.length + ' nhóm)</h2>' +
      '    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">' + groupButtonsHtml + '</div>' +
      '  </section>' +

      '  <div class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-2.5">' +
      '    <div class="flex flex-wrap items-center justify-between gap-2">' +
      '      <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">' + esc(activeGroup.name) + '</h3>' +
      '      <div class="flex items-center gap-2 flex-wrap">' +
      '        <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-cyan-500/15 text-slate-900 dark:text-cyan-200 border border-slate-300 dark:border-cyan-500/30">' + esc(activeGroup.systemVoltage) + '</span>' +
      summarizeBadge(activeGroupItems, 'Bảng màu dây & thông số VOM — ' + activeGroup.name) +
      '      </div>' +
      '    </div>' +
      '    <p class="text-base text-slate-700 dark:text-slate-200 leading-relaxed">' + esc(activeGroup.subtitle) + '</p>' +
      '    <p class="text-base text-sky-950 dark:text-cyan-100 bg-sky-50 dark:bg-cyan-950/40 border border-sky-300 dark:border-cyan-500/30 rounded-xl p-3.5 leading-relaxed">' +
      '      <strong class="font-bold">Đặc điểm hệ điện:</strong> ' + rich(activeGroup.generalNote) +
      '    </p>' +
      glossaryBar(activeGroup.generalNote) +
      '  </div>' +

      '  <search>' +
      '    <label for="wiring-search-input" class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Tìm nhanh cụm dây hoặc màu dây</label>' +
      '    <div class="relative">' +
      '      <input id="wiring-search-input" type="search" value="' + esc(state.searchQuery) + '" ' +
      '        placeholder="Ví dụ: tay ga, hall, học lệnh, phanh, màu cam..." ' +
      '        class="w-full min-h-[48px] pl-4 pr-14 rounded-xl border border-slate-300 dark:border-cyan-500/25 ' +
      '        bg-white dark:bg-[#111C33]/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-400 ' +
      '        focus:outline-none focus:ring-2 focus:ring-cyan-500 text-base sm:text-sm [&::-webkit-search-cancel-button]:hidden">' +
      '      <button type="button" data-action="clear-wiring-search" aria-label="Xóa từ khóa tìm kiếm"' +
      (state.searchQuery ? '' : ' hidden') +
      ' class="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center justify-center font-bold">✕</button>' +
      '    </div>' +
      '  </search>' +

      '  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start" id="wiring-clusters-list">' + clustersHtml + '</div>' +
      renderReferenceTables(data) +
      '</div>';

    if (window.App.Modules && window.App.Modules.visuals && typeof window.App.Modules.visuals.renderBikeMap === 'function') {
      window.App.Modules.visuals.renderBikeMap('wiring-bike-map-slot');
    }
    if (window.App.Modules && window.App.Modules.visuals && typeof window.App.Modules.visuals.renderPhaseBoxSvg === 'function') {
      window.App.Modules.visuals.renderPhaseBoxSvg('wiring-phase-box-slot');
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
    listEl.innerHTML = filteredClusters.length === 0
      ? renderEmptyClustersHtml()
      : filteredClusters.map(renderClusterCard).join('');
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

      window.addEventListener('app:measurements-updated', function () {
        if (containerRef) {
          renderContent();
        }
      });

      window.addEventListener('app:quick-jump', function (e) {
        var detail = (e && e.detail) || {};
        if (detail.kind === 'wire') {
          if (detail.groupId) state.selectedGroupId = detail.groupId;
          state.searchQuery = detail.query || '';
          renderContent();
          window.setTimeout(function () {
            var target = containerRef && containerRef.querySelector('#wiring-groups-section');
            if (target && typeof target.scrollIntoView === 'function') {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 60);
          return;
        }
        if (detail.kind === 'error_code') {
          window.setTimeout(function () {
            var target = containerRef && containerRef.querySelector('#error-codes-heading');
            if (target && typeof target.scrollIntoView === 'function') {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 60);
        }
      });

      containerRef.addEventListener('click', function (e) {
        var jumpGroupsBtn = e.target.closest('[data-action="jump-to-wire-groups"]');
        if (jumpGroupsBtn) {
          var sec = containerRef.querySelector('#wiring-groups-section');
          if (sec && typeof sec.scrollIntoView === 'function') {
            sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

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
