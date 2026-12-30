(function () {
  if (window.renderMiniSimPreview) return;

  function collectNumbers(val, out, depth, seen) {
    if (out.length >= 64 || depth > 3 || val == null) return;
    if (typeof val === "number") {
      if (Number.isFinite(val)) out.push(val);
      return;
    }
    if (ArrayBuffer.isView(val)) {
      const step = Math.max(1, Math.floor(val.length / 48));
      for (let i = 0; i < val.length && out.length < 64; i += step) {
        if (Number.isFinite(val[i])) out.push(val[i]);
      }
      return;
    }
    if (Array.isArray(val)) {
      const step = Math.max(1, Math.floor(val.length / 48));
      for (let i = 0; i < val.length && out.length < 64; i += step) {
        collectNumbers(val[i], out, depth + 1, seen);
      }
      return;
    }
    if (typeof val === "object") {
      if (seen.has(val)) return;
      seen.add(val);
      for (const k of Object.keys(val).slice(0, 24)) {
        collectNumbers(val[k], out, depth + 1, seen);
      }
    }
  }

  window.renderMiniSimPreview = function (wrap, label, mod) {
    let box = wrap.querySelector(".sim-mini-preview");
    if (!box) {
      box = document.createElement("div");
      box.className = "sim-mini-preview";
      box.style.cssText = "margin-top:6px;padding:6px;border-radius:8px;background:rgba(15,23,42,0.92);border:1px solid rgba(56,189,248,0.25);";
      const meta = document.createElement("div");
      meta.className = "sim-mini-meta";
      meta.style.cssText = "font-size:11px;color:#cbd5e1;margin-bottom:4px;word-break:break-word;";
      const cv = document.createElement("canvas");
      cv.width = 240;
      cv.height = 54;
      cv.style.cssText = "width:100%;height:54px;display:block;border-radius:4px;background:#020617;";
      box.appendChild(meta);
      box.appendChild(cv);
      wrap.appendChild(box);
    }

    const meta = box.querySelector(".sim-mini-meta");
    const cv = box.querySelector("canvas");
    const ctx = cv.getContext("2d");
    const samples = [];
    let summary = "";

    try {
      const fn = Object.keys(mod || {}).find(k => k.startsWith("create") && typeof mod[k] === "function");
      if (fn && mod[fn].length === 0) {
        const inst = mod[fn]();
        if (inst && typeof inst.step === "function") {
          for (let i = 0; i < 32; i++) {
            const r = inst.step(0.005);
            if (typeof r === "number" && Number.isFinite(r)) samples.push(r);
            else if (r && typeof r === "object") collectNumbers(r, samples, 0, new WeakSet());
          }
        }
        if (samples.length < 4) collectNumbers(inst, samples, 0, new WeakSet());
      }
    } catch (_) {}

    if (samples.length < 4) collectNumbers(mod, samples, 0, new WeakSet());

    ctx.clearRect(0, 0, cv.width, cv.height);
    if (samples.length >= 2) {
      let min = Infinity, max = -Infinity;
      for (const v of samples) { if (v < min) min = v; if (v > max) max = v; }
      const span = Math.max(max - min, 1e-9);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      samples.forEach((v, idx) => {
        const x = (idx / (samples.length - 1)) * (cv.width - 8) + 4;
        const y = cv.height - 6 - ((v - min) / span) * (cv.height - 12);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      summary = label + " | min " + min.toPrecision(3) + " · max " + max.toPrecision(3);
    } else {
      summary = label + " | exports: " + (Object.keys(mod || {}).slice(0, 4).join(", ") || "ready");
    }
    meta.textContent = summary;
  };
})();

(function () {
  const PATCH16_BY_ORGAN = {
  "heart": [
    "cardiac-valve-fsi-engine.js",
    "heart-lung-circulation-engine.js",
    "heart-valve-fsi-engine.js",
    "whole-organ-conduction-engine.js"
  ],
  "vascular": [
    "age-sex-aortic-flow-engine.js",
    "aortic-arch-flow-engine.js",
    "arterial-pulse-wave-engine.js",
    "capillary-microcirculation-cfd-engine.js",
    "carotid-artery-flow-engine.js",
    "cerebral-artery-cfd-engine.js",
    "coagulation-3d-rd-engine.js",
    "coronary-artery-cfd-engine.js",
    "lymphatic-3d-cfd-engine.js",
    "pulmonary-artery-flow-engine.js",
    "thrombosis-formation-engine.js",
    "venous-return-engine.js"
  ],
  "lungs": [
    "airway-turbulence-engine.js",
    "alveolar-gas-transport-engine.js",
    "bronchial-resistance-engine.js",
    "nasal-airflow-cfd-engine.js"
  ],
  "spleen": [
    "abm-immune-migration-engine.js",
    "probabilistic-immune-response-engine.js",
    "random-blood-cell-deformation-engine.js",
    "mc-blood-flow-engine.js"
  ],
  "liver": [
    "patch15/glucose-insulin-engine.js",
    "patch15/metabolic-flux-engine.js"
  ],
  "skin": [
    "skin-heat-transfer-adapter.js",
    "body-thermoregulation-engine.js"
  ],
  "renal": [
    "coupled-renal-filtration-engine.js"
  ],
  "ear": [
    "cochlear-multiphysics-engine.js"
  ],
  "eye": [
    "retinal-neurovascular-engine.js"
  ],
  "bone": [
    "bone-remodelling-engine.js",
    "skeletal-muscle-engine.js"
  ],
  "endocrine": [
    "metabolic-endocrine-engine.js"
  ],
  "cellular": [
    "bioheat-mass-engine.js",
    "full-body-physiome-engine.js",
    "interstitial-fluid-engine.js",
    "tissue-morphogenesis-engine.js",
    "transcapillary-exchange-engine.js",
    "tumour-angiogenesis-engine.js",
    "whole-body-multicompartment-engine.js"
  ]
};

  const ENGINE_LABELS = Object.fromEntries(
    Object.values(PATCH16_BY_ORGAN).flat().map((file) => [
      file,
      file.replace(/-engine\.js$/, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    ])
  );

  window.PATCH16_ENGINES = PATCH16_BY_ORGAN;
  window.loadPatch16Engine = async function (file) {
    return import("../models/" + file);
  };

  function detectOrganKey(titleText) {
    const t = (titleText || "").toLowerCase();
    if (t.includes("heart") || document.querySelector(".ofp-docked-btn")) return "heart";
    if (t.includes("lung")) return "lungs";
    if (t.includes("vascular")) return "vascular";
    if (t.includes("renal")) return "renal";
    if (t.includes("cochlear") || t.includes("ear")) return "ear";
    if (t.includes("retinal") || t.includes("eye")) return "eye";
    if (t.includes("bone")) return "bone";
    if (t.includes("endocrine")) return "endocrine";
    if (t.includes("cellular")) return "cellular";
    return "";
  }

  function renderSlotList() {
    const root = document.getElementById("organ-fn-palette-root");
    if (!is5DActive() || !root || !root.classList.contains("is-visible")) {
      document.querySelectorAll(".p16-engine-list").forEach(el => el.remove());
      return;
    }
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


    const slot = root.querySelector(".ofp-slot");
    if (!slot) return;
    const title = (root.querySelector(".ofp-title") || {}).textContent || "";
    const organKey = detectOrganKey(title);
    const list = PATCH16_BY_ORGAN[organKey] || [];
    if (!list.length) return;

    let wrap = slot.querySelector(".p16-engine-list");
    if (wrap && wrap.getAttribute("data-organ") === organKey) return;
    if (wrap) wrap.remove();

    wrap = document.createElement("div");
    wrap.className = "p16-engine-list";
    wrap.setAttribute("data-organ", organKey);
    wrap.style.cssText = "display:flex;flex-direction:column;gap:5px;border-top:1px solid rgba(148,163,184,0.22);padding-top:8px;margin-top:4px;";

    const status = document.createElement("div");
    status.style.cssText = "font-size:11px;color:#94a3b8;";
    status.textContent = "Patch 16 models (" + list.length + ")";
    wrap.appendChild(status);

    list.forEach((file) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = ENGINE_LABELS[file] || file;
      b.style.cssText = "text-align:left;background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(56,189,248,0.28);border-radius:8px;padding:6px 9px;font-size:12px;cursor:pointer;";
      b.addEventListener("click", async () => {
        status.textContent = "Loading " + b.textContent + "...";
        try {
          const mod = await window.loadPatch16Engine(file);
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

  setInterval(renderSlotList, 500);
})();
