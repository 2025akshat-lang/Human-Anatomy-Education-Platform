import { chamberScales } from './chamber-deformation.js';
import { valveStates, VALVE_ANGLE } from './valve-motion.js';
import { pressureColour, activationColour } from './colour-mapping.js';

/* Applies a model snapshot to a scene.

   The view is a pure function of the snapshot: it never integrates anything,
   never keeps simulation state and never decides what "should" happen next.
   That keeps the model the single source of truth, and it means the view can
   be replayed from a recording.

   `resolve(name)` may return a single object or an ARRAY of objects. The array
   case matters for the real atlas scene, where one chamber can be several
   meshes (the left ventricle is a cavity plus a separate wall shell) and they
   must all move together.

   Each object needs Three.js-like shape { position, scale, rotation,
   material }. Any part may be missing; each is applied only if present. */
export function createHeartView(options) {
  const opts = options || {};
  const resolve = opts.resolve;
  if (typeof resolve !== 'function') {
    throw new Error('createHeartView: options.resolve(name) is required');
  }

  const gain = opts.deformationGain === undefined ? 1 : opts.deformationGain;
  const cache = {};

  function node(name) {
    if (!(name in cache)) cache[name] = resolve(name) || null;
    return cache[name];
  }

  /* applies fn to every object registered under `name` */
  function each(name, fn) {
    const r = node(name);
    if (!r) return;
    if (Array.isArray(r)) { for (let i = 0; i < r.length; i++) if (r[i]) fn(r[i]); }
    else fn(r);
  }

  function setScale(obj, s) {
    if (!obj || !obj.scale) return;
    if (typeof obj.scale.set === 'function') obj.scale.set(s, s, s);
    else { obj.scale.x = s; obj.scale.y = s; obj.scale.z = s; }
  }

  function setRotation(obj, axis, angle) {
    if (!obj || !obj.rotation) return;
    obj.rotation[axis] = angle;
  }

  function setColour(obj, c) {
    if (!obj || !obj.material) return;
    const mat = obj.material;
    if (mat.color && typeof mat.color.setRGB === 'function') {
      mat.color.setRGB(c.r, c.g, c.b);
    } else if (mat.color) {
      mat.color.r = c.r; mat.color.g = c.g; mat.color.b = c.b;
    }
  }

  function setEmissive(obj, c, intensity) {
    if (!obj || !obj.material || !obj.material.emissive) return;
    const e = obj.material.emissive;
    const k = intensity === undefined ? 1 : intensity;
    if (typeof e.setRGB === 'function') e.setRGB(c.r * k, c.g * k, c.b * k);
    else { e.r = c.r * k; e.g = c.g * k; e.b = c.b * k; }
  }

  function update(snapshot) {
    const scales = chamberScales(snapshot, gain);
    each('leftVentricle', o => setScale(o, scales.lv));
    each('rightVentricle', o => setScale(o, scales.rv));
    each('leftAtrium', o => setScale(o, scales.la));
    each('rightAtrium', o => setScale(o, scales.ra));

    const angles = valveStates(snapshot);
    ['mitral', 'tricuspid', 'aortic', 'pulmonary'].forEach(function (v) {
      each(v + 'Valve', o => setRotation(o, VALVE_ANGLE[v].axis, angles[v]));
    });

    each('leftVentricle', o => setColour(o, pressureColour(snapshot.P_lv)));
    each('rightVentricle', o => setColour(o, pressureColour(snapshot.P_rv, 40)));
    each('aorta', o => setColour(o, pressureColour(snapshot.P_ao, 160)));

    const w = snapshot.wavefront || {};
    each('leftVentricle', o => setEmissive(o, activationColour(snapshot.e_v || 0), 0.6));
    each('rightVentricle', o => setEmissive(o, activationColour(snapshot.e_v || 0), 0.6));
    each('leftAtrium', o => setEmissive(o, activationColour(snapshot.e_a || 0), 0.5));
    each('rightAtrium', o => setEmissive(o, activationColour(snapshot.e_a || 0), 0.5));
    if (w.purkinje !== undefined) {
      each('purkinjeNetwork', o => setEmissive(o, activationColour(w.purkinje), 1.0));
    }

    return { scales, angles };
  }

  function invalidate() {
    for (const k in cache) delete cache[k];
  }

  return { update, invalidate, node };
}

/* Convenience resolver for a Three.js scene graph, when the scene is addressed
   by object name rather than by the atlas arrays. */
export function resolveByName(root) {
  return function (name) {
    if (!root || typeof root.getObjectByName !== 'function') return null;
    return root.getObjectByName(name) || null;
  };
}
