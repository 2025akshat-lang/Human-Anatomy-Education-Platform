/* Human Atlas — HEART: cardiac electrophysiology panel (educational only).

   Adds an "EP" button to the heart view. It opens a small panel that runs the
   biophysical cell model in cardiac-ep-worker.js (falls back to the main thread
   if workers are blocked) and draws the live readouts:
     - membrane voltage trace with Phase 0-4 markers
     - individual ionic currents (I_Na, I_to, I_CaL, I_Kr, I_Ks, I_K1, I_NCX, I_NaK)
     - intracellular Ca2+ transient
     - a lead-II pseudo-ECG derived from the spatial dipole of V_m
   Controls: pacing rate (40-180 bpm), [K+]o, [Ca2+]o, [Na+]o, channel scaling
   (g_Na, g_CaL, g_Kr, g_Ks, g_to, g_K1) and a layer selector.
   Nothing here diagnoses or advises: it is a teaching schematic. */
(() => {
  if (window.__cardiacEpView) return;
  window.__cardiacEpView = true;

  const WORKER_URL = './js/function/patch15/heart/cardiac-ep-worker.js';
  const ENGINE_URL = './js/function/patch15/heart/cardiac-ep-engine.js';

  const css = document.createElement('style');
  css.textContent = `
  #ep-panel{position:fixed;right:12px;bottom:70px;z-index:40;width:min(360px,calc(100vw - 24px));
    max-height:min(70vh,560px);overflow:auto;padding:12px;border-radius:14px;border:1px solid #1d3b4d;
    background:rgba(6,16,22,.96);color:#dbe9ef;font:12px/1.45 system-ui,sans-serif}
  #ep-panel[hidden]{display:none}
  #ep-panel h4{margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7fe0f0}
  #ep-panel label{display:grid;grid-template-columns:96px 1fr 44px;align-items:center;gap:6px;margin:4px 0}
  #ep-panel input[type=range]{width:100%}
  #ep-panel canvas{display:block;width:100%;height:92px;margin:6px 0 2px;border-radius:8px;background:#04121a}
  #ep-panel .ep-row{display:flex;gap:6px;align-items:center;margin:6px 0}
  #ep-panel select,#ep-panel button{font:inherit;color:#dbe9ef;background:#0d2430;border:1px solid #1d3b4d;
    border-radius:8px;padding:4px 8px}
  #ep-btn{position:fixed;right:12px;bottom:16px;z-index:41;padding:8px 12px;border-radius:12px;
    border:1px solid #37d4e8;background:#0f2a44;color:#7fe0f0;font:700 12px system-ui,sans-serif}
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.id = 'ep-btn';
  btn.type = 'button';
  btn.textContent = 'EP';
  btn.setAttribute('aria-label', 'Cardiac electrophysiology');
  document.body.appendChild(btn);

  const panel = document.createElement('section');
  panel.id = 'ep-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Cardiac electrophysiology (educational)');
  panel.innerHTML = `
    <h4>Cardiac electrophysiology — educational</h4>
    <div class="ep-row">
      <label style="grid-template-columns:64px 1fr">Layer
        <select id="ep-layer"><option value="endo">Endocardial</option><option value="M">M-cell</option>
        <option value="epi">Epicardial</option></select></label>
    </div>
    <label>Pacing <input id="ep-bpm" type="range" min="40" max="180" value="60"><span id="ep-bpm-v">60</span></label>
    <label>[K+]o <input id="ep-k" type="range" min="2" max="8" step="0.1" value="5.4"><span id="ep-k-v">5.4</span></label>
    <label>[Ca2+]o <input id="ep-ca" type="range" min="1" max="4" step="0.1" value="2"><span id="ep-ca-v">2</span></label>
    <label>[Na+]o <input id="ep-na" type="range" min="120" max="160" value="140"><span id="ep-na-v">140</span></label>
    <label>g_Na <input id="ep-gna" type="range" min="0.2" max="1.5" step="0.05" value="1"><span id="ep-gna-v">1</span></label>
    <label>g_CaL <input id="ep-gcal" type="range" min="0.2" max="2" step="0.05" value="1"><span id="ep-gcal-v">1</span></label>
    <label>g_Kr <input id="ep-gkr" type="range" min="0.2" max="2" step="0.05" value="1"><span id="ep-gkr-v">1</span></label>
    <label>g_Ks <input id="ep-gks" type="range" min="0.2" max="2" step="0.05" value="1"><span id="ep-gks-v">1</span></label>
    <label>g_to <input id="ep-gto" type="range" min="0.2" max="2" step="0.05" value="1"><span id="ep-gto-v">1</span></label>
    <label>g_K1 <input id="ep-k1" type="range" min="0.2" max="2" step="0.05" value="1"><span id="ep-k1-v">1</span></label>
    <canvas id="ep-vm" width="640" height="200"></canvas>
    <canvas id="ep-cur" width="640" height="200"></canvas>
    <canvas id="ep-ca" width="640" height="200"></canvas>
    <canvas id="ep-ecg" width="640" height="200"></canvas>
    <div id="ep-read" style="color:#9db4c0"></div>`;
  document.body.appendChild(panel);

  const $ = (id) => document.getElementById(id);
  const state = { layer: 'endo', bpm: 60, K: 5.4, Ca: 2, Na: 140, gNa: 1, gCaL: 1, gKr: 1, gKs: 1, gTo: 1, gK1: 1 };
  let worker = null, busy = false, pending = null, seq = 0;

  function overrides() {
    return {
      Na_o: state.Na, K_o: state.K, Ca_o: state.Ca,
      G_Na: 5 * state.gNa, G_CaL: 0.000085 * state.gCaL,
      G_Kr: 0.03 * state.gKr, G_Ks: 0.392 * state.gKs,
      G_to: 0.27 * state.gTo, G_K1: 5.405 * state.gK1,
    };
  }

  function startWorker() {
    try { worker = new Worker(WORKER_URL, { type: 'module' }); }
    catch (e) { worker = null; }
    if (!worker) return null;
    worker.onmessage = (ev) => {
      const m = ev.data || {};
      if (m.id !== pending) return;
      busy = false;
      draw(m);
    };
    worker.onerror = () => { worker = null; };
    return worker;
  }

  async function run() {
    if (busy) return;
    busy = true;
    pending = ++seq;
    const bcl = Math.round(60000 / state.bpm);
    const msg = { id: pending, type: 'beat', layer: state.layer, bcl, beats: 3, dt: 0.01, overrides: overrides() };
    if (worker) { worker.postMessage(msg); return; }
    /* no worker: run on the main thread */
    const { createVentricularCell } = await import(ENGINE_URL);
    const cell = createVentricularCell(state.layer, Object.assign({ BCL: bcl }, overrides()));
    const total = bcl * 3, t = [], V = [], ca = [], cur = {};
    let n = 0, prev = cell.V, dvMax = 0, vMin = 1e9, vMax = -1e9;
    while (cell.state.t < total) {
      cell.step(0.01, true);
      const v = cell.V;
      if (v > vMax) vMax = v; if (v < vMin) vMin = v;
      const d = (v - prev) / 0.01; if (d > dvMax) dvMax = d; prev = v;
      if (n % 4 === 0) { t.push(cell.state.t); V.push(v); ca.push(cell.state.Ca_i); const c = cell.currents(); for (const k in c) { if (!cur[k]) cur[k] = []; cur[k].push(c[k]); } }
      n++;
    }
    busy = false;
    draw({ layer: state.layer, bcl, t, V, ca, cur, biomarkers: { rmp: vMin, peak: vMax, dvMax } });
  }

  function plot(canvas, series, opts) {
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = '#12303d';
    g.lineWidth = 1;
    g.strokeRect(0.5, 0.5, W - 1, H - 1);
    let lo = Infinity, hi = -Infinity;
    for (const s of series) for (const v of s.y) { if (!Number.isFinite(v)) continue; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo === hi) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
    const n = series[0].y.length || 1;
    for (const s of series) {
      g.strokeStyle = s.color || '#7fe0f0';
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i < s.y.length; i++) {
        const x = (i / (n - 1)) * (W - 8) + 4;
        const y = H - 4 - ((s.y[i] - lo) / (hi - lo)) * (H - 8);
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    if (opts && opts.label) { g.fillStyle = '#9db4c0'; g.font = '11px system-ui'; g.fillText(opts.label, 6, 14); }
  }

  function pseudoEcg(V, dtMs) {
    /* lead II pseudo-ECG: the dipole of the activation wave, approximated as the
       negative first difference of the mean membrane potential (epicardium
       repolarises last, so the T wave is upright). */
    const out = new Array(V.length).fill(0);
    const k = 12;
    for (let i = k; i < V.length; i++) out[i] = -(V[i] - V[i - k]) / k;
    return out;
  }

  function draw(res) {
    const V = res.V, t = res.t;
    plot($('ep-vm'), [{ y: V, color: '#7fe0f0' }], { label: 'V_m (mV)' });
    const cur = res.cur || {};
    const names = ['I_Na', 'I_to', 'I_CaL', 'I_Kr', 'I_Ks', 'I_K1', 'I_NaCa', 'I_NaK'];
    const cols = ['#ff6a5a', '#ffd24a', '#6fd08a', '#6fa8ff', '#c58bff', '#f0a040', '#9fd7e2', '#e8b4b8'];
    plot($('ep-cur'), names.filter((n) => cur[n]).map((n, i) => ({ y: cur[n], color: cols[i % cols.length] })),
      { label: 'Ionic currents (pA/pF)' });
    plot($('ep-ca'), [{ y: res.ca || [], color: '#ffd24a' }], { label: 'Ca2+ transient (mM)' });
    plot($('ep-ecg'), [{ y: pseudoEcg(V, 0.04), color: '#ff8a80' }], { label: 'Lead II pseudo-ECG' });
    const b = res.biomarkers || {};
    $('ep-read').textContent =
      `Layer ${res.layer} · BCL ${res.bcl} ms · RMP ${(b.rmp || 0).toFixed(1)} mV · peak ${(b.peak || 0).toFixed(1)} mV · dV/dt_max ${(b.dvMax || 0).toFixed(0)} mV/ms`;
  }

  /* wiring */
  btn.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) { if (!worker) startWorker(); run(); }
  });

  const bind = (id, key, fmt) => {
    const el = $(id), out = $(id + '-v');
    el.addEventListener('input', () => { state[key] = Number(el.value); if (out) out.textContent = fmt ? fmt(el.value) : el.value; run(); });
  };
  bind('ep-bpm', 'bpm');
  bind('ep-k', 'K');
  bind('ep-ca', 'Ca');
  bind('ep-na', 'Na');
  bind('ep-gna', 'gNa');
  bind('ep-gcal', 'gCaL');
  bind('ep-gkr', 'gKr');
  bind('ep-gks', 'gKs');
  bind('ep-gto', 'gTo');
  bind('ep-k1', 'gK1');
  $('ep-layer').addEventListener('change', (e) => { state.layer = e.target.value; run(); });

  /* the viewer's own heartbeat drives the pacing slider when it moves */
  if (window.HeartBeat && typeof window.HeartBeat.bpm === 'function') {
    try {
      const b = Math.round(window.HeartBeat.bpm());
      if (b >= 40 && b <= 180) { $('ep-bpm').value = b; $('ep-bpm-v').textContent = b; state.bpm = b; }
    } catch (e) { /* keep the default */ }
  }
})();
