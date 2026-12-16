/* Opens public/organs/ (GLB models) over the viewer when a kidney, gallbladder, femur, brain (cerebrum, cerebellum, brainstem) or a listed bone is opened in the static (3D) view.
   Live (4D) and function (5D) views keep their own scenes. Bone names must match the gross-scene mesh names. Mandible is left out on purpose: it has its own landmark scene. */
(() => {
  const BONES = [
    [/^Humerus$/, 'humerus'], [/^Radius$/, 'radius'], [/^Ulna$/, 'ulna'], [/^Tibia$/, 'tibia'], [/^Fibula$/, 'fibula'],
    [/^Patella$/, 'patella'], [/^Clavicle$/, 'clavicle'], [/^Sacrum$/, 'sacrum'], [/^Coccyx$/, 'coccyx'], [/^Sternum$/, 'sternum'],
    [/^Hyoid/, 'hyoid'], [/^Hip bone/, 'hip_bone'], [/^Rib/, 'rib'],
    [/^Carpals/, 'carpals'], [/^Metacarpal/, 'metacarpal'], [/^Phalanges of hand/, 'phalanx'], [/^Phalanges of foot/, 'foot_proximal_phalanx'],
    [/^Tarsals/, 'tarsals'], [/^Metatarsal/, 'metatarsal'],
    [/^Cervical vertebra/, 'cervical_vertebra'], [/^Thoracic vertebra/, 'thoracic_vertebra'], [/^Lumbar vertebra/, 'lumbar_vertebra']
  ];
  const route = (name) => {
    if (/^(Cerebrum|Cerebellum|Brainstem)/.test(name)) return 'm=brain';
    if (/^(Right|Left) kidney$/.test(name)) return 'm=kidney';
    if (/^Gallbladder/.test(name)) return 'm=gallbladder';
    if (/^Femur$/.test(name)) return 'm=femur';
    const b = BONES.find((x) => x[0].test(name));
    return b ? 'm=bone&b=' + b[1] : null;
  };
  let frame = null, brainMesh = null;
  const remove = () => { if (frame) frame.remove(); frame = null; };

  const openDetail = window.openDV;
  if (typeof openDetail !== 'function') return console.warn('organs-open: openDV missing');
  window.openDV = (mesh, live) => {
    const q = live ? null : route(mesh?.userData?.name || '');
    if (!q) return openDetail(mesh, live);
    if (q === 'm=brain') brainMesh = mesh;
    remove();
    frame = document.createElement('iframe');
    frame.id = 'organs-view';
    frame.title = 'Standalone 3D model';
    frame.src = './organs/index.html?embed=1&' + q;
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:40;background:#05090d';
    document.body.appendChild(frame);
  };

  const closeDetail = window.closeDetailView;
  window.closeDetailView = () => { remove(); if (closeDetail) closeDetail(); };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type === 'organs:close') remove();
    /* A part of the brain model asked for its detail scene: close the model and open that scene one step below the cross-section scene. */
    if (e.data?.type === 'organs:go' && /^[a-z0-9_]+$/i.test(e.data.scene || '') && brainMesh) {
      remove();
      const E = window.AtlasDetail?.EYX, id = e.data.scene;
      openDetail(brainMesh, false); /* the normal brain route: opens the cross-section scene */
      if (id !== 'brain' && E?.N?.[id]) E.go(id);
    }
  });
})();
