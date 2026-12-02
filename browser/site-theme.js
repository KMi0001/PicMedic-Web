try {
 const theme = localStorage.getItem('picmedic-theme');
 if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch (_) {}
