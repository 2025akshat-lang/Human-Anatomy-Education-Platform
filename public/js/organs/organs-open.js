/* Opens public/organs/ (GLB models) over the viewer when a kidney, gallbladder, femur or a listed bone is opened in any mode; kidney and gallbladder stay on their live scenes in 4D. Bone names must match the gross-scene mesh names. */
(() => {
  const BONES = [
    [/^Humerus$/, 'humerus'], [/^Radius$/, 'radius'], [/^Ulna$/, 'ulna'], [/^Tibia$/, 'tibia'], [/^Fibula$/, 'fibula'],
    [/^Patella$/, 'patella'], [/^Clavicle$/, 'clavicle'], [/^Sacrum$/, 'sacrum'], [/^Coccyx$/, 'coccyx'], [/^Sternum$/, 'sternum'],
    [/^Hyoid/, 'hyoid'], [/^Mandible/, 'mandible'], [/^Hip bone/, 'hip_bone'], [/^Rib/, 'rib'],
    [/^Carpals/, 'carpals'], [/^Metacarpal/, 'metacarpal'], [/^Phalanges of hand/, 'phalanx'], [/^Phalanges of foot/, 'foot_proximal_phalanx'],
    [/^Tarsals/, 'tarsals'], [/^Metatarsal/, 'metatarsal'],
    [/^Cervical vertebra/, 'cervical_vertebra'], [/^Thoracic vertebra/, 'thoracic_vertebra'], [/^Lumbar vertebra/, 'lumbar_vertebra']
  ];
  /* Organs keep their live (4D) scenes. Bones have no live scene, so they open the model in every mode. */
  const route = (name, live) => {
    if (/^Femur$/.test(name)) return 'm=femur';
    const b = BONES.find((x) => x[0].test(name));
    if (b) return 'm=bone&b=' + b[1];
    if (live) return null;
    if (/^(Right|Left) kidney$/.test(name)) return 'm=kidney';
    if (/^Gallbladder/.test(name)) return 'm=gallbladder';
    return null;
  };
  let frame = null;
  const remove = () => { if (frame) frame.remove(); frame = null; };

  const openDetail = window.openDV;
  if (typeof openDetail !== 'function') return console.warn('organs-open: openDV missing');
  window.openDV = (mesh, live) => {
    const q = route(mesh?.userData?.name || '', live);
    if (!q) return openDetail(mesh, live);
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
    if (e.origin === location.origin && e.source === frame?.contentWindow && e.data?.type === 'organs:close') remove();
  });
})();
