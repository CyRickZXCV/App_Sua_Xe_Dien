(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var STORAGE_KEY = 'ev_app_lessons_progress';
  var GLOSSARY_DIALOG_ID = 'glossary-modal-dialog';
  var containerRef = null;
  var roadmapEventBound = false;
  var state = {
    activeLessonId: null,
    completedIds: [],
    glossaryQuery: ''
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

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function rich(str) {
    if (window.App.Utils && typeof window.App.Utils.renderGlossaryRichText === 'function') {
      return window.App.Utils.renderGlossaryRichText(str);
    }
    return esc(str);
  }

  function glossaryBar(texts) {
    if (window.App.Utils && typeof window.App.Utils.renderGlossaryChipsBar === 'function') {
      return window.App.Utils.renderGlossaryChipsBar(texts);
    }
    return '';
  }

  function renderVomStep(stepObj) {
    if (window.App.Utils && typeof window.App.Utils.renderVomStepCard === 'function') {
      return window.App.Utils.renderVomStepCard(stepObj);
    }
    return '';
  }

  function bindSafeImages() {
    if (window.App.Utils && typeof window.App.Utils.bindSafeImages === 'function') {
      window.App.Utils.bindSafeImages(containerRef);
    }
  }

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) {
      return [];
    }
  }

  function saveProgress(ids) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
      // Safe fallback when storage fails
    }
  }

  function isCompleted(id) {
    return state.completedIds.indexOf(id) !== -1;
  }

  function toggleCompleted(id) {
    var idx = state.completedIds.indexOf(id);
    if (idx === -1) {
      state.completedIds.push(id);
    } else {
      state.completedIds.splice(idx, 1);
    }
    saveProgress(state.completedIds);

    if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
      window.App.Utils.announce(idx === -1 ? 'Đã đánh dấu nắm vững bài học.' : 'Đã bỏ đánh dấu nắm vững bài học.');
    }
  }

  function getLevelTheme(color) {
    if (color === 'emerald') {
      return {
        border: 'border-emerald-300 dark:border-emerald-800/80',
        iconBox: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400',
        badge: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700',
        bar: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-400'
      };
    }
    if (color === 'amber') {
      return {
        border: 'border-amber-300 dark:border-amber-800/80',
        iconBox: 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400',
        badge: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700',
        bar: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-400'
      };
    }
    return {
      border: 'border-sky-300 dark:border-sky-800/80',
      iconBox: 'bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-400',
      badge: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700',
      bar: 'bg-sky-500',
      text: 'text-sky-700 dark:text-sky-400'
    };
  }

  function getLevelsWithLessons(lessons) {
    var configuredLevels = (window.App.Data && window.App.Data.lessonLevels) || [];
    if (configuredLevels.length > 0) {
      return configuredLevels.map(function (lvl) {
        return {
          level: lvl,
          items: lessons.filter(function (l) {
            return l.levelId === lvl.id || l.level === lvl.title;
          })
        };
      }).filter(function (g) { return g.items.length > 0; });
    }

    // Fallback dynamic grouping by lesson.level if lessonLevels not provided
    var map = {};
    var order = [];
    lessons.forEach(function (l) {
      var key = l.level || 'Tổng hợp';
      if (!map[key]) {
        map[key] = [];
        order.push(key);
      }
      map[key].push(l);
    });
    return order.map(function (key, i) {
      return {
        level: {
          id: 'auto_' + i,
          code: 'Cấp ' + (i + 1),
          title: key,
          subtitle: '',
          badgeColor: i === 0 ? 'sky' : i === 1 ? 'amber' : 'emerald',
          icon: 'book-open'
        },
        items: map[key]
      };
    });
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function renderGlossaryListHtml(query) {
    var items = (window.App.Data && Array.isArray(window.App.Data.glossary)) ? window.App.Data.glossary : [];
    var q = normalizeText(query).trim();
    var filtered = q
      ? items.filter(function (it) {
          var hay = normalizeText([it.term, it.shortAlias, it.category, it.simpleExplain, it.workshopExample, it.watchOut].join(' '));
          return hay.indexOf(q) !== -1;
        })
      : items;

    if (filtered.length === 0) {
      return '<p class="text-base text-center text-slate-600 dark:text-slate-300 py-6">Không tìm thấy thuật ngữ khớp "' + esc(query) + '". Thử gõ: MOSFET, Hall, BMS, mô-ve, sụt áp.</p>';
    }

    return (
      '<ul class="space-y-3">' +
      filtered
        .map(function (it) {
          return (
            '<li class="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120] space-y-2">' +
            '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
            '    <div>' +
            '      <p class="text-base font-extrabold text-sky-800 dark:text-cyan-300">' + esc(it.term) + '</p>' +
            '      <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">' + esc(it.shortAlias) + '</p>' +
            '    </div>' +
            '    <span class="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-200 dark:bg-[#182744] text-slate-800 dark:text-slate-200">' + esc(it.category) + '</span>' +
            '  </div>' +
            '  <p class="text-base text-slate-800 dark:text-slate-100 leading-relaxed">' + esc(it.simpleExplain) + '</p>' +
            '  <p class="text-base text-emerald-950 dark:text-emerald-100 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 rounded-xl p-3 leading-relaxed">' +
            '    <strong class="text-emerald-800 dark:text-emerald-300">Ví dụ tại tiệm: </strong>' + esc(it.workshopExample) +
            '  </p>' +
            (it.watchOut
              ? '<p class="text-sm font-semibold text-amber-950 dark:text-amber-100 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-lg p-2.5 leading-relaxed"><strong class="text-amber-800 dark:text-amber-300">⚠ Lưu ý: </strong>' + esc(it.watchOut) + '</p>'
              : '') +
            '</li>'
          );
        })
        .join('') +
      '</ul>'
    );
  }

  function ensureGlossaryDialog() {
    var existing = document.getElementById(GLOSSARY_DIALOG_ID);
    if (existing) return existing;

    var items = (window.App.Data && Array.isArray(window.App.Data.glossary)) ? window.App.Data.glossary : [];
    var dialog = document.createElement('dialog');
    dialog.id = GLOSSARY_DIALOG_ID;
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'glossary-modal-heading');
    dialog.className =
      'w-[calc(100%-1.5rem)] max-w-2xl max-h-[85vh] rounded-2xl p-0 border border-slate-200/80 dark:border-cyan-500/25 ' +
      'bg-white dark:bg-[#111C33] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden';

    dialog.innerHTML =
      '<div class="flex flex-col max-h-[85vh]">' +
      '  <div class="p-4 border-b border-slate-200 dark:border-vscode-border flex items-center justify-between gap-2 shrink-0">' +
      '    <div class="flex items-center gap-2.5 min-w-0">' +
      '      <span class="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-400 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="book-marked" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <div class="min-w-0">' +
      '        <h2 id="glossary-modal-heading" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">Từ điển thuật ngữ (' + items.length + ')</h2>' +
      '        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">Giải thích bình dân cho người mới tinh</p>' +
      '      </div>' +
      '    </div>' +
      '    <form method="dialog">' +
      '      <button type="submit" value="close" class="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#182744] hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-sm text-slate-900 dark:text-white">Đóng</button>' +
      '    </form>' +
      '  </div>' +
      '  <div class="p-3.5 border-b border-slate-200 dark:border-cyan-500/20 shrink-0">' +
      '    <search>' +
      '      <label for="glossary-search-input" class="sr-only">Tìm thuật ngữ thợ xe điện</label>' +
      '      <input id="glossary-search-input" type="search" placeholder="Gõ từ lạ: MOSFET, Hall, mô-ve, BMS, đầu cốt, CAN..." ' +
      '        class="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-base focus:outline-none focus:ring-2 focus:ring-violet-500">' +
      '    </search>' +
      '  </div>' +
      '  <div id="glossary-modal-list" tabindex="0" role="region" aria-label="Danh sách thuật ngữ xe điện" class="p-4 overflow-y-auto flex-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500">' +
      renderGlossaryListHtml('') +
      '  </div>' +
      '</div>';

    document.body.appendChild(dialog);
    refreshIcons();

    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialog);
    }

    dialog.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'glossary-search-input') {
        state.glossaryQuery = e.target.value;
        var listEl = dialog.querySelector('#glossary-modal-list');
        if (listEl) listEl.innerHTML = renderGlossaryListHtml(state.glossaryQuery);
      }
    });

    dialog.addEventListener('close', function () {
      dialog.returnValue = '';
    });

    return dialog;
  }

  function renderGlossaryTriggerButton() {
    var glossaryCount = (window.App.Data && Array.isArray(window.App.Data.glossary)) ? window.App.Data.glossary.length : 0;
    if (glossaryCount === 0) return '';

    return (
      '<button type="button" data-action="open-glossary" ' +
      'class="w-full min-h-[48px] px-4 rounded-2xl border-2 border-violet-300 dark:border-violet-700/80 ' +
      'bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/40 dark:hover:bg-violet-950/70 ' +
      'text-violet-900 dark:text-violet-200 font-extrabold text-sm flex items-center justify-between gap-2 shadow-sm transition-colors">' +
      '  <span class="flex items-center gap-2">' +
      '    <i data-lucide="book-marked" aria-hidden="true" class="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0"></i>' +
      '    <span>Từ điển thuật ngữ thợ xe điện (' + glossaryCount + ')</span>' +
      '  </span>' +
      '  <span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-700 text-white shrink-0">Tra nhanh</span>' +
      '</button>'
    );
  }

  function renderOverallProgressCard(lessons, groups, currentLesson) {
    var total = lessons.length;
    var doneCount = lessons.filter(function (l) {
      return isCompleted(l.id);
    }).length;
    var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    var miniChips = groups
      .map(function (g) {
        var gDone = g.items.filter(function (l) { return isCompleted(l.id); }).length;
        var gTotal = g.items.length;
        var theme = getLevelTheme(g.level.badgeColor);
        return (
          '<button type="button" data-action="jump-to-level" data-level-id="' + esc(g.level.id) + '" ' +
          'class="min-h-[48px] px-2.5 py-2 rounded-xl border bg-slate-50 hover:bg-slate-100 dark:bg-vscode-bg dark:hover:bg-[#182744] ' + theme.border + ' text-center transition-colors">' +
          '  <span class="block text-xs font-extrabold ' + theme.text + '">' + esc(g.level.code) + '</span>' +
          '  <span class="block text-xs font-mono font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">' + gDone + '/' + gTotal + ' bài</span>' +
          '</button>'
        );
      })
      .join('');

    var resumeCta = currentLesson
      ? '<button type="button" data-action="open-lesson" data-lesson-id="' + esc(currentLesson.id) + '" ' +
        'class="w-full min-h-[52px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-700 to-emerald-700 hover:from-sky-800 hover:to-emerald-800 text-white font-extrabold text-sm sm:text-base shadow-sm flex items-center justify-between gap-2 text-left transition-all">' +
        '  <span class="min-w-0 truncate">' + (doneCount === 0 ? 'Bắt đầu ngay: ' : 'Tiếp tục học: ') + 'Bài ' + esc(currentLesson.number) + ' — ' + esc(currentLesson.title) + '</span>' +
        '  <i data-lucide="arrow-right" aria-hidden="true" class="w-5 h-5 shrink-0"></i>' +
        '</button>'
      : '<p class="text-sm font-bold text-emerald-800 dark:text-emerald-300">Xuất sắc! Bạn đã hoàn thành đủ ' + total + ' bài học — chuyển sang "Thử tay nghề (Quiz)" để tự kiểm tra nhé!</p>';

    return (
      '<section aria-label="Tổng tiến độ học tập" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3">' +
      '  <div class="flex items-center justify-between gap-2">' +
      '    <div class="flex items-center gap-2.5">' +
      '      <span class="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-500/15 text-sky-700 dark:text-cyan-400 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="route" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <div>' +
      '        <p class="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Lộ trình thợ mới • 3 Cấp độ</p>' +
      '        <p class="text-base font-extrabold text-slate-900 dark:text-white">Hoàn thành: ' + doneCount + ' / ' + total + ' bài</p>' +
      '      </div>' +
      '    </div>' +
      '    <span class="text-xl font-extrabold font-mono ' +
      (pct === 100 ? 'text-emerald-700 dark:text-emerald-400' : 'text-sky-700 dark:text-cyan-400') +
      '">' + pct + '%</span>' +
      '  </div>' +
      '  <div class="w-full h-3 rounded-full bg-slate-200 dark:bg-[#0B1120] border border-slate-300/60 dark:border-cyan-500/20 overflow-hidden" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tổng phần trăm bài học đã hoàn thành">' +
      '    <div class="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-cyan-500 to-emerald-400" style="width: ' + pct + '%"></div>' +
      '  </div>' +
      resumeCta +
      '  <div class="grid grid-cols-3 gap-2">' + miniChips + '</div>' +
      '</section>'
    );
  }

  function renderRoadmapByLevels(lessons) {
    var groups = getLevelsWithLessons(lessons);

    var currentLessonObj = null;
    var currentLessonId = null;
    for (var i = 0; i < lessons.length; i++) {
      if (!isCompleted(lessons[i].id)) {
        currentLessonId = lessons[i].id;
        currentLessonObj = lessons[i];
        break;
      }
    }

    var levelsHtml = groups
      .map(function (group) {
        var lvl = group.level;
        var items = group.items;
        var theme = getLevelTheme(lvl.badgeColor);
        var lvlDone = items.filter(function (l) { return isCompleted(l.id); }).length;
        var lvlPct = items.length > 0 ? Math.round((lvlDone / items.length) * 100) : 0;

        var stepsHtml = items
          .map(function (lesson, idx) {
            var done = isCompleted(lesson.id);
            var isCurrent = lesson.id === currentLessonId;
            var isLastInLevel = idx === items.length - 1;

            var nodeCircleClass = done
              ? 'bg-emerald-700 text-white border-emerald-600 shadow-sm'
              : isCurrent
              ? 'bg-sky-700 text-white border-sky-500 ring-4 ring-sky-500/25 shadow-md'
              : 'bg-slate-100 dark:bg-vscode-elevated text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border';

            var lineClass = done
              ? 'bg-emerald-500 dark:bg-emerald-600'
              : isCurrent
              ? 'bg-sky-400/70 dark:bg-sky-600/70'
              : 'bg-slate-300 dark:bg-vscode-border';

            var cardClass = isCurrent
              ? 'border-2 border-cyan-500 dark:border-cyan-400 bg-cyan-50/75 dark:bg-cyan-950/35 hover:bg-cyan-50 dark:hover:bg-cyan-950/50 shadow-md'
              : done
              ? 'border border-emerald-300 dark:border-emerald-500/35 bg-emerald-50/50 dark:bg-emerald-950/25 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 shadow-sm'
              : 'border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 hover:border-cyan-500 dark:hover:border-cyan-400/60 shadow-sm';

            var statusBadge = done
              ? '<span class="inline-flex items-center gap-1 text-xs font-extrabold px-2 py-0.5 rounded-md bg-emerald-700 text-white"><i data-lucide="check" aria-hidden="true" class="w-3 h-3"></i>Đã xong</span>'
              : isCurrent
              ? '<span class="inline-flex items-center gap-1 text-xs font-extrabold px-2 py-0.5 rounded-md bg-sky-700 text-white">● Đang học</span>'
              : '<span class="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 dark:bg-[#182744] dark:text-slate-200">Chưa học</span>';

            return (
              '<li id="roadmap-step-' + esc(lesson.number) + '" class="relative flex items-stretch gap-3 h-full">' +
              '  <div class="flex flex-col items-center shrink-0 w-9">' +
              '    <div class="w-9 h-9 rounded-full border-2 font-extrabold text-sm flex items-center justify-center shrink-0 z-10 ' + nodeCircleClass + '" aria-hidden="true">' +
              (done ? '<i data-lucide="check" class="w-4 h-4"></i>' : esc(lesson.number)) +
              '    </div>' +
              (!isLastInLevel ? '<div class="md:hidden w-1 flex-1 my-1 rounded-full ' + lineClass + '" aria-hidden="true"></div>' : '') +
              '  </div>' +
              '  <div class="flex-1 min-w-0 flex">' +
              '    <button type="button" data-action="open-lesson" data-lesson-id="' + esc(lesson.id) + '" ' +
              '      class="w-full h-full min-h-[76px] text-left rounded-2xl p-3.5 transition-all ' + cardClass + '">' +
              '      <div class="flex items-start justify-between gap-2">' +
              '        <div class="min-w-0 space-y-1.5">' +
              '          <div class="flex flex-wrap items-center gap-1.5">' +
              '            <span class="text-xs font-extrabold uppercase tracking-wider ' +
              (isCurrent ? 'text-sky-700 dark:text-cyan-400' : done ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400') +
              '">Bài ' + esc(lesson.number) + '</span>' +
              statusBadge +
              '            <span class="text-xs text-slate-600 dark:text-slate-400 inline-flex items-center gap-1">' +
              '              <i data-lucide="clock" aria-hidden="true" class="w-3.5 h-3.5"></i>' + esc(lesson.duration) +
              '            </span>' +
              '          </div>' +
              '          <h3 class="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">' + esc(lesson.title) + '</h3>' +
              '          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">' + esc(lesson.summary) + '</p>' +
              (lesson.visualLabel
                ? '<div class="pt-0.5 flex flex-wrap gap-1.5"><span class="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md bg-violet-100 text-violet-900 dark:bg-violet-950/70 dark:text-violet-300 border border-violet-300 dark:border-violet-700">' +
                  '<i data-lucide="compass" aria-hidden="true" class="w-3.5 h-3.5"></i>' + esc(lesson.visualLabel) +
                  '</span>' +
                  (Array.isArray(lesson.mediaIds) && lesson.mediaIds.length > 0
                    ? '<span class="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-300 dark:border-amber-700"><i data-lucide="camera" aria-hidden="true" class="w-3.5 h-3.5"></i>Ảnh xưởng (' + lesson.mediaIds.length + ')</span>'
                    : '') +
                  '</div>'
                : '') +
              (isCurrent
                ? '<p class="text-xs font-extrabold text-sky-700 dark:text-cyan-300 pt-0.5">Vào học Bài ' + esc(lesson.number) + ' ngay →</p>'
                : '') +
              '        </div>' +
              '        <span class="text-slate-400 dark:text-cyan-400/70 shrink-0 mt-1" aria-hidden="true">' +
              '          <i data-lucide="chevron-right" class="w-5 h-5"></i>' +
              '        </span>' +
              '      </div>' +
              '    </button>' +
              '  </div>' +
              '</li>'
            );
          })
          .join('');

        return (
          '<section id="level-section-' + esc(lvl.id) + '" aria-labelledby="level-heading-' + esc(lvl.id) + '" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white/95 dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 sm:p-5 space-y-4 shadow-sm scroll-mt-20">' +
          '  <div class="space-y-2">' +
          '    <div class="flex items-start justify-between gap-2">' +
          '      <div class="flex items-start gap-2.5">' +
          '        <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ' + theme.iconBox + '">' +
          '          <i data-lucide="' + esc(lvl.icon || 'book-open') + '" aria-hidden="true" class="w-5 h-5"></i>' +
          '        </span>' +
          '        <div>' +
          '          <h2 id="level-heading-' + esc(lvl.id) + '" class="text-base font-extrabold text-slate-900 dark:text-white leading-tight">' + esc(lvl.title) + '</h2>' +
          (lvl.subtitle ? '<p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5">' + esc(lvl.subtitle) + '</p>' : '') +
          '        </div>' +
          '      </div>' +
          '      <span class="text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg border shrink-0 ' + theme.badge + '">' + lvlDone + '/' + items.length + ' (' + lvlPct + '%)</span>' +
          '    </div>' +
          '    <div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-[#0B1120] overflow-hidden" role="progressbar" aria-valuenow="' + lvlPct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ ' + esc(lvl.title) + '">' +
          '      <div class="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-cyan-500 to-emerald-400" style="width: ' + lvlPct + '%"></div>' +
          '    </div>' +
          '  </div>' +
          '  <ol class="grid grid-cols-1 md:grid-cols-2 gap-4">' + stepsHtml + '</ol>' +
          '</section>'
        );
      })
      .join('');

    return (
      '<div class="space-y-4">' +
      renderGlossaryTriggerButton() +
      renderOverallProgressCard(lessons, groups, currentLessonObj) +
      levelsHtml +
      '</div>'
    );
  }

  function renderLessonDetail(lessons, lesson) {
    var done = isCompleted(lesson.id);
    var currentIdx = lessons.findIndex(function (l) {
      return l.id === lesson.id;
    });
    var prevLesson = currentIdx > 0 ? lessons[currentIdx - 1] : null;
    var nextLesson = currentIdx >= 0 && currentIdx < lessons.length - 1 ? lessons[currentIdx + 1] : null;

    var levelColor = lesson.levelId === 'level_3' ? 'emerald' : lesson.levelId === 'level_2' ? 'amber' : 'sky';
    var theme = getLevelTheme(levelColor);

    var objectivesHtml = (lesson.objectives || [])
      .map(function (obj) {
        return '<li class="flex items-start gap-2"><span class="text-sky-700 dark:text-cyan-400 font-bold shrink-0">•</span><span>' + rich(obj) + '</span></li>';
      })
      .join('');

    var sectionsHtml = (lesson.sections || [])
      .map(function (sec) {
        var pointsHtml = (sec.points || [])
          .map(function (pt) {
            return '<li class="leading-relaxed whitespace-pre-line">' + rich(pt) + '</li>';
          })
          .join('');

        var dangerHtml = sec.dangerBox
          ? '<div role="alert" class="p-3.5 rounded-xl border-2 border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-950/50 text-red-950 dark:text-red-100 text-base space-y-1">' +
            '  <p class="font-extrabold text-red-800 dark:text-red-300 text-xs uppercase tracking-wider">⚠ Cảnh báo an toàn bắt buộc — Đọc trước khi làm</p>' +
            '  <p class="font-bold leading-relaxed">' + rich(sec.dangerBox) + '</p>' +
            '</div>'
          : '';

        var vomHtml = sec.vomBox
          ? '<div class="mt-2">' +
            renderVomStep({
              measurementId: sec.vomBox.id,
              title: 'Đo VOM thực tế',
              vomRange: sec.vomBox.range,
              blackProbe: sec.vomBox.blackProbe,
              redProbe: sec.vomBox.redProbe,
              diagramType: sec.vomBox.diagramType,
              normalSpec: sec.vomBox.normal,
              faultSpec: sec.vomBox.fault,
              hideConfidenceBadge: true
            }) +
            '</div>'
          : '';

        var secGlossaryTexts = [sec.heading, sec.dangerBox || ''].concat(sec.points || []);
        if (sec.vomBox) {
          secGlossaryTexts.push(sec.vomBox.blackProbe || '', sec.vomBox.redProbe || '', sec.vomBox.normal || '', sec.vomBox.fault || '');
        }

        return (
          '<section class="rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 p-4 sm:p-5 space-y-3 shadow-sm">' +
          '  <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">' + esc(sec.heading) + '</h3>' +
          dangerHtml +
          '  <ul class="list-disc pl-5 space-y-2.5 text-base text-slate-800 dark:text-slate-100">' + pointsHtml + '</ul>' +
          vomHtml +
          glossaryBar(secGlossaryTexts) +
          '</section>'
        );
      })
      .join('');

    var visualSlotHtml =
      (lesson.visualWidget ? '<div id="lesson-visual-slot"></div>' : '') +
      (lesson.extraVisualWidget ? '<div id="lesson-extra-visual-slot"></div>' : '');

    var realPhotoSlotHtml = '';
    if (Array.isArray(lesson.mediaIds) && lesson.mediaIds.length > 0 &&
        window.App.Modules && window.App.Modules.visuals &&
        typeof window.App.Modules.visuals.renderMediaGallery === 'function') {
      realPhotoSlotHtml = window.App.Modules.visuals.renderMediaGallery(lesson.mediaIds, { columns: 1 });
    }

    var lessonVomBoxes = (lesson.sections || [])
      .map(function (s) { return s && s.vomBox ? s.vomBox : null; })
      .filter(Boolean);
    var lessonSummaryBadgeHtml = '';
    if (lessonVomBoxes.length > 0 && window.App.Utils && typeof window.App.Utils.summarizeConfidence === 'function') {
      lessonSummaryBadgeHtml = window.App.Utils.renderConfidenceBadge(
        window.App.Utils.summarizeConfidence(lessonVomBoxes, 'Thông số đo VOM — Bài ' + lesson.number)
      );
    }

    return (
      '<div class="space-y-4">' +
      '  <div class="flex items-center justify-between gap-2 flex-wrap">' +
      '    <button type="button" data-action="back-to-lessons" ' +
      '      class="min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-surface hover:bg-slate-100 dark:hover:bg-vscode-elevated font-semibold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">' +
      '      <i data-lucide="arrow-left" aria-hidden="true" class="w-4 h-4"></i><span>Về Lộ trình ' + lessons.length + ' bài</span>' +
      '    </button>' +
      '    <div class="flex items-center gap-1.5">' +
      '      <button type="button" data-action="open-glossary" ' +
      '        class="min-h-[48px] px-3 rounded-xl border border-violet-300 dark:border-violet-700 bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/50 text-violet-900 dark:text-violet-200 font-bold text-xs flex items-center gap-1.5">' +
      '        <i data-lucide="book-marked" aria-hidden="true" class="w-4 h-4"></i><span>Từ điển</span>' +
      '      </button>' +
      '      <span class="text-xs font-bold px-2.5 py-1 rounded-lg border ' + theme.badge + '">' + esc(lesson.level) + '</span>' +
      '    </div>' +
      '  </div>' +

      '  <article class="rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 p-4 sm:p-5 space-y-3 shadow-sm">' +
      '    <div class="flex items-center justify-between gap-2 flex-wrap">' +
      '      <p class="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-cyan-400">Bài ' + esc(lesson.number) + ' / ' + lessons.length + ' • ' + esc(lesson.duration) + '</p>' +
      lessonSummaryBadgeHtml +
      '    </div>' +
      '    <h2 class="text-xl font-extrabold text-slate-900 dark:text-white leading-snug">' + esc(lesson.title) + '</h2>' +
      '    <p class="text-base text-slate-800 dark:text-slate-200 leading-relaxed">' + rich(lesson.summary) + '</p>' +
      '    <div class="rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-300 dark:border-sky-700 p-3.5 space-y-2">' +
      '      <p class="text-xs font-extrabold uppercase tracking-wider text-sky-900 dark:text-sky-300">Mục tiêu cần nắm</p>' +
      '      <ul class="space-y-1.5 text-base text-slate-900 dark:text-slate-100 leading-relaxed">' + objectivesHtml + '</ul>' +
      '    </div>' +
      glossaryBar([lesson.summary || ''].concat(lesson.objectives || [])) +
      '  </article>' +

      visualSlotHtml +

      realPhotoSlotHtml +

      sectionsHtml +

      '  <div class="rounded-2xl border border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-1.5">' +
      '    <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">Ghi nhớ cốt lõi tại xưởng</p>' +
      '    <p class="text-base font-bold text-emerald-950 dark:text-emerald-100 leading-relaxed">' + rich(lesson.keyTakeaway) + '</p>' +
      glossaryBar(lesson.keyTakeaway || '') +
      '  </div>' +

      '  <button type="button" data-action="toggle-mastered" data-lesson-id="' + esc(lesson.id) + '" ' +
      '    aria-pressed="' + (done ? 'true' : 'false') + '" ' +
      '    class="w-full min-h-[52px] px-4 rounded-2xl font-bold text-base transition-colors border-2 flex items-center justify-center gap-2 ' +
      (done
        ? 'bg-emerald-700 hover:bg-emerald-800 border-emerald-700 text-white'
        : 'bg-white dark:bg-[#111C33] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border-emerald-600 text-emerald-800 dark:text-emerald-300') +
      '">' +
      '    <i data-lucide="' + (done ? 'check-circle-2' : 'circle') + '" aria-hidden="true" class="w-5 h-5 shrink-0"></i>' +
      '    <span>' + (done ? 'Đã xong Bài ' + esc(lesson.number) + ' (Bấm để bỏ đánh dấu)' : 'Đánh dấu "Đã nắm vững" Bài ' + esc(lesson.number)) + '</span>' +
      '  </button>' +

      '  <div class="grid grid-cols-2 gap-2 pt-1">' +
      (prevLesson
        ? '<button type="button" data-action="open-lesson" data-lesson-id="' + esc(prevLesson.id) + '" class="min-h-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-white dark:bg-[#111C33] hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100">← Bài ' + esc(prevLesson.number) + '</button>'
        : '<div></div>') +
      (nextLesson
        ? '<button type="button" data-action="open-lesson" data-lesson-id="' + esc(nextLesson.id) + '" class="min-h-[48px] px-3 rounded-xl bg-sky-700 hover:bg-sky-800 text-sm font-bold text-white">Bài ' + esc(nextLesson.number) + ' →</button>'
        : '<button type="button" data-action="back-to-lessons" class="min-h-[48px] px-3 rounded-xl bg-sky-700 hover:bg-sky-800 text-sm font-bold text-white">Về Lộ trình</button>') +
      '  </div>' +
      '</div>'
    );
  }

  function mountLessonVisual(lesson) {
    if (!lesson) return;
    var visuals = window.App && window.App.Modules && window.App.Modules.visuals;
    if (!visuals) return;

    if (lesson.visualWidget && typeof visuals[lesson.visualWidget] === 'function') {
      visuals[lesson.visualWidget]('lesson-visual-slot');
    }
    if (lesson.extraVisualWidget && typeof visuals[lesson.extraVisualWidget] === 'function') {
      visuals[lesson.extraVisualWidget]('lesson-extra-visual-slot');
    }
  }

  function renderContent() {
    if (!containerRef) return;
    var lessons = (window.App.Data && window.App.Data.lessons) || [];
    if (lessons.length === 0) {
      containerRef.innerHTML =
        '<div class="p-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300">' +
        'Không tìm thấy dữ liệu bài học (data/lessons.js).' +
        '</div>';
      return;
    }

    if (state.activeLessonId) {
      var found = lessons.find(function (l) {
        return l.id === state.activeLessonId;
      });
      if (found) {
        containerRef.innerHTML = renderLessonDetail(lessons, found);
        mountLessonVisual(found);
        bindSafeImages();
        refreshIcons();
        return;
      }
      state.activeLessonId = null;
    }

    containerRef.innerHTML = renderRoadmapByLevels(lessons);
    bindSafeImages();
    refreshIcons();
  }

  window.App.Modules.learning = {
    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;
      state.completedIds = loadProgress();
      renderContent();
    },

    init: function () {
      state.completedIds = loadProgress();

      if (!roadmapEventBound) {
        roadmapEventBound = true;
        window.addEventListener('app:open-roadmap', function (e) {
          var detail = (e && e.detail) || {};
          state.activeLessonId = detail.openLessonId || null;
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      if (!containerRef || containerRef.dataset.learningBound === '1') return;
      containerRef.dataset.learningBound = '1';

      window.addEventListener('app:measurements-updated', function () {
        if (containerRef && state.activeLessonId) {
          renderContent();
        }
      });

      window.addEventListener('app:quick-jump', function (e) {
        var detail = (e && e.detail) || {};
        if (detail.kind === 'lesson' && detail.id) {
          state.activeLessonId = detail.id;
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });

      containerRef.addEventListener('click', function (e) {
        var jumpLvl = e.target.closest('[data-action="jump-to-level"]');
        if (jumpLvl) {
          var levelId = jumpLvl.getAttribute('data-level-id');
          var sec = levelId && containerRef.querySelector('#level-section-' + levelId);
          if (sec && typeof sec.scrollIntoView === 'function') {
            sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

        var openBtn = e.target.closest('[data-action="open-lesson"]');
        if (openBtn) {
          state.activeLessonId = openBtn.getAttribute('data-lesson-id');
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        var glossaryBtn = e.target.closest('[data-action="open-glossary"]');
        if (glossaryBtn) {
          var gDialog = ensureGlossaryDialog();
          if (gDialog && typeof gDialog.showModal === 'function') {
            gDialog.showModal();
          }
          return;
        }

        var backBtn = e.target.closest('[data-action="back-to-lessons"]');
        if (backBtn) {
          state.activeLessonId = null;
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        var toggleBtn = e.target.closest('[data-action="toggle-mastered"]');
        if (toggleBtn) {
          var lid = toggleBtn.getAttribute('data-lesson-id');
          if (lid) {
            toggleCompleted(lid);
            renderContent();
          }
        }
      });
    }
  };
})();
