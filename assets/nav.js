// Close the compact menu after choosing a link, tapping outside it, or pressing Escape.
(() => {
  const menu = document.querySelector('.nav-menu');
  if (!menu) return;
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
})();
