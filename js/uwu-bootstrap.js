(function () {
  const gate = document.getElementById('securityGate');
  let bannedShown = false;

  function hideGate() {
    if (!gate) return;
    gate.classList.add('done');
    setTimeout(() => gate.remove(), 500);
  }

  function clientMeta() {
    const ua = navigator.userAgent || '';
    let browser = 'Other';
    if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Safari\//.test(ua)) browser = 'Safari';
    const device = /Mobile|Android|iPhone|iPad/i.test(ua) ? 'Mobile' : 'Desktop';
    const fp = window.UwuFp?.get?.() || '';
    return { fp, device, browser };
  }

  function showBanScreen(reason) {
    if (bannedShown) return;
    bannedShown = true;
    const text = reason || 'Доступ ограничен';
    document.documentElement.innerHTML =
      '<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>Access restricted</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;' +
      'justify-content:center;background:#0f0a1e;color:#f3e8ff;font-family:'JetBrains Mono',monospace;padding:24px">' +
      '<div style="max-width:420px;text-align:center"><p style="color:#c084fc;font-size:10px;letter-spacing:.12em;font-family:'Press Start 2P',cursive;' +
      'text-transform:uppercase;margin-bottom:12px">UwU Exclusive</p><h1 style="font-size:18px;margin-bottom:12px">' +
      'Доступ ограничен</h1><p style="color:rgba(240,240,244,.7);font-size:14px;line-height:1.6;word-break:break-word">' +
      text.replace(/</g, '&lt;') + '</p></div></body>';
  }

  async function checkBan() {
    try {
      const { fp, device, browser } = clientMeta();
      const hdrs = { 'X-Uwu-Device': device, 'X-Uwu-Browser': browser };
      if (fp) hdrs['X-Uwu-Fp'] = fp;
      const r = await fetch('/api/ban-check', { headers: hdrs, cache: 'no-store' });
      const j = await r.json();
      if (j.banned) {
        showBanScreen(j.reason);
        throw new Error('banned');
      }
    } catch (e) {
      if (e.message === 'banned') throw e;
    }
  }

  setTimeout(hideGate, 1400);
  checkBan().catch(() => {});
  setInterval(() => { checkBan().catch(() => {}); }, 4000);
})();
