(() => {
  const st = document.createElement('style');
  st.textContent =
    '#dn{bottom:calc(env(safe-area-inset-bottom,0px) + 46px)!important;' +
    'max-height:min(34vh,260px)!important;overflow:auto!important}';
  document.head.appendChild(st);
  setInterval(() => {
    const bar = document.getElementById('side-actions');
    if (!bar || !bar.classList.contains('show')) return;
    const br = bar.getBoundingClientRect();
    if (!br.height) return;
    const dn = document.getElementById('dn');
    const dnTop = (dn && dn.offsetParent && dn.getBoundingClientRect().height)
      ? dn.getBoundingClientRect().top
      : window.innerHeight - 90;
    const limit = dnTop - br.top - 12;
    bar.style.maxHeight = Math.max(110, Math.round(limit)) + 'px';
    bar.style.overflowY = 'auto';
    bar.style.overscrollBehavior = 'contain';
  }, 500);
})();
