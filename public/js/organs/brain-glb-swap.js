/* Replaces the lump-shaped brain in the whole-body scene (cerebral lobes, cerebellum halves, brainstem and the sulcus lines)
   with the exterior of the GLB brain, fitted to the same box. The old meshes stay in place with an invisible material, so taps
   still open the brain exactly as before. Needs ./organs/glb-lite.js. If anything fails the old brain simply stays visible. */
(() => {
  const OLD = /^(Cerebrum|Cerebellum|Brainstem|Central sulcus|Lateral sulcus|Longitudinal cerebral fissure)/;
  let tries = 0;
  const run = () => {
    const T = window.THREE;
    let olds;
    try { olds = (typeof pick !== 'undefined' ? pick : []).filter((m) => OLD.test(m.userData?.name || '')); } catch { olds = []; }
    if (olds.length < 10 || !window.GLBLite || !T) { if (++tries < 60) setTimeout(run, 500); return; }
    const parent = olds[0].parent;
    parent.updateMatrixWorld(true);
    const box = new T.Box3();
    olds.filter((m) => /^(Cerebrum|Cerebellum|Brainstem)/.test(m.userData.name)).forEach((m) => box.expandByObject(m));
    if (box.isEmpty()) return;
    GLBLite.load('./organs/models/brain-ext.glb').then((g) => {
      const root = g.root, holder = new T.Group();
      holder.add(root); parent.add(holder);
      /* the holder lives in the parent's space: measure the model at scale 1, then scale and move it onto the old box */
      holder.updateMatrixWorld(true);
      const mb = new T.Box3().setFromObject(root), msz = mb.getSize(new T.Vector3()), mc = mb.getCenter(new T.Vector3());
      const inv = new T.Matrix4().copy(parent.matrixWorld).invert();
      const ob = box.clone().applyMatrix4(inv), osz = ob.getSize(new T.Vector3()), oc = ob.getCenter(new T.Vector3());
      const k = osz.y / msz.y, cl = (v) => Math.max(k * 0.75, Math.min(k * 1.25, v));
      const sx = cl(osz.x / msz.x), sz = cl(osz.z / msz.z);
      root.position.set(-mc.x, -mc.y, -mc.z);
      holder.scale.set(sx, k, sz);
      holder.position.copy(oc);
      holder.name = 'Brain (GLB)';
      g.meshes.forEach((x) => { x.mesh.material.side = T.FrontSide; x.mesh.material.roughness = 0.75; x.mesh.material.metalness = 0; });
      olds.forEach((m) => { m.material = m.material.clone(); m.material.visible = false; });
    }).catch((e) => console.warn('brain-glb-swap:', e.message));
  };
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
