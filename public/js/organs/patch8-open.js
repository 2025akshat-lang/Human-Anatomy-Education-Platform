/* Integrates custom patch8 4D GLB models directly into Heart 4D Hub and 4D Body Clicks */
(() => {
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch8-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(mKey);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:42;background:#05090d';
    document.body.appendChild(frame);
  };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type === 'organs:close') remove();
  });

  const prevClose = window.closeDetailView;
  window.closeDetailView = () => { remove(); if (prevClose) prevClose(); };

  // 1) Connect Heart 4D Hub categories (14, 15, 16, 17, 18, 20) to custom cardiac GLBs
  const reg = window.HeartReg;
  const EY = window.AtlasDetail?.EYX;
  if (reg && EY?.N) {
    const catMap = {
      '14': ['cardiac_nerve_1', 'cardiac_nerve_2'],
      '15': ['heart_histo_1', 'heart_histo_2'],
      '16': ['cardiac_cell_1', 'cardiac_cell_2'],
      '17': ['cardiac_sarc_1', 'cardiac_sarc_2', 'cardiac_sarc_3'],
      '18': ['cardiac_micro_2'],
      '20': ['cardiac_embryo_1', 'cardiac_embryo_2', 'cardiac_embryo_3']
    };
    Object.entries(catMap).forEach(([catId, models]) => {
      const list = reg.byCategory(catId) || [];
      list.forEach((st, idx) => {
        const target = models[idx % models.length];
        EY.N[st.id] = [st.name, () => show(target)];
      });
    });
  }

  // 2) Connect 4D Inside View clicks on body regions to matching patch8 GLBs
  const organRoutes = [
    [/Stomach|Duodenum|Jejunum|Ileum|Colon|Cecum|Rectum|Esophagus|Liver|Pancreas|Salivary/i, 'digestive_1'],
    [/Spinal cord|Brachial plexus|Sciatic|Vagus|Phrenic|Median nerve|Ulnar nerve|Radial nerve|Femoral nerve/i, 'cns_1'],
    [/Scalp|Calvaria|Frontalis|Occipitalis|Temporalis|Masseter|Sternocleidomastoid|Thyroid|Larynx|Pharynx/i, 'headneck_1'],
    [/Thenar|Hypothenar|Lumbrical|Interossei|Palmaris|Flexor digitorum|Extensor digitorum/i, 'muscular_2'],
    [/Ilium|Ischium|Pubis|Pelvis|Acetabulum/i, 'skeletal_batch1'],
    [/Portal vein|Splenic vein|Superior mesenteric|Inferior mesenteric/i, 'clinical_anatomy_part2']
  ];

  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      const is4D = window.AtlasModes && typeof window.AtlasModes.isLive === 'function' && window.AtlasModes.isLive();
      if (is4D && name) {
        const hit = organRoutes.find(([rx]) => rx.test(name));
        if (hit) {
          show(hit[1]);
          return;
        }
      }
      return prevOpen(mesh, live);
    };
  }
})();
