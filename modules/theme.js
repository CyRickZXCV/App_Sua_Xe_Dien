(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var STORAGE_KEY = 'ev_app_theme';
  var containerRef = null;
  var storageListenerBound = false;

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (e) {
      // Ignore storage errors (private mode / blocked storage)
    }
    return 'dark';
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Theme still applies in memory if storage fails
    }
  }

  function applyTheme(theme) {
    var isDark = theme !== 'light';
    var root = document.documentElement;
    root.classList.toggle('dark', isDark);

    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', isDark ? 'dark' : 'light');
    }
    updateButtonVisual(isDark);
  }

  function updateButtonVisual(isDark) {
    if (!containerRef) return;
    var btn = containerRef.querySelector('[data-action="toggle-theme"]');
    if (!btn) return;

    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute(
      'aria-label',
      isDark ? 'Đang ở chế độ Tối, bấm để chuyển sang chế độ Sáng' : 'Đang ở chế độ Sáng, bấm để chuyển sang chế độ Tối'
    );

    var iconWrap = btn.querySelector('[data-theme-icon]');
    var textWrap = btn.querySelector('[data-theme-label]');

    if (iconWrap) {
      iconWrap.innerHTML = isDark
        ? '<i data-lucide="sun" aria-hidden="true" class="w-4 h-4 text-amber-300"></i>'
        : '<i data-lucide="moon" aria-hidden="true" class="w-4 h-4 text-indigo-600"></i>';
      if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
        window.App.Utils.refreshIcons(iconWrap);
      }
    }

    if (textWrap) {
      textWrap.textContent = isDark ? 'Sáng' : 'Tối';
    }
  }

  function toggleTheme() {
    var currentlyDark = document.documentElement.classList.contains('dark');
    var nextTheme = currentlyDark ? 'light' : 'dark';
    saveTheme(nextTheme);
    applyTheme(nextTheme);

    if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
      window.App.Utils.announce(nextTheme === 'dark' ? 'Đã chuyển sang giao diện Tối' : 'Đã chuyển sang giao diện Sáng');
    }
  }

  window.App.Modules.theme = {
    getTheme: function () {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    },

    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;

      el.innerHTML =
        '<button type="button" data-action="toggle-theme" ' +
        'class="min-h-[48px] min-w-[48px] px-2.5 sm:px-3 rounded-xl border border-slate-300 dark:border-cyan-500/30 ' +
        'bg-slate-100 hover:bg-slate-200 dark:bg-[#111C33]/90 dark:hover:bg-[#182744] ' +
        'text-slate-900 dark:text-slate-100 font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm ' +
        'transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">' +
        '<span data-theme-icon class="flex items-center justify-center"></span>' +
        '<span data-theme-label class="hidden sm:inline">Sáng</span>' +
        '</button>';

      updateButtonVisual(readSavedTheme() !== 'light');
    },

    init: function () {
      var saved = readSavedTheme();
      applyTheme(saved);

      if (containerRef && containerRef.dataset.themeBound !== '1') {
        containerRef.dataset.themeBound = '1';
        containerRef.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-action="toggle-theme"]');
          if (btn) {
            toggleTheme();
          }
        });
      }

      if (!storageListenerBound) {
        storageListenerBound = true;
        window.addEventListener('storage', function (e) {
          if (e.key === STORAGE_KEY) {
            applyTheme(e.newValue === 'light' ? 'light' : 'dark');
          }
        });
      }
    }
  };
})();
