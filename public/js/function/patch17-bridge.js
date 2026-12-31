(function () {
  if (window.__simDrawerV4_p17) return;
  window.__simDrawerV4_p17 = true;

  const oldStyle = document.getElementById("sim-drawer-glass-style");
  if (oldStyle) oldStyle.remove();

  const st = document.createElement("style");
  st.id = "sim-drawer-glass-style";
  st.textContent = `
    .ofp-root.is-visible, .ofp-panel, .ofp-root > div {
      width: min(92vw, 396px) !important;
      max-width: 92vw !important;
      max-height: 68vh !important;
      overflow-y: auto !important;
      box-sizing: border-box !important;
      border-radius: 18px !important;
      background: rgba(12, 18, 32, 0.78) !important;
      backdrop-filter: blur(22px) saturate(160%) !important;
      -webkit-backdrop-filter: blur(22px) saturate(160%) !important;
      border: 1px solid rgba(255, 255, 255, 0.14) !important;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
    }
    .sim-acc-head {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 11px 14px;
      margin-top: 8px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(30, 41, 59, 0.62);
      color: #f1f5f9;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: pointer;
      box-sizing: border-box;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .sim-acc-head:active {
      background: rgba(56, 189, 248, 0.22);
      border-color: rgba(125, 211, 252, 0.5);
    }
    .sim-acc-body {
      display: none;
      flex-direction: column;
      gap: 8px;
      padding: 8px 2px 4px;
    }
    .sim-acc-body.is-open {
      display: flex;
    }
    .sim-acc-body button {
      width: 100%;
      min-height: 42px;
      padding: 10px 14px !important;
      border-radius: 11px !important;
      border: 1px solid rgba(255, 255, 255, 0.11) !important;
      background: rgba(15, 23, 42, 0.62) !important;
      color: #e2e8f0 !important;
      font-size: 12.5px !important;
      text-align: left;
      white-space: normal;
      line-height: 1.3;
      box-sizing: border-box;
      transition: background 140ms ease, border-color 140ms ease, transform 100ms ease;
    }
    .sim-acc-body button:active {
      transform: scale(0.985);
      background: rgba(56, 189, 248, 0.2) !important;
      border-color: rgba(125, 211, 252, 0.45) !important;
    }
    .sim-float-monitor {
      position: fixed;
      left: 50%;
      bottom: max(12px, env(safe-area-inset-bottom));
      transform: translate(-50%, 0);
      width: min(94vw, 440px);
      height: min(44vh, 320px);
      min-height: 250px;
      display: flex;
      flex-direction: column;
      z-index: 99999;
      padding: 8px 14px 14px;
      border-radius: 22px;
      background: rgba(10, 15, 28, 0.74);
      backdrop-filter: blur(26px) saturate(175%);
      -webkit-backdrop-filter: blur(26px) saturate(175%);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.18);
      color: #f8fafc;
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", system-ui, sans-serif;
      transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
      touch-action: none;
    }
    .sim-grab-zone {
      width: 100%;
      padding: 4px 0 8px;
      display: flex;
      justify-content: center;
      cursor: grab;
      flex-shrink: 0;
    }
    .sim-grab-pill {
      width: 42px;
      height: 4.5px;
      border-radius: 999px;
      background: rgba(226, 232, 240, 0.38);
    }
    .sim-mon-btn {
      padding: 7px 13px;
      border-radius: 10px;
      border: 1px solid rgba(125, 211, 252, 0.35);
      background: rgba(14, 116, 144, 0.42);
      color: #e0f2fe;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .sim-ch-sel {
      flex: 1;
      min-width: 0;
      padding: 7px 10px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(15, 23, 42, 0.72);
      color: #f1f5f9;
      font-size: 12px;
    }
    .sim-graph-wrap {
      flex: 1;
      min-height: 130px;
      position: relative;
      border-radius: 14px;
      overflow: hidden;
      background: rgba(2, 6, 23, 0.56);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
  `;
  document.head.appendChild(st);

  window.__mountSimAccordion = function (wrap, titleText, buttons) {
    wrap.innerHTML = "";
    const head = document.createElement("button");
    head.type = "button";
    head.className = "sim-acc-head";
    head.innerHTML = "<span>" + titleText + "</span><span class=\"sim-acc-arrow\">▸</span>";

    const body = document.createElement("div");
    body.className = "sim-acc-body";
    buttons.forEach(b => body.appendChild(b));

    head.addEventListener("click", () => {
      const willOpen = !body.classList.contains("is-open");
      document.querySelectorAll(".sim-acc-body.is-open").forEach(el => {
        el.classList.remove("is-open");
        const ar = el.previousElementSibling && el.previousElementSibling.querySelector(".sim-acc-arrow");
        if (ar) ar.textContent = "▸";
      });
      if (willOpen) {
        body.classList.add("is-open");
        head.querySelector(".sim-acc-arrow").textContent = "▾";
      }
    });

    wrap.appendChild(head);
    wrap.appendChild(body);
  };

  function flattenChannels(val, prefix, out, depth, seen) {
    if (depth > 3 || val == null || Object.keys(out).length >= 28) return;
    if (typeof val === "number") {
      if (Number.isFinite(val)) out[prefix || "value"] = val;
      return;
    }
    if (ArrayBuffer.isView(val) && val.length > 0) {
      if (Number.isFinite(val[0])) out[(prefix || "buf") + "[0]"] = val[0];
      return;
    }
    if (typeof val === "object" && !Array.isArray(val)) {
      if (seen.has(val)) return;
      seen.add(val);
      for (const k of Object.keys(val).slice(0, 40)) {
        if (/^(dt|dx|dy|dz|nx|ny|nz|n|nu|mu|rho|atol|rtol|tol|seed|maxIter|version)$/i.test(k)) continue;
        flattenChannels(val[k], prefix ? prefix + "." + k : k, out, depth + 1, seen);
      }
    }
  }

  function fmtNum(v) {
    const a = Math.abs(v);
    if (a === 0) return "0";
    if (a >= 1000 || a < 0.01) return v.toExponential(2);
    return v.toFixed(a >= 10 ? 1 : 3);
  }

  window.renderMiniSimPreview = function (_wrap, label, mod) {
    let box = document.querySelector(".sim-float-monitor");
    if (box) {
      if (box._rafId) cancelAnimationFrame(box._rafId);
      if (box._timerId) clearTimeout(box._timerId);
      if (box._outsideHandler) document.removeEventListener("pointerdown", box._outsideHandler, true);
    } else {
      box = document.createElement("div");
      box.className = "sim-float-monitor";
      box.innerHTML =
        "<div class=\"sim-grab-zone\"><div class=\"sim-grab-pill\"></div></div>" +
        "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-shrink:0;\">" +
        "<strong class=\"sim-mon-title\" style=\"font-size:13.5px;font-weight:600;color:#e0f2fe;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;\"></strong>" +
        "<button type=\"button\" class=\"sim-mon-close\" style=\"background:rgba(30,41,59,0.8);color:#e2e8f0;border:1px solid rgba(255,255,255,0.16);border-radius:999px;width:28px;height:28px;font-size:14px;cursor:pointer;flex-shrink:0;\">×</button>" +
        "</div>" +
        "<div style=\"display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-shrink:0;\">" +
        "<button type=\"button\" class=\"sim-toggle-btn sim-mon-btn\">Pause</button>" +
        "<select class=\"sim-ch-sel\"></select>" +
        "</div>" +
        "<div class=\"sim-mini-meta\" style=\"font-size:11px;color:#94a3b8;margin-bottom:6px;flex-shrink:0;font-variant-numeric:tabular-nums;\"></div>" +
        "<div class=\"sim-graph-wrap\"><canvas class=\"sim-graph-cv\" style=\"width:100%;height:100%;display:block;\"></canvas></div>";
      document.body.appendChild(box);
    }

    box.style.opacity = "1";
    box.style.transform = "translate(-50%, 0)";
    box.querySelector(".sim-mon-title").textContent = label;
    const closeBtn = box.querySelector(".sim-mon-close");
    const btn = box.querySelector(".sim-toggle-btn");
    const sel = box.querySelector(".sim-ch-sel");
    const meta = box.querySelector(".sim-mini-meta");
    const graphWrap = box.querySelector(".sim-graph-wrap");
    const cv = box.querySelector(".sim-graph-cv");
    const ctx = cv.getContext("2d");

    let inst = null;
    try {
      const fn = Object.keys(mod || {}).find(k => k.startsWith("create") && typeof mod[k] === "function");
      if (fn && mod[fn].length === 0) inst = mod[fn]();
    } catch (_) {}

    const histories = new Map();
    let activeKey = "";
    let running = true;
    let totalSamples = 0;
    const openedAt = performance.now();
    btn.textContent = "Pause";

    function dismiss() {
      running = false;
      if (box._rafId) cancelAnimationFrame(box._rafId);
      if (box._timerId) clearTimeout(box._timerId);
      if (box._outsideHandler) document.removeEventListener("pointerdown", box._outsideHandler, true);
      box.style.opacity = "0";
      box.style.transform = "translate(-50%, 110%)";
      setTimeout(() => { if (box.parentNode) box.remove(); }, 180);
    }

    closeBtn.onclick = dismiss;

    box._outsideHandler = (ev) => {
      if (performance.now() - openedAt < 220) return;
      if (!box.contains(ev.target)) dismiss();
    };
    document.addEventListener("pointerdown", box._outsideHandler, true);

    let dragStartY = null;
    let dragDelta = 0;
    const grab = box.querySelector(".sim-grab-zone");
    grab.onpointerdown = (e) => {
      dragStartY = e.clientY;
      dragDelta = 0;
      box.style.transition = "none";
      if (grab.setPointerCapture) grab.setPointerCapture(e.pointerId);
    };
    grab.onpointermove = (e) => {
      if (dragStartY === null) return;
      dragDelta = Math.max(0, e.clientY - dragStartY);
      box.style.transform = "translate(-50%, " + dragDelta + "px)";
      box.style.opacity = String(Math.max(0.25, 1 - dragDelta / 220));
    };
    grab.onpointerup = () => {
      if (dragStartY === null) return;
      dragStartY = null;
      box.style.transition = "transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease";
      if (dragDelta > 55) dismiss();
      else {
        box.style.transform = "translate(-50%, 0)";
        box.style.opacity = "1";
      }
    };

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
      totalSamples++;
      for (const k of keys) {
        if (!histories.has(k)) histories.set(k, []);
        const arr = histories.get(k);
        arr.push(flat[k]);
        if (arr.length > 140) arr.shift();
      }
    }

    function draw() {
      const rect = graphWrap.getBoundingClientRect();
      const w = Math.max(220, Math.round(rect.width || 360));
      const h = Math.max(130, Math.round(rect.height || 160));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== w * dpr || cv.height !== h * dpr) {
        cv.width = w * dpr;
        cv.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const padL = 48, padR = 12, padT = 12, padB = 22;
      const pw = Math.max(40, w - padL - padR);
      const ph = Math.max(40, h - padT - padB);

      const arr = histories.get(activeKey) || [];
      let min = 0, max = 1;
      if (arr.length >= 2) {
        min = Infinity; max = -Infinity;
        for (const v of arr) { if (v < min) min = v; if (v > max) max = v; }
        if (max - min < 1e-9) { min -= 0.5; max += 0.5; }
      }
      const span = Math.max(max - min, 1e-9);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.font = "10px -apple-system, system-ui, sans-serif";
      ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let g = 0; g <= 4; g++) {
        const y = padT + (g / 4) * ph;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + pw, y);
        ctx.stroke();
        if (g === 0 || g === 2 || g === 4) {
          const val = max - (g / 4) * span;
          ctx.fillText(fmtNum(val), padL - 6, y);
        }
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let gx = 0; gx <= 4; gx++) {
        const x = padL + (gx / 4) * pw;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + ph);
        ctx.stroke();
        if (gx === 0 || gx === 2 || gx === 4) {
          const sIdx = Math.max(0, totalSamples - arr.length + Math.round((gx / 4) * Math.max(0, arr.length - 1)));
          ctx.fillText("n=" + sIdx, x, padT + ph + 5);
        }
      }

      ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + ph);
      ctx.lineTo(padL + pw, padT + ph);
      ctx.stroke();

      if (arr.length >= 2) {
        const grad = ctx.createLinearGradient(0, padT, 0, padT + ph);
        grad.addColorStop(0, "rgba(56, 189, 248, 0.32)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.0)");

        ctx.beginPath();
        arr.forEach((v, idx) => {
          const x = padL + (idx / (arr.length - 1)) * pw;
          const y = padT + ph - ((v - min) / span) * ph;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.stroke();

        ctx.lineTo(padL + pw, padT + ph);
        ctx.lineTo(padL, padT + ph);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        const lastV = arr[arr.length - 1];
        const lx = padL + pw;
        const ly = padT + ph - ((lastV - min) / span) * ph;
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();

        meta.textContent = activeKey + "  |  now " + fmtNum(lastV) + "  ·  min " + fmtNum(min) + "  ·  max " + fmtNum(max);
      } else {
        meta.textContent = "Ready (" + (Object.keys(mod || {}).slice(0, 3).join(", ") || "module") + ")";
      }
    }

    sel.innerHTML = "";
    sel.onchange = () => { activeKey = sel.value; draw(); };
    btn.onclick = () => {
      running = !running;
      btn.textContent = running ? "Pause" : "Play";
      if (running) box._timerId = setTimeout(tick, 40);
      else if (box._timerId) clearTimeout(box._timerId);
    };

    const tStart = performance.now();
    for (let i = 0; i < 24; i++) {
      sampleOnce();
      if (performance.now() - tStart > 28) break;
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
      const t0 = performance.now();
      sampleOnce();
      const dtMs = performance.now() - t0;
      draw();
      if (dtMs > 14) {
        box._timerId = setTimeout(() => { box._rafId = requestAnimationFrame(tick); }, Math.min(250, Math.round(dtMs * 1.5)));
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
    "diving-reflex-bradycardia-engine.js",
    "ecg-waveform-engine.js",
    "ejection-fraction-engine.js",
    "endothelial-no-shear-engine.js",
    "fetal-shunt-circulation-engine.js",
    "heart-valve-leaflet-adapter.js",
    "hrv-model-engine.js",
    "multi-lead-ecg-engine.js",
    "myocardial-deformation-engine.js",
    "myocardial-stress-adapter.js",
    "neonatal-transition-engine.js",
    "sarcomere-dynamics-engine.js",
    "stochastic-pacemaker-engine.js",
    "stroke-volume-engine.js",
    "whole-heart-ep-engine.js"
  ],
  "brain": [
    "accommodation-response-engine.js",
    "astrocyte-glutamate-cycle-engine.js",
    "basal-ganglia-gating-engine.js",
    "bayesian-neural-network-engine.js",
    "brain-electrodynamics-engine.js",
    "brain-viscoelastic-engine.js",
    "brainwave-fourier-engine.js",
    "cerebellar-internal-model-engine.js",
    "cerebral-3d-ns-engine.js",
    "cerebral-swelling-engine.js",
    "cranial-impact-engine.js",
    "csf-brain-mechanics-engine.js",
    "eeg-frequency-band-engine.js",
    "hmm-bio-signal-engine.js",
    "neuron-action-potential-engine.js",
    "nociceptor-gate-control-engine.js",
    "olfactory-binding-engine.js",
    "postural-sway-pendulum-engine.js",
    "probabilistic-synaptic-engine.js",
    "probabilistic-synaptic-plasticity-engine.js",
    "pupil-light-reflex-engine.js",
    "rem-nrem-ultradian-engine.js",
    "skull-stress-engine.js",
    "spinal-locomotor-cpg-engine.js",
    "synaptic-potential-engine.js",
    "synaptic-vesicle-pool-engine.js",
    "taste-transduction-engine.js",
    "two-process-sleep-engine.js",
    "vestibulospinal-balance-engine.js",
    "visual-acuity-engine.js",
    "whole-brain-network-engine.js"
  ],
  "vascular": [
    "arterial-wall-hyperelastic-adapter.js",
    "blood-glucose-adapter.js",
    "bp-waveform-engine.js",
    "coronary-3d-hemodynamics-engine.js",
    "erythrocyte-lifespan-engine.js",
    "neurovascular-hemodynamic-engine.js",
    "pulse-transit-time-engine.js",
    "random-vascular-network-engine.js",
    "starling-edema-safety-engine.js",
    "stochastic-angiogenesis-engine.js",
    "stochastic-tumour-growth-engine.js",
    "vascular-remodelling-engine.js",
    "vascular-wall-biomechanics-engine.js"
  ],
  "lungs": [
    "alveolar-surface-tension-engine.js",
    "chemoreceptor-ventilatory-engine.js",
    "cough-mechanics-engine.js",
    "hb-dissociation-adapter.js",
    "hering-breuer-reflex-engine.js",
    "lung-tissue-elasticity-engine.js",
    "lung-volume-engine.js",
    "mc-oxygen-diffusion-engine.js",
    "oxygen-diffusion-membrane-engine.js",
    "oxygen-saturation-engine.js",
    "placental-gas-exchange-engine.js",
    "pulmonary-3d-fsi-engine.js",
    "respiratory-rate-oscillation-engine.js",
    "spirometry-curve-engine.js",
    "swallowing-pharyngeal-engine.js",
    "tidal-volume-dynamics-engine.js"
  ],
  "spleen": [
    "antibody-affinity-maturation-engine.js",
    "complement-cascade-engine.js",
    "cytokine-network-feedback-engine.js",
    "macrophage-polarization-engine.js",
    "neutrophil-chemotaxis-gradient-engine.js",
    "stochastic-platelet-activation-engine.js",
    "tcell-clonal-expansion-engine.js"
  ],
  "liver": [],
  "skin": [
    "cutaneous-mechanoreceptor-engine.js",
    "sweat-gland-electrolyte-engine.js",
    "thermoreceptor-trp-engine.js",
    "wound-healing-phases-engine.js"
  ],
  "renal": [
    "anion-gap-electrolyte-engine.js",
    "body-water-compartment-engine.js",
    "calcium-pth-vitd-engine.js",
    "defecation-rectoanal-engine.js",
    "erythropoietin-hypoxia-engine.js",
    "gfr-model-engine.js",
    "henderson-hasselbalch-engine.js",
    "magnesium-renal-handling-engine.js",
    "medullary-urea-recycling-engine.js",
    "micturition-reflex-engine.js",
    "natriuretic-peptide-anp-engine.js",
    "phosphate-fgf23-klotho-engine.js",
    "potassium-transcellular-engine.js",
    "renal-ammoniagenesis-engine.js",
    "renal-clearance-engine.js",
    "vasopressin-osmostat-engine.js"
  ],
  "eye": [
    "aqueous-humor-outflow-engine.js",
    "color-opponent-vision-engine.js",
    "corneal-biomechanics-engine.js",
    "retinal-phototransduction-engine.js",
    "saccade-oculomotor-engine.js",
    "tear-film-breakup-engine.js",
    "vestibulo-ocular-reflex-engine.js"
  ],
  "ear": [
    "auditory-frequency-engine.js",
    "cochlear-mapping-engine.js",
    "eustachian-pressure-engine.js",
    "ligament-nonlinear-engine.js",
    "middle-ear-ossicle-engine.js",
    "nonlinear-param-opt-engine.js",
    "otolith-linear-accel-engine.js"
  ],
  "bone": [
    "bone-calcium-exchange-engine.js",
    "cartilage-hyperelastic-engine.js",
    "cyclic-bone-remodelling-adapter.js",
    "fe-bone-stress-engine.js",
    "femur-3d-loading-engine.js",
    "hip-joint-engine.js",
    "ivd-viscoelastic-engine.js",
    "joint-contact-engine.js",
    "knee-joint-engine.js",
    "osteocyte-fluid-shear-engine.js",
    "scar-collagen-alignment-engine.js",
    "shoulder-kinematics-engine.js",
    "tmj-mechanics-engine.js",
    "vertebral-column-engine.js"
  ],
  "muscle": [
    "golgi-tendon-reflex-engine.js",
    "human-gait-inverse-dynamics-engine.js",
    "muscle-fibre-deformation-engine.js",
    "muscle-tendon-interaction-engine.js",
    "reciprocal-inhibition-engine.js",
    "skeletal-muscle-force-adapter.js",
    "stretch-reflex-loop-engine.js",
    "tendon-viscoelastic-engine.js",
    "vascular-smooth-muscle-tone-engine.js",
    "whole-body-musculoskeletal-engine.js"
  ],
  "digestive": [
    "bile-acid-enterohepatic-engine.js",
    "bilirubin-conjugation-engine.js",
    "cholesterol-lipoprotein-engine.js",
    "colonic-water-electrolyte-engine.js",
    "competitive-inhibition-engine.js",
    "drug-elimination-engine.js",
    "enzyme-kinetics-adapter.js",
    "gastric-acid-parietal-engine.js",
    "gastric-emptying-engine.js",
    "glucose-absorption-engine.js",
    "gut-microbiome-fermentation-engine.js",
    "hepatic-urea-cycle-engine.js",
    "incretin-glp1-gip-engine.js",
    "insulin-response-engine.js",
    "intestinal-peristalsis-engine.js",
    "iron-hepcidin-homeostasis-engine.js",
    "ketogenesis-fasting-engine.js",
    "lipid-micelle-absorption-engine.js",
    "michaelis-menten-engine.js",
    "noncompetitive-inhibition-engine.js",
    "pancreatic-bicarbonate-engine.js",
    "pd-response-engine.js",
    "pk-compartment-engine.js",
    "probabilistic-drug-dist-engine.js",
    "protein-brush-border-engine.js",
    "salivary-secretion-engine.js",
    "satiety-leptin-ghrelin-engine.js"
  ],
  "endocrine": [
    "adiponectin-resistin-engine.js",
    "catecholamine-synthesis-engine.js",
    "core-temp-circadian-engine.js",
    "cortisol-awakening-response-engine.js",
    "gh-igf1-pulsatile-engine.js",
    "hpg-male-testosterone-engine.js",
    "hpg-menstrual-cycle-engine.js",
    "hpt-thyroid-axis-engine.js",
    "lactation-milk-synthesis-engine.js",
    "melatonin-phase-response-engine.js",
    "oxytocin-positive-feedback-engine.js",
    "parathyroid-ultradian-engine.js",
    "prolactin-dopamine-engine.js",
    "stochastic-hormonal-secretion-engine.js",
    "vitamin-d-cutaneous-engine.js"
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
    "apoptosis-caspase-switch-engine.js",
    "autophagy-mtor-ampk-engine.js",
    "cell-cycle-cdk-oscillator-engine.js",
    "cell-volume-pump-leak-engine.js",
    "gap-junction-coupling-engine.js",
    "markov-cell-state-engine.js",
    "mc-radiation-tissue-engine.js",
    "membrane-na-k-pump-engine.js",
    "mitochondrial-oxphos-engine.js",
    "probabilistic-cell-division-engine.js"
  ]
};
  window.PATCH17_BY_ORGAN = Object.assign(window.PATCH17_BY_ORGAN || {}, PATCH17_BY_ORGAN);

  function is5DActive() {
    try {
      if (window.AtlasModes) {
        if (typeof window.AtlasModes.getMode === "function" && window.AtlasModes.getMode() === "5D") return true;
        if (typeof window.AtlasModes.current === "function" && window.AtlasModes.current() === "5D") return true;
        if (window.AtlasModes.mode === "5D") return true;
      }
    } catch (_) {}
    const body = ((document.body.dataset.mode || "") + " " + (document.body.className || "")).toUpperCase();
    if (body.includes("5D")) return true;
    const act = document.querySelector(".is-active[data-mode], [aria-pressed=\"true\"][data-mode]");
    if (act && (act.getAttribute("data-mode") || "").toUpperCase().includes("5D")) return true;
    return /\b5D\b/i.test(document.body.innerText.slice(0, 800));
  }

  function __readActiveOrganTitle() {
  const __fb = (() => {
    const parts = [];
    try { parts.push(decodeURIComponent(location.pathname + " " + location.search + " " + location.hash)); } catch {}
    document.querySelectorAll('[class*="bread"],[id*="bread"],h1,h2,h3,.ofp-slot,[class*="organ"],[class*="panel"],[class*="card"],[class*="label"],[class*="callout"]').forEach((el) => {
      if (el && el.offsetParent !== null) {
        const s = (el.textContent || "").trim();
        if (s && s.length < 240) parts.push(s);
      }
    });
    const hay = parts.join(" | ").toLowerCase();
    const rules = [
      ["brain", /brain|cerebr|cortex|neuro|hippocamp|thalam|cerebell|brainstem|synap/],
      ["heart", /heart|cardiac|cardiovascular|vascular|coronary|aorta|vena cava|pulmonary artery|pv graph|12-lead ecg|sinus rhythm|ventricle|atrium/],
      ["lungs", /lung|lungs|pulmonary|respir|alveol|bronch|trachea|diaphragm/],
      ["kidney", /kidney|kidneys|renal|nephron|glomerul|ureter|bladder|urinary/],
      ["liver", /liver|hepatic|gallbladder|bile|pancreas|metabolic|endocrine/],
      ["digestive", /stomach|intestin|colon|gut|digest|esophag/],
      ["muscle", /muscle|muscular|bicep|tricep|quad|sarcomer|fascicle/],
      ["bone", /bone|bones|skelet|femur|tibia|spine|vertebra|joint|knee|cartilage|ligament|tendon/],
      ["eye", /eye|eyes|retina|cornea|optic|lens|vision/],
      ["ear", /ear|ears|cochlea|vestibul|auditory|tympan/],
      ["skin", /skin|derm|epiderm|integument/]
    ];
    for (const [k, re] of rules) {
      if (re.test(hay)) return k;
    }
    return "whole_body";
  })();
    const els = document.querySelectorAll("div, span, h1, h2, h3, strong");
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!el.offsetParent) continue;
      const txt = (el.textContent || "").trim();
      if (txt.length > 3 && txt.length < 90 && /^BODY\s*\//i.test(txt)) {
        return txt;
      }
    }
    const t = document.querySelector(".is-visible .ofp-title") || document.querySelector(".ofp-title");
    return t ? (t.textContent || "").trim() : "";
  }

  function detectOrganKey(title) {
    const t = String(title || __readActiveOrganTitle() || "").toLowerCase();
    if (/brain|cerebr|cortex|neuro|falx|hippocamp|cerebell|thalamic|skull|crani/.test(t)) return "brain";
    if (/spleen|splenic/.test(t)) return "spleen";
    if (/liver|hepat/.test(t)) return "liver";
    if (/heart|cardiac|ventric|atri|coronary|valve|myocard/.test(t)) return "heart";
    if (/lung|pulmon|trache|bronch|alveol|respir|costal/.test(t)) return "lungs";
    if (/kidney|renal|nephron|glomerul/.test(t)) return "renal";
    if (/eye|retina|optic|pupil|lens|cornea/.test(t)) return "eye";
    if (/ear|cochlea|vestib|auditory|tympan/.test(t)) return "ear";
    if (/skin|derm|epiderm/.test(t)) return "skin";
    if (/aort|arter|vein|vascular|blood|lymph/.test(t)) return "vascular";
    if (/stomach|gastric|intestin|gut|colon|pancrea|gall/.test(t)) return "digestive";
    if (/thyroid|adrenal|pituitar|endocrine|hormon|ovary|testis/.test(t)) return "endocrine";
    if (/muscle|tendon|bicep|tricep|quad|gait|deltoid/.test(t)) return "muscle";
    if (/femur|tibia|fibula|humerus|spine|vertebr|disc|joint|knee|hip|shoulder|jaw|tmj|cartilage|bone|marrow/.test(t)) return "bone";
    return "general";
  }

  function pretty(file) {
    return file.replace(/\.js$/, "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  }

  window.loadPatch17Engine = function (file) {
    const f = String(file || "").replace(/^(\.\/|\/|public\/)+/, "").replace(/^js\/models\//, "");
    return f.startsWith("patch15/") ? import("./" + f) : import("../models/" + f);
  };

  function inject() {
    if (!is5DActive()) { document.querySelectorAll(".p17-engine-list").forEach(el => el.remove()); return; }
    const slot = document.querySelector(".is-visible .ofp-slot") || document.querySelector(".ofp-slot");
    if (!slot) return;
    const titleEl = document.querySelector("h1, h2, .part-title, .is-visible .ofp-title, .ofp-title");
    const organKey = detectOrganKey(__readActiveOrganTitle() || (() => {
    const parts = [];
    try { parts.push(decodeURIComponent(location.pathname + " " + location.search + " " + location.hash)); } catch {}
    document.querySelectorAll('[class*="bread"],[id*="bread"],h1,h2,h3,.ofp-slot,[class*="organ"],[class*="panel"],[class*="card"],[class*="label"],[class*="callout"]').forEach((el) => {
      if (el && el.offsetParent !== null) {
        const s = (el.textContent || "").trim();
        if (s && s.length < 240) parts.push(s);
      }
    });
    const hay = parts.join(" | ").toLowerCase();
    const rules = [
      ["brain", /brain|cerebr|cortex|neuro|hippocamp|thalam|cerebell|brainstem|synap/],
      ["heart", /heart|cardiac|cardiovascular|vascular|coronary|aorta|vena cava|pulmonary artery|pv graph|12-lead ecg|sinus rhythm|ventricle|atrium/],
      ["lungs", /lung|lungs|pulmonary|respir|alveol|bronch|trachea|diaphragm/],
      ["kidney", /kidney|kidneys|renal|nephron|glomerul|ureter|bladder|urinary/],
      ["liver", /liver|hepatic|gallbladder|bile|pancreas|metabolic|endocrine/],
      ["digestive", /stomach|intestin|colon|gut|digest|esophag/],
      ["muscle", /muscle|muscular|bicep|tricep|quad|sarcomer|fascicle/],
      ["bone", /bone|bones|skelet|femur|tibia|spine|vertebra|joint|knee|cartilage|ligament|tendon/],
      ["eye", /eye|eyes|retina|cornea|optic|lens|vision/],
      ["ear", /ear|ears|cochlea|vestibul|auditory|tympan/],
      ["skin", /skin|derm|epiderm|integument/]
    ];
    for (const [k, re] of rules) {
      if (re.test(hay)) return k;
    }
    return "whole_body";
  })());
    const __store = PATCH17_BY_ORGAN; const list = (__store[organKey] && __store[organKey].length) ? __store[organKey] : (Object.entries(__store).find(([k, v]) => Array.isArray(v) && v.length && (k.toLowerCase().includes(String(organKey).toLowerCase()) || String(organKey).toLowerCase().includes(k.toLowerCase())))?.[1] || __store.whole_body || []);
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

    list.forEach((entry) => {
      const __lab = (entry && typeof entry === 'object') ? (entry.label || entry.title || '') : ''; const file = (typeof entry === 'string' ? entry : String((entry && (entry.file || entry.path)) || '')).replace(/^(\.\/|\/|public\/)+/, '').replace(/^js\/models\//, '');
      if (!file) return;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = __lab || pretty(file);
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
    if (window.__mountSimAccordion) {
      const btns = Array.from(wrap.querySelectorAll("button"));
      window.__mountSimAccordion(wrap, "Patch 17 5D models (" + btns.length + ")", btns);
    }
    slot.appendChild(wrap);
  }

  const mo = new MutationObserver(inject);
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "data-mode"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
  else inject();
})();

/* === PATCH19 AUTO-APPEND (multiphysics + nonlinear-pde + bayesian-mech-sysbio) === */
(() => {
  const P19_ADD = {
  "heart": [
    "public/js/models/active-strain-cardiac-engine.js",
    "public/js/models/active-stress-myocardial-engine.js",
    "public/js/models/bayesian-cardiac-calibration-engine.js",
    "public/js/models/bidomain-cardiac-pde-engine.js",
    "public/js/models/bp-nonlinear-control-adapter.js",
    "public/js/models/cardiac-bifurcation-engine.js",
    "public/js/models/cardiac-coupled-oscillator-engine.js",
    "public/js/models/cardiac-residual-stress-engine.js",
    "public/js/models/coagulation-flow-coupled-engine.js",
    "public/js/models/em-hemodynamic-heart-engine.js",
    "public/js/models/free-surface-biofluid-engine.js",
    "public/js/models/fsep-coupled-heart-engine.js",
    "public/js/models/nonlinear-cardiac-dynamical-engine.js",
    "public/js/models/nonlinear-ns-blood-engine.js",
    "public/js/models/vascular-lymphatic-coupled-engine.js"
  ],
  "whole_body": [
    "public/js/models/adaptive-spacetime-fe-engine.js",
    "public/js/models/anisotropic-diffusion-tensor-engine.js",
    "public/js/models/arterial-remodelling-adapter.js",
    "public/js/models/bayesian-model-selection-engine.js",
    "public/js/models/cell-signalling-reaction-engine.js",
    "public/js/models/cell-tissue-organ-multiscale-engine.js",
    "public/js/models/coupled-organ-uq-adapter.js",
    "public/js/models/coupled-rd-3d-engine.js",
    "public/js/models/delay-physio-instability-engine.js",
    "public/js/models/fractional-diffusion-tissue-engine.js",
    "public/js/models/global-sensitivity-adapter.js",
    "public/js/models/gp-surrogate-model-engine.js",
    "public/js/models/high-order-dg-physio-engine.js",
    "public/js/models/hmc-parameter-estimation-engine.js",
    "public/js/models/hyperbolic-conservation-adapter.js",
    "public/js/models/intracellular-ca-adapter.js",
    "public/js/models/maxwell-bioelectric-engine.js",
    "public/js/models/mcmc-physio-inference-engine.js",
    "public/js/models/molecular-cellular-organ-engine.js",
    "public/js/models/moving-boundary-growth-engine.js",
    "public/js/models/multi-compartment-pk-adapter.js",
    "public/js/models/nonlinear-adr-engine.js",
    "public/js/models/nonlinear-elasticity-pde-engine.js",
    "public/js/models/nonlinear-grn-adapter.js",
    "public/js/models/pce-surrogate-adapter.js",
    "public/js/models/period-doubling-physio-engine.js",
    "public/js/models/posterior-predictive-physio-engine.js",
    "public/js/models/probabilistic-tissue-prop-engine.js",
    "public/js/models/rare-event-probability-engine.js",
    "public/js/models/rd-pattern-formation-engine.js",
    "public/js/models/sde-physiology-engine.js",
    "public/js/models/smc-physio-tracking-engine.js",
    "public/js/models/sobol-index-adapter.js",
    "public/js/models/spatiotemporal-chaos-engine.js",
    "public/js/models/stochastic-ppi-network-engine.js",
    "public/js/models/strange-attractor-recon-engine.js",
    "public/js/models/turing-pattern-adapter.js",
    "public/js/models/whole-body-multiphysics-adapter.js"
  ],
  "bone": [
    "public/js/models/aniso-hyperelastic-tissue-engine.js",
    "public/js/models/biphasic-cartilage-adapter.js",
    "public/js/models/bone-gr-adapter.js",
    "public/js/models/bone-muscle-joint-coupled-engine.js",
    "public/js/models/computational-mechanobiology-engine.js",
    "public/js/models/fluid-saturated-tissue-engine.js",
    "public/js/models/ligament-damage-mechanics-engine.js",
    "public/js/models/multi-joint-contact-engine.js",
    "public/js/models/nonlinear-porous-tissue-engine.js",
    "public/js/models/poroviscoelastic-cartilage-engine.js",
    "public/js/models/tendon-damage-accumulation-engine.js",
    "public/js/models/tissue-deform-oxygen-engine.js"
  ],
  "brain": [
    "public/js/models/bayesian-brain-network-engine.js",
    "public/js/models/brain-blood-csf-engine.js",
    "public/js/models/brain-sync-adapter.js",
    "public/js/models/chaotic-neural-network-engine.js",
    "public/js/models/electrical-chemical-synaptic-engine.js",
    "public/js/models/fractional-neural-engine.js",
    "public/js/models/hopf-neural-oscillator-engine.js",
    "public/js/models/lyapunov-neural-engine.js",
    "public/js/models/neurovascular-metabolic-engine.js",
    "public/js/models/spectral-element-ep-engine.js",
    "public/js/models/visco-hyperelastic-brain-engine.js"
  ],
  "liver": [
    "public/js/models/constraint-based-mfa-engine.js",
    "public/js/models/dynamic-fba-engine.js",
    "public/js/models/genome-scale-metabolic-engine.js",
    "public/js/models/metabolic-endocrine-opt-adapter.js",
    "public/js/models/whole-cell-metabolic-engine.js"
  ],
  "muscle": [
    "public/js/models/muscle-fascicle-multiscale-engine.js"
  ],
  "lungs": [
    "public/js/models/pulmonary-fluid-gas-tissue-engine.js"
  ],
  "kidney": [
    "public/js/models/renal-filtration-electrochem-engine.js"
  ]
};
  const target = (typeof PATCH17_BY_ORGAN !== "undefined" && PATCH17_BY_ORGAN) || (window.PATCH17_BY_ORGAN = window.PATCH17_BY_ORGAN || {});
  const seen = new Set(Object.values(target).flat().map((x) => String(typeof x === "string" ? x : (x?.path || x?.file || x?.src || "")).split("/").pop().toLowerCase()));
  for (const [organ, files] of Object.entries(P19_ADD)) {
    if (!Array.isArray(target[organ])) target[organ] = [];
    for (const f of files) {
      const key = f.split("/").pop().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        const rel = f.replace(/^public\//, "./");
        const base = rel.split("/").pop();
        const niceTitle = base.replace(/\.m?js$/i, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        target[organ].push({ id: base.replace(/\.m?js$/i, ""), title: niceTitle, label: niceTitle, file: rel, path: rel });
      }
    }
  }
})();

/* === __UNIVERSAL_ECG_SHEET_AND_FN_FIX__ === */
(() => {
  const STYLE_ID = 'ecg-style-universal-sheet-css';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .uni-ecg-sheet {
        position: fixed !important;
        left: 12px !important;
        right: 12px !important;
        top: 64px !important;
        max-height: calc(100vh - 88px) !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        z-index: 2147483000 !important;
        background: rgba(8, 13, 20, 0.96) !important;
        backdrop-filter: blur(12px) !important;
        -webkit-backdrop-filter: blur(12px) !important;
        border: 1px solid rgba(148, 163, 184, 0.28) !important;
        border-radius: 14px !important;
        padding: 12px 14px 16px !important;
        color: #e2e8f0 !important;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.72) !important;
        box-sizing: border-box !important;
      }
      .uni-ecg-head {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        padding-bottom: 10px !important;
        margin-bottom: 10px !important;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2) !important;
        font: 600 14px/1.2 system-ui, -apple-system, sans-serif !important;
        color: #f8fafc !important;
      }
      .uni-ecg-close {
        background: rgba(15, 23, 42, 0.9) !important;
        color: #f8fafc !important;
        border: 1px solid rgba(148, 163, 184, 0.38) !important;
        border-radius: 8px !important;
        padding: 6px 12px !important;
        font: 600 12px/1 system-ui, -apple-system, sans-serif !important;
        cursor: pointer !important;
      }
      .uni-fn-item {
        border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 10px;
        padding: 8px 10px;
        margin-bottom: 8px;
        background: rgba(15, 23, 42, 0.65);
        font: 500 12.5px/1.35 ui-monospace, SFMono-Regular, monospace;
        word-break: break-word;
      }
      .uni-fn-item button {
        margin-top: 6px;
        background: #0ea5e9;
        color: #082f49;
        border: 0;
        border-radius: 6px;
        padding: 5px 10px;
        font: 700 11.5px/1 system-ui, sans-serif;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function detectOrgan() {
    const parts = [];
    try { parts.push(decodeURIComponent(location.pathname + ' ' + location.search + ' ' + location.hash)); } catch {}
    document.querySelectorAll('h1,h2,h3,span,div,[class*="bread"],[id*="bread"],[class*="callout"],[class*="label"],button').forEach((el) => {
      if (el && el.offsetParent !== null) {
        const t = (el.textContent || '').trim();
        if (t && t.length < 120) parts.push(t);
      }
    });
    const hay = parts.join(' | ').toLowerCase();
    const rules = [
      ['spleen', /\bspleen\b|splen/],
      ['brain', /\bbrain\b|cerebr|cortex|hippocamp|thalam|cerebell|brainstem|synap/],
      ['heart', /\bheart\b|cardiac|vena cava|pulmonary artery|pv graph|12-lead ecg|sinus rhythm|atrial fibrillation|left atrium/],
      ['lungs', /\blungs?\b|pulmonary|alveol|bronch|trachea|respir/],
      ['kidney', /\bkidneys?\b|renal|nephron|glomerul|ureter|bladder/],
      ['liver', /\bliver\b|hepatic|gallbladder|bile|pancreas/],
      ['digestive', /stomach|intestin|colon|digest|esophag/],
      ['muscle', /\bmuscles?\b|sarcomer|fascicle|bicep|tricep/],
      ['bone', /\bbones?\b|skelet|femur|tibia|spine|vertebra|joint|knee|cartilage|ligament|tendon/],
      ['eye', /\beyes?\b|retina|cornea|optic/],
      ['ear', /\bears?\b|cochlea|vestibul|auditory/],
      ['skin', /\bskin\b|derm|epiderm/]
    ];
    let crumb = '';
    /* organ viewer iframes (kidney, brain, gallbladder, gut wall, femur) keep their breadcrumb in their own document */
    {
      document.querySelectorAll('iframe').forEach((fr) => {
        if (crumb || !fr.getClientRects().length) return;
        try {
          const m = /[?&]m=([a-z0-9_-]+)/i.exec(fr.getAttribute('src') || '');
          const own = (fr.contentDocument && fr.contentDocument.body ? fr.contentDocument.body.innerText : '').match(/BODY\s*\/[^\n]{0,120}/i);
          crumb = ((own && own[0]) || '') + ' ' + (m ? ({ kidney: 'kidney', brain: 'brain', gallbladder: 'liver gallbladder', gutwall: 'stomach intestin', femur: 'femur bone' }[m[1].toLowerCase()] || m[1]) : '');
          crumb = crumb.trim().toLowerCase();
        } catch (_) {}
      });
    }
    /* the breadcrumb ("BODY / KIDNEY / ...") names the open organ; read it first so words elsewhere on the page (menus, other panels) cannot win */
    
    if (!crumb) document.querySelectorAll('div,span,nav,header').forEach((el) => {
      if (crumb || !el.offsetParent || el.children.length) return;
      const t = (el.textContent || '').trim();
      if (/^body\s*\//i.test(t) && t.length < 160) crumb = t.toLowerCase();
    });
    if (crumb) {
      for (const [k, re] of rules) {
        if (re.test(crumb)) return k;
      }
    }
    for (const [k, re] of rules) {
      if (re.test(hay)) return k;
    }
    return 'whole_body';
  }

  function collectModelsForOrgan(organ) {
    const stores = [
      typeof PATCH16_BY_ORGAN !== 'undefined' ? PATCH16_BY_ORGAN : window.PATCH16_BY_ORGAN,
      typeof PATCH17_BY_ORGAN !== 'undefined' ? PATCH17_BY_ORGAN : window.PATCH17_BY_ORGAN
    ].filter(Boolean);
    const seen = new Set();
    const out = [];
    for (const st of stores) {
      const exact = Array.isArray(st[organ]) ? st[organ] : [];
      const KEY_GROUPS = {
        brain: ['brain', 'neural', 'neuro', 'cortex', 'cns'],
        heart: ['heart', 'cardiac', 'vascular', 'cardiovascular', 'circulatory'],
        lungs: ['lung', 'lungs', 'respiratory', 'pulmonary', 'airway'],
        kidney: ['kidney', 'kidneys', 'renal', 'urinary', 'nephron'],
        liver: ['liver', 'hepatic', 'endocrine', 'metabolic', 'spleen'],
        digestive: ['digestive', 'gi', 'gut', 'stomach', 'intestine'],
        muscle: ['muscle', 'muscular', 'motor'],
        bone: ['bone', 'bones', 'skeletal', 'joint', 'knee', 'spine', 'cartilage'],
        eye: ['eye', 'eyes', 'vision', 'optic'],
        ear: ['ear', 'ears', 'auditory', 'cochlea'],
        skin: ['skin', 'integument', 'dermal']
      };
      const wanted = KEY_GROUPS[organ] || [organ];
      const fuzzy = Object.entries(st)
        .filter(([k, v]) => {
          if (!Array.isArray(v)) return false;
          const kl = k.toLowerCase();
          return kl !== organ && wanted.some((w) => kl === w);
        })
        .flatMap(([, v]) => v);
      const fallback = exact.length || fuzzy.length ? [] : (Array.isArray(st.whole_body) ? st.whole_body : []);
      for (const entry of [...exact, ...fuzzy, ...fallback]) {
        const raw = typeof entry === 'string' ? entry : (entry?.path || entry?.file || entry?.src || entry?.id || '');
        const norm = String(raw).trim();
        if (!norm) continue;
        const key = norm.split('/').pop().toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(norm);
      }
    }
    return out;
  }

  function closeSheet(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  function openUniversalFnSheet() {
    const id = 'uni-fn-models-sheet';
    closeSheet(id);
    const organ = detectOrgan();
    const models = collectModelsForOrgan(organ);

    const sheet = document.createElement('div');
    sheet.id = id;
    sheet.className = 'uni-ecg-sheet';

    const head = document.createElement('div');
    head.className = 'uni-ecg-head';
    const title = document.createElement('span');
    title.textContent = 'Function models · ' + organ.replace(/_/g, ' ') + ' (' + models.length + ')';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'uni-ecg-close';
    closeBtn.textContent = 'Close';
    closeBtn.onclick = () => closeSheet(id);
    head.append(title, closeBtn);
    sheet.appendChild(head);

    const status = document.createElement('div');
    status.style.cssText = 'font:12px/1.4 ui-monospace,monospace;color:#93c5fd;margin-bottom:10px;white-space:pre-wrap;';
    status.textContent = 'Select a model to run a finite educational step.';
    sheet.appendChild(status);

    for (const file of models) {
      const row = document.createElement('div');
      row.className = 'uni-fn-item';
      const label = file.split('/').pop().replace(/\.m?js$/i, '').replace(/[-_]+/g, ' ');
      const nm = document.createElement('div');
      nm.textContent = label;
      const runBtn = document.createElement('button');
      runBtn.type = 'button';
      runBtn.textContent = 'Run sample step';
      runBtn.onclick = async () => {
        const showModal = (bodyText) => {
          const prev = document.getElementById('uni-fn-output-modal');
          if (prev) prev.remove();
          const backdrop = document.createElement('div');
          backdrop.id = 'uni-fn-output-modal';
          backdrop.style.cssText = 'position:fixed;inset:0;z-index:2147483500;background:rgba(2,6,23,0.68);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';
          const box = document.createElement('div');
          box.style.cssText = 'width:100%;max-width:460px;max-height:72vh;overflow-y:auto;background:rgba(8,13,20,0.98);border:1px solid rgba(56,189,248,0.45);border-radius:14px;padding:14px 16px;color:#e2e8f0;box-shadow:0 20px 56px rgba(0,0,0,0.82);box-sizing:border-box;';
          const hd = document.createElement('div');
          hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid rgba(148,163,184,0.22);font:600 13.5px/1.25 system-ui,-apple-system,sans-serif;color:#f8fafc;';
          const ttl = document.createElement('span');
          ttl.textContent = label;
          const xBtn = document.createElement('button');
          xBtn.type = 'button';
          xBtn.textContent = 'Close ×';
          xBtn.style.cssText = 'background:rgba(15,23,42,0.95);color:#f8fafc;border:1px solid rgba(148,163,184,0.4);border-radius:8px;padding:6px 11px;font:600 12px/1 system-ui,sans-serif;cursor:pointer;flex-shrink:0;';
          xBtn.onclick = () => backdrop.remove();
          hd.append(ttl, xBtn);
          const pre = document.createElement('pre');
          pre.style.cssText = 'margin:0;white-space:pre-wrap;word-break:break-word;font:12px/1.45 ui-monospace,SFMono-Regular,monospace;color:#93c5fd;';
          pre.textContent = bodyText;
          box.append(hd, pre);
          backdrop.appendChild(box);
          backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) backdrop.remove();
          });
          document.body.appendChild(backdrop);
        };
        showModal('Running ' + label + ' ...');
        try {
          const cleanRel = file.replace(/^(\.\/|\/|public\/)+/, '');
          const base = cleanRel.split('/').pop();
          const url = file.startsWith('http')
            ? file
            /* relative to this script (js/function/), so it also works under the GitHub Pages sub-path */
            : (cleanRel.startsWith('js/') ? '../' + cleanRel.slice(3) : (cleanRel.startsWith('patch15/') ? './' + cleanRel : '../models/' + base));
          const mod = await import(url);
          const out = await window.__execModelSample(base, mod);
          const formatted = (JSON.stringify(out, (_, v) => (typeof v === 'number' ? Number(v.toPrecision(6)) : (typeof v === 'function' ? undefined : v)), 2) || String(out)).slice(0, 1400);
          status.textContent = label + ' => ready';
          showModal(formatted);
        } catch (err) {
          showModal('Error (' + label + '): ' + (err && err.message ? err.message : String(err)));
        }
      };
      row.append(nm, runBtn);
      sheet.appendChild(row);
    }

    document.querySelectorAll('.sim-float-monitor, #p15-drawer').forEach((el) => { el.style.display = 'none'; });
    document.body.appendChild(sheet);
  }

  // Promote any opened secondary output/conditions panel (across ALL organs) above the main window like 12-lead ECG
  function promoteSubPanels() {
    document.querySelectorAll('div, section').forEach((el) => {
      if (el.id === 'uni-fn-models-sheet' || el.classList.contains('uni-ecg-sheet')) return;
      if (!el.offsetParent) return;
      const txt = (el.textContent || '');
      if (
        (txt.includes('Torso model') && txt.includes('Left atrium pressure')) ||
        (el.matches('[data-lab-open="true"], .lab-sheet, .conditions-sheet'))
      ) {
        if (el.parentElement !== document.body) {
          document.body.appendChild(el);
        }
        el.classList.add('uni-ecg-sheet');
        if (!el.querySelector('.uni-ecg-head')) {
          const hd = document.createElement('div');
          hd.className = 'uni-ecg-head';
          const sp = document.createElement('span');
          sp.textContent = 'Conditions & model output';
          const cb = document.createElement('button');
          cb.type = 'button';
          cb.className = 'uni-ecg-close';
          cb.textContent = 'Close';
          cb.onclick = () => { el.style.display = 'none'; };
          hd.append(sp, cb);
          el.prepend(hd);
        }
      }
    });
  }

  // Capture-phase click handler so "Function models" works in EVERY organ (not just brain)
  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('button, [role="button"]') : null;
    if (!btn) return;
    const label = (btn.textContent || '').trim().toLowerCase();
    if (label.startsWith('function models')) {
      ev.preventDefault();
      ev.stopPropagation();
      openUniversalFnSheet();
      return;
    }
    setTimeout(promoteSubPanels, 40);
  }, true);
})();


/* === __EXACT_360_MODEL_RUNNER__ === */
window.__execModelSample = async function __execModelSample(base, mod) {
  const sig = Array.from({ length: 64 }, (_, i) => Math.sin(2 * Math.PI * 3 * i / 64) + 0.35 * Math.cos(2 * Math.PI * 7 * i / 64));
  const spd2 = [[4, 1], [1, 3]];
  const rhs2 = [1, 2];
  const quad = (x) => (x[0] - 0.5) * (x[0] - 0.5) + 2 * (x[1] + 0.25) * (x[1] + 0.25);
  const rng = typeof mod.mulberry32 === 'function' ? mod.mulberry32(42) : (() => {
    let s = 42;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  })();

  const SPECIAL = {
    'conjugate-gradient-engine.js': () => mod.createPCG(spd2, rhs2),
    'bayesian-physio-estimation-engine.js': () => mod.lag1(sig),
    'brainwave-fourier-engine.js': () => mod.bandPower(sig, 64, 1, 12),
    'eigen-analysis-engine.js': () => mod.jacobiEigen(spd2),
    'error-propagation-engine.js': () => mod.gauss(rng),
    'levenberg-marquardt-engine.js': () => mod.lmFit((x, p) => p[0] * Math.exp(-p[1] * x), [0, 1, 2, 3], [2, 1.2, 0.7, 0.4], [1.8, 0.4]),
    'nonlinear-param-opt-engine.js': () => mod.projectedGradient(quad, [1.2, -0.8], [-2, -2], [2, 2], 0.1, 25),
    'sensitivity-analysis-engine.js': () => mod.localSensitivity((p) => p[0] * 2 + p[1] * p[1], [1, 2]),
    'sparse-matrix-engine.js': () => mod.toCSR(spd2),
    'svd-model-engine.js': () => mod.svd(spd2),
    'uncertainty-quantification-engine.js': () => mod.lhs(8, [[0, 1], [10, 20]], rng),
    'wavelet-signal-engine.js': () => mod.haarLevel(sig),
    'newtonian-viscosity-engine.js': () => mod.carreauYasuda(100),
    'michaelis-menten-engine.js': () => mod.fitMichaelisMenten(mod.syntheticData()),
    'morris-lecar-engine.js': () => mod.fICurve(Object.keys(mod.ML_PRESETS)[0], [60, 90, 120]),
    'numerical-pde-hub-engine.js': () => mod.summary(mod.runBenchmark())
  };
  if (SPECIAL[base]) return SPECIAL[base]();

  function argForName(name) {
    const n = name.toLowerCase();
    if (/rng|rand/.test(n)) return rng;
    if (/fn|func|^f$/.test(n)) return quad;
    if (/dims|bounds|ranges/.test(n)) return [[0, 1], [0, 1]];
    if (/arr|vec|vals|data|sig|samples|^x$|^y$/.test(n)) return [1, 2, 3, 4];
    if (/mat|^a$/.test(n)) return spd2;
    if (/edv/.test(n)) return 120;
    if (/esv/.test(n)) return 50;
    if (/gamma|tension|sigma|surf/.test(n)) return 0.025;
    if (/radius|^r$/.test(n)) return 0.0001;
    if (/freq|^f0$/.test(n)) return 1000;
    if (/dist|^d$|length|^l$|thick|^h$/.test(n)) return 0.01;
    if (/diff|^D$/.test(name)) return 1e-9;
    if (/conc|c1|dc/.test(n)) return 1;
    if (/c2/.test(n)) return 0.2;
    if (/alpha/.test(n)) return 0.7;
    if (/visc|mu|eta/.test(n)) return 0.0035;
    if (/shear|rate|vel|^v$|^u$/.test(n)) return 10;
    if (/press|p1|pc|pi/.test(n)) return 25;
    if (/p2|po|pif/.test(n)) return 15;
    if (/kf|perm|lp/.test(n)) return 0.01;
    if (/wall|mod|^e$/.test(n)) return 1e5;
    if (/dt|step/.test(n)) return 0.01;
    if (/^n$|steps|count/.test(n)) return 8;
    return 1.5;
  }

  function callWithInferredArgs(fn) {
    const m = Function.prototype.toString.call(fn).match(/\(([^)]*)\)/);
    if (!m || !m[1].trim()) return fn();
    const rawParams = m[1].split(',').map((p) => p.split('=')[0].trim().replace(/^\.\.\./, ''));
    const args = rawParams.map(argForName);
    return fn(...args);
  }

  const entries = Object.entries(mod).filter(([, v]) => typeof v === 'function');
  const creator = entries.find(([k]) => /^create|^init|^make|^default/i.test(k))
    || entries.find(([, fn]) => fn.length === 0);

  if (creator) {
    const inst = callWithInferredArgs(creator[1]);
    if (inst && typeof inst === 'object') {
      const stepper = typeof inst.step === 'function' ? (dt) => inst.step(dt)
        : typeof inst.advance === 'function' ? (dt) => inst.advance(dt)
        : typeof inst.update === 'function' ? (dt) => inst.update(dt)
        : null;
      if (stepper) {
        const t0 = Date.now();
        let last = inst;
        for (let i = 0; i < 8; i++) {
          const r = stepper(0.01);
          if (r !== undefined) last = r;
          if (Date.now() - t0 > 90) break;
        }
        return last && last.S ? { P: last.P, S: last.S } : last;
      }
      const modHelper = entries.find(([k, fn]) => k !== creator[0] && fn.length >= 1 && !/mulberry|rng|random|seed/i.test(k));
      if (modHelper) {
        try {
          const hOut = modHelper[1](inst);
          if (typeof hOut === 'function' || hOut === undefined) throw new Error('helper returned no data');
          const hasBad = JSON.stringify(hOut, (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? '__BAD__' : v))?.includes('__BAD__');
          if (!hasBad) return inst.S ? { P: inst.P, S: inst.S, eval: hOut } : hOut;
        } catch {}
      }
    }
    const instBad = JSON.stringify(inst, (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? '__BAD__' : v))?.includes('__BAD__');
    if (!instBad) return inst;
  }

  const [, firstFn] = entries[0] || [];
  if (!firstFn) return { exports: Object.keys(mod) };
  return callWithInferredArgs(firstFn);
};

/* === PATCH20 AUTO-APPEND (adjoint + pde-opt + control + schwarz + pinn + operator + tda + autodiff + ca2 + diagnostics) === */
(() => {
  const P20_ADD = {
  "whole_body": [
    "public/js/models/adjoint-sensitivity-engine.js",
    "public/js/models/differentiable-sim-autodiff-engine.js",
    "public/js/models/discretization-richardson-engine.js",
    "public/js/models/domain-decomposition-schwarz-engine.js",
    "public/js/models/model-structural-discrepancy-engine.js",
    "public/js/models/neural-operator-1d-engine.js",
    "public/js/models/optimal-control-lqr-engine.js",
    "public/js/models/parameter-identifiability-fim-engine.js",
    "public/js/models/pde-constrained-opt-engine.js",
    "public/js/models/pinn-1d-ode-engine.js"
  ],
  "liver": [
    "public/js/models/intracellular-calcium-engine.js"
  ],
  "brain": [
    "public/js/models/tda-persistent-homology-engine.js"
  ]
};
  const target = (window.PATCH17_BY_ORGAN = window.PATCH17_BY_ORGAN || {});
  const seen = new Set(Object.values(target).flat().map((x) => String(typeof x === "string" ? x : (x?.path || x?.file || x?.src || "")).split("/").pop().toLowerCase()));
  for (const [organ, files] of Object.entries(P20_ADD)) {
    if (!Array.isArray(target[organ])) target[organ] = [];
    for (const f of files) {
      const rel = f.replace(/^public\//, "./");
      const base = rel.split("/").pop();
      const key = base.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const niceTitle = base.replace(/\.m?js$/i, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      target[organ].push({ id: base.replace(/\.m?js$/i, ""), title: niceTitle, label: niceTitle, file: rel, path: rel });
    }
  }
})();

/* === __STICKY_SHEET_CLOSE_HEADER__ === */
(() => {
  const id = 'uni-ecg-sticky-head-css';
  if (document.getElementById(id)) return;
  const st = document.createElement('style');
  st.id = id;
  st.textContent = `
    .uni-ecg-sheet {
      padding-top: 0 !important;
    }
    .uni-ecg-head {
      position: sticky !important;
      top: 0 !important;
      z-index: 25 !important;
      background: rgba(8, 13, 20, 0.99) !important;
      margin: 0 -14px 10px !important;
      padding: 12px 14px 10px !important;
      border-bottom: 1px solid rgba(56, 189, 248, 0.28) !important;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45) !important;
    }
  `;
  document.head.appendChild(st);
})();

/* === __DEVICE_MGR_TREE_AND_POPUP_GRAPH__ === */
(() => {
  const CSS_ID = 'uni-devmgr-tree-css';
  if (!document.getElementById(CSS_ID)) {
    const st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = `
      .uni-dev-group {
        border: 1px solid rgba(148, 163, 184, 0.24);
        border-radius: 10px;
        margin-bottom: 8px;
        background: rgba(15, 23, 42, 0.55);
        overflow: hidden;
      }
      .uni-dev-group > summary {
        list-style: none;
        cursor: pointer;
        padding: 10px 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font: 600 13px/1.25 system-ui, -apple-system, sans-serif;
        color: #f8fafc;
        user-select: none;
      }
      .uni-dev-group > summary::-webkit-details-marker { display: none; }
      .uni-dev-group > summary::before {
        content: '▸ ';
        color: #38bdf8;
        margin-right: 6px;
      }
      .uni-dev-group[open] > summary::before {
        content: '▾ ';
      }
      .uni-dev-group[open] > summary {
        border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        background: rgba(14, 165, 233, 0.12);
      }
      .uni-dev-body {
        padding: 8px;
      }
      .uni-dev-count {
        font: 600 11px/1 ui-monospace, monospace;
        color: #7dd3fc;
        background: rgba(14, 165, 233, 0.18);
        padding: 3px 7px;
        border-radius: 999px;
      }
      .uni-popup-canvas {
        width: 100%;
        height: 112px;
        display: block;
        margin-bottom: 10px;
        border-radius: 8px;
        background: rgba(2, 6, 23, 0.85);
        border: 1px solid rgba(56, 189, 248, 0.25);
      }
      .uni-popup-badge {
        display: inline-block;
        margin: 0 6px 8px 0;
        padding: 3px 8px;
        border-radius: 999px;
        font: 600 11px/1.2 ui-monospace, monospace;
        background: rgba(56, 189, 248, 0.16);
        color: #bae6fd;
        border: 1px solid rgba(56, 189, 248, 0.35);
      }
    `;
    document.head.appendChild(st);
  }

  function classifyModel(label) {
    const s = label.toLowerCase();
    if (/bayes|mcmc|hmc|smc|sobol|pce|gp surrogate|posterior|uncertainty|identifiab|sensitivity|opt|control|adjoint|autodiff|pinn|operator/.test(s)) {
      return 'Bayesian, UQ & Optimization';
    }
    if (/tda|discretiz|richardson|structural|schwarz|multigrid|fourier|wavelet|svd|eigen|sparse|conjugate/.test(s)) {
      return 'Numerical & Diagnostics';
    }
    if (/ecg|eeg|rem|nrem|synap|neural|ganglia|cpg|spike|hodgkin|electrodynamic|oscillat|rhythm|sleep/.test(s)) {
      return 'Rhythm & Electrophysiology';
    }
    if (/blood|csf|flow|fluid|ns |fvm|bem|cfd|vascular|valve|pressure|gas|alveol|lung|renal|gfr|lymph/.test(s)) {
      return 'Flow, Pressure & Transport';
    }
    if (/skull|bone|cartilage|ligament|tendon|muscle|fascicle|visco|hyperelastic|stress|strain|pendulum|postural|biomech|damage|contact/.test(s)) {
      return 'Biomechanics & Tissue';
    }
    return 'Metabolic & Signaling';
  }

  function groupSheetIntoDeviceTree(sheet) {
    if (!sheet || sheet.dataset.devTreeApplied === '1') return;
    const rows = Array.from(sheet.querySelectorAll(':scope > .uni-fn-item'));
    if (rows.length < 4) return;
    sheet.dataset.devTreeApplied = '1';

    const buckets = new Map();
    for (const row of rows) {
      const label = (row.firstChild && row.firstChild.textContent || row.textContent || '').trim();
      const cat = classifyModel(label);
      if (!buckets.has(cat)) buckets.set(cat, []);
      buckets.get(cat).push(row);
    }

    const sorted = Array.from(buckets.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    sorted.forEach(([cat, items], idx) => {
      const det = document.createElement('details');
      det.className = 'uni-dev-group';
      det.open = false;
      const sum = document.createElement('summary');
      const left = document.createElement('span');
      left.textContent = cat;
      const badge = document.createElement('span');
      badge.className = 'uni-dev-count';
      badge.textContent = String(items.length);
      sum.append(left, badge);

      det.addEventListener('toggle', () => {
        if (!det.open) return;
        sheet.querySelectorAll('.uni-dev-group').forEach((other) => {
          if (other !== det) other.open = false;
        });
      });

      const body = document.createElement('div');
      body.className = 'uni-dev-body';
      items.forEach((it) => body.appendChild(it));
      det.append(sum, body);
      sheet.appendChild(det);
    });
  }

  function enhanceOutputModal(modal) {
    if (!modal) return;
    const pre = modal.querySelector('pre');
    if (!pre) return;
    const raw = (pre.textContent || '').trim();
    if (!raw.startsWith('{') && !raw.startsWith('[')) return;
    if (modal.dataset.graphSig === String(raw.length) + ':' + raw.slice(0, 32)) return;
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return;
    }
    modal.dataset.graphSig = String(raw.length) + ':' + raw.slice(0, 32);
    modal.querySelectorAll('.uni-popup-canvas, .uni-popup-badge').forEach((n) => n.remove());

    const numPairs = [];
    const badges = [];
    let series = null;

    const scan = (obj, prefix = '') => {
      if (!obj || typeof obj !== 'object') return;
      for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? prefix + '.' + k : k;
        if (typeof v === 'number' && Number.isFinite(v)) {
          if (numPairs.length < 8) numPairs.push([k, v]);
        } else if (typeof v === 'string' && v.length <= 24) {
          badges.push(k + ': ' + v);
        } else if (Array.isArray(v) && v.length >= 4 && v.every((x) => typeof x === 'number' && Number.isFinite(x)) && !series) {
          series = { name: key, data: v.slice(0, 64) };
        } else if (v && typeof v === 'object' && !Array.isArray(v)) {
          scan(v, key);
        }
      }
    };
    scan(parsed);

    const frag = document.createDocumentFragment();
    badges.slice(0, 4).forEach((b) => {
      const sp = document.createElement('span');
      sp.className = 'uni-popup-badge';
      sp.textContent = b;
      frag.appendChild(sp);
    });

    if (series || numPairs.length >= 1) {
      const cv = document.createElement('canvas');
      cv.className = 'uni-popup-canvas';
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = 380;
      const H = 112;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const ctx = cv.getContext('2d');
      ctx.scale(dpr, dpr);

      if (series) {
        const mn = Math.min(...series.data);
        const mx = Math.max(...series.data);
        const span = Math.max(mx - mn, 1e-9);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        series.data.forEach((v, i) => {
          const x = 12 + (i / (series.data.length - 1)) * (W - 24);
          const y = H - 20 - ((v - mn) / span) * (H - 36);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px ui-monospace, monospace';
        ctx.fillText(series.name + ' [' + mn.toPrecision(3) + ' .. ' + mx.toPrecision(3) + ']', 12, 13);
      } else {
        const vals = numPairs.map(([, v]) => Math.abs(v));
        const maxV = Math.max(...vals, 1e-9);
        const rowH = Math.floor((H - 16) / numPairs.length);
        numPairs.forEach(([k, v], i) => {
          const y = 10 + i * rowH;
          const bw = Math.max(4, (Math.abs(v) / maxV) * (W - 156));
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '10px ui-monospace, monospace';
          ctx.fillText(k.slice(0, 14), 8, y + Math.min(11, rowH - 3));
          ctx.fillStyle = v >= 0 ? '#38bdf8' : '#f97316';
          ctx.fillRect(108, y + 2, bw, Math.max(6, rowH - 6));
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(v.toPrecision(3), 114 + bw, y + Math.min(11, rowH - 3));
        });
      }
      frag.appendChild(cv);
    }

    pre.parentNode.insertBefore(frag, pre);
  }

  const mo = new MutationObserver(() => {
    const sheet = document.getElementById('uni-fn-models-sheet');
    if (sheet) groupSheetIntoDeviceTree(sheet);
    const modal = document.getElementById('uni-fn-output-modal');
    if (modal) enhanceOutputModal(modal);
    document.querySelectorAll('.uni-dev-group[data-init-closed!="1"]').forEach((d) => {
      d.dataset.initClosed = '1';
      d.open = false;
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
})();
