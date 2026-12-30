(function () {
  const ORGAN_RULES = [
    { key: "renal", title: "Renal simulations", match: /\b(kidney|renal|nephron|glomerul|filtration)\b/i, allow: ["Vascular & BP", "Cellular & Metabolic"] },
    { key: "ear", title: "Cochlear simulations", match: /\b(cochlea|cochlear|inner ear|tympan|auditory)\b/i, allow: ["Neural & EEG"] },
    { key: "eye", title: "Retinal simulations", match: /\b(retina|retinal|optic|orbit|cornea|sclera)\b/i, allow: ["Neural & EEG", "Vascular & BP"] },
    { key: "bone", title: "Bone & marrow simulations", match: /\b(frontal bone|maxilla|mandible|skull|cranial|osteoblast|bone)\b/i, allow: ["Cellular & Metabolic", "Vascular & BP"] },
    { key: "heart", title: "Heart simulations", match: /\b(sa node|av node|his-purkinje|atria|ventricles|normal sinus rhythm|sinus bradycardia|sinus tachycardia|atrial fibrillation|12-lead ecg|pv graph)\b/i, allow: ["Cardiac", "Vascular & BP"] },
    { key: "lungs", title: "Lungs simulations", match: /\b(lungs: live breathing|right lung|left lung|bronchial tree|diaphragm|trachea|alveoli|nasal|airway|respir)\b/i, allow: ["Respiratory"] },
    { key: "vascular", title: "Vascular simulations", match: /\b(pulmonary artery|pulmonary veins|vena cava|aorta|aortic arch|carotid|cerebral artery|coronary|lymphatic|thrombosis|vasc)\b/i, allow: ["Vascular & BP"] },
    { key: "neural", title: "Neural simulations", match: /\b(cortex|cerebell|eeg|neural|brain|brainstem|brain: axial cross-section|ventricle body|choroid plexus)\b/i, allow: ["Neural & EEG", "Endocrine & Circadian"] },
    { key: "endocrine", title: "Endocrine simulations", match: /\b(thyroid|adrenal|pituitary|endocrine|circadian)\b/i, allow: ["Endocrine & Circadian"] },
    { key: "cellular", title: "Cellular simulations", match: /\b(enzyme-network|metabolic-flux|intracellular-ca-wave|hepat|liver|cellular)\b/i, allow: ["Cellular & Metabolic"] }
  ];

  const PALETTE_ID = "organ-fn-palette-root";
  const STYLE_ID = "organ-fn-palette-style";
  let lastOrganKey = "";
  let paletteOpen = false;
  let scheduled = false;

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = `
      #${PALETTE_ID} {
        position: fixed;
        top: 218px;
        left: 12px;
        z-index: 9998;
        display: none;
        flex-direction: column;
        gap: 10px;
        transition: opacity 0.18s ease, transform 0.18s ease;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #${PALETTE_ID}.is-visible { display: flex; }
      #${PALETTE_ID}.is-yielded {
        opacity: 0;
        pointer-events: none;
        transform: translateX(-16px);
      }
      #${PALETTE_ID} .ofp-toggle {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        border: 1px solid rgba(56, 189, 248, 0.45);
        background: rgba(15, 23, 42, 0.9);
        color: #38bdf8;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        backdrop-filter: blur(8px);
        cursor: pointer;
        padding: 0;
      }
      #${PALETTE_ID} .ofp-window {
        width: min(296px, calc(100vw - 24px));
        min-height: 112px;
        max-height: 62vh;
        overflow-y: auto;
        border-radius: 14px;
        border: 1px solid rgba(148, 163, 184, 0.32);
        background: rgba(10, 15, 28, 0.94);
        color: #f8fafc;
        padding: 14px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.48);
        backdrop-filter: blur(10px);
        display: none;
        flex-direction: column;
        gap: 12px;
        box-sizing: border-box;
      }
      #${PALETTE_ID}.is-open .ofp-window { display: flex; }
      #${PALETTE_ID} .ofp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 13px;
        font-weight: 600;
        color: #e2e8f0;
      }
      #${PALETTE_ID} .ofp-close {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 6px;
      }
      #${PALETTE_ID} .ofp-slot {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ofp-docked-btn {
        position: static !important;
        inset: auto !important;
        transform: none !important;
        display: block !important;
        width: 100% !important;
        min-width: 100% !important;
        flex: 0 0 100% !important;
        grid-column: 1 / -1 !important;
        clear: both !important;
        margin: 8px 0 0 0 !important;
        border-radius: 10px !important;
        font-size: 13px !important;
        line-height: 1.25 !important;
        padding: 10px 12px !important;
        white-space: nowrap !important;
        box-sizing: border-box !important;
      }
    `;
    document.head.appendChild(st);
  }

  function ensurePalette() {
    ensureStyles();
    let root = document.getElementById(PALETTE_ID);
    if (root) return root;
    root = document.createElement("div");
    root.id = PALETTE_ID;
    root.innerHTML = `
      <button type="button" class="ofp-toggle" aria-label="Organ simulations" title="Organ simulations">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
        </svg>
      </button>
      <div class="ofp-window">
        <div class="ofp-head">
          <span class="ofp-title">Organ simulations</span>
          <button type="button" class="ofp-close" aria-label="Close palette">&times;</button>
        </div>
        <div class="ofp-slot"></div>
      </div>
    `;
    root.querySelector(".ofp-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      paletteOpen = !paletteOpen;
      root.classList.toggle("is-open", paletteOpen);
    });
    root.querySelector(".ofp-close").addEventListener("click", (e) => {
      e.stopPropagation();
      paletteOpen = false;
      root.classList.remove("is-open");
    });
    document.body.appendChild(root);
    return root;
  }

  function isOnScreen(el) {
    if (!el) return false;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function rectsOverlap(a, b, pad) {
    return !(
      a.right + pad <= b.left ||
      a.left - pad >= b.right ||
      a.bottom + pad <= b.top ||
      a.top - pad >= b.bottom
    );
  }

  function is5DActive() {
    try { if (window.AtlasModes && typeof window.AtlasModes.get === "function") return window.AtlasModes.get() === "5D"; } catch (_) {}
    const controls = Array.from(document.querySelectorAll("button, [role='button'], [aria-pressed], .active, .selected"));
    const fiveD = controls.find((el) => /^5D$/i.test((el.textContent || "").trim()));
    if (!fiveD) return true;
    const aria = fiveD.getAttribute("aria-pressed") || fiveD.getAttribute("data-active") || "";
    if (aria === "true") return true;
    if (aria === "false") return false;
    const cls = (fiveD.className || "").toString();
    if (/active|selected|on/i.test(cls)) return true;
    const bg = getComputedStyle(fiveD).backgroundColor || "";
    const nums = bg.match(/\d+/g);
    if (nums && nums.length >= 3) {
      const [r, g, b] = nums.map(Number);
      if (b > r + 25 || g > r + 25) return true;
    }
    return false;
  }

  function collectScreenText() {
    const out = [decodeURIComponent(location.hash + " " + location.search)];
    /* text of an open organ-viewer iframe (same origin) counts as on-screen text */
    document.querySelectorAll("iframe").forEach((fr) => {
      try {
        if (!isOnScreen(fr)) return;
        const own = (fr.contentDocument && fr.contentDocument.body ? fr.contentDocument.body.innerText : "").match(/BODY\s*\/[^\n]{0,120}/i);
        if (own) out.push(own[0]);
      } catch (_) {}
    });
    document.querySelectorAll("button, [role='button'], select, label, span, div, h1, h2, h3").forEach((el) => {
      if (el.closest && el.closest("#" + PALETTE_ID)) return;
      if (el.children.length > 0) return;
      const t = (el.textContent || "").trim();
      if (!t || t.length > 80) return;
      if (isOnScreen(el)) out.push(t);
    });
    return out.join(" | ");
  }

  function findActiveOrgan() {
    const text = collectScreenText();
    const matched = ORGAN_RULES.filter((rule) => rule.match.test(text));
    if (matched.length === 0) return null;
    const allow = Array.from(new Set(matched.flatMap((m) => m.allow)));
    return { key: matched[0].key, title: matched[0].title, allow };
  }

  function findConditionsButton() {
    return Array.from(document.querySelectorAll("button, [role='button']")).find((btn) => {
      if (btn.closest && btn.closest("#" + PALETTE_ID)) return false;
      return /^conditions$/i.test((btn.textContent || "").trim());
    });
  }

  function getInteractiveObstacles() {
    const boxes = [];
    document.querySelectorAll("button, [role='button'], select, [role='dialog'], [role='listbox']").forEach((el) => {
      if (el.closest && el.closest("#" + PALETTE_ID)) return;
      if (!isOnScreen(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width >= window.innerWidth * 0.92 && r.height >= window.innerHeight * 0.85) return;
      boxes.push(r);
    });
    return boxes;
  }

  function autoPlaceOrYield(root) {
    if (paletteOpen) {
      root.classList.remove("is-yielded");
      return;
    }
    const obstacles = getInteractiveObstacles();
    const spots = [
      { top: 218, left: 12 },
      { top: 274, left: 12 },
      { top: 330, left: 12 },
      { top: 218, left: Math.max(12, window.innerWidth - 54) },
      { top: Math.max(120, window.innerHeight - 132), left: 12 }
    ];
    for (const pos of spots) {
      const candidate = { top: pos.top, left: pos.left, right: pos.left + 42, bottom: pos.top + 42 };
      const blocked = obstacles.some((obs) => rectsOverlap(candidate, obs, 10));
      if (!blocked) {
        root.style.top = pos.top + "px";
        root.style.left = pos.left + "px";
        root.classList.remove("is-yielded");
        return;
      }
    }
    root.classList.add("is-yielded");
  }

  function filterOptions(allowed) {
    document.querySelectorAll("select option, [role='option'], [role='radio']").forEach((opt) => {
      const txt = (opt.textContent || "").trim();
      const isCat = /^(All systems|Cardiac|Vascular & BP|Respiratory|Endocrine & Circadian|Neural & EEG|Cellular & Metabolic)/i.test(txt);
      if (!isCat) return;
      const keep = allowed.some((c) => txt.toLowerCase().startsWith(c.toLowerCase()));
      const want = keep ? "" : "none";
      if (opt.style.display !== want) opt.style.display = want;
      if ("hidden" in opt && opt.hidden !== !keep) opt.hidden = !keep;
    });
  }


  function adjustLungsCrossSectionBtn() {
    const header = Array.from(document.querySelectorAll("h1, h2, h3, div, span"))
      .find((el) => /lungs:\s*live breathing/i.test((el.textContent || "").trim()) && el.getBoundingClientRect().height < 80);
    const safeTop = header ? Math.max(132, Math.round(header.getBoundingClientRect().bottom + 26)) : 144;
    const btn = Array.from(document.querySelectorAll("button, [role='button']")).find((el) => {
      if (el.closest && el.closest("#" + PALETTE_ID)) return false;
      if (!el.querySelector("svg")) return false;
      const r = el.getBoundingClientRect();
      return r.width >= 28 && r.width <= 64 && r.height >= 28 && r.height <= 64 && r.left < 90 && r.top >= 40 && r.top < safeTop;
    });
    if (!btn) return;
    btn.style.setProperty("position", "fixed", "important");
    btn.style.setProperty("top", safeTop + "px", "important");
    btn.style.setProperty("left", "12px", "important");
    btn.style.setProperty("bottom", "auto", "important");
  }

  function keepHeartArrowClear() {
    const cond = findConditionsButton();
    const anchor = cond || Array.from(document.querySelectorAll("button, [role='button'], select"))
      .find((el) => /normal sinus rhythm/i.test((el.textContent || "").trim()));
    if (!anchor) return;
    let card = anchor.parentElement;
    while (card && card !== document.body) {
      const r = card.getBoundingClientRect();
      if (r.width >= 140 && r.width <= 270 && r.height >= 120) break;
      card = card.parentElement;
    }
    if (!card || card === document.body) return;
    const cardRect = card.getBoundingClientRect();
    card.style.setProperty("z-index", "40", "important");

    const arrow = Array.from(document.querySelectorAll("button, [role='button']")).find((el) => {
      if (card.contains(el)) return false;
      if (el.closest && el.closest("#" + PALETTE_ID)) return false;
      const t = (el.textContent || "").trim();
      const hasSvg = !!el.querySelector("svg");
      const isArrowCandidate = hasSvg || /^[><›‹]$/.test(t) || /rhythm/i.test(t);
      if (!isArrowCandidate) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.width <= 64 && r.height > 0 && r.height <= 64 && r.left < 90 && r.top >= cardRect.top && r.top <= cardRect.bottom + 20;
    });
    if (!arrow) return;

    const targetTop = Math.round(cardRect.bottom + 10);
    const maxBottom = window.innerHeight - 150;
    arrow.style.setProperty("position", "fixed", "important");
    arrow.style.setProperty("left", Math.max(12, Math.round(cardRect.left)) + "px", "important");
    arrow.style.setProperty("bottom", "auto", "important");
    arrow.style.setProperty("z-index", "10", "important");
    if (targetTop + 44 <= maxBottom) {
      arrow.style.setProperty("top", targetTop + "px", "important");
      arrow.style.setProperty("opacity", "1", "important");
      arrow.style.setProperty("pointer-events", "auto", "important");
    } else {
      arrow.style.setProperty("opacity", "0", "important");
      arrow.style.setProperty("pointer-events", "none", "important");
    }
  }

  function sync() {
    scheduled = false;
    const root = ensurePalette();
    const slot = root.querySelector(".ofp-slot");
    const fnButtons = Array.from(document.querySelectorAll("button, [role='button']"))
      .filter((el) => /function models/i.test((el.textContent || "").trim()));

    const fiveD = is5DActive();
    const organ = fiveD ? findActiveOrgan() : null;

    if (!organ) {
      lastOrganKey = "";
      paletteOpen = false;
      root.classList.remove("is-visible", "is-open", "is-yielded");
      fnButtons.forEach((btn) => {
        if (btn.style.display !== "none") btn.style.display = "none";
      });
      return;
    }

    if (organ.key !== lastOrganKey) {
      lastOrganKey = organ.key;
      paletteOpen = false;
      root.classList.remove("is-open");
    }

    if (organ.key === "heart") {
      keepHeartArrowClear();
      paletteOpen = false;
      root.classList.remove("is-visible", "is-open", "is-yielded");
      const conditionsBtn = findConditionsButton();
      fnButtons.forEach((btn) => {
        btn.classList.add("ofp-docked-btn");
        if (conditionsBtn && conditionsBtn.parentElement) {
          const host = conditionsBtn.parentElement;
          host.style.flexWrap = "wrap";
          if (conditionsBtn.nextElementSibling !== btn) {
            host.insertBefore(btn, conditionsBtn.nextElementSibling);
          }
          const want = isOnScreen(conditionsBtn) ? "" : "none";
          if (btn.style.display !== want) btn.style.display = want;
        } else {
          if (btn.style.display !== "none") btn.style.display = "none";
        }
      });
      filterOptions(organ.allow);
      return;
    }

    if (organ.key === "lungs") adjustLungsCrossSectionBtn();
    root.querySelector(".ofp-title").textContent = organ.title;
    fnButtons.forEach((btn) => {
      btn.classList.add("ofp-docked-btn");
      if (btn.style.display !== "") btn.style.display = "";
      if (btn.parentElement !== slot) {
        slot.appendChild(btn);
      }
    });

    root.classList.add("is-visible");
    root.classList.toggle("is-open", paletteOpen);
    autoPlaceOrYield(root);
    filterOptions(organ.allow);
  }

  function queueSync() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sync);
  }

  document.addEventListener("click", () => setTimeout(queueSync, 150), true);
  window.addEventListener("resize", queueSync);
  window.addEventListener("hashchange", queueSync);
  setInterval(queueSync, 450);
  queueSync();
})();
