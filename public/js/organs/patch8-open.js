/* Freeze-free & complete 21/21 patch8 4D GLB routing (Heart View inside + 4D Body organs) */
(() => {
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch8-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0') + '&m=' + encodeURIComponent(mKey);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:42;background:#05090d';
    document.body.appendChild(frame);
  };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type === 'organs:close') remove();
  });

  const prevClose = window.closeDetailView;
  window.closeDetailView = () => { remove(); if (prevClose) prevClose(); };

  // All 13 cardiac patch8 GLBs mapped to specific Heart 4D parts
  const heartMeshRoutes = [
    [/septum|apex/i, 'cardiac_cell_2'],
    [/ventricle|myocard/i, 'cardiac_cell_1'],
    [/papillary|trabecul|chordae/i, 'cardiac_sarc_1'],
    [/tricuspid|mitral/i, 'cardiac_sarc_2'],
    [/aortic valve|pulmonary valve|cusp|valve/i, 'cardiac_sarc_3'],
    [/pericard|epicard|outer/i, 'heart_histo_2'],
    [/atrium|endocard/i, 'heart_histo_1'],
    [/bundle|purkinje|plexus|gangli/i, 'cardiac_nerve_2'],
    [/conduction|node|nerve/i, 'cardiac_nerve_1'],
    [/coronary sinus|sinus venosus/i, 'cardiac_embryo_2'],
    [/pulmonary|vena cava|trunk/i, 'cardiac_embryo_3'],
    [/fossa|ovalis|ductus|ligamentum|embryo/i, 'cardiac_embryo_1'],
    [/coronary|aorta|artery|vein|vessel/i, 'cardiac_micro_2']
  ];

  // All 8 non-cardiac patch8 GLBs mapped to exact 4D body structures
  const bodyOrganRoutes = [
    /* Word boundaries matter: a bare /Oral/ matched Fem-oral artery, Temp-oral bone and Pect-oral-is and sent them to the mouth model. */
    [/\b(Oral|Lips?|Cheeks?|Buccal|Tongue|Palate|Salivary|Parotid|Submandibular)\b/i, 'digestive_1'],
    [/\b(Insula|Precentral|Spinal cord|Brachial plexus|Sciatic|Vagus|Phrenic|Median nerve|Ulnar nerve|Radial nerve|Femoral nerve)\b/i, 'cns_1'],
    [/\b(Scalp|Calvaria|Frontalis|Occipitalis|Temporalis|Masseter|Sternocleidomastoid)\b/i, 'headneck_1'],
    [/\b(Thenar|Hypothenar|Lumbricals?|Interossei|Palmaris|Flexor digitorum|Extensor digitorum)\b/i, 'muscular_2'],
    [/^(Ilium|Ischium|Pubis|Hip bone|Acetabulum|Bony pelvis|Pelvis)\b/i, 'skeletal_batch1'],
    [/\b(Portal vein|Splenic vein|Superior mesenteric|Inferior mesenteric)\b/i, 'clinical_anatomy_part2'],
    [/^(?!Omental)(?=.*\b(Meniscus|Rotator cuff|Glenoid|Cruciate|Collateral ligament|Joint capsule|Bursa)\b)/i, 'clinical_anatomy_part1'],
    [/\b(Inguinal|Femoral canal|Femoral triangle|Linea alba|Transversalis|Rectus sheath|Diaphragm)\b/i, 'clinical_anatomy_part3']
  ];

  const findHeartModel = (partName) => {
    const hit = heartMeshRoutes.find(([rx]) => rx.test(partName || ''));
    return hit ? hit[1] : null;
  };

  // Passive one-shot "View inside" button sync (no MutationObserver)
  const syncViewInsideBtn = () => {
    const dn = document.getElementById('dn');
    if (!dn || dn.hidden) return;
    const title = document.getElementById('dtt')?.textContent || '';
    const partName = dn.querySelector('b')?.textContent?.trim() || '';
    if (!/Heart/i.test(title) || !partName) return;

    const mKey = findHeartModel(partName);
    if (!mKey) return;

    const existingMv = dn.querySelector('#mv');
    if (existingMv) {
      if (existingMv.dataset.patch8Model !== mKey) {
        existingMv.textContent = 'View inside'; const mvf = document.getElementById('mvf'); if (mvf) mvf.textContent = 'View inside \u25b8';
        existingMv.dataset.patch8Model = mKey;
      }
    } else if (!dn.querySelector('[data-patch8-inside]')) {
      const btn = document.createElement('button');
      btn.id = 'mv';
      btn.dataset.patch8Inside = mKey;
      btn.textContent = 'View inside';
      dn.appendChild(btn);
    }
  };

  ['dc', 'dl'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('pointerup', () => setTimeout(syncViewInsideBtn, 50), { passive: true });
    }
  });

  const dn = document.getElementById('dn');
  if (dn) {
    const origDnClick = dn.onclick;
    dn.onclick = function(e) {
      if (e && e.target && e.target.id === 'mv') {
        const title = document.getElementById('dtt')?.textContent || '';
        const partName = dn.querySelector('b')?.textContent?.trim() || '';
        const mKey = e.target.dataset?.patch8Model || e.target.dataset?.patch8Inside || (/Heart/i.test(title) ? findHeartModel(partName) : null);
        if (mKey) {
          show(mKey);
          return;
        }
      }
      if (typeof origDnClick === 'function') {
        return origDnClick.apply(this, arguments);
      }
    };
  }

  // 4D body organ tap routing
  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      if (name && window.AtlasGlbGate?.allows(name)) {
        const hit = bodyOrganRoutes.find(([rx]) => rx.test(name));
        if (hit) {
          show(hit[1]);
          return;
        }
      }
      return prevOpen(mesh, live);
    };
  }
})();
