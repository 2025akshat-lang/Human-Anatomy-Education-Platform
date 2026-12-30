(function () {
  if (window.__simDrawerV4_p16) return;
  window.__simDrawerV4_p16 = true;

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
  window.PATCH16_BY_ORGAN = Object.assign(window.PATCH16_BY_ORGAN || {}, PATCH16_BY_ORGAN);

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
    const __store = PATCH16_BY_ORGAN; const list = (__store[organKey] && __store[organKey].length) ? __store[organKey] : (Object.entries(__store).find(([k, v]) => Array.isArray(v) && v.length && (k.toLowerCase().includes(String(organKey).toLowerCase()) || String(organKey).toLowerCase().includes(k.toLowerCase())))?.[1] || __store.whole_body || []);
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

    list.forEach((entry) => {
      const __lab = (entry && typeof entry === 'object') ? (entry.label || entry.title || '') : ''; const file = (typeof entry === 'string' ? entry : String((entry && (entry.file || entry.path)) || '')).replace(/^(\.\/|\/|public\/)+/, '').replace(/^js\/models\//, '');
      if (!file) return;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = (__lab || ENGINE_LABELS[file] || file).replace(/^patch15\//i, "");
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

    if (window.__mountSimAccordion) {
      const btns = Array.from(wrap.querySelectorAll("button"));
      window.__mountSimAccordion(wrap, "Patch 16 CFD & transport (" + btns.length + ")", btns);
    }
    slot.appendChild(wrap);
  }

  setInterval(renderSlotList, 500);
})();

/* __PATCH15_PATH_SHIM__ */
(() => {
  const prev = window.loadPatch16Engine;
  if (typeof prev === 'function') {
    window.loadPatch16Engine = async function loadPatch16EnginePatched(file) {
      const s = String(file || '').replace(/^(\.\/|\/|public\/)+/, '');
      if (s.startsWith('patch15/')) {
        return import('/js/function/' + s);
      }
      return prev.call(this, file);
    };
  }
})();
