/* Wringing motion on an atlas chamber mesh.

   Writes the deformation from mechanics/fibre-contraction.js into the chamber's
   vertex buffer, always from the rest pose. Reads window.__atlasHeart = { cm }. */
import { contractionFrame } from '../mechanics/fibre-contraction.js';
import { createWringingDeformer } from './wringing-view.js';

export const VENTRICLE_PART = 'Left ventricle';

const atlas = () => (typeof window !== 'undefined' && window.__atlasHeart) || null;
const partName = o => o && o.m && o.m.userData && o.m.userData.p && o.m.userData.p.n;
/* a three.js mesh keeps its buffer on .geometry */
const geometryOf = m => (m && m.geometry && m.geometry.attributes ? m.geometry : m);
const usable = g => !!(g && g.attributes && g.attributes.position && g.attributes.position.array);

export function findChamberMeshes(entries, part) {
  return (entries || []).filter(e => partName(e) === part);
}

export function pickDeformable(entries) {
  for (let i = 0; i < (entries || []).length; i++) {
    const geometry = geometryOf(entries[i] && entries[i].m);
    if (usable(geometry)) return { index: i, entry: entries[i], geometry };
  }
  return null;
}

export function createAtlasWringing(options) {
  const o = options || {};
  if (typeof o.getSnapshot !== 'function') {
    throw new Error('createAtlasWringing: options.getSnapshot() is required');
  }
  const part = o.part || VENTRICLE_PART;
  let bound = null, deformer = null, enabled = true;

  function flag() {
    const p = bound.geometry.attributes.position;
    if (p.needsUpdate !== undefined) p.needsUpdate = true;
  }

  function bind() {
    const a = atlas();
    if (!a) return false;
    const picked = pickDeformable(findChamberMeshes(a.cm, part));
    if (!picked) return false;
    bound = picked;
    deformer = createWringingDeformer(picked.geometry, { gain: o.gain });
    return true;
  }

  function update() {
    if (!enabled) return null;
    const a = atlas();
    if (bound && a && a.cm.indexOf(bound.entry) < 0) bound = null;
    if (!bound && !bind()) return null;
    const snapshot = o.getSnapshot();
    if (!snapshot) return null;
    const frame = contractionFrame(snapshot.e_v || 0);
    deformer.update(frame);
    flag();
    return { base: frame.base, apex: frame.apex,
      netTwist: frame.netTwist * (o.gain === undefined ? 1 : o.gain) };
  }

  function reset() {
    if (!bound) return false;
    deformer.reset();
    flag();
    return true;
  }

  return {
    bind, update, reset,
    rebind: () => { bound = null; },
    isBound: () => bound !== null,
    setEnabled: v => { enabled = !!v; if (!enabled) reset(); }
  };
}

export function mountAtlasWringing(options) {
  const controller = createAtlasWringing(options);
  const modeOf = options.getMode || (() => (typeof window !== 'undefined' ? window.__atlasMode : '3D'));
  return { controller, tick: () => (modeOf() === '5D' ? controller.update() : null) };
}
