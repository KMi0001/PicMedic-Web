(() => {
  const settings = document.getElementById('view-settings');
  const trigger = settings.querySelector('.view-settings__trigger');
  const languageButtons = settings.querySelectorAll('[data-language]');
  const themeButtons = settings.querySelectorAll('[data-theme-option]');
  const compact = matchMedia('(max-width: 1359px)');
  const expanded = () => trigger.getAttribute('aria-expanded') === 'true';
  function close(restoreFocus = false) {
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
  }
  function sync() {
    const language = window.PicMedicI18n.getLanguage();
    const theme = document.documentElement.dataset.theme || 'dark';
    for (const button of languageButtons) button.setAttribute('aria-pressed', String(button.dataset.language === language));
    for (const button of themeButtons) button.setAttribute('aria-pressed', String(button.dataset.themeOption === theme));
  }
  trigger.addEventListener('click', () => trigger.setAttribute('aria-expanded', String(!expanded())));
  for (const button of languageButtons) button.addEventListener('click', () => {
    window.PicMedicI18n.applyLanguage(button.dataset.language);
    sync();
  });
  for (const button of themeButtons) button.addEventListener('click', () => {
    const theme = button.dataset.themeOption;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('picmedic-theme', theme); } catch (_) {}
    sync();
  });
  document.addEventListener('click', event => {
    if (expanded() && !settings.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (compact.matches && expanded() && event.key === 'Escape') close(settings.contains(document.activeElement));
  });
  compact.addEventListener('change', () => close(compact.matches && settings.contains(document.activeElement)));
  sync();
})();