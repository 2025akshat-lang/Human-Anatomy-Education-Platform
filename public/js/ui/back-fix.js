(() => {
  let tries = 0;
  const wait = setInterval(() => {
    const EYX = window.AtlasDetail && window.AtlasDetail.EYX;
    const dx = document.getElementById('dx');
    if (!EYX || typeof EYX.show !== 'function' || !dx) { if (++tries > 60) clearInterval(wait); return; }
    clearInterval(wait);
    if (!EYX.__wrapped) {
      const orig = EYX.show.bind(EYX);
      EYX.show = (name) => { EYX.__last = name; return orig(name); };
      EYX.__wrapped = true;
    }
    const origClick = dx.onclick;
    dx.onclick = (ev) => {
      let hasRet = false;
      try { hasRet = typeof ret !== 'undefined' && !!ret; } catch (e) { hasRet = false; }
      if (hasRet) { if (typeof origClick === 'function') return origClick.call(dx, ev); return; }
      const last = EYX.__last, view = EYX.view;
      if (last && last !== 'root') { ev.preventDefault(); ev.stopPropagation(); EYX.show('root'); return; }
      if (view && view !== 'ext') { ev.preventDefault(); ev.stopPropagation(); EYX.view = 'ext'; EYX.on = false; EYX.show('root'); return; }
      if (typeof origClick === 'function') return origClick.call(dx, ev);
    };
  }, 500);
})();
