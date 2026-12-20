(() => {
  let installed = null;

  const toast = (msg) => {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;' +
      'background:rgba(8,18,26,.95);border:1px solid #ff8a80;color:#ffd0d0;padding:8px 12px;' +
      'border-radius:10px;font:600 12px system-ui,sans-serif;max-width:80vw;text-align:center';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  };

  const install = () => {
    if (typeof window.openDV !== 'function') return;
    if (window.openDV === installed) return;
    const prev = window.openDV;
    const safe = function (mesh, live) {
      try {
        return prev(mesh, live);
      } catch (e) {
        console.warn('openDV failed:', e && e.message);
        try { if (window.closeDetailView) window.closeDetailView(); } catch (_) {}
        toast('This view could not open. Back to the model.');
      }
    };
    window.openDV = safe;
    installed = safe;
  };

  install();
  setTimeout(install, 1200);
  setTimeout(install, 3000);

  if (window.AtlasModes && typeof AtlasModes.onChange === 'function') {
    AtlasModes.onChange(() => {
      try { if (window.closeDetailView) window.closeDetailView(); } catch (e) {}
    });
  }
})();
