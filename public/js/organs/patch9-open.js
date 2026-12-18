/* Freeze-free 4D routing for all 74 custom patch9 master GLB models */
(() => {
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    if (!window.ORGAN_DATA || !window.ORGAN_DATA[mKey]) return false;
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch9-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(mKey);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:43;background:#05090d';
    document.body.appendChild(frame);
    return true;
  };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type === 'organs:close') remove();
  });

  const prevClose = window.closeDetailView;
  window.closeDetailView = () => { remove(); if (prevClose) prevClose(); };

  // 1) Upgrade Heart 4D "View inside" routes with new patch9 cardiac master models
  const heartP9Routes = [
    [/septum/i, 'cardiac_septa_1'],
    [/tricuspid|mitral|aortic valve|pulmonary valve|cusp|valve/i, 'cardiac_valves_2'],
    [/left ventricle/i, 'left_ventricle_2'],
    [/right atrium/i, 'right_atrium_1'],
    [/pericard|epicard|outer/i, 'pericardium_1'],
    [/apex|sulcus|auricle|base/i, 'ext_heart_3']
  ];

  const findHeartP9 = (partName) => {
    const hit = heartP9Routes.find(([rx]) => rx.test(partName || ''));
    return hit && window.ORGAN_DATA?.[hit[1]] ? hit[1] : null;
  };

  const syncHeartP9Btn = () => {
    const dn = document.getElementById('dn');
    if (!dn || dn.hidden) return;
    const title = document.getElementById('dtt')?.textContent || '';
    const partName = dn.querySelector('b')?.textContent?.trim() || '';
    if (!/Heart/i.test(title) || !partName) return;
    const mKey = findHeartP9(partName);
    if (!mKey) return;
    const mv = dn.querySelector('#mv');
    if (mv && mv.dataset.patch9Model !== mKey) {
      mv.textContent = 'View inside';
      mv.dataset.patch9Model = mKey;
    }
  };

  ['dc', 'dl'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('pointerup', () => setTimeout(syncHeartP9Btn, 60), { passive: true });
  });

  const dn = document.getElementById('dn');
  if (dn) {
    const origClick = dn.onclick;
    dn.onclick = function(e) {
      if (e?.target?.id === 'mv' && e.target.dataset.patch9Model) {
        if (show(e.target.dataset.patch9Model)) return;
      }
      if (typeof origClick === 'function') return origClick.apply(this, arguments);
    };
  }

  // 2) Route 4D body taps for Urinary, Brainstem, Cerebellum, Thalamus, Basal Ganglia, CSF & Vessels
  const bodyP9Routes = [
    [/Urinary bladder|Trigone|Urethra|Ureter/i, 'urinary_3d'],
    [/Hypothalamus|Pituitary|Infundibulum/i, 'hypothal_1'],
    [/Thalamus|Epithalamus|Subthalamus/i, 'thalamus_1'],
    [/Basal ganglia|Caudate|Putamen|Globus pallidus|Striatum|Amygdala/i, 'basal_fg_1'],
    [/Hippocampus|Dentate gyrus|Fornix/i, 'hippo_amyg_1'],
    [/Cerebellum|Vermis|Cerebellar/i, 'cerebellum_1'],
    [/Midbrain|Mesencephalon|Colliculus/i, 'midbrain_1'],
    [/Pons/i, 'pons_1'],
    [/Medulla oblongata/i, 'medulla_1'],
    [/Brainstem/i, 'brainstem_nuc_1'],
    [/Dura mater|Arachnoid|Pia mater|Meninges|Falx|Tentorium/i, 'meninges_1'],
    [/Lateral ventricle|Third ventricle|Fourth ventricle|Cerebral aqueduct/i, 'ventricles_1'],
    [/Cistern/i, 'cisterns_1'],
    [/Circle of Willis|Middle cerebral|Anterior cerebral|Posterior cerebral|Basilar artery/i, 'cereb_art_1'],
    [/Sagittal sinus|Transverse sinus|Sigmoid sinus|Cavernous sinus|Cerebral vein/i, 'cereb_vein_1'],
    [/Corpus callosum|Internal capsule|Corona radiata/i, 'white_matter_1']
  ];

  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      const is4D = window.AtlasModes && typeof window.AtlasModes.isLive === 'function' && window.AtlasModes.isLive();
      if (is4D && name) {
        const hit = bodyP9Routes.find(([rx]) => rx.test(name));
        if (hit && show(hit[1])) return;
      }
      return prevOpen(mesh, live);
    };
  }
})();
