(() => {
  let tries = 0;
  const wait = setInterval(() => {
    const dx = document.getElementById('dx');
    if (!dx || typeof window.openDV !== 'function') { if (++tries > 60) clearInterval(wait); return; }
    clearInterval(wait);
    const stack = [];
    let current = null, reopening = false;
    const open = window.openDV;
    window.openDV = (mesh, live) => {
      if (!reopening && current) stack.push(current);
      current = { mesh, live };
      const EYX0 = window.AtlasDetail && window.AtlasDetail.EYX;
      if (EYX0) EYX0.__last = 'root';
      return open(mesh, live);
    };
    const EYX = window.AtlasDetail && window.AtlasDetail.EYX;
    if (EYX && typeof EYX.show === 'function' && !EYX.__wrapped) {
      const orig = EYX.show.bind(EYX);
      EYX.show = (n) => { EYX.__last = n; return orig(n); };
      EYX.__wrapped = true;
    }
    const origClick = dx.onclick;
    dx.onclick = (ev) => {
      const dtt = document.getElementById('dtt');
      const inEye = !!(dtt && /eye/i.test(dtt.textContent || ''));
      let hasRet = false;
      try { hasRet = typeof ret !== 'undefined' && !!ret; } catch (e) { hasRet = false; }
      if (hasRet) { if (typeof origClick === 'function') return origClick.call(dx, ev); return; }
      if (inEye && EYX) {
        if (EYX.__last && EYX.__last !== 'root') { ev.preventDefault(); ev.stopPropagation(); EYX.show('root'); return; }
        if (EYX.view && EYX.view !== 'ext') { ev.preventDefault(); ev.stopPropagation(); EYX.view = 'ext'; EYX.on = false; EYX.show('root'); return; }
      }
      if (stack.length) {
        ev.preventDefault(); ev.stopPropagation();
        const prevState = stack.pop();
        current = prevState;
        reopening = true;
        try { open(prevState.mesh, prevState.live); } catch (e) {}
        reopening = false;
        return;
      }
      if (typeof origClick === 'function') return origClick.call(dx, ev);
    };
    setInterval(() => {
      const dv = document.getElementById('dv');
      if (!dv || !dv.classList.contains('open')) { stack.length = 0; current = null; }
    }, 800);
  }, 500);
})();
