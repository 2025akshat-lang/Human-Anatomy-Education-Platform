/* Back behaviour: closing a nested eye view returns to the parent view instead of
   closing the whole detail view. Closing the parent then goes to the dashboard. */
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
      const last = EYX.__last;
      if (last && last !== 'root') {
        ev.preventDefault();
        ev.stopPropagation();
        EYX.show('root');
        return;
      }
      if (typeof origClick === 'function') return origClick.call(dx, ev);
    };
  }, 500);
})();
