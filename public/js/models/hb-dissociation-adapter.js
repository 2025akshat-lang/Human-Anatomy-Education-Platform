/* Human Atlas — haemoglobin–oxygen dissociation adapter (educational only).

   Thin preset / UI adapter over the shared oxygen-hb-engine core: exposes
   P50, Bohr (pH, PCO2), temperature, 2,3-BPG and the HbF vs HbA curves without
   duplicating the binding equations.
 */
import { HB, mwcY, allostericL, p50, hillCoefficient } from '../function/patch15/oxygen-hb-engine.js';

export const PRESETS = {
  arterial: { PO2: 95, pH: 7.40, PCO2: 40, BPG: 4.65, T: 37 },
  venous: { PO2: 40, pH: 7.36, PCO2: 45, BPG: 4.65, T: 37 },
  exercise: { PO2: 20, pH: 7.30, PCO2: 50, BPG: 5.5, T: 38.5 },
  HbF: { PO2: 40, pH: 7.40, PCO2: 40, BPG: 4.65, T: 37, hbf: true },
};

export function saturationAt(PO2, state = {}) {
  const L = allostericL(state.pH ?? 7.4, state.PCO2 ?? 40, state.BPG ?? 4.65, state.T ?? 37);
  /* HbF has a lower BPG affinity -> smaller L (left-shifted curve) */
  const Leff = state.hbf ? L * 0.6 : L;
  return mwcY(PO2, Leff);
}

export function curve(state = {}, from = 0, to = 100, n = 50) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const PO2 = from + (to - from) * i / (n - 1);
    out.push({ PO2, SO2: saturationAt(PO2, state) });
  }
  return out;
}

export function summary(state = {}) {
  const L = allostericL(state.pH ?? 7.4, state.PCO2 ?? 40, state.BPG ?? 4.65, state.T ?? 37);
  const Leff = state.hbf ? L * 0.6 : L;
  return { L, P50: p50(Leff), hill: hillCoefficient(50, Leff), SO2_arterial: saturationAt(95, state), SO2_venous: saturationAt(40, state) };
}

export function createHbAdapter(opts = {}) {
  const state = Object.assign({}, PRESETS.arterial, opts);
  return { state, saturationAt: (PO2) => saturationAt(PO2, state), curve: () => curve(state), summary: () => summary(state), PRESETS, HB };
}

export default { PRESETS, saturationAt, curve, summary, createHbAdapter };
