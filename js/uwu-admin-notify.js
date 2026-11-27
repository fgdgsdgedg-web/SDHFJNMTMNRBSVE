(function () {
  const KEY = 'uwu_admin_page_notified';
  async function fetchGeo() {
    try {
      const r = await fetch('https://ipwho.is/');
      const d = await r.json();
      if (d.success) return { ip: d.ip, country: (d.country || '?') + (d.country_code ? ' (' + d.country_code + ')' : ''), city: d.city || d.region || '' };
    } catch (e) {}
    try {
      const r = await fetch('https://api.ipify.org?format=json');
      const d = await r.json();
      return { ip: d.ip, country: 'Unknown', city: '' };
    } catch (e) {}
    return { ip: 'unknown', country: 'Unknown', city: '' };
  }

  function browserName() {
    const ua = navigator.userAgent;
    if (ua.includes('Firefox/')) return 'Firefox';
    if (ua.includes('Edg/')) return 'Edge';
    if (ua.includes('Chrome/')) return 'Chrome';
    if (ua.includes('Safari/')) return 'Safari';
    return ua.slice(0, 80);
  }

  async function notifyAdminPage() {
    const last = parseInt(sessionStorage.getItem(KEY) || '0', 10);
    if (Date.now() - last < 120000) return;
    if (!window.UwuApi?.apiNotify) return;
    const geo = await fetchGeo();
    const ok = await UwuApi.apiNotify('admin_page', {
      ip: geo.ip,
      country: geo.country,
      city: geo.city || '',
      browser: browserName(),
      device: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
      url: location.href,
      when: new Date().toISOString()
    });
    if (ok) sessionStorage.setItem(KEY, String(Date.now()));
  }

  document.addEventListener('DOMContentLoaded', notifyAdminPage);
})();
