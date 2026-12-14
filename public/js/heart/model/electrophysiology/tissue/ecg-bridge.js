import { createTissue, planarProtocol, measureConductionVelocity } from './monodomain.js';
import { pseudoEcg, limbElectrodes } from './pseudo-ecg.js';
import { createTissue3D, planarProtocol3D, measureVelocity3D } from './monodomain3d.js';
import { pseudoEcg3D, limbElectrodes3D } from './pseudo-ecg3d.js';

/* Bridges the tissue solver into the main model.

   Why a replay and not a live coupling: the solver needs thousands of
   integration steps to advance one beat, and every step touches every cell.
   That is fine once and impossible sixty times a second, so the beat is
   computed once, the trace is stored, and the stored trace is indexed by
   cardiac cycle phase.

   The waveform shape is genuinely from the PDE. The alignment to the
   mechanical cycle is imposed, and the code says so rather than hiding it.

   TWO SOURCES:

     mode '2d'  a flat sheet. Fast to build, biphasic morphology -- a flat
                wavefront shows an electrode a positive leading edge and a
                negative trailing edge in equal measure.
     mode '3d'  the thick-walled ventricle shell. Slower to build, and the
                curved activation front breaks that symmetry, so the complex
                starts to look like a real QRS.

   Defaults to '2d' so existing callers keep the same behaviour. */
export const TISSUE_ECG_DEFAULTS = {
  mode: '2d',
  nx: 64,
  ny: 64,
  nz: 24,
  durationMs: 240,
  sampleEveryMs: 1,
  /* where the trace sits inside the cardiac cycle. Ventricular activation
     begins around phase 0.02 and the QT interval ends near 0.50. */
  startPhase: 0.020,
  endPhase: 0.500,
  peakMv: 1.0,
  /* The Gima-Shaw prefactor carries a free sign, so the polarity of the trace
     is a convention choice. It is fixed to -1 because that is the one that
     makes lead II net-positive and aVR net-negative, i.e. the orientation a
     reader expects. It is not fitted to any particular waveform shape. */
  polarity: -1
};

function lerp(a, b, t) { return a + (b - a) * t; }

/* Derive the augmented leads from I and II exactly, as on a real ECG. */
function deriveLeads(I, II) {
  return {
    I,
    II,
    III: II - I,
    aVR: -(I + II) / 2,
    aVL: I - II / 2,
    aVF: II - I / 2
  };
}

/* ---------- 2D source ---------- */
function build2d(o) {
  const probe = createTissue({ nx: o.nx, ny: o.ny });
  planarProtocol(probe, 2);
  const conductionVelocity = measureConductionVelocity(
    probe, Math.floor(o.ny / 2), 5, o.nx - 5
  );

  const tissue = createTissue({ nx: o.nx, ny: o.ny });
  planarProtocol(tissue, 2);

  const elec = limbElectrodes(tissue);
  const electrodes = [elec.RA, elec.LA, elec.LL];
  const samples = Math.max(2, Math.floor(o.durationMs / o.sampleEveryMs));

  const t = [], I = [], II = [];
  for (let s = 0; s < samples; s++) {
    const phi = pseudoEcg(tissue, electrodes);
    const leadI = phi[1] - phi[0];
    const leadII = phi[2] - phi[0];
    t.push(tissue.time());
    I.push(leadI);
    II.push(leadII);
    tissue.run(o.sampleEveryMs);
  }

  return { t, I, II, conductionVelocity, grid: { nx: o.nx, ny: o.ny } };
}

/* ---------- 3D source ---------- */
function build3d(o) {
  const probe = createTissue3D({ nx: o.nx, ny: o.ny, nz: o.nz });
  planarProtocol3D(probe);
  const conductionVelocity = measureVelocity3D(
    probe, Math.floor(o.nx / 2), Math.floor(o.ny / 2), 2, o.nz - 3
  );

  const tissue = createTissue3D({ nx: o.nx, ny: o.ny, nz: o.nz });
  planarProtocol3D(tissue);

  const elec = limbElectrodes3D(tissue);
  const electrodes = [elec.RA, elec.LA, elec.LL];
  const samples = Math.max(2, Math.floor(o.durationMs / o.sampleEveryMs));

  const t = [], I = [], II = [];
  for (let s = 0; s < samples; s++) {
    const phi = pseudoEcg3D(tissue, electrodes);
    const leadI = phi[1] - phi[0];
    const leadII = phi[2] - phi[0];
    t.push(tissue.time());
    I.push(leadI);
    II.push(leadII);
    tissue.run(o.sampleEveryMs);
  }

  return {
    t, I, II, conductionVelocity,
    grid: { nx: o.nx, ny: o.ny, nz: o.nz },
    tissueCells: tissue.tissueCells
  };
}

export function createTissueEcg(options) {
  const o = Object.assign({}, TISSUE_ECG_DEFAULTS, options || {});
  const use3d = o.mode === '3d';

  const built = use3d ? build3d(o) : build2d(o);
  const n = built.I.length;

  let peak = 0;
  for (let i = 0; i < n; i++) {
    peak = Math.max(peak, Math.abs(built.I[i]), Math.abs(built.II[i]));
  }
  const scale = peak > 0 ? o.peakMv / peak : 0;
  const sign = o.polarity === undefined ? 1 : o.polarity;

  const Iarr = new Float32Array(n);
  const IIarr = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    Iarr[i] = built.I[i] * scale * sign;
    IIarr[i] = built.II[i] * scale * sign;
  }

  const zero = { I: 0, II: 0, III: 0, aVR: 0, aVL: 0, aVF: 0 };

  /* ECG at a given cycle phase. Returns all zeros outside the QT window --
     there is no ventricular electrical activity to show there. */
  function at(phase) {
    if (phase < o.startPhase || phase > o.endPhase) return zero;
    const u = (phase - o.startPhase) / (o.endPhase - o.startPhase);
    const x = u * (n - 1);
    const i0 = Math.floor(x);
    const i1 = Math.min(n - 1, i0 + 1);
    const f = x - i0;
    return deriveLeads(lerp(Iarr[i0], Iarr[i1], f), lerp(IIarr[i0], IIarr[i1], f));
  }

  function peakMv() {
    let m = 0;
    for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(IIarr[i]));
    return m;
  }

  /* How R-dominant the complex is: the positive peak divided by the size of
     the negative deflection. A flat wavefront gives about 1 (symmetric
     biphasic). A curved front gives more. Reported so the difference between
     the two sources is measurable rather than a matter of opinion. */
  function morphology() {
    let max = 0, min = 0;
    for (let i = 0; i < n; i++) {
      if (IIarr[i] > max) max = IIarr[i];
      if (IIarr[i] < min) min = IIarr[i];
    }
    return { peak: max, trough: min, rDominance: min === 0 ? Infinity : Math.abs(max / min) };
  }

  return {
    at,
    peakMv,
    morphology,
    source: 'tissue',
    mode: use3d ? '3d' : '2d',
    conductionVelocity: built.conductionVelocity,
    sampleCount: n,
    durationMs: o.durationMs,
    grid: built.grid,
    tissueCells: built.tissueCells || (o.nx * o.ny),
    startPhase: o.startPhase,
    endPhase: o.endPhase,
    trace: { t: built.t, leadI: Array.from(Iarr), leadII: Array.from(IIarr) }
  };
}
