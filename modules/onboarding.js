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
    var glossaryCount = Array.isArray(data.glossary) ? data.glossary.length : 15;

    var tourSteps = [
      {
        element: '#app-header-brand',
        popover: {
          title: 'Chào mừng tới Sổ Tay Thợ Xe Điện V2.5!',
          description: 'Ứng dụng EV Cockpit hỗ trợ thợ mới tại Hồng Sơn & Xuân Nguyệt: học trực quan với 3D & SVG + tra cứu bắt bệnh nhanh ngay tại bàn sửa xe.',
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
          description: 'Xem hình xe điện 5 điểm bấm được + ảnh 3D IC & ắc quy, kèm bảng màu dây cho ' + wiringCount + ' nhóm xe (48V, YADEA, VinFast, Xmen/Vespa, Pin Lithium/BMS) và bảng tra áp sạc.',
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
        element: '#ai-assistant-slot',
        popover: {
          title: 'Trợ lý AI Soi Ảnh & Đồng hồ VOM',
          description: 'Gặp bệnh lạ hay bó dây cháy khó nhận diện? Bấm nút AI để chụp ảnh trực tiếp bằng điện thoại — AI hướng dẫn đo VOM theo 4 mục an toàn.',
          side: 'bottom',
          align: 'end'
        }
      },
      {
        element: '#onboarding-tour-slot',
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
      var driverObj = driverFactory({
        showProgress: true,
        animate: true,
        allowClose: true,
        overlayOpacity: 0.7,
        stagePadding: 6,
        progressText: 'Bước {{current}} / {{total}}',
        nextBtnText: 'Tiếp theo →',
        prevBtnText: '← Quay lại',
        doneBtnText: 'Bắt đầu ngay!',
        popoverClass: 'ev-driver-popover',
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
      '    <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">' +
      '      <i data-lucide="compass" aria-hidden="true" class="w-6 h-6"></i>' +
      '    </div>' +
      '    <div>' +
      '      <span class="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">Lộ trình bắt đầu • V2.5</span>' +
      '      <h1 id="welcome-modal-heading" class="text-lg sm:text-xl font-extrabold mt-1 leading-snug text-slate-900 dark:text-white">Chào mừng bạn đến với Sổ Tay Thợ Xe Điện!</h1>' +
      '    </div>' +
      '  </div>' +

      '  <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-100 dark:bg-vscode-elevated p-3.5 rounded-xl border border-slate-200 dark:border-vscode-border">' +
      '    Chưa biết gì về điện cũng đừng ngại — chọn đúng nhu cầu bên dưới để ứng dụng dẫn đường từng bước an toàn nhất:' +
      '  </p>' +

      '  <div class="space-y-3">' +
      '    <button type="button" data-welcome-action="beginner" autofocus ' +
      '      class="w-full min-h-[56px] p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-left flex items-center gap-3 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500">' +
      '      <span class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="graduation-cap" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <span class="leading-snug text-sm sm:text-base">Tôi là người mới tinh — Bắt đầu học từ Bước 1</span>' +
      '    </button>' +

      '    <button type="button" data-welcome-action="diagnose" ' +
      '      class="w-full min-h-[56px] p-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-left flex items-center gap-3 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500">' +
      '      <span class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">' +
      '        <i data-lucide="wrench" aria-hidden="true" class="w-5 h-5"></i>' +
      '      </span>' +
      '      <span class="leading-snug text-sm sm:text-base">Đang có xe hư — Vào Bắt bệnh ngay</span>' +
      '    </button>' +
      '  </div>' +

      '  <div class="pt-1 flex items-center justify-between gap-2 border-t border-slate-200 dark:border-vscode-border">' +
      '    <button type="button" data-welcome-action="tour" ' +
      '      class="min-h-[48px] px-3 rounded-xl text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 flex items-center gap-1.5">' +
      '      <i data-lucide="help-circle" aria-hidden="true" class="w-4 h-4"></i>' +
      '      <span>Xem Tour hướng dẫn các nút</span>' +
      '    </button>' +
      '    <form method="dialog">' +
      '      <button type="submit" value="dismiss" class="min-h-[48px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-vscode-elevated">Để sau</button>' +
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
        'aria-label="Mở hướng dẫn sử dụng nhanh (Tour)" ' +
        'class="min-h-[48px] min-w-[48px] px-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700/80 ' +
        'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 ' +
        'text-emerald-800 dark:text-emerald-300 font-extrabold text-sm flex items-center justify-center gap-1 ' +
        'transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500">' +
        '  <i data-lucide="help-circle" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
        '  <span>?</span>' +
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
