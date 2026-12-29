/* Human Atlas — cardiac electrophysiology worker.
   Runs the engine off the main thread so requestAnimationFrame never stalls.
   Message in:  { id, type: 'beat', layer, bcl, beats, overrides }
   Message out: { id, type: 'result', layer, bcl, trace, biomarkers } */
import { createVentricularCell } from './cardiac-ep-engine.js';

self.onmessage = (event) => {
  const m = event.data || {};
  if (m.type !== 'beat') return;
  const layer = m.layer || 'endo';
  const bcl = m.bcl || 1000;
  const beats = m.beats || 3;
  const dt = m.dt || 0.01;
  const cell = createVentricularCell(layer, Object.assign({ BCL: bcl }, m.overrides || {}));
  const total = bcl * beats;
  const t = [], V = [], ca = [], cur = {};
  let n = 0, prev = cell.V, dvMax = 0, vMin = 1e9, vMax = -1e9;
  while (cell.state.t < total) {
    cell.step(dt, true);
    const v = cell.V;
    if (v > vMax) vMax = v;
    if (v < vMin) vMin = v;
    const d = (v - prev) / dt;
    if (d > dvMax) dvMax = d;
    prev = v;
    if (n % 4 === 0) {
      t.push(cell.state.t);
      V.push(v);
      ca.push(cell.state.Ca_i);
      const c = cell.currents();
      for (const k in c) { if (!cur[k]) cur[k] = []; cur[k].push(c[k]); }
    }
    n++;
  }
  self.postMessage({ id: m.id, type: 'result', layer, bcl, t, V, ca, cur,
    biomarkers: { rmp: vMin, peak: vMax, dvMax } });
};
