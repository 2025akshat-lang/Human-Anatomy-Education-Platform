/* Entry point for human-atlas-3d.html. Load with <script type="module">.

   The page's own code is classic script, so it cannot import this. This module
   attaches a small object to window instead, and the page's animation loop
   calls window.AtlasHeart5D.update(dt) once per frame.

   Binding is lazy and retried: the page rebuilds its heart group on every
   reset, so cm and vl are empty until heart() has run. */
import { HeartSim } from '../index.js';
import { createHeartView } from './heart-view.js';
import { buildAtlasNodes, bindingReport } from './atlas-binding.js';

let view = null;
let nodes = null;
let reported = false;

function bind() {
  const atlas = typeof window !== 'undefined' ? window.__atlasHeart : null;
  if (!atlas || !atlas.cm || atlas.cm.length === 0) return false;

  nodes = buildAtlasNodes(atlas);
  view = createHeartView({
    resolve: function (name) { return nodes[name] || null; }
  });

  if (!reported) {
    const r = bindingReport(nodes);
    if (!r.complete && typeof console !== 'undefined') {
      console.warn('[AtlasHeart5D] not bound:', r.missing.join(', '));
    }
    reported = true;
  }
  return true;
}

function update(dt) {
  if (!view && !bind()) return null;
  const snap = HeartSim.state();
  view.update(snap);
  return snap;
}

function rebind() {
  view = null; nodes = null; reported = false;
}

const api = {
  update,
  rebind,
  bind,
  state: () => HeartSim.state(),
  sim: HeartSim,
  nodes: () => nodes
};

if (typeof window !== 'undefined') window.AtlasHeart5D = api;

export default api;
