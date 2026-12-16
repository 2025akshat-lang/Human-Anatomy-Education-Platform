/* Detail-view layout fixes for phones.
   1) The Labels toggle sits under the + / - / reset stack instead of at the end of the scrolling chip strip.
   2) Quick-jump buttons (ids starting "bj_", used by the brain cross-section) get their own wrapped grid above the strip,
      so small structures such as the hypothalamus can be reached without scrolling. */
(() => {
  const DV = document.getElementById('dv'), dl = document.getElementById('dl');
  if (!DV || !dl) return console.warn('detail-ui: detail view missing');
  const st = document.createElement('style');
  st.textContent =
    '#dv #lb2{position:fixed;right:12px;top:395px;width:44px;height:44px;padding:0;font-size:11px;line-height:1.1;border-radius:12px;z-index:5}' +
    '#bjrow{position:absolute;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 56px);display:grid;grid-template-columns:repeat(3,1fr);gap:6px;z-index:4}' +
    '#bjrow button{min-height:40px;padding:6px 4px;white-space:normal;line-height:1.15;font-size:13px}' +
    '#dv.hasbj #dn{bottom:calc(env(safe-area-inset-bottom,0px) + 200px);max-height:18vh}';
  document.head.appendChild(st);

  const sync = () => {
    const bj = Array.from(dl.querySelectorAll('[id^="bj_"]')), row = document.getElementById('bjrow');
    if (bj.length) {
      let r = row;
      if (r) r.textContent = ''; /* new scene: start with an empty grid */
      if (!r) {
        r = document.createElement('div'); r.id = 'bjrow'; DV.appendChild(r);
        r.addEventListener('click', (e) => {
          const b = e.target.closest('button'), E = window.AtlasDetail && window.AtlasDetail.EYX;
          if (b && E && E.btn && E.btn[b.id]) E.btn[b.id](b);
        });
      }
      bj.forEach((b) => r.appendChild(b));
      obs.takeRecords(); /* ignore the mutations caused by this move */
      DV.classList.add('hasbj');
    } else if (row && !dl.querySelector('[id^="bj_"]')) {
      row.remove(); DV.classList.remove('hasbj');
    }
  };
  const obs = new MutationObserver(sync);
  obs.observe(dl, { childList: true });
  sync();
})();
