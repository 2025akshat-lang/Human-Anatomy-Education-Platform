/* Direct 4D tap & Heart View-inside router for patch10 models */
(() => {
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    const key = String(mKey || '').trim().replace(/\s+/g, '_');
    if (!key) return false;
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch10-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(key);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:44;background:#05090d';
    document.body.appendChild(frame);
    return true;
  };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type === 'organs:close') remove();
  });

  const prevClose = window.closeDetailView;
  window.closeDetailView = () => { remove(); if (prevClose) prevClose(); };

  // 1) Heart 4D "View inside" support for Right Ventricle & Left Atrium
  const heartP10Routes = [
    [/moderator band|conus|infundibulum|supraventricular/i, 'right_ventricle_1'],
    [/right ventricle/i, 'right_ventricle_2'],
    [/pulmonary vein|vestibule|auricle/i, 'left_atrium_2'],
    [/left atrium/i, 'left_atrium_1']
  ];

  const findHeartP10 = (partName) => {
    const hit = heartP10Routes.find(([rx]) => rx.test(partName || ''));
    return hit ? hit[1] : null;
  };

  const syncHeartP10Btn = () => {
    const dn = document.getElementById('dn');
    if (!dn || dn.hidden) return;
    const title = document.getElementById('dtt')?.textContent || '';
    const partName = dn.querySelector('b')?.textContent?.trim() || '';
    if (!/Heart/i.test(title) || !partName) return;
    const mKey = findHeartP10(partName);
    if (!mKey) return;
    const mv = dn.querySelector('#mv');
    if (mv && mv.dataset.patch10Model !== mKey) {
      mv.textContent = 'View inside';
      mv.dataset.patch10Model = mKey;
      const mvf = document.getElementById('mvf');
      if (mvf) mvf.textContent = 'View inside \u25b8';
    }
  };

  ['dc', 'dl'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('pointerup', () => setTimeout(syncHeartP10Btn, 70), { passive: true });
  });

  const dn = document.getElementById('dn');
  if (dn) {
    const origClick = dn.onclick;
    dn.onclick = function(e) {
      if (e?.target?.id === 'mv' && e.target.dataset.patch10Model) {
        if (show(e.target.dataset.patch10Model)) return;
      }
      if (typeof origClick === 'function') return origClick.apply(this, arguments);
    };
  }

  // 2) Clean individual vessel keywords (matches real 3D mesh names like "Cephalic / basilic vein")
  const vascP10Routes = [
    /* Each pattern needs a vessel word (artery, vein, sinus, trunk...) so nerves, muscles, glands and bones never open a vessel model.
       Order matters: the first match wins. */
    [/\baortic sinus|\bsinus of valsalva|\bazygos|\bhemiazygos|\bbronchial arter|\bintercostal (arter|vein)|\binternal thoracic|\bmammary arter/i, 'vasc_thorax'],
    [/\bconfluence of sinuses|\btorcular|\bstraight sinus|\binferior sagittal sinus|\bpetrosal sinus|\boccipital sinus|\bcavernous sinus|\bsphenoparietal sinus|\bmarginal sinus|\bdural venous sinus|\bvenous sinuses|\bcerebral venous drainage/i, 'vasc_dural_sinuses'],
    [/\b(common |internal |external )?carotid (arter|segment|branch)|\bcommon carotid|\b(internal|external) jugular|\bsubclavian|\bvertebral arter/i, 'vasc_head_neck'],
    [/\b(common |internal |external )?iliac (arter|vein)|\buterine arter|\bspiral arter|\b(gonadal|testicular|ovarian) (arter|vein)|\b(adrenal|suprarenal) arter|\bceliac (trunk|arter)|\b(left gastric|gastric|splenic|hepatic) arter/i, 'vasc_abdomen_pelvis'],
    [/\b(femoral|axillary|brachial|popliteal|sural|tibial|radial(?! medullary)|ulnar|profunda femoris|dorsalis pedis)\b[^,;]{0,22}\b(arter(y|ies)|veins?)\b|\bpalmar (arch|arches)\b|\bdorsalis pedis\b|\b(cephalic|basilic|saphenous)\b[^,;]{0,14}\bveins?\b|\bmedian cubital/i, 'vasc_limbs']
  ];

  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      /* AtlasModes.isLive() is true only in 5D (Function). The Inside view is mode '4D', so check the mode itself. */
      const is4D = !!(window.AtlasModes && typeof window.AtlasModes.get === 'function' && window.AtlasModes.get() === '4D');
      if (is4D && name) {
        const hit = vascP10Routes.find(([rx]) => rx.test(name));
        if (hit && show(hit[1])) return;
      }
      return prevOpen(mesh, live);
    };
  }
})();
