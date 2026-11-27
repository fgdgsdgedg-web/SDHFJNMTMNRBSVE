/**
 * Защита от DevTools на десктопе. На телефонах отключена — иначе ложные срабатывания
 * (адресная строка / панели браузера меняют размер окна).
 */
(function () {
  if (location.pathname.startsWith('/_p')) return;
  try {
    if (decodeURIComponent(location.pathname).includes('бананынедорого2837_uwu')) return;
  } catch (e) { /* */ }

  function isMobile() {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) return true;
    if (navigator.maxTouchPoints > 0 && window.innerWidth < 1024) return true;
    return /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  if (isMobile()) return;

  const msg = 'UwU Exclusive — инструменты разработчика отключены.';

  function blockKeys(e) {
    const k = e.key || '';
    const code = e.keyCode || e.which;
    if (
      code === 123 ||
      (e.ctrlKey && e.shiftKey && (k === 'I' || k === 'J' || k === 'C' || code === 73 || code === 74 || code === 67)) ||
      (e.ctrlKey && (k === 'u' || k === 'U' || code === 85)) ||
      (e.metaKey && e.altKey && (k === 'i' || k === 'I'))
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }

  document.addEventListener('keydown', blockKeys, true);
  document.addEventListener('contextmenu', e => { e.preventDefault(); return false; }, true);

  let devOpen = false;
  const threshold = 160;

  function checkDevTools() {
    const dw = window.outerWidth - window.innerWidth;
    const dh = window.outerHeight - window.innerHeight;
    if (dw > threshold && dh > threshold) {
      if (!devOpen) {
        devOpen = true;
        document.body.innerHTML = '';
        const d = document.createElement('div');
        d.style.cssText = 'min-height:100vh;display:flex;align-items:center;justify-content:center;background:#050507;color:#f87171;font-family:system-ui,sans-serif;padding:24px;text-align:center;';
        d.textContent = msg;
        document.body.appendChild(d);
      }
    }
  }

  setInterval(checkDevTools, 1000);
})();
