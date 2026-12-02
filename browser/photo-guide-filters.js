(() => {
 const filters = document.querySelectorAll('[data-filter]');
 const articles = document.querySelectorAll('[data-category]');
 for (const button of filters) button.addEventListener('click', () => {
  const category = button.dataset.filter;
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button));
  for (const article of articles) article.hidden = category !== 'all' && article.dataset.category !== category;
 });
})();
