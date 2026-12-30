import './patch15-groups-bridge.js';
import './patch15-cardiac-bridge.js';
import './patch15-all-bridge.js';

function pickNumericSeries(inst) {
  if (inst === null || typeof inst !== 'object') return [];
  const preferred = ['u', 'V', 'v', 'Ca', 'c_i', 'p', 'y', 'state'];
  for (const k of preferred) {
    const val = inst[k];
    if (ArrayBuffer.isView(val) && val.length > 0) return val;
    if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'number') return val;
  }
  for (const k of Object.keys(inst)) {
    const val = inst[k];
    if (ArrayBuffer.isView(val) && val.length > 0) return val;
    if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'number') return val;
  }
  const scalars = [];
  for (const k of Object.keys(inst)) {
    if (typeof inst[k] === 'number' && Number.isFinite(inst[k])) scalars.push(inst[k]);
  }
  return scalars;
}

function drawCanvas(ctx, w, h, inst, history) {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, w, h);
  const series = pickNumericSeries(inst);
  const nx = Number.isInteger(inst && inst.Nx) ? inst.Nx : 0;
  const ny = Number.isInteger(inst && inst.Ny) ? inst.Ny : 0;

  if (nx > 1 && ny > 1 && series.length >= nx * ny) {
    let mn = Infinity;
    let mx = -Infinity;
    for (let i = 0; i < nx * ny; i++) {
      const v = series[i];
      if (Number.isFinite(v)) {
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
    }
    const span = mx - mn > 1e-9 ? mx - mn : 1;
    const cw = w / nx;
    const ch = h / ny;
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const norm = Math.max(0, Math.min(1, (series[y * nx + x] - mn) / span));
        const r = Math.round(20 + 235 * norm);
        const g = Math.round(35 + 150 * Math.sin(norm * Math.PI));
        const b = Math.round(90 + 140 * (1 - norm));
        ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
        ctx.fillRect(x * cw, y * ch, Math.ceil(cw), Math.ceil(ch));
      }
    }
    return { kind: '2D heatmap ' + nx + 'x' + ny, sample: series[0] };
  }

  const pts = series.length > 2 ? series : history;
  if (pts.length > 1) {
    let mn = Infinity;
    let mx = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const v = pts[i];
      if (Number.isFinite(v)) {
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
    }
    const span = mx - mn > 1e-9 ? mx - mn : 1;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const px = (i / (pts.length - 1)) * (w - 16) + 8;
      const py = h - 10 - ((pts[i] - mn) / span) * (h - 20);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    return { kind: 'Wave (' + pts.length + ' pts)', sample: pts[pts.length - 1] };
  }
  return { kind: 'Ready', sample: 0 };
}

function mountPatch15UI() {
  if (document.getElementById('p15-drawer')) return;
  const _rawEngines = window.Patch15All ? window.Patch15All.listPatch15Engines() : [];
  const _organTitle = ((document.querySelector(".is-visible .ofp-title, .ofp-title") || {}).textContent || "").toLowerCase();
  const _allowByOrgan = {
    spleen: /portal|capillary|blood|immune|platelet|enzyme|metabolic|grn/,
    liver: /portal|hepatic|glucose|insulin|enzyme|metabolic|grn|bile/,
    heart: /cardiac|heart|arrhythmia|spiral|reentry|vf-|defibrill|baroreceptor|blood-pressure|ca-/,
    brain: /hh-|fhn-|morris|kuramoto|wilson|jansen|neural|connectome|eeg|circadian|hpa/,
    lungs: /respir|pulmon|oxygen-hb|excitable/,
    renal: /raas|blood-pressure|baroreceptor/,
    skin: /bioheat|thermo|excitable|grn/,
    vascular: /blood-pressure|baroreceptor|raas|cardiac|defibrill/,
    endocrine: /hormon|hpa|circadian|glucose|insulin|raas/,
    digestive: /glucose|insulin|enzyme|metabolic|grn/,
    eye: /neural|hh-|fhn-|morris/,
    ear: /neural|kuramoto|wilson|jansen/,
    bone: /excitable|metabolic|grn/,
    muscle: /excitable|ca-|metabolic/,
    cellular: /enzyme|metabolic|grn|excitable|ca-/
  };
  const _matchedKey = Object.keys(_allowByOrgan).find(k => _organTitle.includes(k));
  const engines = _matchedKey
    ? _rawEngines.filter(e => _allowByOrgan[_matchedKey].test(String(typeof e === "string" ? e : (e.id || e.name || "")).toLowerCase()))
    : [];

  const fab = document.createElement('button');
  fab.id = 'p15-open-btn';
  fab.textContent = 'Function models';
  fab.style.cssText = 'position:fixed;right:12px;bottom:76px;z-index:99990;display:none;background:#0ea5e9;color:#082f49;border:0;border-radius:999px;padding:9px 14px;font:700 13px sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer;';
  document.body.appendChild(fab);

  const hub = document.getElementById('hhub');
  if (hub) {
    const hb = document.createElement('button');
    hb.type = 'button';
    hb.textContent = 'Function models';
    hb.style.cssText = 'margin:6px;padding:8px 12px;border-radius:8px;border:1px solid #38bdf8;background:#0f172a;color:#e0f2fe;font:600 12px sans-serif;cursor:pointer;';
    hb.onclick = () => { drawer.style.display = 'block'; };
    hub.appendChild(hb);
  }

  let drawer;
  drawer = document.createElement('div');
  drawer.id = 'p15-drawer';
  drawer.style.cssText = 'display:none;position:fixed;right:12px;bottom:122px;width:min(340px,92vw);max-height:60vh;overflow:auto;z-index:99991;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:12px;padding:12px;font:12px sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.55);';
  drawer.innerHTML = [
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">',
    '<strong>Function models (' + (engines.length || (sel && sel.options ? sel.options.length : 0)) + ')</strong>',
    '<button id="p15-close" style="background:#334155;color:#fff;border:0;border-radius:6px;padding:3px 8px;">X</button>',
    '</div>',
    '<select id="p15-grp" style="width:100%;padding:6px;border-radius:6px;background:#1e293b;color:#38bdf8;border:1px solid #334155;margin-bottom:6px;"><option value="all">All systems (29)</option><option value="cardiac">Cardiac</option><option value="vascular">Vascular &amp; BP</option><option value="respiratory">Respiratory</option><option value="endocrine">Endocrine &amp; Circadian</option><option value="neural">Neural &amp; EEG</option><option value="cellular">Cellular &amp; Metabolic</option></select>',
    '<select id="p15-sel" style="width:100%;padding:6px;border-radius:6px;background:#1e293b;color:#f8fafc;border:1px solid #475569;margin-bottom:8px;"></select>',
    '<canvas id="p15-cv" width="310" height="150" style="width:100%;height:150px;border-radius:8px;border:1px solid #1e293b;display:block;"></canvas>',
    '<div style="display:flex;gap:6px;margin-top:8px;">',
    '<button id="p15-play" style="flex:1;padding:7px;border:0;border-radius:6px;background:#22c55e;color:#052e16;font-weight:700;">Play</button>',
    '<button id="p15-step" style="flex:1;padding:7px;border:0;border-radius:6px;background:#38bdf8;color:#082f49;font-weight:700;">1 Step</button>',
    '<button id="p15-reset" style="flex:1;padding:7px;border:0;border-radius:6px;background:#475569;color:#f8fafc;font-weight:700;">Reset</button>',
    '</div>',
    '<div id="p15-stat" style="margin-top:6px;color:#94a3b8;font-family:monospace;"></div>'
  ].join('');
  document.body.appendChild(drawer);

  const sel = drawer.querySelector('#p15-sel');
  engines.forEach(k => {
    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = k;
    sel.appendChild(opt);
  });
  if (engines.indexOf('cardiac-spiral') >= 0) sel.value = 'cardiac-spiral';

  const cv = drawer.querySelector('#p15-cv');
  const ctx = cv.getContext('2d');
  const stat = drawer.querySelector('#p15-stat');
  let inst = null;
  let history = [];
  let timer = null;

  function loadEngine() {
    history = [];
    try {
      inst = window.Patch15All.createPatch15Engine(sel.value);
      const info = drawCanvas(ctx, cv.width, cv.height, inst, history);
      stat.textContent = sel.value + ' | ' + info.kind + (inst && typeof inst.step === 'function' ? '' : ' | calculation only, no animation');
    } catch (err) {
      stat.textContent = 'Init error: ' + err.message;
    }
  }

  function tick() {
    if (inst && typeof inst.step === 'function') {
      try { inst.step(0.02); } catch (e) {}
    }
    const info = drawCanvas(ctx, cv.width, cv.height, inst, history);
    if (Number.isFinite(info.sample)) {
      history.push(info.sample);
      if (history.length > 140) history.shift();
    }
    stat.textContent = sel.value + ' | ' + info.kind + ' | val: ' + (Number.isFinite(info.sample) ? info.sample.toFixed(4) : 'n/a');
  }

  /* shown only in 5D (Function) mode */
  const sync = (m) => {
    const on = m === '5D';
    fab.style.display = on ? 'block' : 'none';
    if (!on) { drawer.style.display = 'none'; if (timer) { clearInterval(timer); timer = null; const pb = drawer.querySelector('#p15-play'); if (pb) pb.textContent = 'Play'; } }
  };
  if (window.AtlasModes) { sync(window.AtlasModes.get()); window.AtlasModes.onChange(sync); }

  fab.onclick = () => {
    drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    if (inst === null) loadEngine();
  };
  drawer.querySelector('#p15-close').onclick = () => {
    drawer.style.display = 'none';
    if (timer) { clearInterval(timer); timer = null; drawer.querySelector('#p15-play').textContent = 'Play'; }
  };
  const grp = drawer.querySelector("#p15-grp");
  if (grp) {
    grp.onchange = () => {
      const list = window.Patch15Groups ? window.Patch15Groups.getPatch15GroupKeys(grp.value) : engines;
      sel.innerHTML = "";
      list.forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = k; sel.appendChild(o); });
      loadEngine();
    };
  }
  sel.onchange = loadEngine;
  drawer.querySelector('#p15-step').onclick = tick;
  drawer.querySelector('#p15-reset').onclick = loadEngine;
  drawer.querySelector('#p15-play').onclick = (e) => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      e.target.textContent = 'Play';
    } else {
      timer = setInterval(tick, 60);
      e.target.textContent = 'Pause';
    }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountPatch15UI);
} else {
  mountPatch15UI();
}
