(function () {
  if (window.__simMiniPreviewV2) return;
  window.__simMiniPreviewV2 = true;

  function flattenChannels(val, prefix, out, depth, seen) {
    if (depth > 3 || val == null || Object.keys(out).length >= 24) return;
    if (typeof val === "number") {
      if (Number.isFinite(val)) out[prefix || "value"] = val;
      return;
    }
    if (ArrayBuffer.isView(val) && val.length > 0) {
      const v = val[0];
      if (Number.isFinite(v)) out[(prefix || "buf") + "[0]"] = v;
      return;
    }
    if (typeof val === "object" && !Array.isArray(val)) {
      if (seen.has(val)) return;
      seen.add(val);
      for (const k of Object.keys(val).slice(0, 36)) {
        if (/^(dt|dx|dy|dz|nx|ny|nz|n|atol|rtol|tol|seed|maxIter|version)$/i.test(k)) continue;
        flattenChannels(val[k], prefix ? prefix + "." + k : k, out, depth + 1, seen);
      }
    }
  }

  window.renderMiniSimPreview = function (wrap, label, mod) {
    let box = wrap.querySelector(".sim-mini-preview");
    if (box && box._rafId) cancelAnimationFrame(box._rafId);
    if (!box) {
      box = document.createElement("div");
      box.className = "sim-mini-preview";
      box.style.cssText = "margin-top:6px;padding:6px;border-radius:8px;background:rgba(15,23,42,0.92);border:1px solid rgba(56,189,248,0.25);";
      box.innerHTML =
        "<div class=\"sim-mini-controls\" style=\"display:flex;gap:6px;align-items:center;margin-bottom:4px;\">" +
        "<button type=\"button\" class=\"sim-toggle-btn\" style=\"padding:3px 8px;border-radius:6px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font-size:11px;cursor:pointer;\">Pause</button>" +
        "<select class=\"sim-ch-sel\" style=\"flex:1;min-width:0;padding:3px 6px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#e2e8f0;font-size:11px;\"></select>" +
        "</div>" +
        "<div class=\"sim-mini-meta\" style=\"font-size:11px;color:#cbd5e1;margin-bottom:4px;word-break:break-word;\"></div>" +
        "<canvas width=\"240\" height=\"56\" style=\"width:100%;height:56px;display:block;border-radius:4px;background:#020617;\"></canvas>";
      wrap.appendChild(box);
    }

    const btn = box.querySelector(".sim-toggle-btn");
    const sel = box.querySelector(".sim-ch-sel");
    const meta = box.querySelector(".sim-mini-meta");
    const cv = box.querySelector("canvas");
    const ctx = cv.getContext("2d");

    let inst = null;
    try {
      const fn = Object.keys(mod || {}).find(k => k.startsWith("create") && typeof mod[k] === "function");
      if (fn && mod[fn].length === 0) inst = mod[fn]();
    } catch (_) {}

    const histories = new Map();
    let activeKey = "";
    let running = true;
    btn.textContent = "Pause";

    function sampleOnce() {
      let stepOut = null;
      try {
        if (inst && typeof inst.step === "function") stepOut = inst.step(0.005);
      } catch (_) {}
      const flat = {};
      if (typeof stepOut === "number" && Number.isFinite(stepOut)) flat.output = stepOut;
      else if (stepOut && typeof stepOut === "object") flattenChannels(stepOut, "", flat, 0, new WeakSet());
      if (inst) flattenChannels(inst, "", flat, 0, new WeakSet());
      if (!Object.keys(flat).length) flattenChannels(mod, "", flat, 0, new WeakSet());

      const keys = Object.keys(flat);
      if (!sel.options.length && keys.length) {
        keys.forEach(k => {
          const opt = document.createElement("option");
          opt.value = k;
          opt.textContent = k;
          sel.appendChild(opt);
        });
        activeKey = keys[0];
        sel.value = activeKey;
      }
      for (const k of keys) {
        if (!histories.has(k)) histories.set(k, []);
        const arr = histories.get(k);
        arr.push(flat[k]);
        if (arr.length > 96) arr.shift();
      }
    }

    function draw() {
      const arr = histories.get(activeKey) || [];
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (arr.length >= 2) {
        let min = Infinity, max = -Infinity;
        for (const v of arr) { if (v < min) min = v; if (v > max) max = v; }
        const span = Math.max(max - min, 1e-9);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        arr.forEach((v, idx) => {
          const x = (idx / (arr.length - 1)) * (cv.width - 8) + 4;
          const y = cv.height - 6 - ((v - min) / span) * (cv.height - 12);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        meta.textContent = label + " | " + activeKey + " · min " + min.toPrecision(3) + " · max " + max.toPrecision(3);
      } else {
        meta.textContent = label + " | ready (" + (Object.keys(mod || {}).slice(0, 3).join(", ") || "module") + ")";
      }
    }

    sel.innerHTML = "";
    sel.onchange = () => { activeKey = sel.value; draw(); };
    btn.onclick = () => {
      running = !running;
      btn.textContent = running ? "Pause" : "Play";
      if (running) setTimeout(tick, 40);
    };

    const _warmStart = performance.now();
    for (let i = 0; i < 24; i++) {
      sampleOnce();
      if (performance.now() - _warmStart > 28) break;
    }
    for (const [k, arr] of histories.entries()) {
      if (arr.length >= 2) {
        let mn = Infinity, mx = -Infinity;
        for (const v of arr) { if (v < mn) mn = v; if (v > mx) mx = v; }
        if (mx - mn > 1e-9) { activeKey = k; sel.value = k; break; }
      }
    }
    draw();

    function tick() {
      if (!running || !box.isConnected) return;
      const _t0 = performance.now();
      sampleOnce();
      const _elapsed = performance.now() - _t0;
      draw();
      if (_elapsed > 14) {
        box._timerId = setTimeout(() => { box._rafId = requestAnimationFrame(tick); }, Math.min(250, Math.round(_elapsed * 1.5)));
      } else {
        box._rafId = requestAnimationFrame(tick);
      }
    }
    box._rafId = requestAnimationFrame(tick);
  };
})();

(function () {
  const PATCH17_BY_ORGAN = {
  "heart": [
    "age-sex-cardiac-em-engine.js",
    "cardiac-digital-twin-engine.js",
    "cardiac-output-engine.js",
    "cardiac-wall-deformation-adapter.js",
    "ecg-waveform-engine.js",
    "ejection-fraction-engine.js",
    "heart-valve-leaflet-adapter.js",
    "hrv-model-engine.js",
    "multi-lead-ecg-engine.js",
    "myocardial-deformation-engine.js",
    "myocardial-stress-adapter.js",
    "sarcomere-dynamics-engine.js",
    "stochastic-pacemaker-engine.js",
    "stroke-volume-engine.js",
    "whole-heart-ep-engine.js"
  ],
  "brain": [
    "accommodation-response-engine.js",
    "bayesian-neural-network-engine.js",
    "brain-electrodynamics-engine.js",
    "brain-viscoelastic-engine.js",
    "brainwave-fourier-engine.js",
    "cerebral-3d-ns-engine.js",
    "cerebral-swelling-engine.js",
    "cranial-impact-engine.js",
    "csf-brain-mechanics-engine.js",
    "eeg-frequency-band-engine.js",
    "hmm-bio-signal-engine.js",
    "neuron-action-potential-engine.js",
    "probabilistic-synaptic-engine.js",
    "probabilistic-synaptic-plasticity-engine.js",
    "pupil-light-reflex-engine.js",
    "skull-stress-engine.js",
    "synaptic-potential-engine.js",
    "visual-acuity-engine.js",
    "whole-brain-network-engine.js"
  ],
  "vascular": [
    "arterial-wall-hyperelastic-adapter.js",
    "blood-glucose-adapter.js",
    "bp-waveform-engine.js",
    "coronary-3d-hemodynamics-engine.js",
    "neurovascular-hemodynamic-engine.js",
    "pulse-transit-time-engine.js",
    "random-vascular-network-engine.js",
    "stochastic-angiogenesis-engine.js",
    "stochastic-tumour-growth-engine.js",
    "vascular-remodelling-engine.js",
    "vascular-wall-biomechanics-engine.js"
  ],
  "lungs": [
    "alveolar-surface-tension-engine.js",
    "hb-dissociation-adapter.js",
    "lung-tissue-elasticity-engine.js",
    "lung-volume-engine.js",
    "mc-oxygen-diffusion-engine.js",
    "oxygen-diffusion-membrane-engine.js",
    "oxygen-saturation-engine.js",
    "pulmonary-3d-fsi-engine.js",
    "respiratory-rate-oscillation-engine.js",
    "spirometry-curve-engine.js",
    "tidal-volume-dynamics-engine.js"
  ],
  "spleen": [
    "stochastic-platelet-activation-engine.js"
  ],
  "liver": [],
  "skin": [],
  "renal": [
    "gfr-model-engine.js",
    "renal-clearance-engine.js"
  ],
  "eye": [],
  "ear": [
    "auditory-frequency-engine.js",
    "cochlear-mapping-engine.js",
    "ligament-nonlinear-engine.js",
    "nonlinear-param-opt-engine.js"
  ],
  "bone": [
    "cartilage-hyperelastic-engine.js",
    "cyclic-bone-remodelling-adapter.js",
    "fe-bone-stress-engine.js",
    "femur-3d-loading-engine.js",
    "hip-joint-engine.js",
    "ivd-viscoelastic-engine.js",
    "joint-contact-engine.js",
    "knee-joint-engine.js",
    "shoulder-kinematics-engine.js",
    "tmj-mechanics-engine.js",
    "vertebral-column-engine.js"
  ],
  "muscle": [
    "human-gait-inverse-dynamics-engine.js",
    "muscle-fibre-deformation-engine.js",
    "muscle-tendon-interaction-engine.js",
    "skeletal-muscle-force-adapter.js",
    "tendon-viscoelastic-engine.js",
    "whole-body-musculoskeletal-engine.js"
  ],
  "digestive": [
    "competitive-inhibition-engine.js",
    "drug-elimination-engine.js",
    "enzyme-kinetics-adapter.js",
    "gastric-emptying-engine.js",
    "glucose-absorption-engine.js",
    "insulin-response-engine.js",
    "intestinal-peristalsis-engine.js",
    "michaelis-menten-engine.js",
    "noncompetitive-inhibition-engine.js",
    "pd-response-engine.js",
    "pk-compartment-engine.js",
    "probabilistic-drug-dist-engine.js"
  ],
  "endocrine": [
    "stochastic-hormonal-secretion-engine.js"
  ],
  "general": [
    "adaptive-rk-engine.js",
    "amr-mesh-engine.js",
    "bayesian-physio-estimation-engine.js",
    "bem-solver-engine.js",
    "brownian-motion-engine.js",
    "conjugate-gradient-engine.js",
    "coupled-ode-engine.js",
    "dde-solver-engine.js",
    "dg-method-engine.js",
    "eigen-analysis-engine.js",
    "error-propagation-engine.js",
    "explicit-time-engine.js",
    "fdm-solver-engine.js",
    "fem-solver-engine.js",
    "fft-signal-adapter.js",
    "ficks-diffusion-engine.js",
    "fractional-ode-engine.js",
    "fvm-solver-engine.js",
    "implicit-time-engine.js",
    "integral-equation-engine.js",
    "lbm-solver-engine.js",
    "levenberg-marquardt-engine.js",
    "multigrid-solver-engine.js",
    "multiscale-cv-fsi-engine.js",
    "newton-raphson-engine.js",
    "newtonian-viscosity-engine.js",
    "numerical-pde-hub-engine.js",
    "probabilistic-disease-progression-engine.js",
    "random-gene-expression-adapter.js",
    "random-ion-channel-engine.js",
    "randomised-cellular-transport-engine.js",
    "rk-solver-engine.js",
    "sensitivity-analysis-engine.js",
    "sparse-matrix-engine.js",
    "spectral-method-engine.js",
    "stiff-ode-engine.js",
    "stochastic-neural-firing-engine.js",
    "stochastic-protein-folding-engine.js",
    "svd-model-engine.js",
    "uncertainty-quantification-engine.js",
    "wavelet-signal-engine.js"
  ],
  "cellular": [
    "markov-cell-state-engine.js",
    "mc-radiation-tissue-engine.js",
    "probabilistic-cell-division-engine.js"
  ]
};

  function is5DActive() {
    try {
      if (window.AtlasModes) {
        if (typeof window.AtlasModes.getMode === "function") return window.AtlasModes.getMode() === "5D";
        if (typeof window.AtlasModes.current === "function") return window.AtlasModes.current() === "5D";
        if (typeof window.AtlasModes.mode === "string") return window.AtlasModes.mode === "5D";
      }
    } catch (_) {}
    const body = (document.body.dataset.mode || document.body.className || "").toUpperCase();
    const act = document.querySelector(".is-active[data-mode], [aria-pressed=\"true\"][data-mode]");
    const mode = act ? (act.getAttribute("data-mode") || "").toUpperCase() : "";
    return body.includes("5D") || mode === "5D";
  }

  function detectOrganKey(title) {
    if (/cell|tissue|mitos|apopto|tumor|tumour/.test(String(title || "").toLowerCase())) return "cellular";
    const _tl = String(title || "").toLowerCase();
    if (/spleen|splenic/.test(_tl)) return "spleen";
    if (/liver|hepat/.test(_tl)) return "liver";
    if (/skin|derm|epiderm/.test(_tl)) return "skin";
    const t = String(title || "").toLowerCase();
    if (/heart|cardiac|ventric|atri|coronary|valve|myocard/.test(t)) return "heart";
    if (/brain|cerebr|cortex|neuro|skull|crani/.test(t)) return "brain";
    if (/aort|arter|vein|vascular|blood|lymph/.test(t)) return "vascular";
    if (/lung|pulmon|trache|bronch|alveol|respir/.test(t)) return "lungs";
    if (/kidney|renal|nephron|glomerul/.test(t)) return "renal";
    if (/eye|retina|optic|pupil|lens/.test(t)) return "eye";
    if (/ear|cochlea|vestib|auditory/.test(t)) return "ear";
    if (/bone|femur|spine|vertebr|disc|joint|knee|hip|shoulder|jaw|tmj|skull|cartilage/.test(t)) return "bone";
    if (/muscle|tendon|bicep|quad|gait/.test(t)) return "muscle";
    if (/stomach|gastric|intestin|gut|liver|pancrea|metabol/.test(t)) return "digestive";
    if (/thyroid|adrenal|pituitar|endocrine|hormon|skin/.test(t)) return "endocrine";
    return "general";
  }

  function pretty(file) {
    return file.replace(/\.js$/, "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  }

  window.loadPatch17Engine = function (file) {
    return import("../models/" + file);
  };

  function inject() {
    if (!is5DActive()) { document.querySelectorAll(".p17-engine-list").forEach(el => el.remove()); return; }
    const slot = document.querySelector(".is-visible .ofp-slot") || document.querySelector(".ofp-slot");
    if (!slot) return;
    const titleEl = document.querySelector(".is-visible .ofp-title") || document.querySelector(".ofp-title");
    const organKey = detectOrganKey(titleEl ? titleEl.textContent : "");
    const list = PATCH17_BY_ORGAN[organKey] || [];
    if (!list.length) return;

    let wrap = slot.querySelector(".p17-engine-list");
    if (wrap && wrap.getAttribute("data-organ") === organKey) return;
    if (wrap) wrap.remove();

    wrap = document.createElement("div");
    wrap.className = "p17-engine-list";
    wrap.setAttribute("data-organ", organKey);
    wrap.style.cssText = "display:flex;flex-direction:column;gap:5px;border-top:1px solid rgba(148,163,184,0.2);padding-top:8px;margin-top:4px;";

    const status = document.createElement("div");
    status.style.cssText = "font-size:11px;color:#94a3b8;";
    status.textContent = "Patch 17 5D models (" + list.length + ")";
    wrap.appendChild(status);

    list.forEach((file) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = pretty(file);
      b.style.cssText = "text-align:left;background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(56,189,248,0.28);border-radius:8px;padding:6px 9px;font-size:12px;cursor:pointer;";
      b.addEventListener("click", async () => {
        status.textContent = "Loading " + b.textContent + "...";
        try {
          const mod = await window.loadPatch17Engine(file);
          const keys = Object.keys(mod || {}).slice(0, 3).join(", ");
          status.textContent = "Ready: " + b.textContent + (keys ? " (" + keys + ")" : ""); if (window.renderMiniSimPreview) window.renderMiniSimPreview(wrap, b.textContent, mod);
        } catch (err) {
          status.textContent = "Error loading " + file;
        }
      });
      wrap.appendChild(b);
    });
    slot.appendChild(wrap);
  }

  const mo = new MutationObserver(inject);
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "data-mode"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
  else inject();
})();
