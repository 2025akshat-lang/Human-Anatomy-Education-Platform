import { PEAK_FLOW } from './valve-motion.js';
import { geometryFor, narrowedValve } from './atlas-pathology.js';

/* Valve leaflet articulation.

   The atlas builds each valve as a ring plus three (or two) cones arranged
   around it, all parented to one group with no individual pivots. Rotating the
   group spins the whole ring; it does not open the leaflets.

   So each cusp is moved on its own: it slides outward along its own radial
   direction and tilts about the ring axis as the valve opens. That is an
   approximation to real leaflet motion -- a real cusp hinges at the annulus --
   but it reads correctly, and it is the most the existing geometry allows
   without rebuilding it.

   STENOSIS is handled where it belongs: a stenotic valve does not open fully,
   no matter how much flow is pushing it. The opening fraction is capped by the
   lesion's valveScale, so an aortic stenosis at 0.60 never gets past sixty per
   cent open. That cap is the visible difference between a normal valve and a
   narrowed one, and it comes from the same table the mesh geometry uses. */

/* How far open a valve is, given the flow through it and the lesion cap.

   Returns 0 when closed, 1 when fully open. `cap` is the maximum fraction the
   valve can reach -- 1 for a normal valve, lower for a stenotic one. */
export function openingFraction(flow, peakFlow, cap) {
  const limit = cap === undefined ? 1 : Math.max(0, Math.min(1, cap));
  if (!(flow > 0)) return 0;
  const raw = flow / (peakFlow || 450);
  return Math.min(limit, raw > 1 ? 1 : raw);
}

/* Where a cusp sits for a given opening.

   Closed: at its authored position, upright.
   Open:   pushed outward along its radial direction and tilted about the ring
           axis, so the cusps splay apart.

   Pure, so the geometry can be checked without a scene. */
export function cuspTransform(base, angle, open, options) {
  const o = options || {};
  const outward = o.outward === undefined ? 0.055 : o.outward;
  const tilt = o.tilt === undefined ? 0.55 : o.tilt;

  const ux = Math.cos(angle), uy = Math.sin(angle);

  return {
    x: base.x + ux * outward * open,
    y: base.y + uy * outward * open,
    z: base.z,
    rotationZ: (base.rotationZ || 0) + tilt * open,
    /* a cusp also lifts slightly as it opens, which stops the cones
       intersecting the ring at large openings */
    rotationX: (base.rotationX || 0)
  };
}

/* Which valve group a lesion narrows, and by how much. */
export function valveCap(pathologyName, valveName) {
  const target = narrowedValve(pathologyName);
  if (!target) return 1;

  /* narrowedValve() speaks the atlas vocabulary ('aorticValve'), while the
     model speaks short keys ('aortic'). Comparing them directly never matched,
     so the cap was silently 1 and a stenotic valve opened fully -- the exact
     thing the module exists to prevent. Normalise both before comparing. */
  const targetKey = String(target).replace(/Valve$/, '');
  const key = String(valveName).replace(/Valve$/, '');
  if (targetKey !== key) return 1;
  return geometryFor(pathologyName).valveScale;
}

/* Group a valve's meshes into ring and cusps.

   The ring is the torus; the cusps are the cones. Telling them apart by
   geometry type is more reliable than by child order, which the atlas does not
   guarantee. */
export function splitValveMeshes(meshes) {
  const ring = [];
  const cusps = [];
  for (let i = 0; i < meshes.length; i++) {
    const m = meshes[i];
    const type = m && m.geometry && m.geometry.type;
    if (type === 'TorusGeometry') ring.push(m);
    else if (type === 'ConeGeometry') cusps.push(m);
  }
  return { ring, cusps };
}

/* A controller that articulates every valve once per frame. */
export function createValveLeaflets(options) {
  const o = options || {};
  const getSnapshot = o.getSnapshot;
  if (typeof getSnapshot !== 'function') {
    throw new Error('createValveLeaflets: options.getSnapshot() is required');
  }

  let valves = null;
  let appliedPathology = null;

  function atlas() {
    return (typeof window !== 'undefined' && window.__atlasHeart) || null;
  }

  /* Map the atlas valve list to { name, group, cusps, bases }. */
  function bind() {
    const a = atlas();
    if (!a || !a.vl || a.vl.length === 0) return false;

    const built = [];
    for (let i = 0; i < a.vl.length; i++) {
      const part = a.vl[i] && a.vl[i].P;
      if (!part || !part.m || part.m.length === 0) continue;

      const group = part.m[0].parent;
      if (!group) continue;

      const split = splitValveMeshes(part.m);
      if (split.cusps.length === 0) continue;

      const bases = split.cusps.map(c => {
        const angle = Math.atan2(c.position.y, c.position.x);
        return {
          mesh: c,
          angle,
          base: {
            x: c.position.x,
            y: c.position.y,
            z: c.position.z,
            rotationX: c.rotation.x,
            rotationZ: c.rotation.z
          }
        };
      });

      built.push({
        name: part.n,
        key: valveKey(part.n),
        group,
        cusps: split.cusps,
        bases
      });
    }

    if (built.length === 0) return false;
    valves = built;
    appliedPathology = null;
    return true;
  }

  /* the atlas uses prose names; the model uses short keys */
  function valveKey(name) {
    if (/Mitral/i.test(name)) return 'mitral';
    if (/Tricuspid/i.test(name)) return 'tricuspid';
    if (/Aortic/i.test(name)) return 'aortic';
    if (/Pulmonary/i.test(name)) return 'pulmonary';
    return null;
  }

  function update() {
    if (!valves && !bind()) return null;

    const snapshot = getSnapshot();
    if (!snapshot) return null;

    const pathologyName = snapshot.pathologyKey || snapshot.pathology || 'none';
    const flows = {
      mitral: snapshot.Q_mi || 0,
      tricuspid: snapshot.Q_tc || 0,
      aortic: snapshot.Q_ao || 0,
      pulmonary: snapshot.Q_po || 0
    };

    const states = {};

    for (let v = 0; v < valves.length; v++) {
      const valve = valves[v];
      if (!valve.key) continue;

      const cap = valveCap(pathologyName, valve.key);
      const open = openingFraction(flows[valve.key], PEAK_FLOW[valve.key], cap);

      for (let c = 0; c < valve.bases.length; c++) {
        const b = valve.bases[c];
        const t = cuspTransform(b.base, b.angle, open);
        b.mesh.position.set(t.x, t.y, t.z);
        b.mesh.rotation.z = t.rotationZ;
      }

      states[valve.key] = { open, cap, limited: open < cap || cap < 1 };
    }

    appliedPathology = pathologyName;
    return states;
  }

  function reset() {
    if (!valves) return false;
    for (let v = 0; v < valves.length; v++) {
      const valve = valves[v];
      for (let c = 0; c < valve.bases.length; c++) {
        const b = valve.bases[c];
        b.mesh.position.set(b.base.x, b.base.y, b.base.z);
        b.mesh.rotation.x = b.base.rotationX;
        b.mesh.rotation.z = b.base.rotationZ;
      }
    }
    return true;
  }

  function rebind() { valves = null; appliedPathology = null; }

  return {
    update, bind, rebind, reset,
    isBound: () => valves !== null,
    valveCount: () => (valves ? valves.length : 0),
    pathology: () => appliedPathology
  };
}

/* Mount helper: only articulates in 5D. */
export function mountValveLeaflets(options) {
  const o = options || {};
  const controller = createValveLeaflets(o);
  const modeOf = o.getMode || (() => (typeof window !== 'undefined' ? window.__atlasMode : '3D'));

  function tick() {
    if (modeOf() === '5D') return controller.update();
    return null;
  }

  return { controller, tick };
}
