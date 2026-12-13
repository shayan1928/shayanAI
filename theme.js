(() => {
  const root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  const label = () => {
    const light = root.dataset.theme === 'light';
    if (button) {
      button.setAttribute('aria-pressed', String(light));
      button.setAttribute('aria-label', light ? button.dataset.labelDark : button.dataset.labelLight);
      button.title = light ? button.dataset.labelDark : button.dataset.labelLight;
      button.innerHTML = light ? '<span aria-hidden="true">☾</span>' : '<span aria-hidden="true">☼</span>';
    }
  };
  label();
  button?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('shayan-theme', root.dataset.theme); } catch (_) {}
    label();
  });
})();
