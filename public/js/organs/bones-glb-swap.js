/* Replaces the placeholder limb bones in the gross body scene with the GLB bone models, fitted to the same place and size.
   The old meshes are hidden and removed from the pick list; the new mesh keeps the same userData, so tapping, layers and routing still work. */
(() => {
  if (typeof G === 'undefined' || typeof pick === 'undefined' || !window.GLBLite) return console.warn('bones-glb-swap: viewer globals missing');
  const T = THREE;
  /* name -> [file, mirrorOnSide]. mirrorOnSide: the body side (-1 right, +1 left) on which the model must be mirrored so its medial end faces the midline. */
  const MAP = {
    Humerus: ['models/bones/humerus.glb', 1], Radius: ['models/bones/radius.glb', 0], Ulna: ['models/bones/ulna.glb', 0],
    Femur: ['models/femur.glb', -1], Tibia: ['models/bones/tibia.glb', 0], Fibula: ['models/bones/fibula.glb', 0],
    Patella: ['models/bones/patella.glb', 0]
  };
  const cache = {};
  const loadGeo = (url) => cache[url] || (cache[url] = GLBLite.load('./organs/' + url).then((g) => {
    const pos = [], idx = [];
    g.root.updateMatrixWorld(true);
    g.meshes.forEach((m) => {
      if (/^sec_/.test(m.name)) return;
      const p = m.mesh.geometry.attributes.position, ix = m.mesh.geometry.index, off = pos.length / 3;
      for (let i = 0; i < p.count; i++) pos.push(p.getX(i), p.getY(i), p.getZ(i));
      if (ix) for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + off);
      else for (let i = 0; i < p.count; i++) idx.push(off + i);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeBoundingBox();
    const c = geo.boundingBox.getCenter(new T.Vector3());
    geo.translate(-c.x, -c.y, -c.z);
    return geo;
  }));

  const swap = async () => {
    const groups = {};
    G.bones.traverse((o) => {
      if (!o.isMesh || !MAP[o.userData?.name]) return;
      const wc = new T.Box3().setFromObject(o).getCenter(new T.Vector3()), side = wc.x < -0.02 ? -1 : wc.x > 0.02 ? 1 : 0;
      (groups[o.userData.name + '|' + side] = groups[o.userData.name + '|' + side] || []).push(o);
    });
    for (const k of Object.keys(groups)) {
      const [name, sideS] = k.split('|'), side = +sideS, ms = groups[k], cfg = MAP[name];
      const box = new T.Box3(); ms.forEach((m) => box.expandByObject(m));
      const size = box.getSize(new T.Vector3()), ctr = box.getCenter(new T.Vector3());
      const base = (await loadGeo(cfg[0])).clone();
      base.computeBoundingBox();
      const msz = base.boundingBox.getSize(new T.Vector3()), k0 = size.y / msz.y;
      /* keep the old bone's footprint so neighbouring bones (radius and ulna, tibia and fibula) do not overlap */
      const clamp = (v) => Math.max(0.6 * k0, Math.min(1.3 * k0, v)), kx = clamp(size.x / msz.x), kz = clamp(size.z / msz.z);
      const mirror = cfg[1] !== 0 && side === cfg[1];
      base.scale(mirror ? -kx : kx, k0, kz);
      if (mirror) { const ix = base.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
      base.computeVertexNormals();
      const host = ms.reduce((a, b) => (b.geometry.boundingSphere || (b.geometry.computeBoundingSphere(), b.geometry.boundingSphere)).radius * b.scale.y > a.geometry.boundingSphere.radius * a.scale.y ? b : a);
      const parent = host.parent;
      parent.updateMatrixWorld(true);
      base.translate(ctr.x, ctr.y, ctr.z);
      base.applyMatrix4(new T.Matrix4().copy(parent.matrixWorld).invert());
      const nm = new T.Mesh(base, host.material);
      nm.userData = Object.assign({}, host.userData);
      parent.add(nm);
      ms.forEach((m) => { m.visible = false; const i = pick.indexOf(m); if (i >= 0) pick.splice(i, 1); });
      pick.push(nm);
    }
  };
  swap().catch((e) => console.warn('bones-glb-swap failed', e));
})();
