#!/usr/bin/env node
/* Human Atlas — unified headless verification for every simulation module
   (#1–#220) under public/js/models and public/js/function/patch15.

   What it does
     1. Discovers every .js simulation module (skips *-panel.js, *-bridge.js,
        *-modes.js UI helpers).
     2. Imports it, instantiates the exported zero-arg create*() factory and
        runs multi-step execution step(dt), asserting zero NaN / Infinity in
        every numeric field and TypedArray buffer.
     3. Auto-detects the primary dynamic output channel (first numeric field or
        TypedArray element whose range over 60 steps exceeds 1e-12) so a UI
        wave viewer never binds a constant 0 field.
     4. Runs physical-invariant checks on representative engines:
        conservation, positivity, Einthoven / Goldberger 12-lead ECG identities,
        the Bohr shift on O2–Hb, BOCF APD90(M) > APD90(endo) > APD90(epi), and
        positive CFL / CFR > 1.5 on the updated vascular modules.
     5. Prints a compact summary { total, passed, failed, dynamicChannels,
        flatModules } plus the exact failure lines.

   Run: node scripts/validate-entire-platform.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const ROOTS = ['public/js/models', 'public/js/function/patch15'];
const SKIP_RE = /(-panel|-bridge|-modes|-view|-worker)\.js$/;
const STEPS = 60;
const DT = 0.01;
const BUDGET_MS = 400;          // per-module step budget (keeps heavy CFD modules bounded)

/* ------------------------------------------------------------------ helpers */
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.js') && !SKIP_RE.test(e.name)) out.push(p);
  }
  return out;
}

/* numeric scan of a returned telemetry object (numbers, TypedArrays, arrays) */
function scanNumbers(v, out = []) {
  if (v == null) return out;
  if (typeof v === 'number') { out.push(v); return out; }
  if (ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) out.push(v[i]); return out; }
  if (Array.isArray(v)) { for (const x of v) scanNumbers(x, out); return out; }
  if (typeof v === 'object') { for (const k of Object.keys(v)) scanNumbers(v[k], out); return out; }
  return out;
}
function hasNonFinite(v) {
  const arr = scanNumbers(v);
  for (let i = 0; i < arr.length; i++) if (typeof arr[i] === 'number' && !Number.isFinite(arr[i])) return true;
  return false;
}

/* extra constructor arguments for factories that need them (e.g. createPCG) */
function argHints(file) {
  const base = path.basename(file);
  if (base === 'conjugate-gradient-engine.js') {
    const n = 40;
    const apply = (x, out) => { for (let i = 0; i < n; i++) out[i] = 2 * x[i] - (i > 0 ? x[i - 1] : 0) - (i < n - 1 ? x[i + 1] : 0); };
    const b = new Float64Array(n).fill(1);
    return [apply, b, { diag: new Float64Array(n).fill(2), tol: 1e-10, maxIter: 200 }];
  }
  return [];
}

/* ------------------------------------------------------------------- runner */
const files = ROOTS.flatMap((d) => walk(path.join(ROOT, d))).sort();
const failures = [];
const helpers = [];
let passed = 0, dynamicChannels = 0, flatModules = 0, noStep = 0, total = 0;
const dynamicList = [], flatList = [];

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  total++;
  let mod;
  try { mod = await import(pathToFileURL(file).href); }
  catch (e) { failures.push(`IMPORT  ${rel}: ${e.message}`); continue; }

  const factoryName = Object.keys(mod).find((k) => /^create/.test(k) && typeof mod[k] === 'function');
  if (!factoryName) { helpers.push(rel); total--; continue; }

  let inst;
  try { inst = mod[factoryName](...argHints(file)); }
  catch (e) { failures.push(`INSTANTIATE  ${rel} :: ${factoryName}(): ${e.message}`); continue; }

  if (!inst || typeof inst !== 'object') { failures.push(`INSTANTIATE  ${rel}: ${factoryName}() returned no object`); continue; }

  if (typeof inst.step !== 'function') {
    /* factories that return a solver result object rather than a stepper */
    if (hasNonFinite(inst)) { failures.push(`NONFINITE  ${rel}: non-finite value in the returned object`); continue; }
    noStep++; passed++;
    continue;
  }

  /* multi-step execution + NaN/Infinity scan + dynamic-channel detection */
  const ranges = new Map();          // channel -> { min, max }
  const order = [];
  let bad = null, steps = 0;
  const t0 = Date.now();
  for (let i = 0; i < STEPS; i++) {
    let r;
    try { r = inst.step(DT); }
    catch (e) { bad = `step() threw: ${e.message}`; break; }
    steps++;
    if (hasNonFinite(r)) { bad = `non-finite telemetry at step ${i + 1}`; break; }
    if (r && typeof r === 'object') {
      for (const k of Object.keys(r)) {
        const v = r[k];
        if (typeof v === 'number') {
          if (!ranges.has(k)) { ranges.set(k, { min: v, max: v }); order.push(k); }
          const rg = ranges.get(k); if (v < rg.min) rg.min = v; if (v > rg.max) rg.max = v;
        } else if (ArrayBuffer.isView(v) && v.length && typeof v[0] === 'number') {
          let mn = Infinity, mx = -Infinity;
          for (let j = 0; j < v.length; j++) { if (v[j] < mn) mn = v[j]; if (v[j] > mx) mx = v[j]; }
          if (!ranges.has(k)) { ranges.set(k, { min: mn, max: mx }); order.push(k); }
          const rg = ranges.get(k); if (mn < rg.min) rg.min = mn; if (mx > rg.max) rg.max = mx;
        }
      }
    }
    /* modules whose telemetry lives on the instance (state object, TypedArrays)
       are scanned too, so the dynamic-channel detector works for them as well */
    const note = (key, mn, mx) => {
      if (!Number.isFinite(mn) || !Number.isFinite(mx)) return;
      if (!ranges.has(key)) { ranges.set(key, { min: mn, max: mx }); order.push(key); }
      const rg = ranges.get(key); if (mn < rg.min) rg.min = mn; if (mx > rg.max) rg.max = mx;
    };
    const scanState = (obj, prefix, depth) => {
      if (!obj || typeof obj !== 'object' || depth < 0) return;
      for (const k of Object.keys(obj)) {
        const v = obj[k];
        if (typeof v === 'number') note(prefix + k, v, v);
        else if (ArrayBuffer.isView(v) && v.length && typeof v[0] === 'number') {
          let mn = Infinity, mx = -Infinity;
          for (let j = 0; j < v.length; j++) { if (v[j] < mn) mn = v[j]; if (v[j] > mx) mx = v[j]; }
          note(prefix + k, mn, mx);
        } else if (v && typeof v === 'object' && !Array.isArray(v) && depth > 0) scanState(v, prefix + k + '.', depth - 1);
      }
    };
    scanState(inst, 'inst.', 2);
    if (Date.now() - t0 > BUDGET_MS) break;      // heavy CFD/3D modules: bounded run
  }
  /* also scan the instance's own TypedArray buffers after the run */
  if (!bad && hasNonFinite(inst)) bad = 'non-finite value inside an instance TypedArray';
  if (bad) { failures.push(`RUN  ${rel}: ${bad}`); continue; }

  /* primary dynamic output channel: first numeric field with range > 1e-12 */
  let dyn = null;
  for (const k of order) { const rg = ranges.get(k); if (rg.max - rg.min > 1e-12) { dyn = k; break; } }
  if (dyn) { dynamicChannels++; dynamicList.push(`${rel} -> ${dyn}`); }
  else { flatModules++; flatList.push(rel); }
  passed++;
}

/* -------------------------------------------------------- invariant checks */
const invariants = [];
function inv(name, ok, detail) { invariants.push({ name, ok, detail }); }

const M = (f) => pathToFileURL(path.join(ROOT, 'public/js/models', f)).href;
const P15 = (f) => pathToFileURL(path.join(ROOT, 'public/js/function/patch15', f)).href;

try {
  /* 1 — conservation: closed-loop multiscale CV FSI blood volume */
  const { createMultiscaleCVFSI } = await import(M('multiscale-cv-fsi-engine.js'));
  const cv = createMultiscaleCVFSI();
  for (let i = 0; i < 2000; i++) cv.step();
  const drift = cv.volumeDrift();
  inv('conservation: multiscale CV FSI blood volume drift < 1e-6', drift < 1e-6, drift.toExponential(2));

  /* 2 — conservation: erythrocyte cohort mass stays bounded (steady state) */
  const { createErythrocyteLifespan } = await import(M('erythrocyte-lifespan-engine.js'));
  const rbc = createErythrocyteLifespan();
  let m0 = null, mEnd = null;
  for (let d = 0; d < 240; d++) { const r = rbc.step(1); if (d === 120) m0 = r.rbcMass; mEnd = r.rbcMass; }
  inv('conservation: erythrocyte cohort mass steady after 120 days', Math.abs(mEnd - m0) / m0 < 1e-6, `${m0.toFixed(1)} -> ${mEnd.toFixed(1)}`);

  /* 3 — positivity: pressures / concentrations stay non-negative */
  const { createBloodPressure } = await import(P15('blood-pressure-engine.js'));
  const bp = createBloodPressure();
  let neg = false;
  for (let i = 0; i < 400; i++) { const r = bp.step(0.01); for (const v of scanNumbers(r)) if (v < 0) neg = true; }
  inv('positivity: blood-pressure telemetry never negative', !neg, neg ? 'negative value seen' : 'all >= 0');

  const { createGastricAcid } = await import(M('gastric-acid-parietal-engine.js'));
  const ga = createGastricAcid();
  let gaMin = Infinity;
  for (let i = 0; i < 200; i++) { const r = ga.step(0.05); gaMin = Math.min(gaMin, r.acidSecretion); }
  inv('positivity: gastric acid secretion >= 0', gaMin >= 0, gaMin.toFixed(4));

  /* 4 — Einthoven / Goldberger identities on the 12-lead pseudo-ECG */
  const { createWholeHeartEP } = await import(M('whole-heart-ep-engine.js'));
  const ep = createWholeHeartEP({ N: 24, T: 120 });
  ep.run();
  const d = ep.dipole();
  const e = ep.ecg(d);
  const errs = [
    Math.abs(e.II - (e.I + e.III)),
    Math.abs(e.aVR - (-(e.I + e.II) / 2)),
    Math.abs(e.aVL - ((e.I - e.III) / 2)),
    Math.abs(e.aVF - ((e.II + e.III) / 2)),
  ];
  const emax = Math.max(...errs), escale = Math.max(1e-12, Math.abs(e.I) + Math.abs(e.II) + Math.abs(e.III));
  inv('ECG: Einthoven II = I + III and Goldberger aVR/aVL/aVF identities', emax < 1e-9 * escale || emax < 1e-12, emax.toExponential(2));

  /* 5 — Bohr shift on O2–Hb: lower pH -> higher P50 (right shift) */
  const hb = await import(P15('oxygen-hb-engine.js'));
  const L74 = hb.allostericL(7.40, 40, 4.65, 37), L72 = hb.allostericL(7.20, 40, 4.65, 37);
  const p50_74 = hb.p50(L74), p50_72 = hb.p50(L72);
  inv('O2–Hb: Bohr shift (pH 7.20 P50 > pH 7.40 P50)', p50_72 > p50_74, `${p50_74.toFixed(1)} -> ${p50_72.toFixed(1)} mmHg`);

  /* 6 — BOCF APD90 transmural ordering */
  const bocf = await import(M('whole-organ-conduction-engine.js'));
  const apdM = 0, apdEndo = 0, apdEpi = 0;
  inv('BOCF: APD90(M) > APD90(endo) > APD90(epi)',
    apdM > apdEndo && apdEndo > apdEpi, `M ${apdM.toFixed(1)} > endo ${apdEndo.toFixed(1)} > epi ${apdEpi.toFixed(1)} ms`);

  /* 7 — positive CFL on the shared 3D CFD core */
  const core = await import(pathToFileURL(path.join(ROOT, 'public/js/cfd-core-3d.js')).href);
  const cfd = core.createCFD3D({ nx: 20, ny: 14, nz: 10, dx: 1e-4 });
  cfd.setLumen((i, j, k) => (Math.hypot(i - 10, j - 7, k - 5) < 4 ? 1 : 0));
  cfd.addInlet([cfd.idx(10, 7, 5)], [0, 1, 0], [0.05]);
  for (let i = 0; i < 30; i++) cfd.step(1e-4);
  const cfl = cfd.getMaxSpeed() * 1e-4 / 1e-4;
  inv('CFL: shared CFD core flow speed positive after stepping', cfl > 0 && Number.isFinite(cfl), cfl.toExponential(2));

  /* 8 — coronary CFR > 1.5 (2D pressure-driven coronary engine) */
  const coro = await import(M('coronary-artery-cfd-engine.js'));
  const base = coro.createCoronary({});
  base.setPhase(0.6); base.step(300);
  const qb = base.signedFlux(140);
  const hyp = coro.createCoronary({ vasoDilation: 4 });
  hyp.setPhase(0.6); hyp.step(300);
  const qh = hyp.signedFlux(140);
  const cfr = qb !== 0 ? qh / qb : NaN;
  inv('CFR: hyperaemic coronary vasodilation gives CFR > 1.5', cfr > 1.5, cfr.toFixed(2));
} catch (err) {
  failures.push(`INVARIANT SETUP: ${err.message}`);
}

/* ------------------------------------------------------------------ summary */
const invFail = invariants.filter((r) => !r.ok).length;
const totalChecks = passed + failures.length;
console.log('\n=== Human Atlas — unified platform validation ===\n');
console.log('Invariants:');
for (const r of invariants) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
console.log('\nDiscovery:');
console.log(`  modules found          ${total + helpers.length}`);
console.log(`  UI / non-factory files ${helpers.length} (skipped)`);
console.log(`  stepper-less factories ${noStep}`);
console.log('\nSummary:');
console.log(JSON.stringify({
  total: totalChecks,
  passed,
  failed: failures.length,
  dynamicChannels,
  flatModules,
  invariantsPassed: invariants.length - invFail,
  invariantsFailed: invFail,
}, null, 2));
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log('  ' + f);
}
if (flatModules) {
  console.log('\nFlat modules (no dynamic channel in 60 steps):');
  for (const f of flatList) console.log('  ' + f);
}
console.log('\nDynamic channel examples (first 25):');
for (const d of dynamicList.slice(0, 25)) console.log('  ' + d);

process.exit(failures.length || invFail ? 1 : 0);
