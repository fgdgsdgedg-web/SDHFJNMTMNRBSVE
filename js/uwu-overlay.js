(function () {
  const OVERLAY_ID = 'uwuSiteOverlay';
  let promoHiddenThisLoad = false;

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function lang() {
    return (window.UwuI18n && UwuI18n.siteLang()) || 'en';
  }

  function dismissedKey(item) {
    return 'uwu_overlay_dismiss_' + (item.type || 'x') + '_' + (item.id || 'main');
  }

  function wasDismissed(item) {
    if (item.type === 'promo' && item.showEveryVisit !== false) {
      return promoHiddenThisLoad;
    }
    if (!item.dismissible) return false;
    try {
      return sessionStorage.getItem(dismissedKey(item)) === '1';
    } catch {
      return false;
    }
  }

  function markDismissed(item) {
    if (item.type === 'promo' && item.showEveryVisit !== false) {
      promoHiddenThisLoad = true;
      return;
    }
    try {
      sessionStorage.setItem(dismissedKey(item), '1');
    } catch { /* */ }
  }

  function removeOverlay() {
    const el = document.getElementById(OVERLAY_ID);
    if (el) el.remove();
    document.body.classList.remove('uwu-overlay-lock');
    document.documentElement.classList.remove('uwu-overlay-lock');
  }

  function showOverlay(item) {
    if (!item || !item.enabled) return;
    if (wasDismissed(item)) return;

    removeOverlay();
    const L = lang();
    const text = item.text || (L === 'ru' ? item.ru : item.en) || item.en || item.ru || '';
    const title = item.title || (L === 'ru' ? item.titleRu : item.titleEn) || item.titleEn || item.titleRu || '';
    const link = item.link || '';
    const img = item.image || '';

    const wrap = document.createElement('div');
    wrap.id = OVERLAY_ID;
    wrap.className = 'uwu-overlay';
    wrap.setAttribute('role', 'alertdialog');
    wrap.setAttribute('aria-modal', 'true');

    let inner = '<div class="uwu-overlay-card">';
    if (title) inner += '<h2 class="uwu-overlay-title">' + esc(title) + '</h2>';
    if (img && (img.startsWith('data:') || img.startsWith('http'))) {
      inner += '<img class="uwu-overlay-img" src="' + esc(img) + '" alt="">';
    }
    if (text) inner += '<p class="uwu-overlay-text">' + esc(text).replace(/\n/g, '<br>') + '</p>';
    if (link) {
      const lbl = link.includes('t.me') ? '@uwuratbot' : link.replace(/^https?:\/\//, '').slice(0, 48);
      inner += '<a class="uwu-overlay-link" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(lbl) + '</a>';
    }
    if (item.dismissible) {
      inner += '<button type="button" class="uwu-overlay-close" aria-label="Close">×</button>';
    }
    inner += '</div>';
    wrap.innerHTML = inner;

    document.body.appendChild(wrap);
    if (item.blocking !== false) {
      document.body.classList.add('uwu-overlay-lock');
      document.documentElement.classList.add('uwu-overlay-lock');
    }

    wrap.querySelector('.uwu-overlay-close')?.addEventListener('click', () => {
      markDismissed(item);
      removeOverlay();
      maybeShowNext();
    });

    wrap.addEventListener('click', e => {
      if (e.target === wrap && item.dismissible) {
        markDismissed(item);
        removeOverlay();
        maybeShowNext();
      }
    });
  }

  let pendingPromo = null;

  function maybeShowNext() {
    if (pendingPromo) {
      const p = pendingPromo;
      pendingPromo = null;
      showOverlay(p);
    }
  }

  async function loadOverlays() {
    try {
      const r = await fetch('/api/site-banner?lang=' + encodeURIComponent(lang()), { cache: 'no-store' });
      if (!r.ok) return;
      const data = await r.json();

      if (data.personal && data.enabled) return;

      const maintenance = data.maintenance;
      const promo = data.promoAd;

      if (maintenance?.enabled) {
        if (promo?.enabled) pendingPromo = promo;
        showOverlay(maintenance);
        return;
      }

      if (promo?.enabled) {
        promoHiddenThisLoad = false;
        showOverlay(promo);
        return;
      }

      removeOverlay();
    } catch { /* */ }
  }

  document.addEventListener('DOMContentLoaded', loadOverlays);
  document.getElementById('langToggle')?.addEventListener('click', () => {
    setTimeout(loadOverlays, 60);
  });

  window.UwuOverlay = { reload: loadOverlays, hide: removeOverlay };
})();
