(function () {
  var KEY = 'kreavo-theme';
  var root = document.documentElement;

  function valid(value) {
    return value === 'light' || value === 'dark';
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (error) { /* ignore */ }
  var prefersLight = false;
  try { prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches; } catch (error) { /* ignore */ }
  root.dataset.theme = valid(stored) ? stored : (prefersLight ? 'light' : 'dark');

  function sync() {
    var theme = root.dataset.theme === 'light' ? 'light' : 'dark';
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var index = 0; index < buttons.length; index++) {
      buttons[index].setAttribute('aria-pressed', String(theme === 'light'));
      buttons[index].setAttribute('aria-label', theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang');
      buttons[index].setAttribute('title', theme === 'light' ? 'Mode gelap' : 'Mode terang');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f5f0' : '#000000');
  }

  function setTheme(value) {
    var theme = value === 'light' ? 'light' : 'dark';
    root.dataset.theme = theme;
    try { localStorage.setItem(KEY, theme); } catch (error) { /* ignore */ }
    sync();
    try { window.dispatchEvent(new CustomEvent('kreavo-theme-change', { detail: theme })); } catch (error) { /* ignore */ }
  }

  window.kreavoSetTheme = setTheme;
  window.kreavoToggleTheme = function () {
    setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  };

  document.addEventListener('click', function (event) {
    var target = event.target;
    var button = target && target.closest ? target.closest('[data-theme-toggle]') : null;
    if (!button) return;
    event.preventDefault();
    window.kreavoToggleTheme();
  });

  window.addEventListener('storage', function (event) {
    if (event.key === KEY && valid(event.newValue)) {
      root.dataset.theme = event.newValue;
      sync();
      try { window.dispatchEvent(new CustomEvent('kreavo-theme-change', { detail: event.newValue })); } catch (error) { /* ignore */ }
    }
  });

  sync();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
})();
