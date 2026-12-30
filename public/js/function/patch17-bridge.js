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
    "mc-blood-flow-engine.js",
    "neurovascular-hemodynamic-engine.js",
    "pulse-transit-time-engine.js",
    "random-blood-cell-deformation-engine.js",
    "random-vascular-network-engine.js",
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
    "abm-immune-migration-engine.js",
    "probabilistic-immune-response-engine.js",
    "random-blood-cell-deformation-engine.js",
    "mc-blood-flow-engine.js"
  ],
  "liver": [
    "portal-venous-engine.js",
    "hepatic-sinusoid-engine.js",
    "glucose-insulin-engine.js",
    "metabolic-flux-engine.js"
  ],
  "skin": [
    "skin-heat-transfer-adapter.js",
    "body-thermoregulation-engine.js"
  ],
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
    "body-thermoregulation-engine.js",
    "skin-heat-transfer-adapter.js",
    "stochastic-hormonal-secretion-engine.js"
  ],
  "general": [
    "abm-immune-migration-engine.js",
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
    "markov-cell-state-engine.js",
    "mc-radiation-tissue-engine.js",
    "multigrid-solver-engine.js",
    "multiscale-cv-fsi-engine.js",
    "newton-raphson-engine.js",
    "newtonian-viscosity-engine.js",
    "numerical-pde-hub-engine.js",
    "probabilistic-cell-division-engine.js",
    "probabilistic-disease-progression-engine.js",
    "probabilistic-immune-response-engine.js",
    "random-gene-expression-adapter.js",
    "random-ion-channel-engine.js",
    "randomised-cellular-transport-engine.js",
    "rk-solver-engine.js",
    "sensitivity-analysis-engine.js",
    "sparse-matrix-engine.js",
    "spectral-method-engine.js",
    "stiff-ode-engine.js",
    "stochastic-angiogenesis-engine.js",
    "stochastic-neural-firing-engine.js",
    "stochastic-platelet-activation-engine.js",
    "stochastic-protein-folding-engine.js",
    "stochastic-tumour-growth-engine.js",
    "svd-model-engine.js",
    "uncertainty-quantification-engine.js",
    "wavelet-signal-engine.js"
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
          status.textContent = "Ready: " + b.textContent + (keys ? " (" + keys + ")" : "");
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
