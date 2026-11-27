(function () {
  async function loadSiteBanner() {
    const el = document.getElementById('siteBanner');
    if (!el) return;
    try {
      const lang = (window.UwuI18n && UwuI18n.siteLang()) || 'en';
      const r = await fetch('/api/site-banner?lang=' + encodeURIComponent(lang));
      if (!r.ok) return;
      const b = await r.json();

      if (b.maintenance?.enabled && b.maintenance.mode !== 'strip') {
        el.classList.add('hide');
        document.body.classList.remove('has-site-banner');
        return;
      }

      const strip = b.strip || (b.personal && b.enabled ? b : null);
      if (!strip?.enabled) {
        el.classList.add('hide');
        document.body.classList.remove('has-site-banner');
        return;
      }

      const text = (lang === 'ru' ? strip.ru : strip.en) || strip.en || strip.ru;
      if (!text.trim()) return;
      const link = strip.link || 'https://t.me/uwuratbot';
      const safe = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const bot = '@uwuratbot';
      if (safe.includes(bot) && link) {
        el.innerHTML = safe.replace(
          bot,
          '<a href="' + link + '" target="_blank" rel="noopener">' + bot + '</a>'
        );
      } else if (link) {
        el.innerHTML = safe + ' <a href="' + link + '" target="_blank" rel="noopener">@uwuratbot</a>';
      } else {
        el.textContent = text;
      }
      el.classList.remove('hide');
      document.body.classList.add('has-site-banner');
    } catch (e) { /* */ }
  }

  function refreshBannerOnLang() {
    loadSiteBanner();
  }

  document.addEventListener('DOMContentLoaded', loadSiteBanner);
  document.getElementById('langToggle')?.addEventListener('click', () => {
    setTimeout(refreshBannerOnLang, 50);
  });

  window.UwuBanner = { reload: loadSiteBanner };
})();
