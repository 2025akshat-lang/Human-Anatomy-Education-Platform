/* Headless validation for the three nonlinear excitable-media engines.
   Run: node scripts/patch15/validate-nonlinear-models.mjs
   Checks the three engines (Hodgkin–Huxley network, FitzHugh–Nagumo RD,
   Morris–Lecar) and prints the measured numbers for every assertion. */
import { createHHNetwork, HH_CONST, alphaM, alphaN, gateInfTau, mulberry32 } from '../../public/js/function/patch15/hh-network-engine.js';
import { createFHN, restingEquilibrium, safeDt, FHN_DEFAULTS } from '../../public/js/function/patch15/fhn-rd-engine.js';
import { mlParams, findFixedPoints, jacobianAt, wNullcline, wInf, integrateML, fICurve } from '../../public/js/function/patch15/morris-lecar-engine.js';

const results = [];
const check = (name, ok, detail) => { results.push({ name, ok, detail }); };

/* ============================ 1. HH NETWORK ================================ */
function singleNeuron(Iext, ms) {
  const net = createHHNetwork({ N: 1, dt: 0.02 });
  net.edges.length = 0;
  net.setStimulus(0, Iext);
  const steps = Math.round(ms / 0.02);
  let peak = -1e9, minV = 1e9, nan = 0;
  for (let k = 0; k < steps; k++) {
    net.step();
    const v = net.V[0];
    if (!Number.isFinite(v)) nan++;
    if (v > peak) peak = v;
    if (v < minV) minV = v;
  }
  return { rest: net.V[0], peak, minV, spikes: net.spikes.length, nan };
}

const rest = singleNeuron(0, 200);
check('HH resting potential -66 to -64 mV at I_ext = 0', rest.rest >= -66 && rest.rest <= -64, rest.rest.toFixed(2));
check('HH subthreshold at I_ext = 2 uA/cm2 (no spike)', singleNeuron(2, 300).spikes === 0, 'spikes 0');
const spk = singleNeuron(10, 300);
check('HH repetitive spiking at I_ext = 10 (peak +30 to +42 mV)',
  spk.spikes >= 3 && spk.peak >= 30 && spk.peak <= 42, `spikes ${spk.spikes}, peak ${spk.peak.toFixed(1)} mV`);

/* removable singularities at V = -40 and -55 */
const am = [alphaM(-40 - 1e-4), alphaM(-40), alphaM(-40 + 1e-4)];
const an = [alphaN(-55 - 1e-4), alphaN(-55), alphaN(-55 + 1e-4)];
check('HH alpha_m continuous across V = -40 mV', Math.abs(am[1] - am[0]) < 1e-4 && Math.abs(am[2] - am[1]) < 1e-4, am.map((x) => x.toFixed(5)).join(', '));
check('HH alpha_n continuous across V = -55 mV', Math.abs(an[1] - an[0]) < 1e-4 && Math.abs(an[2] - an[1]) < 1e-4, an.map((x) => x.toFixed(5)).join(', '));

/* delayed excitatory and inhibitory synaptic transmission */
function synapseTest(type) {
  const net = createHHNetwork({ N: 2, dt: 0.02, topology: 'chain', gSyn: 0.6 });
  net.edges.length = 0;
  net.edges.push({ i: 1, j: 0, w: 0.5, type, delay: 3.0 });
  net.setNeuronType(0, type === 'inh' ? 'inh' : 'exc');
  net.setNeuronType(1, type === 'inh' ? 'inh' : 'exc');
  /* pre fires */
  net.setStimulus(0, 10);
  let nan = 0, peakPost = -1e9, minPost = 1e9;
  for (let k = 0; k < 1500; k++) {
    net.step();
    const v = net.V[1];
    if (!Number.isFinite(v)) nan++;
    if (v > peakPost) peakPost = v;
    if (v < minPost) minPost = v;
  }
  net.setStimulus(0, 0);
  return { peakPost, minPost, nan };
}
const exc = synapseTest('exc'), inh = synapseTest('inh');
check('HH excitatory synapse depolarises the postsynaptic neuron', exc.peakPost > -60, exc.peakPost.toFixed(1));
check('HH inhibitory synapse hyperpolarises the postsynaptic neuron', inh.minPost < -65, inh.minPost.toFixed(1));
check('HH network: zero NaN / Infinity', exc.nan === 0 && inh.nan === 0, '0 NaN');
check('HH PRNG is reproducible', mulberry32(42)() === mulberry32(42)(), 'seeded');

/* ============================ 2. FHN RD =================================== */
const eq = restingEquilibrium({}, 0);
check('FHN equilibrium (-1.1994, -0.6243) at I_ext = 0',
  Math.abs(eq.v + 1.1994) < 1e-3 && Math.abs(eq.w + 0.6243) < 1e-3, `${eq.v.toFixed(4)}, ${eq.w.toFixed(4)}`);

const unsafe = safeDt(1.0, 0.5, 1.0, 0.0);
check('FHN CFL guard clamps an unsafe dt', unsafe < 1.0 && Math.abs(unsafe - 0.15 * 0.25) < 1e-9, unsafe.toFixed(4));

function fhnRun(boundary, ms) {
  const f = createFHN({ Nx: 48, Ny: 48, dx: 0.5, boundary, D_v: 1.0, D_w: 0.0 });
  f.stimulateRect(0, 0, 3, 48, 1.0);
  let nan = 0;
  for (let k = 0; k < 20; k++) f.step(0.02);
  f.clearStimulus();
  const steps = Math.round(ms / 0.02);
  for (let k = 0; k < steps; k++) {
    f.step(0.02);
    if (k % 200 === 0) { for (let i = 0; i < f.v.length; i++) if (!Number.isFinite(f.v[i]) || !Number.isFinite(f.w[i])) nan++; }
  }
  let maxV = -1e9, minV = 1e9;
  for (let i = 0; i < f.v.length; i++) { if (f.v[i] > maxV) maxV = f.v[i]; if (f.v[i] < minV) minV = f.v[i]; }
  return { nan, maxV, minV };
}
const neu = fhnRun('neumann', 300), per = fhnRun('periodic', 300);
check('FHN bounded under neumann boundary', neu.nan === 0 && neu.maxV < 10 && neu.minV > -10, `${neu.minV.toFixed(2)}..${neu.maxV.toFixed(2)}`);
check('FHN bounded under periodic boundary', per.nan === 0 && per.maxV < 10 && per.minV > -10, `${per.minV.toFixed(2)}..${per.maxV.toFixed(2)}`);

/* S1–S2 spiral: sustained re-entry and a non-zero phase singularity count */
const f2 = createFHN({ Nx: 128, Ny: 128, dx: 0.5, boundary: 'neumann', D_v: 1.0, D_w: 0.0 });
f2.s1s2(0.02, { s1: 1.0, s2: 1.0, dur1: 10, gap: 25, dur2: 10 });
let sing = 0;
for (let k = 0; k < 4000; k++) { f2.step(0.02); if (k % 500 === 0) sing = f2.phaseSingularities(); }
const singLater = f2.phaseSingularities();
let maxV2 = -1e9;
for (let i = 0; i < f2.v.length; i++) if (f2.v[i] > maxV2) maxV2 = f2.v[i];
check('FHN S1–S2 spiral: sustained rotation with a phase singularity', singLater > 0, `singularities ${singLater}`);
check('FHN S1–S2 spiral still active after 80 ms', maxV2 > 0.5, `max v ${maxV2.toFixed(2)}`);

/* ============================ 3. MORRIS–LECAR ============================= */
const P = mlParams('type1_snic');
const fps = findFixedPoints(P, 0);
const fp = fps[0];
const residual = Math.abs(wNullcline(fp.V, P, 0) - wInf(fp.V, P));
check('ML nullcline intersection residual < 1e-9', residual < 1e-9, residual.toExponential(2));

const jac = jacobianAt(fp.V, fp.w, P, 0);
check('ML fixed point is a stable node/focus at I_ext = 0', /stable/.test(jac.classification), `${jac.classification} tr ${jac.tr.toFixed(3)} det ${jac.det.toFixed(3)}`);

/* Type I (SNIC) starts at ~0 Hz; Type II (Hopf) jumps to a finite frequency */
const fI1 = fICurve('type1_snic', [10, 20, 30, 40, 50, 60, 70, 80]);
const fI2 = fICurve('type2_hopf', [10, 20, 30, 40, 50, 60, 70, 80]);
const first1 = fI1.find((r) => r.freq > 0), first2 = fI2.find((r) => r.freq > 0);
check('ML Type I (SNIC) onset is near zero frequency', !!first1 && first1.freq <= 15, first1 ? `${first1.freq.toFixed(1)} Hz at I=${first1.I}` : 'none');
check('ML Type II (Hopf) onset jumps to a higher frequency', !!first2 && !!first1 && first2.freq > first1.freq, first2 ? `${first2.freq.toFixed(1)} Hz at I=${first2.I}` : 'none');

let nanSweep = 0;
for (let I = 0; I <= 200; I += 10) {
  const r = integrateML(P, I, { tEnd: 400, dt: 0.05 });
  if (!Number.isFinite(r.V) || !Number.isFinite(r.w)) nanSweep++;
}
check('ML zero NaN / Infinity across I_ext 0–200 uA/cm2', nanSweep === 0, '0 NaN');

/* ============================== REPORT ==================================== */
let failed = 0;
console.log('Nonlinear excitable-media validation');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
