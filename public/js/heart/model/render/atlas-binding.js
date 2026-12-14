/* Binding to the scene built by human-atlas-3d.html.

   That file keeps its heart in two arrays:

     cm  [{ m, k, s }]   m = the chamber mesh, s = its base scale (a Vector3)
     vl  [{ P, t }]      P = the valve's part record, t = 'av' | 'sl'

   Every mesh carries userData.p, the part record it belongs to, so the part
   name is the reliable key -- not the mesh name, and not array order.

   Chamber meshes have a NON-UNIFORM base scale (the left ventricle is
   [.8, 1.4, .8]). The model produces a single uniform contraction factor, so
   the wrapper multiplies the two rather than replacing one with the other.
   Setting scale.set(s, s, s) directly would flatten the ventricle into a
   sphere. */

export const CHAMBER_KEY = {
  'Left ventricle': 'leftVentricle',
  'Right ventricle': 'rightVentricle',
  'Left atrium': 'leftAtrium',
  'Right atrium': 'rightAtrium'
};

export const VALVE_KEY = {
  'Mitral (bicuspid) valve': 'mitralValve',
  'Tricuspid valve': 'tricuspidValve',
  'Aortic valve': 'aorticValve',
  'Pulmonary valve': 'pulmonaryValve'
};

function partName(mesh) {
  const p = mesh && mesh.userData && mesh.userData.p;
  return p && p.n ? p.n : null;
}

/* Wraps a chamber mesh so a uniform model scale multiplies its base shape. */
function chamberWrapper(mesh, baseScale) {
  const bx = baseScale ? baseScale.x : mesh.scale.x;
  const by = baseScale ? baseScale.y : mesh.scale.y;
  const bz = baseScale ? baseScale.z : mesh.scale.z;

  return {
    scale: {
      x: bx, y: by, z: bz,
      set(x, y, z) {
        mesh.scale.set(bx * x, by * y, bz * z);
        this.x = bx * x; this.y = by * y; this.z = bz * z;
      }
    },
    material: mesh.material,
    mesh
  };
}

/* Valve groups are rotated 1.57 rad on X so their ring faces the right way.
   Their cusps are separate cones with no individual pivots, so real leaflet
   articulation is not possible without changing the geometry. What this does
   instead is honest: it opens the ring slightly and brightens it as flow
   rises. Good enough to read at a glance, and it does not pretend to be
   something the mesh cannot do. */
function valveWrapper(group) {
  return {
    rotation: { x: 0, y: 0, z: 0 },
    scale: {
      x: 1, y: 1, z: 1,
      set(x, y, z) {
        group.scale.set(x, y, z);
        this.x = x; this.y = y; this.z = z;
      }
    },
    material: group.children && group.children[0] ? group.children[0].material : null,
    group
  };
}

/* Build the name -> object map that createHeartView expects.

   `atlas` is whatever the page exposed, normally window.__atlasHeart:
       { cm: [...], vl: [...] } */
export function buildAtlasNodes(atlas) {
  const nodes = {};
  if (!atlas) return nodes;

  const chambers = atlas.cm || [];
  for (let i = 0; i < chambers.length; i++) {
    const entry = chambers[i];
    const mesh = entry && entry.m;
    const key = CHAMBER_KEY[partName(mesh)];
    if (!key) continue;
    if (!nodes[key]) nodes[key] = [];
    nodes[key].push(chamberWrapper(mesh, entry.s));
  }

  const valves = atlas.vl || [];
  for (let i = 0; i < valves.length; i++) {
    const entry = valves[i];
    const part = entry && entry.P;
    const key = part ? VALVE_KEY[part.n] : null;
    if (!key) continue;
    const mesh = part.m && part.m[0];
    const group = mesh && mesh.parent;
    if (!group) continue;
    nodes[key] = [valveWrapper(group)];
  }

  return nodes;
}

/* How many of the ten expected nodes were actually found. Used to warn in the
   console instead of failing silently when the scene changes. */
export function bindingReport(nodes) {
  const expected = Object.keys(CHAMBER_KEY).map(k => CHAMBER_KEY[k])
    .concat(Object.keys(VALVE_KEY).map(k => VALVE_KEY[k]));
  const found = expected.filter(k => nodes[k] && nodes[k].length);
  const missing = expected.filter(k => !nodes[k] || !nodes[k].length);
  return { found, missing, complete: missing.length === 0 };
}
