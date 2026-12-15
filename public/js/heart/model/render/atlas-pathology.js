/* Make the atlas heart meshes agree with the selected condition.

   The factors are ILLUSTRATIVE. They follow the direction and rough size of the
   change (dilated, thickened, narrowed) and are not derived from the model's
   volumes: the atlas meshes are drawn shapes with their own radius.

   Reads window.__atlasHeart = { cm, vl }, published by the viewer. Only the
   left ventricle is changed. The base scale of each entry is written, so the
   viewer's own beat animation keeps working on top of it. */

const g = (label, cavityScale, wallScale, valve, valveScale, note) =>
  ({ label, cavityScale, wallScale, valve, valveScale, note });

export const PATHOLOGY_GEOMETRY = {
  none: g('Normal', 1, 1, null, 1, 'Healthy left ventricle and valves.'),
  aorticStenosis: g('Aortic stenosis', 1, 1.20, 'aorticValve', 0.60,
    'Narrow aortic valve: the left ventricle wall thickens to push harder.'),
  mitralStenosis: g('Mitral stenosis', 1, 1, 'mitralValve', 0.62,
    'Narrow mitral valve: the left atrium backs up and the ventricle fills poorly.'),
  aorticRegurgitation: g('Aortic regurgitation', 1.22, 1.15, null, 1,
    'Aortic valve leaks back: the left ventricle dilates and pulse pressure widens.'),
  mitralRegurgitation: g('Mitral regurgitation', 1.12, 1.06, null, 1,
    'Mitral valve leaks back into the left atrium during each beat.'),
  systolicHeartFailure: g('Systolic heart failure', 1.42, 1.16, null, 1,
    'Weak, dilated left ventricle: it ejects a smaller share of its blood.'),
  concentricHypertrophy: g('Concentric hypertrophy', 0.86, 1.34, null, 1,
    'Thick, stiff wall with a small cavity: filling is harder.')
};

export function geometryFor(name) {
  return PATHOLOGY_GEOMETRY[name] || PATHOLOGY_GEOMETRY.none;
}

export function narrowedValve(name) {
  return geometryFor(name).valve;
}

const atlas = () => (typeof window !== 'undefined' && window.__atlasHeart) || null;
const partName = o => o && o.m && o.m.userData && o.m.userData.p && o.m.userData.p.n;

export function createAtlasPathology(options) {
  const o = options || {};
  if (typeof o.getSnapshot !== 'function') {
    throw new Error('createAtlasPathology: options.getSnapshot() is required');
  }
  const intensity = o.intensity === undefined ? 1 : o.intensity;
  let bound = null;

  function bind() {
    const a = atlas();
    if (!a || !a.cm) return false;
    const lv = a.cm.filter(e => partName(e) === 'Left ventricle')
      .sort((p, q) => p.s.x - q.s.x);
    if (lv.length < 2) return false;
    const copy = s => ({ x: s.x, y: s.y, z: s.z });
    bound = { cavity: lv[0], wall: lv[lv.length - 1] };
    bound.cavityBase = copy(bound.cavity.s);
    bound.wallBase = copy(bound.wall.s);
    return true;
  }

  function apply(entry, base, f) {
    entry.s.x = base.x * f;
    entry.s.y = base.y * f;
    entry.s.z = base.z * f;
    entry.m.scale.set(entry.s.x, entry.s.y, entry.s.z);
  }

  /* the viewer clears and rebuilds the scene: notice stale entries */
  function stale() {
    const a = atlas();
    return !bound || !a || !a.cm || a.cm.indexOf(bound.cavity) < 0;
  }

  function update() {
    if (stale() && !bind()) return null;
    const snapshot = o.getSnapshot();
    if (!snapshot) return null;
    const geo = geometryFor(snapshot.pathologyKey || snapshot.pathology || 'none');
    const cavity = 1 + (geo.cavityScale - 1) * intensity;
    let wall = 1 + (geo.wallScale - 1) * intensity;
    /* the wall must always enclose the cavity */
    const floor = bound.cavityBase.x * cavity * 1.02 / bound.wallBase.x;
    if (bound.wallBase.x * wall <= bound.cavityBase.x * cavity) wall = floor;
    apply(bound.cavity, bound.cavityBase, cavity);
    apply(bound.wall, bound.wallBase, wall);
    return { cavity, wall, label: geo.label };
  }

  function reset() {
    if (!bound) return false;
    apply(bound.cavity, bound.cavityBase, 1);
    apply(bound.wall, bound.wallBase, 1);
    return true;
  }

  return { bind, update, reset, rebind: () => { bound = null; }, isBound: () => bound !== null };
}

export function mountAtlasPathology(options) {
  const controller = createAtlasPathology(options);
  const modeOf = options.getMode || (() => (typeof window !== 'undefined' ? window.__atlasMode : '3D'));
  return { controller, tick: () => (modeOf() === '5D' ? controller.update() : null) };
}
