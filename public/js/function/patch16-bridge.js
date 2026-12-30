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
    if (box) { if (box._rafId) cancelAnimationFrame(box._rafId); if (box._timerId) clearTimeout(box._timerId); }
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
      if (running) box._timerId = setTimeout(tick, 40); else if (box._timerId) clearTimeout(box._timerId);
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
