/* Pure 3D-mesh 2nd-tap integration for custom patch8 4D GLB models */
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

  // 1) Map 3D mesh 2nd-tap inside 4D Heart Internal Anatomy
  const heartMeshRoutes = [
    [/ventricle|septum|myocard|apex/i, 'cardiac_cell_1'],
    [/atrium|endocard|valve|mitral|tricuspid|cusp/i, 'heart_histo_1'],
    [/conduction|node|bundle|purkinje|nerve|plexus/i, 'cardiac_nerve_1'],
    [/coronary|aorta|vena cava|pulmonary|artery|vein|vessel/i, 'cardiac_micro_2'],
    [/outer|pericard|embryo|ductus|foramen/i, 'cardiac_embryo_1']
  ];

  // 2) Map 3D mesh taps on Main Body in 4D mode
  const bodyOrganRoutes = [
    [/Stomach|Duodenum|Jejunum|Ileum|Colon|Cecum|Rectum|Esophagus|Liver|Pancreas|Salivary/i, 'digestive_1'],
    [/Spinal cord|Brachial plexus|Sciatic|Vagus|Phrenic|Median nerve|Ulnar nerve|Radial nerve|Femoral nerve/i, 'cns_1'],
    [/Scalp|Calvaria|Frontalis|Occipitalis|Temporalis|Masseter|Sternocleidomastoid|Thyroid|Larynx|Pharynx/i, 'headneck_1'],
    [/Thenar|Hypothenar|Lumbrical|Interossei|Palmaris|Flexor digitorum|Extensor digitorum/i, 'muscular_2'],
    [/Ilium|Ischium|Pubis|Pelvis|Acetabulum/i, 'skeletal_batch1'],
    [/Portal vein|Splenic vein|Superior mesenteric|Inferior mesenteric/i, 'clinical_anatomy_part2']
  ];

  // Capture 3D canvas (#dc) tap: 1st tap selects part (#dn b), 2nd tap on same 3D part opens patch8 micro-model
  let prevPart = '';
  const dc = document.getElementById('dc');
  if (dc) {
    dc.addEventListener('pointerup', () => {
      const before = document.querySelector('#dn b')?.textContent?.trim() || '';
      setTimeout(() => {
        const title = document.getElementById('dtt')?.textContent || '';
        const after = document.querySelector('#dn b')?.textContent?.trim() || '';
        if (!/Heart/i.test(title)) { prevPart = ''; return; }
        if (after && after === before && after === prevPart) {
          const hit = heartMeshRoutes.find(([rx]) => rx.test(after));
          if (hit) {
            prevPart = '';
            show(hit[1]);
            return;
          }
        }
        prevPart = after;
      }, 40);
    }, true);
  }

  // Hook into 4D body organ tap
  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      const is4D = window.AtlasModes && typeof window.AtlasModes.isLive === 'function' && window.AtlasModes.isLive();
      if (is4D && name) {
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
