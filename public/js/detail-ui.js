/* Detail-view layout fixes for phones.
   1) The Labels toggle sits under the + / - / reset stack instead of at the end of the scrolling chip strip.
   2) Quick-jump buttons (ids starting "bj_", used by the brain cross-section) get their own wrapped grid above the strip,
      so small structures such as the hypothalamus can be reached without scrolling.
   3) In brain scenes the strip of scene buttons becomes a vertical column on the left, so every button is on screen.
   4) EYX.go no longer stacks a scene that is already in the trail. */
(() => {
  const DV = document.getElementById('dv'), dl = document.getElementById('dl');
  if (!DV || !dl) return console.warn('detail-ui: detail view missing');

  /* Opening a scene that is already in the trail (thalamus > hippocampus > thalamus ...) returns to it instead of stacking a copy,
     so the trail cannot grow in circles and Back always moves one real step up. */
  const E = window.AtlasDetail && window.AtlasDetail.EYX;
  if (E && typeof E.go === 'function') {
    const go = E.go;
    E.go = function (id) {
      const i = Array.isArray(E.st) ? E.st.indexOf(id) : -1;
      if (i >= 0 && id !== 'scrotum') { E.st.length = i + 1; E.show(id); return; }
      return go.apply(this, arguments);
    };
  }
  const st = document.createElement('style');
  st.textContent =
    '#dv #lb2{position:fixed;right:12px;top:395px;width:44px;height:44px;padding:0;font-size:11px;line-height:1.1;border-radius:12px;z-index:5}' +
    '#bjrow{position:absolute;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 56px);display:grid;grid-template-columns:repeat(3,1fr);gap:6px;z-index:4}' +
    '#bjrow button{min-height:40px;padding:6px 4px;white-space:normal;line-height:1.15;font-size:13px}' +
    '#dv.hasbj #dn{bottom:calc(env(safe-area-inset-bottom,0px) + 200px);max-height:18vh}' +
    '#dv.dlside #dl{left:8px;right:auto;top:150px;bottom:auto;width:104px;flex-direction:column;overflow-x:hidden;overflow-y:auto;touch-action:pan-y;gap:6px;max-height:calc(100% - 150px - env(safe-area-inset-bottom,0px) - 84px);scrollbar-width:none}' +
    '#dv.dlside #dl::-webkit-scrollbar{display:none}' +
    '#dv.dlside #dl button:not(#lb2){width:100%;white-space:normal;min-height:38px;padding:6px 8px;font-size:12px;line-height:1.15;text-align:left;flex:none}' +
    '#dv.dlside #dl button.on:not(#lb2){border-color:#6bc8c2}' +
    '#dv.dlside #dn{left:122px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);max-height:22vh}' +
    '#dv.dlside.hasbj #dl{max-height:calc(100% - 150px - env(safe-area-inset-bottom,0px) - 236px)}' +
    '#dv.dlside #bjrow{bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}' +
    '#dv.dlside.hasbj #dn{bottom:calc(env(safe-area-inset-bottom,0px) + 190px);max-height:16vh}';
  document.head.appendChild(st);

  /* A scene belongs to the brain when anything in its trail is a brain scene or the GLB brain marker. */
  const isBrain = () => Array.isArray(E && E.st) && E.st.some((id) => /^(brain|bs[a-z]+|bhub|bh[a-z0-9]+|__glb)$/.test(String(id)));
  const side = () => { if (DV.classList.contains('dlside') !== isBrain()) DV.classList.toggle('dlside', isBrain()); };

  /* When the detail view closes, forget the brain trail so a later non-brain scene never inherits the side column. */
  new MutationObserver(() => { if (!DV.classList.contains('open')) { if (DV.classList.contains('dlside')) DV.classList.remove('dlside'); if (E && Array.isArray(E.st) && E.st.length) E.st = []; } }).observe(DV, { attributes: true, attributeFilter: ['class'] });

  const sync = () => {
    side();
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
