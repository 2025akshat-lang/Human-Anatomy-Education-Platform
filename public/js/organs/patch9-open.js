/* Complete 74/74 patch9 GLB integration: Heart View inside + 4D Body + Brain Atlas 2.2 Hub */
(() => {
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    /* The model data lives in the ./organs viewer frame, not on this page, so there is nothing to check here. A check on window.ORGAN_DATA made every patch9 route fail. */
    if (!mKey) return false;
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch9-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0') + '&m=' + encodeURIComponent(mKey);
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

  // 1) All Heart patch9 master models (including part-2 variants)
  const heartP9Routes = [
    [/membranous|interatrial/i, 'cardiac_septa_2'],
    [/septum/i, 'cardiac_septa_1'],
    [/tricuspid|mitral|aortic valve|pulmonary valve|cusp|valve/i, 'cardiac_valves_2'],
    [/left ventricle/i, 'left_ventricle_2'],
    [/pectinate|crista|sinus venarum|fossa/i, 'right_atrium_2'],
    [/right atrium/i, 'right_atrium_1'],
    [/fibrous pericard|serous pericard|epicard/i, 'pericardium_2'],
    [/pericard|outer/i, 'pericardium_1'],
    [/sulcus|base|posterior surface/i, 'ext_heart_4'],
    [/apex|auricle/i, 'ext_heart_3']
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
      mv.textContent = 'View inside'; const mvf = document.getElementById('mvf'); if (mvf) mvf.textContent = 'View inside \u25b8';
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
      if (e?.target?.id === 'mv' && e.target.dataset?.patch9Model) {
        if (show(e.target.dataset?.patch9Model)) return;
      }
      if (typeof origClick === 'function') return origClick.apply(this, arguments);
    };
  }

  // 2) Direct 4D body taps for Urinary & Brain sub-structures
  const bodyP9Routes = [
    [/\b(Urinary bladder|Trigone|Urethra|Ureter)\b/i, 'urinary_3d'],
    [/Hypothalamus|Pituitary|Infundibulum/i, 'hypothal_1'],
    [/Thalamus|Epithalamus|Subthalamus/i, 'thalamus_1'],
    [/Basal ganglia|Caudate|Putamen|Globus pallidus|Striatum|Amygdala/i, 'basal_fg_1'],
    [/Hippocampus|Dentate gyrus|Fornix/i, 'hippo_amyg_1'],
    [/Cerebellum|Vermis|Cerebellar/i, 'cerebellum_1'],
    [/Midbrain|Mesencephalon|Colliculus/i, 'midbrain_1'],
    [/\bPons\b/i, 'pons_1'],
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
      if (name && window.AtlasGlbGate?.allows(name)) {
        const hit = bodyP9Routes.find(([rx]) => rx.test(name));
        if (hit && show(hit[1])) return;
      }
      return prevOpen(mesh, live);
    };
  }

  // 3) Connect ALL remaining Brain patch9 models directly into Brain Atlas 2.2 (BrainReg + EYX.N)
  const bReg = window.BrainReg;
  const EY = window.AtlasDetail?.EYX;
  if (bReg && EY?.N && Array.isArray(bReg.structures)) {
    const brainCatModels = {
      '03': ['cortex_layer_1', 'cortex_layer_2'],
      '04': ['thalamus_1', 'thalamus_2', 'thalamus_3'],
      '05': ['hypothal_1', 'hypothal_2', 'hypothal_3'],
      '06': ['basal_fg_1', 'basal_fg_2', 'basal_fg_3'],
      '07': ['hippo_amyg_1', 'hippo_amyg_2', 'hippo_amyg_3'],
      '08': ['assoc_tract_1', 'assoc_tract_2', 'white_matter_1'],
      '09': ['proj_tract_1', 'proj_tract_2', 'proj_tract_3'],
      '10': ['sensory_path_1', 'sensory_path_2'],
      '11': ['cerebellum_1', 'cerebellum_2', 'cerebellum_3', 'cerebellum_4'],
      '12': ['midbrain_1', 'midbrain_2', 'midbrain_3'],
      '13': ['pons_1', 'pons_2', 'pons_3'],
      '14': ['medulla_1', 'medulla_2', 'medulla_3'],
      '15': ['cranial_nuc_1', 'cranial_nuc_2', 'cranial_nuc_3a', 'cranial_nuc_3b'],
      '16': ['meninges_1', 'meninges_2'],
      '17': ['ventricles_1', 'cisterns_1'],
      '18': ['cereb_art_1', 'cereb_art_2', 'cereb_art_3', 'cereb_art_4', 'cereb_art_5'],
      '19': ['cereb_vein_1', 'cereb_vein_2'],
      '20': ['func_cortex_1', 'func_cortex_2', 'func_cortex_3'],
      '21': ['brainstem_nuc_1', 'brainstem_nuc_2'],
      '22': ['limbic_tract_1', 'limbic_tract_2'],
      '24': ['white_matter_1', 'assoc_tract_2'],
      '25': ['brain_dev_1', 'brain_dev_2', 'brain_dev_3'],
      '26': ['neuro_cell_1', 'neuro_cell_2', 'neuro_cell_3']
    };

    const catCounters = {};
    bReg.structures.forEach((st) => {
      const models = brainCatModels[st.categoryCode];
      if (!models || !models.length) return;
      const idx = catCounters[st.categoryCode] || 0;
      catCounters[st.categoryCode] = idx + 1;
      const mKey = models[idx % models.length];
      if (!window.ORGAN_DATA?.[mKey]) return;

      const nodeKey = 'p9_' + st.id;
      st.status = 'm';
      st.node = nodeKey;
      EY.N[nodeKey] = [st.name, () => show(mKey)];
    });
  }
})();
