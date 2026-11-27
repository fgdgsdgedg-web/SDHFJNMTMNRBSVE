(function (global) {
  function getFp() {
    try {
      let fp = localStorage.getItem('uwu_fp');
      if (!fp) {
        fp = (crypto.randomUUID && crypto.randomUUID()) ||
          ('uwu_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
        localStorage.setItem('uwu_fp', fp);
      }
      return fp;
    } catch {
      return 'uwu_anon';
    }
  }
  global.UwuFp = { get: getFp };
})(window);
