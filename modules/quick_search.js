(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var dialogEl = null;
  var lastQuery = '';
  var boundGlobal = false;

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

  function norm(str) {
    return String(str == null ? '' : str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function getChips() {
    var wt = window.App.Data && window.App.Data.workshopTools;
    return (wt && Array.isArray(wt.quickSearchChips)) ? wt.quickSearchChips : [];
  }

  function matchesAllTokens(haystackNorm, tokens) {
    for (var i = 0; i < tokens.length; i++) {
      if (haystackNorm.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  function searchAll(rawQuery) {
    var qNorm = norm(rawQuery);
    if (!qNorm) return [];
    var tokens = qNorm.split(' ').filter(Boolean);
    var D = window.App.Data || {};
    var groups = [];

    // 1. Decision Tree Branches
    var branches = (D.decisionTree && D.decisionTree.branches) || [];
    var branchHits = [];
    branches.forEach(function (b) {
      var hay = norm([b.shortLabel, b.title, b.description].join(' '));
      if (matchesAllTokens(hay, tokens)) {
        branchHits.push({
          kind: 'branch',
          id: b.id,
          title: b.title,
          subtitle: b.shortLabel + ' • Hỏi đáp từng bước' + (b.requiresSafetyGate ? ' (Có Khóa an toàn VOM)' : '')
        });
      }
    });
    if (branchHits.length) groups.push({ label: 'Cây bắt bệnh Có/Không', icon: 'git-branch', items: branchHits });

    // 2. Common Issues
    var issues = D.commonIssues || [];
    var issueHits = [];
    issues.forEach(function (iss) {
      var hay = norm([iss.title, iss.symptom, iss.quickSummary, (iss.causes || []).join(' ')].join(' '));
      if (matchesAllTokens(hay, tokens)) {
        issueHits.push({
          kind: 'issue',
          id: iss.id,
          title: iss.title,
          subtitle: iss.symptom || iss.quickSummary || 'Ca bệnh phổ biến'
        });
      }
    });
    if (issueHits.length) groups.push({ label: '22 Ca bệnh mẫu', icon: 'wrench', items: issueHits.slice(0, 6) });

    // 3. Wires & Dashboard Error Codes
    var wd = D.wiringData || {};
    var wireHits = [];
    (wd.dashboardErrorCodes || []).forEach(function (ec) {
      var hay = norm([ec.symbol, ec.name, ec.appliesTo, ec.meaning, ec.firstCheck].join(' '));
      if (matchesAllTokens(hay, tokens)) {
        wireHits.push({
          kind: 'error_code',
          id: ec.id,
          query: rawQuery,
          title: 'Mã lỗi: ' + (ec.name || ec.symbol || ''),
          subtitle: (ec.appliesTo ? ec.appliesTo + ' • ' : '') + (ec.meaning || '')
        });
      }
    });
    (wd.groups || []).forEach(function (g) {
      (g.clusters || []).forEach(function (cl) {
        (cl.wires || []).forEach(function (w) {
          var hay = norm([g.name, cl.title, w.colorName, w.function, w.vomCheck, w.note].join(' '));
          if (matchesAllTokens(hay, tokens)) {
            wireHits.push({
              kind: 'wire',
              id: w.id,
              groupId: g.id,
              query: cl.title,
              title: w.colorName + ' — ' + w.function,
              subtitle: g.name + ' • ' + cl.title
            });
          }
        });
      });
    });
    if (wireHits.length) groups.push({ label: 'Màu dây & Mã lỗi đồng hồ', icon: 'cable', items: wireHits.slice(0, 6) });

    // 4. Lessons
    var lessons = D.lessons || [];
    var lessonHits = [];
    lessons.forEach(function (l) {
      var secText = (l.sections || []).map(function (s) { return (s.heading || '') + ' ' + (s.points || []).join(' '); }).join(' ');
      var hay = norm(['Bài ' + l.number, l.title, l.summary, secText].join(' '));
      if (matchesAllTokens(hay, tokens)) {
        lessonHits.push({
          kind: 'lesson',
          id: l.id,
          title: 'Bài ' + l.number + ': ' + l.title,
          subtitle: l.summary || ''
        });
      }
    });
    if (lessonHits.length) groups.push({ label: 'Bài học thực chiến (17)', icon: 'graduation-cap', items: lessonHits.slice(0, 5) });

    // 5. Glossary Terms
    var glossary = D.glossary || [];
    var termHits = [];
    glossary.forEach(function (t) {
      var hay = norm([t.term, t.simple, t.workshopTip, (t.matchTerms || []).join(' ')].join(' '));
      if (matchesAllTokens(hay, tokens)) {
        termHits.push({
          kind: 'glossary',
          id: t.id,
          title: t.term,
          subtitle: t.simple
        });
      }
    });
    if (termHits.length) groups.push({ label: 'Từ điển thuật ngữ', icon: 'book-open-text', items: termHits.slice(0, 5) });

    return groups;
  }

  function dispatchJump(hit) {
    if (!hit) return;
    if (dialogEl && dialogEl.open) dialogEl.close();

    if (hit.kind === 'glossary') {
      if (window.App.Utils && typeof window.App.Utils.openGlossaryTerm === 'function') {
        window.App.Utils.openGlossaryTerm(hit.id);
      }
      return;
    }

    if (hit.kind === 'branch' || hit.kind === 'issue') {
      window.dispatchEvent(new CustomEvent('app:navigate', { detail: { tab: 'diagnoser' } }));
    } else if (hit.kind === 'wire' || hit.kind === 'error_code') {
      window.dispatchEvent(new CustomEvent('app:navigate', { detail: { tab: 'wiring' } }));
    } else if (hit.kind === 'lesson') {
      window.dispatchEvent(new CustomEvent('app:navigate', { detail: { tab: 'learn', subtab: 'lessons' } }));
    }

    window.dispatchEvent(new CustomEvent('app:quick-jump', { detail: hit }));
  }

  function renderResultsMarkup(query) {
    var trimmed = String(query || '').trim();
    if (!trimmed) {
      var chips = getChips();
      return (
        '<div class="space-y-3">' +
        '  <p class="text-sm font-bold text-slate-700 dark:text-slate-300">Chạm nhanh từ khóa hay gặp tại xưởng:</p>' +
        '  <div class="flex flex-wrap gap-2">' +
        chips.map(function (c) {
          return (
            '<button type="button" data-qs-chip="' + esc(c.query) + '" ' +
            'class="min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-slate-50 hover:bg-sky-50 dark:bg-[#182744] dark:hover:bg-[#1f3256] text-slate-900 dark:text-cyan-100 font-bold text-sm transition-colors">' +
            esc(c.label) +
            '</button>'
          );
        }).join('') +
        '  </div>' +
        '  <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Tìm 1 lần ra đủ <strong>6 nhánh bắt bệnh</strong>, <strong>22 ca bệnh mẫu</strong>, <strong>73 dây điện &amp; mã lỗi</strong>, <strong>17 bài học</strong> và <strong>23 thuật ngữ</strong> (gõ không dấu vẫn ra).</p>' +
        '</div>'
      );
    }

    var groups = searchAll(trimmed);
    if (!groups.length) {
      return (
        '<div class="p-5 text-center rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120] space-y-2">' +
        '  <p class="text-base font-extrabold text-slate-900 dark:text-white">Không tìm thấy mục nào khớp "' + esc(trimmed) + '"</p>' +
        '  <p class="text-sm text-slate-600 dark:text-slate-300">Thử từ khóa ngắn hơn (vd: tay ga, hall, 12V, chữ P, sạc, CB) hoặc bấm AI Soi Ảnh để hỏi trực tiếp.</p>' +
        '  <button type="button" data-qs-open-ai="1" class="mt-1 min-h-[48px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm">Mở AI Soi Ảnh &amp; Hỏi ca lạ</button>' +
        '</div>'
      );
    }

    var totalHits = 0;
    groups.forEach(function (g) { totalHits += g.items.length; });

    return (
      '<div class="space-y-4">' +
      '  <p class="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">Tìm thấy ' + totalHits + ' kết quả phù hợp</p>' +
      groups.map(function (g) {
        return (
          '<section class="space-y-2">' +
          '  <h3 class="text-xs font-extrabold uppercase tracking-wider text-sky-800 dark:text-cyan-300 flex items-center gap-1.5">' +
          '    <i data-lucide="' + esc(g.icon) + '" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
          '    <span>' + esc(g.label) + '</span>' +
          '  </h3>' +
          '  <ul class="space-y-2">' +
          g.items.map(function (it) {
            return (
              '<li>' +
              '  <button type="button" data-qs-kind="' + esc(it.kind) + '" data-qs-id="' + esc(it.id) + '" ' +
              (it.groupId ? 'data-qs-group="' + esc(it.groupId) + '" ' : '') +
              (it.query ? 'data-qs-query="' + esc(it.query) + '" ' : '') +
              '    class="w-full min-h-[52px] text-left px-3.5 py-3 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 hover:bg-sky-50 dark:bg-[#0B1120] dark:hover:bg-[#182744] transition-colors flex items-center justify-between gap-2">' +
              '    <span class="min-w-0">' +
              '      <span class="block text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">' + esc(it.title) + '</span>' +
              (it.subtitle ? '<span class="block text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">' + esc(it.subtitle) + '</span>' : '') +
              '    </span>' +
              '    <i data-lucide="chevron-right" aria-hidden="true" class="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0"></i>' +
              '  </button>' +
              '</li>'
            );
          }).join('') +
          '  </ul>' +
          '</section>'
        );
      }).join('') +
      '</div>'
    );
  }

  function updateResults() {
    if (!dialogEl) return;
    var input = dialogEl.querySelector('#ev-qs-input');
    var clearBtn = dialogEl.querySelector('#ev-qs-clear');
    var body = dialogEl.querySelector('#ev-qs-results');
    if (!input || !body) return;
    lastQuery = input.value || '';
    if (clearBtn) clearBtn.hidden = !lastQuery;
    body.innerHTML = renderResultsMarkup(lastQuery);
    refreshIcons();
  }

  function ensureDialog() {
    if (dialogEl) return dialogEl;
    dialogEl = document.createElement('dialog');
    dialogEl.id = 'ev-quick-search-dialog';
    dialogEl.setAttribute('closedby', 'any');
    dialogEl.setAttribute('aria-labelledby', 'ev-qs-title');
    dialogEl.className =
      'w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] max-w-2xl max-h-[88vh] rounded-2xl p-0 border border-slate-300 dark:border-cyan-500/35 ' +
      'bg-white dark:bg-[#111C33] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden m-auto';

    dialogEl.innerHTML =
      '<div class="flex flex-col max-h-[88vh]">' +
      '  <div class="px-4 py-3.5 border-b border-slate-200 dark:border-cyan-500/20 flex items-center justify-between gap-2">' +
      '    <h2 id="ev-qs-title" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">' +
      '      <i data-lucide="search" aria-hidden="true" class="w-5 h-5 text-sky-700 dark:text-cyan-400 shrink-0"></i>' +
      '      <span>Tìm nhanh toàn sổ tay</span>' +
      '    </h2>' +
      '    <button type="button" data-qs-close="1" aria-label="Đóng tìm nhanh" ' +
      '      class="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#182744] text-slate-800 dark:text-slate-100 font-bold text-sm">Đóng</button>' +
      '  </div>' +
      '  <form id="ev-qs-form" class="p-3.5 border-b border-slate-200 dark:border-cyan-500/20 bg-slate-50/80 dark:bg-[#0B1120]/60">' +
      '    <label for="ev-qs-input" class="sr-only">Nhập triệu chứng, mã lỗi, màu dây, bài học hoặc thuật ngữ</label>' +
      '    <div class="relative flex items-center gap-2">' +
      '      <input id="ev-qs-input" type="search" autocomplete="off" ' +
      '        placeholder="Gõ triệu chứng, màu dây, mã lỗi, thuật ngữ..." ' +
      '        class="w-full min-h-[48px] pl-4 pr-14 rounded-xl border border-slate-300 dark:border-cyan-500/30 bg-white dark:bg-[#111C33] text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 text-base focus:outline-none focus:ring-2 focus:ring-cyan-500 [&::-webkit-search-cancel-button]:hidden">' +
      '      <button type="button" id="ev-qs-clear" aria-label="Xóa từ khóa tìm nhanh" hidden ' +
      '        class="absolute right-1 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white font-bold flex items-center justify-center">✕</button>' +
      '    </div>' +
      '  </form>' +
      '  <div id="ev-qs-results" class="p-4 overflow-y-auto flex-1"></div>' +
      '</div>';

    document.body.appendChild(dialogEl);

    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialogEl);
    }

    var input = dialogEl.querySelector('#ev-qs-input');
    var form = dialogEl.querySelector('#ev-qs-form');
    var clearBtn = dialogEl.querySelector('#ev-qs-clear');

    input.addEventListener('input', updateResults);

    // IME-safe Enter handling (Vietnamese Telex/VNI + Safari keyCode 229 fallback)
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (event.isComposing || event.keyCode === 229) return;
        var firstHitBtn = dialogEl.querySelector('#ev-qs-results button[data-qs-kind]');
        if (firstHitBtn) firstHitBtn.click();
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
    });

    clearBtn.addEventListener('click', function () {
      input.value = '';
      updateResults();
      input.focus();
    });

    dialogEl.addEventListener('click', function (event) {
      var closeBtn = event.target.closest('[data-qs-close]');
      if (closeBtn) {
        dialogEl.close();
        return;
      }
      var chipBtn = event.target.closest('[data-qs-chip]');
      if (chipBtn) {
        input.value = chipBtn.getAttribute('data-qs-chip') || '';
        updateResults();
        return;
      }
      var aiBtn = event.target.closest('[data-qs-open-ai]');
      if (aiBtn) {
        dialogEl.close();
        window.dispatchEvent(new CustomEvent('app:open-ai'));
        return;
      }
      var hitBtn = event.target.closest('[data-qs-kind]');
      if (hitBtn) {
        dispatchJump({
          kind: hitBtn.getAttribute('data-qs-kind'),
          id: hitBtn.getAttribute('data-qs-id'),
          groupId: hitBtn.getAttribute('data-qs-group') || '',
          query: hitBtn.getAttribute('data-qs-query') || ''
        });
      }
    });

    return dialogEl;
  }

  function openModal(initialQuery) {
    var d = ensureDialog();
    var input = d.querySelector('#ev-qs-input');
    if (typeof initialQuery === 'string') {
      input.value = initialQuery;
    } else if (lastQuery) {
      input.value = lastQuery;
    }
    updateResults();
    if (!d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
    setTimeout(function () {
      if (input) input.focus();
    }, 30);
  }

  window.App.Modules.quickSearch = {
    render: function () {},

    init: function () {
      if (boundGlobal) return;
      boundGlobal = true;

      window.addEventListener('app:open-quick-search', function (event) {
        var q = event && event.detail && typeof event.detail.query === 'string' ? event.detail.query : undefined;
        openModal(q);
      });

      document.addEventListener('click', function (event) {
        var trigger = event.target.closest('[data-action="open-quick-search"]');
        if (!trigger) return;
        openModal();
      });

      document.addEventListener('keydown', function (event) {
        var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        var inInput = tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable);
        if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 'k') {
          event.preventDefault();
          openModal();
          return;
        }
        if (!inInput && event.key === '/' && !document.querySelector('dialog[open]')) {
          event.preventDefault();
          openModal();
        }
      });
    },

    open: openModal
  };
})();
