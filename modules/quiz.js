(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var BEST_PCT_KEY = 'ev_app_quiz_best_pct';
  var containerRef = null;
  var state = {
    mode: 'quick10', // 'quick10' | 'full20'
    deck: [],        // active array of question objects
    currentIndex: 0,
    selectedOptionId: null,
    answers: [],     // [{ questionId, number, level, tag, isCorrect }]
    finished: false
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

  function loadBestPct() {
    try {
      var val = parseInt(window.localStorage.getItem(BEST_PCT_KEY), 10);
      return isNaN(val) ? null : val;
    } catch (e) {
      return null;
    }
  }

  function saveBestPct(pct) {
    try {
      var prev = loadBestPct();
      if (prev === null || pct > prev) {
        window.localStorage.setItem(BEST_PCT_KEY, String(pct));
      }
    } catch (e) {
      // Safe storage fallback
    }
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildDeck(mode) {
    var quizData = window.App.Data && window.App.Data.quizData;
    var allQuestions = (quizData && Array.isArray(quizData.questions)) ? quizData.questions : [];
    if (mode === 'quick10') {
      return shuffleArray(allQuestions).slice(0, Math.min(10, allQuestions.length));
    }
    return allQuestions.slice();
  }

  function startMode(mode) {
    state.mode = mode === 'full20' ? 'full20' : 'quick10';
    state.deck = buildDeck(state.mode);
    state.currentIndex = 0;
    state.selectedOptionId = null;
    state.answers = [];
    state.finished = false;
  }

  function getLevelBadgeClass(level) {
    if (level === 'Bẫy thợ mới') {
      return 'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/70 dark:text-red-300 dark:border-red-700';
    }
    if (level === 'Thực hành VOM') {
      return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700';
    }
    return 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700';
  }

  function findRank(ranks, pct) {
    var sorted = (ranks || []).slice().sort(function (a, b) {
      return (b.minPercent || 0) - (a.minPercent || 0);
    });
    for (var i = 0; i < sorted.length; i++) {
      if (pct >= (sorted[i].minPercent || 0)) {
        return sorted[i];
      }
    }
    return {
      title: 'Hoàn thành bài kiểm tra',
      badge: 'Kết quả',
      color: 'sky',
      advice: ''
    };
  }

  function getScoreCount() {
    return state.answers.filter(function (a) {
      return a.isCorrect;
    }).length;
  }

  function renderModeBar(totalPool) {
    var isQuick = state.mode === 'quick10';
    return (
      '<section aria-label="Chọn chế độ luyện Quiz" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-3.5 shadow-sm space-y-2">' +
      '  <p class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-vscode-muted">Chọn chế độ thử tay nghề (Kho ' + totalPool + ' tình huống)</p>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
      '    <button type="button" data-action="select-quiz-mode" data-quiz-mode="quick10" aria-pressed="' + (isQuick ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3.5 rounded-xl border-2 font-extrabold text-sm flex items-center justify-center gap-1.5 transition-colors ' +
      (isQuick
        ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
        : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25 hover:border-sky-600') +
      '">' +
      '      <i data-lucide="shuffle" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>Luyện nhanh 10 câu ngẫu nhiên</span>' +
      '    </button>' +
      '    <button type="button" data-action="select-quiz-mode" data-quiz-mode="full20" aria-pressed="' + (!isQuick ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3.5 rounded-xl border-2 font-extrabold text-sm flex items-center justify-center gap-1.5 transition-colors ' +
      (!isQuick
        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
        : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25 hover:border-emerald-600') +
      '">' +
      '      <i data-lucide="list-checks" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>Làm đủ ' + totalPool + ' câu</span>' +
      '    </button>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderSummary(quizData) {
    var totalPool = (quizData.questions || []).length;
    var total = state.deck.length;
    var score = getScoreCount();
    var pct = total > 0 ? Math.round((score / total) * 100) : 0;
    saveBestPct(pct);
    var bestPct = loadBestPct();
    var rank = findRank(quizData.ranks, pct);

    var toneClasses =
      rank.color === 'emerald'
        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
        : rank.color === 'amber'
        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
        : 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100';

    var badgeClasses =
      rank.color === 'emerald'
        ? 'bg-emerald-700 text-white'
        : rank.color === 'amber'
        ? 'bg-amber-700 text-white'
        : 'bg-red-700 text-white';

    var recapHtml = state.answers
      .map(function (ans, idx) {
        return (
          '<li class="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg/70 text-xs sm:text-sm">' +
          '  <div class="min-w-0">' +
          '    <span class="font-bold text-slate-800 dark:text-slate-200">Câu ' + (idx + 1) + ': ' + esc(ans.tag) + '</span>' +
          (ans.level ? ' <span class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">(' + esc(ans.level) + ')</span>' : '') +
          '  </div>' +
          '  <span class="font-bold px-2.5 py-0.5 rounded-lg text-xs shrink-0 ' +
          (ans.isCorrect
            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
            : 'bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300') +
          '">' + (ans.isCorrect ? '✓ Đúng' : '✕ Sai') + '</span>' +
          '</li>'
        );
      })
      .join('');

    return (
      '<div class="space-y-4">' +
      renderModeBar(totalPool) +
      '  <section class="rounded-2xl border-2 p-5 text-center space-y-3 shadow-sm ' + toneClasses + '">' +
      '    <span class="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ' + badgeClasses + '">' + esc(rank.badge) + '</span>' +
      '    <p class="text-4xl font-extrabold font-mono">' + score + ' / ' + total + ' <span class="text-xl">(' + pct + '%)</span></p>' +
      '    <h2 class="text-lg sm:text-xl font-extrabold leading-snug">' + esc(rank.title) + '</h2>' +
      '    <p class="text-sm leading-relaxed opacity-90">' + esc(rank.advice) + '</p>' +
      (bestPct !== null
        ? '<p class="text-xs font-semibold opacity-75">Thành tích cao nhất đã lưu: ' + bestPct + '%</p>'
        : '') +
      '  </section>' +

      '  <section class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 space-y-2.5 shadow-sm">' +
      '    <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tổng kết các tình huống vừa làm</h3>' +
      '    <ul class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + recapHtml + '</ul>' +
      '  </section>' +

      '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
      '    <button type="button" data-action="restart-quiz" ' +
      '      class="min-h-[52px] px-4 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-base shadow-sm flex items-center justify-center gap-2">' +
      '      <i data-lucide="rotate-ccw" aria-hidden="true" class="w-4 h-4"></i>' +
      '      <span>' + (state.mode === 'quick10' ? 'Rút bộ 10 câu ngẫu nhiên mới' : 'Luyện lại đủ ' + totalPool + ' câu') + '</span>' +
      '    </button>' +
      '    <button type="button" data-action="select-quiz-mode" data-quiz-mode="' + (state.mode === 'quick10' ? 'full20' : 'quick10') + '" ' +
      '      class="min-h-[52px] px-4 rounded-2xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-surface hover:bg-slate-100 dark:hover:bg-vscode-elevated font-bold text-sm text-slate-800 dark:text-slate-100">' +
      (state.mode === 'quick10' ? 'Thử sức đủ ' + totalPool + ' câu' : 'Chuyển sang Luyện nhanh 10 câu') +
      '    </button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderQuestionView(quizData) {
    var totalPool = (quizData.questions || []).length;
    var total = state.deck.length;
    var q = state.deck[state.currentIndex];
    if (!q) return '';

    var selectedOpt = null;
    var correctOpt = null;
    (q.options || []).forEach(function (opt) {
      if (opt.id === state.selectedOptionId) selectedOpt = opt;
      if (opt.isCorrect || opt.id === q.correctOptionId) correctOpt = opt;
    });

    var answered = Boolean(selectedOpt);
    var scoreSoFar = getScoreCount();
    var bestPct = loadBestPct();

    var optionsHtml = (q.options || [])
      .map(function (opt) {
        var isPicked = state.selectedOptionId === opt.id;
        var isRight = Boolean(opt.isCorrect || opt.id === q.correctOptionId);

        var btnStyle =
          'border-slate-200/90 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 hover:border-cyan-500 dark:hover:border-cyan-400/60 text-slate-900 dark:text-slate-100 shadow-sm';
        var letterStyle = 'bg-slate-100 dark:bg-vscode-elevated text-slate-800 dark:text-slate-200 border-slate-300 dark:border-vscode-border';

        if (answered) {
          if (isRight) {
            btnStyle = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100';
            letterStyle = 'bg-emerald-700 text-white border-emerald-700';
          } else if (isPicked && !isRight) {
            btnStyle = 'border-red-600 bg-red-50 dark:bg-red-950/50 text-red-950 dark:text-red-100';
            letterStyle = 'bg-red-700 text-white border-red-700';
          } else {
            btnStyle = 'border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120] text-slate-700 dark:text-slate-300';
          }
        }

        return (
          '<button type="button" data-action="pick-option" data-option-id="' + esc(opt.id) + '" ' +
          (answered ? 'disabled ' : '') +
          'class="w-full min-h-[56px] p-3.5 rounded-2xl border-2 text-left flex items-start gap-3 transition-colors ' + btnStyle + '">' +
          '  <span class="w-8 h-8 rounded-xl border font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5 ' + letterStyle + '">' + esc(opt.label) + '</span>' +
          '  <span class="text-base font-semibold leading-snug">' + esc(opt.text) + '</span>' +
          '</button>'
        );
      })
      .join('');

    var feedbackHtml = '';
    if (answered && selectedOpt) {
      if (selectedOpt.isCorrect) {
        feedbackHtml =
          '<section role="status" class="rounded-2xl border-2 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 p-4 space-y-2.5">' +
          '  <p class="text-sm font-extrabold text-emerald-900 dark:text-emerald-300">✓ CHÍNH XÁC! Xử lý đúng chuẩn thợ an toàn</p>' +
          '  <p class="text-base text-emerald-950 dark:text-emerald-100 leading-relaxed">' + rich(selectedOpt.explanation) + '</p>' +
          glossaryBar(selectedOpt.explanation) +
          (q.lessonRef ? '<p class="text-sm font-bold text-emerald-800 dark:text-emerald-300">' + esc(q.lessonRef) + '</p>' : '') +
          '</section>';
      } else {
        feedbackHtml =
          '<section role="alert" class="rounded-2xl border-2 border-red-600 bg-red-50 dark:bg-red-950/50 p-4 space-y-3">' +
          '  <div>' +
          '    <p class="text-xs font-extrabold uppercase tracking-wider text-red-800 dark:text-red-300">✕ CHỌN SAI — HẬU QUẢ THỰC TẾ TRÊN XE THẬT:</p>' +
          '    <p class="text-base font-bold text-red-950 dark:text-red-100 mt-1 leading-relaxed">' + rich(selectedOpt.consequence) + '</p>' +
          '  </div>' +
          (correctOpt
            ? '<div class="p-3.5 rounded-xl border border-emerald-500 dark:border-emerald-700 bg-white dark:bg-[#111C33] text-base space-y-1.5">' +
              '  <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">✓ Cách làm đúng: Phương án ' + esc(correctOpt.label) + '</p>' +
              '  <p class="font-bold text-slate-900 dark:text-white">' + esc(correctOpt.text) + '</p>' +
              '  <p class="text-base text-slate-800 dark:text-slate-200 leading-relaxed">' + rich(correctOpt.explanation) + '</p>' +
              '</div>'
            : '') +
          glossaryBar([selectedOpt.consequence, correctOpt ? correctOpt.explanation : '']) +
          (q.lessonRef ? '<p class="text-sm font-bold text-red-900 dark:text-red-300">' + esc(q.lessonRef) + '</p>' : '') +
          '</section>';
      }
    }

    var isLast = state.currentIndex >= total - 1;

    return (
      '<div class="space-y-4">' +
      renderModeBar(totalPool) +
      '  <div class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-3.5 shadow-sm flex items-center justify-between gap-2 flex-wrap">' +
      '    <div>' +
      '      <p class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-vscode-muted">Tình huống ' + (state.currentIndex + 1) + ' / ' + total + '</p>' +
      '      <p class="text-sm font-bold text-slate-900 dark:text-slate-100">Đúng: <span class="text-emerald-600 dark:text-emerald-400 font-mono">' + scoreSoFar + '/' + total + '</span>' +
      (bestPct !== null ? ' <span class="text-xs font-normal text-slate-500 dark:text-slate-400">(Kỷ lục: ' + bestPct + '%)</span>' : '') +
      '</p>' +
      '    </div>' +
      '    <button type="button" data-action="restart-quiz" class="min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#182744] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">' +
      '      <i data-lucide="rotate-ccw" aria-hidden="true" class="w-3.5 h-3.5"></i><span>Làm lại</span>' +
      '    </button>' +
      '  </div>' +

      '  <article class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 sm:p-5 space-y-3 shadow-sm">' +
      '    <div class="flex flex-wrap items-center gap-1.5">' +
      (q.level
        ? '<span class="text-xs font-extrabold px-2.5 py-1 rounded-lg border ' + getLevelBadgeClass(q.level) + '">' + esc(q.level) + '</span>'
        : '') +
      '      <span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 dark:bg-[#182744] dark:text-slate-200 border border-slate-200 dark:border-cyan-500/25">' + esc(q.tag) + '</span>' +
      '      <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 dark:bg-[#0B1120] dark:text-slate-300 border border-slate-200 dark:border-cyan-500/20">' + esc(q.vehicle) + '</span>' +
      '    </div>' +
      '    <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-relaxed">' + rich(q.scenario) + '</h2>' +
      glossaryBar(q.scenario) +
      '  </article>' +

      '  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + optionsHtml + '</div>' +

      feedbackHtml +

      (answered
        ? '<button type="button" data-action="next-question" ' +
          'class="w-full min-h-[52px] px-4 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-base shadow-sm transition-colors">' +
          (isLast ? 'Xem kết quả xếp loại tay nghề →' : 'Tình huống tiếp theo (' + (state.currentIndex + 2) + '/' + total + ') →') +
          '</button>'
        : '') +
      '</div>'
    );
  }

  function renderContent() {
    if (!containerRef) return;
    var quizData = window.App.Data && window.App.Data.quizData;
    if (!quizData || !Array.isArray(quizData.questions) || quizData.questions.length === 0) {
      containerRef.innerHTML =
        '<div class="p-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300">' +
        'Không tìm thấy dữ liệu bài tập tình huống (data/quiz_data.js).' +
        '</div>';
      return;
    }

    if (state.deck.length === 0) {
      startMode(state.mode);
    }

    containerRef.innerHTML = state.finished ? renderSummary(quizData) : renderQuestionView(quizData);
    refreshIcons();
  }

  window.App.Modules.quiz = {
    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;
      renderContent();
    },

    init: function () {
      if (!containerRef || containerRef.dataset.quizBound === '1') return;
      containerRef.dataset.quizBound = '1';

      containerRef.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');

        if (action === 'select-quiz-mode') {
          var nextMode = btn.getAttribute('data-quiz-mode') || 'quick10';
          startMode(nextMode);
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        if (action === 'pick-option') {
          if (state.selectedOptionId !== null) return;
          var q = state.deck[state.currentIndex];
          if (!q) return;
          var optId = btn.getAttribute('data-option-id');
          var opt = (q.options || []).find(function (o) {
            return o.id === optId;
          });
          if (!opt) return;

          state.selectedOptionId = optId;
          var isCorrect = Boolean(opt.isCorrect || opt.id === q.correctOptionId);
          state.answers.push({
            questionId: q.id,
            number: q.number,
            level: q.level || '',
            tag: q.tag,
            isCorrect: isCorrect
          });

          renderContent();

          if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
            window.App.Utils.announce(isCorrect ? 'Chính xác!' : 'Chưa đúng, hãy đọc cảnh báo hậu quả thực tế.');
          }
          return;
        }

        if (action === 'next-question') {
          if (state.currentIndex < state.deck.length - 1) {
            state.currentIndex += 1;
            state.selectedOptionId = null;
          } else {
            state.finished = true;
          }
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        if (action === 'restart-quiz') {
          startMode(state.mode);
          renderContent();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  };
})();
