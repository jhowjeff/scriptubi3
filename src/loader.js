(() => {
  if (window._JAPA_SISTEMA) return;
  const s = document.createElement('script');
  s.src = '__BASE__/bookmarklet.js?t=' + Date.now();
  document.body.appendChild(s);
})();
