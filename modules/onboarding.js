(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var ONBOARDED_KEY = 'ev_app_onboarded';
  var WELCOME_DIALOG_ID = 'onboarding-welcome-dialog';
  var containerRef = null;

  function isOnboarded() {
    try {
      return window.localStorage.getItem(ONBOARDED_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function markOnboarded() {
    try {
      window.localStorage.setItem(ONBOARDED_KEY, '1');
    } catch (e) {
      // Safe fallback when storage is unavailable
    }
  }

  function refreshIcons(rootEl) {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons(rootEl);
    }
  }

  function startGuidedTour() {
    var driverFactory = window.driver && window.driver.js && window.driver.js.driver;
    if (typeof driverFactory !== 'function') {
      // Offline / CDN fallback: open the friendly Welcome screen instead of throwing an error
      openWelcomeModal();
      return;
    }

    var data = window.App && window.App.Data ? window.App.Data : {};
    var branchCount = (data.decisionTree && Array.isArray(data.decisionTree.branches)) ? data.decisionTree.branches.length : 6;
    var issueCount = Array.isArray(data.commonIssues) ? data.commonIssues.length : 22;
    var wiringCount = (data.wiringData && Array.isArray(data.wiringData.groups)) ? data.wiringData.groups.length : 5;
    var lessonCount = Array.isArray(data.lessons) ? data.lessons.length : 10;
    var quizCount = (data.quizData && Array.isArray(data.quizData.questions)) ? data.quizData.questions.length : 20;
    var glossaryCount = Array.isArray(data.glossary) ? data.glossary.length : 20;

    var tourSteps = [
      {
        element: '#app-header-brand',
        popover: {
          title: 'Chào mừng tới Sổ Tay Thợ Xe Điện V2.8.2!',
          description: 'Sổ tay thực chiến cho thợ mới tại Hồng Sơn & Xuân Nguyệt: hoạt động cả khi mất mạng ở xưởng, đo VOM 5 giây, sơ đồ SVG vẽ từ dữ liệu thật & kho ảnh xưởng.',
          side: 'bottom',
          align: 'start'
        }
      },
      {
        element: '#tab-btn-diagnoser',
        popover: {
          title: 'Tab 1: Bắt bệnh & Khóa an toàn',
          description: 'Khi có xe hư vào tiệm, bấm vào đây để đi theo ' + branchCount + ' nhánh cây hỏi đáp Có/Không hoặc tra nhanh ' + issueCount + ' ca bệnh phổ biến kèm Khóa an toàn VOM.',
          side: 'top',
          align: 'start'
        }
      },
      {
        element: '#tab-btn-wiring',
        popover: {
          title: 'Tab 2: Bản đồ xe & Sơ đồ màu dây',
          description: 'Xem hình xe điện 5 điểm bấm được + kho 6 ảnh thực tế ưu tiên + sơ đồ Hộp chia 3 pha, kèm bảng màu dây cho ' + wiringCount + ' nhóm xe và bảng tra áp sạc.',
          side: 'top',
          align: 'center'
        }
      },
      {
        element: '#tab-btn-learn',
        popover: {
          title: 'Tab 3: Lộ trình ' + lessonCount + ' bài & Thử tay nghề',
          description: 'Dành cho người mới tinh: học 3 cấp độ với ' + lessonCount + ' bài có hình SVG tương tác, Từ điển ' + glossaryCount + ' thuật ngữ, và luyện ' + quizCount + ' câu Quiz tình huống thực tế.',
          side: 'top',
          align: 'center'
        }
      },
      {
        element: '#tab-btn-caselog',
        popover: {
          title: 'Tab 4: Nhật ký ca bệnh tại xưởng',
          description: 'Ghi lại xe đã sửa xong (hoặc đẩy thẳng từ AI / Bắt bệnh sang) để lần sau tra cực nhanh, có Export / Import JSON sao lưu an toàn.',
          side: 'top',
          align: 'end'
        }
      },
      {
        element: '#ai-assistant-slot button',
        popover: {
          title: 'Trợ lý AI Soi Ảnh & Đồng hồ VOM',
          description: 'Gặp bệnh lạ hay bó dây cháy khó nhận diện? Bấm nút AI để chụp ảnh trực tiếp bằng điện thoại — AI hướng dẫn đo VOM theo 4 mục an toàn.',
          side: 'bottom',
          align: 'end'
        }
      },
      {
        element: '#onboarding-tour-slot button',
        popover: {
          title: 'Nút ? mở lại hướng dẫn bất cứ lúc nào',
          description: 'Bấm nút dấu hỏi (?) ở góc trên bất cứ khi nào bạn muốn chạy lại hướng dẫn này. Chúc bạn sớm lên tay nghề!',
          side: 'bottom',
          align: 'end'
        }
      }
    ].filter(function (step) {
      return !step.element || Boolean(document.querySelector(step.element));
    });

    try {
      // Ensure Tab 1 is visible or keep tour clean on all screen sizes (disable fade animation on narrow screens)
      var isNarrow = typeof window.innerWidth === 'number' && window.innerWidth < 640;
      var driverObj = driverFactory({
        showProgress: true,
        animate: !isNarrow,
        allowClose: true,
        overlayOpacity: 0.78,
        stagePadding: 6,
        progressText: 'Bước {{current}} / {{total}}',
        nextBtnText: 'Tiếp theo →',
        prevBtnText: '← Quay lại',
        doneBtnText: 'Bắt đầu ngay!',
        popoverClass: 'ev-driver-popover',
        onHighlighted: function (el) {
          if (el && el.tagName === 'DIV') {
            el.removeAttribute('aria-expanded');
            el.removeAttribute('aria-controls');
            el.removeAttribute('aria-haspopup');
          }
        },
        steps: tourSteps
      });
      driverObj.drive();
    } catch (e) {
      openWelcomeModal();
    }
  }

  function ensureWelcomeDialog() {
    var existing = document.getElementById(WELCOME_DIALOG_ID);
    if (existing) return existing;

    var dialog = document.createElement('dialog');
    dialog.id = WELCOME_DIALOG_ID;
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'welcome-modal-heading');
    dialog.className =
      'w-[calc(100%-1.5rem)] max-w-md rounded-2xl p-0 border border-slate-200/80 dark:border-cyan-500/25 ' +
      'bg-white dark:bg-[#111C33] text-slate-900 dark:text-slate-100 shadow-2xl';

    dialog.innerHTML =
      '<div class="p-5 sm:p-6 space-y-4">' +
      '  <div class="flex items-start gap-3">' +
      '    <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-sky-700 text-white flex items-center justify-center shrink-0 shadow-sm">' +
      '      <i data-lucide="compass" aria-hidden="true" class="w-6 h-6"></i>' +
      '    </div>' +
      '    <div>' +
      '      <span class="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-500/40">Bắt đầu từ đây • V2.8.2</span>' +
      '      <h2 id="welcome-modal-heading" class="text-lg sm:text-xl font-extrabold mt-1 leading-snug text-slate-900 dark:text-white">Bạn đang cần làm gì ngay lúc này?</h2>' +
      '    </div>' +
      '  </div>' +

      '  <p class="text-base text-slate-800 dark:text-slate-200 leading-relaxed bg-slate-100 dark:bg-[#182744] p-3.5 rounded-xl border border-slate-200 dark:border-cyan-500/25">' +
      '    Chưa biết gì về điện cũng đừng lo — chọn 1 trong 3 nút lớn bên dưới để app dẫn đường từng bước an toàn:' +
      '  </p>' +

      '  <div class="space-y-3">' +
      '    <button type="button" data-welcome-action="diagnose" autofocus ' +
      '      class="w-full min-h-[60px] p-4 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-left flex items-center gap-3 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500">' +
      '      <span class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="wrench" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <span class="leading-snug text-base">1. Xe hư cần bắt bệnh ngay</span>' +
      '    </button>' +

      '    <button type="button" data-welcome-action="beginner" ' +
      '      class="w-full min-h-[60px] p-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-left flex items-center gap-3 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500">' +
      '      <span class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="graduation-cap" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <span class="leading-snug text-base">2. Học từ đầu (người mới tinh)</span>' +
      '    </button>' +

      '    <button type="button" data-welcome-action="wiring" ' +
      '      class="w-full min-h-[60px] p-4 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-extrabold text-left flex items-center gap-3 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500">' +
      '      <span class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="git-branch" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <span class="leading-snug text-base">3. Tra màu dây &amp; sơ đồ điện</span>' +
      '    </button>' +
      '  </div>' +

      '  <div class="pt-2 flex items-center justify-between gap-2 border-t border-slate-200 dark:border-cyan-500/20">' +
      '    <button type="button" data-welcome-action="tour" ' +
      '      class="min-h-[48px] px-3 rounded-xl text-sm font-bold text-sky-800 dark:text-cyan-300 hover:bg-sky-50 dark:hover:bg-[#182744] flex items-center gap-1.5">' +
      '      <i data-lucide="help-circle" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>Xem Tour nhanh</span>' +
      '    </button>' +
      '    <form method="dialog" class="shrink-0">' +
      '      <button type="submit" value="dismiss" class="min-h-[48px] px-4 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#182744] whitespace-nowrap">Để sau</button>' +
      '    </form>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(dialog);
    refreshIcons(dialog);

    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialog);
    }

    dialog.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-welcome-action]');
      if (!btn) return;
      var act = btn.getAttribute('data-welcome-action');
      markOnboarded();
      dialog.close(act);

      if (act === 'beginner') {
        window.dispatchEvent(
          new CustomEvent('app:navigate', {
            detail: { tab: 'learn', subtab: 'lessons' }
          })
        );
        window.dispatchEvent(
          new CustomEvent('app:open-roadmap', {
            detail: { focusStep1: true }
          })
        );
      } else if (act === 'diagnose') {
        window.dispatchEvent(
          new CustomEvent('app:navigate', {
            detail: { tab: 'diagnoser' }
          })
        );
      } else if (act === 'wiring') {
        window.dispatchEvent(
          new CustomEvent('app:navigate', {
            detail: { tab: 'wiring' }
          })
        );
      } else if (act === 'tour') {
        window.setTimeout(function () {
          startGuidedTour();
        }, 120);
      }
    });

    dialog.addEventListener('close', function () {
      if (dialog.returnValue === 'dismiss') {
        markOnboarded();
      }
      dialog.returnValue = '';
    });

    return dialog;
  }

  function openWelcomeModal() {
    var dialog = ensureWelcomeDialog();
    if (dialog && !dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
  }

  window.App.Modules.onboarding = {
    startTour: startGuidedTour,
    openWelcome: openWelcomeModal,

    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;

      el.innerHTML =
        '<button type="button" data-action="start-tour" ' +
        'aria-label="Mở hướng dẫn sử dụng nhanh (Tour)" title="Hướng dẫn sử dụng" ' +
        'class="min-h-[48px] min-w-[48px] px-2.5 rounded-xl border border-emerald-400 dark:border-emerald-500/40 ' +
        'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 ' +
        'text-emerald-900 dark:text-emerald-200 font-extrabold text-sm flex items-center justify-center ' +
        'transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500">' +
        '  <i data-lucide="help-circle" aria-hidden="true" class="w-5 h-5 shrink-0"></i>' +
        '</button>';

      refreshIcons(el);
      ensureWelcomeDialog();
    },

    init: function () {
      ensureWelcomeDialog();

      if (containerRef && containerRef.dataset.onboardingBound !== '1') {
        containerRef.dataset.onboardingBound = '1';
        containerRef.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-action="start-tour"]');
          if (btn) {
            startGuidedTour();
          }
        });
      }

      // Show friendly first-visit welcome modal if user has not onboarded yet
      if (!isOnboarded()) {
        window.setTimeout(function () {
          openWelcomeModal();
        }, 180);
      }
    }
  };
})();
