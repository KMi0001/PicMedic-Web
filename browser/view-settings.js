(() => {
 const settings = document.getElementById('settings');
 const trigger = settings.querySelector('#toggle');
 const panel = settings.querySelector('#panel');
 const mode = settings.querySelector('#mode-toggle');
 const language = settings.querySelector('#language-toggle');
 const desktop = matchMedia('(min-width: 1360px)');
 function setOpen(open) {
  panel.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
 }
 function sync() {
  const english = window.PicMedicI18n.getLanguage() === 'en';
  mode.setAttribute('aria-pressed', String(document.documentElement.dataset.theme !== 'light'));
  mode.setAttribute('aria-label', english ? 'Dark mode' : '다크 모드');
  trigger.setAttribute('aria-label', english ? 'Settings' : '설정');
  panel.querySelector('[data-en-label="Language"]').setAttribute('aria-label', english ? 'Language' : '언어');
  language.textContent = english ? 'ENG' : 'KOR';
  language.lang = english ? 'en' : 'ko';
  language.setAttribute('aria-label', english ? 'Switch to Korean' : '영어로 전환');
 }
 trigger.addEventListener('click', () => setOpen(panel.hidden));
 mode.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('picmedic-theme', next); } catch (_) {}
  sync();
 });
 language.addEventListener('click', () => {
  window.PicMedicI18n.applyLanguage(window.PicMedicI18n.getLanguage() === 'en' ? 'ko' : 'en');
  sync();
 });
 document.addEventListener('click', event => {
  if (!desktop.matches && !panel.hidden && !settings.contains(event.target)) setOpen(false);
 });
 document.addEventListener('keydown', event => {
  if (!panel.hidden && event.key === 'Escape') {
   if (settings.contains(document.activeElement)) trigger.focus();
   setOpen(false);
  }
 });
 desktop.addEventListener('change', () => {
  if (!desktop.matches && panel.contains(document.activeElement)) trigger.focus();
  setOpen(desktop.matches);
 });
 setOpen(desktop.matches);
 sync();
})();
