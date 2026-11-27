(function () {
  const btn = document.getElementById('scrollTopBtn');
  if (!btn) return;
  const showAt = 400;
  function onScroll() {
    btn.classList.toggle('visible', window.scrollY > showAt);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  onScroll();
})();
