/* A 5D overlay panel for human-atlas-3d.html.

   The atlas already has a 5D mode that pulses the whole heart by one scalar.
   This panel puts the model's actual outputs on screen next to it: live
   pressures, the current phase, and a scrolling twelve-lead-derived ECG strip.

   It deliberately does NOT touch the Three.js scene. The scene belongs to the
   atlas, its meshes have their own conventions, and a panel that only reads a
   snapshot cannot break the renderer. That also makes most of it testable in
   node, which is why the pure parts are separated from the DOM parts.

   Attach with:

       AtlasHeart5DPanel.mount({ getSnapshot: () => Heart.sim.state() });

   The caller drives it; the panel never runs its own timer. */

/* ---------- pure: snapshot to display rows ---------- */

function round(v, digits) {
  if (!isFinite(v)) return '--';
  const f = Math.pow(10, digits === undefined ? 0 : digits);
  return String(Math.round(v * f) / f);
}

/* The rows shown in the panel, in display order. Pure function of a snapshot,
   so it can be tested without a DOM. */
export function readoutRows(snapshot) {
  if (!snapshot) return [];
  const rows = [];

  rows.push({ label: 'Heart rate', value: round(snapshot.heartRate, 0), unit: 'bpm' });
  rows.push({ label: 'Phase', value: snapshot.phaseName || '--', unit: '' });

  if (snapshot.P_lv !== undefined) {
    rows.push({ label: 'LV pressure', value: round(snapshot.P_lv, 0), unit: 'mmHg' });
  }
  if (snapshot.P_ao !== undefined) {
    rows.push({ label: 'Aortic', value: round(snapshot.P_ao, 0), unit: 'mmHg' });
  }
  if (snapshot.V_lv !== undefined) {
    rows.push({ label: 'LV volume', value: round(snapshot.V_lv, 0), unit: 'mL' });
  }
  if (snapshot.sarcomere_um !== undefined) {
    rows.push({ label: 'Sarcomere', value: round(snapshot.sarcomere_um, 2), unit: 'um' });
  }
  if (snapshot.Ca !== undefined) {
    rows.push({ label: 'Calcium', value: round(snapshot.Ca, 2), unit: 'uM' });
  }
  if (snapshot.tension_kPa !== undefined) {
    rows.push({ label: 'Tension', value: round(snapshot.tension_kPa, 0), unit: 'kPa' });
  }
  if (snapshot.coronaryLeft !== undefined) {
    rows.push({ label: 'Coronary', value: round(snapshot.coronaryLeft, 0), unit: 'L/min' });
  }

  if (snapshot.rhythm) rows.push({ label: 'Rhythm', value: snapshot.rhythm, unit: '' });
  if (snapshot.pathology && snapshot.pathology !== 'Normal') {
    rows.push({ label: 'Condition', value: snapshot.pathology, unit: '' });
  }
  if (snapshot.murmur) {
    rows.push({ label: 'Murmur', value: snapshot.murmur.phase, unit: snapshot.murmur.character });
  }

  return rows;
}

/* ---------- pure: ECG to a polyline ---------- */

/* Convert a buffer of millivolts into [x, y] points in a box of the given
   width and height. y is flipped because canvas coordinates grow downward. */
export function ecgPolyline(samples, width, height, minMv, maxMv) {
  if (!samples || samples.length === 0) return [];
  const lo = minMv === undefined ? -1.5 : minMv;
  const hi = maxMv === undefined ? 1.5 : maxMv;
  const span = (hi - lo) || 1;
  const points = [];

  for (let i = 0; i < samples.length; i++) {
    const x = samples.length === 1 ? 0 : (i / (samples.length - 1)) * width;
    const norm = (samples[i] - lo) / span;
    points.push([x, height - norm * height]);
  }
  return points;
}

/* Turn points into an SVG path string, so the caller can drop it into an
   <svg><path d="..."></svg> without any canvas plumbing. */
export function polylinePath(points) {
  if (!points || points.length === 0) return '';
  let d = 'M' + points[0][0].toFixed(1) + ' ' + points[0][1].toFixed(1);
  for (let i = 1; i < points.length; i++) {
    d += 'L' + points[i][0].toFixed(1) + ' ' + points[i][1].toFixed(1);
  }
  return d;
}

/* ---------- pure: which rows changed ---------- */

/* Cheap diff so the panel only writes to the DOM for rows that actually moved.
   At sixty frames a second, rewriting every row every frame is the easiest way
   to make a page stutter. */
export function changedRows(previous, next) {
  const changed = [];
  for (let i = 0; i < next.length; i++) {
    const p = previous && previous[i];
    if (!p || p.value !== next[i].value || p.label !== next[i].label) {
      changed.push({ index: i, row: next[i] });
    }
  }
  return changed;
}

/* ---------- DOM ---------- */

const STYLE_ID = 'atlas-heart-5d-style';

const CSS = [
  '.ah5d{position:fixed;right:16px;bottom:16px;width:300px;',
  'font:12px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;',
  'color:#e8eef6;background:rgba(12,18,28,.92);border:1px solid rgba(120,170,255,.25);',
  'border-radius:12px;padding:12px 14px;z-index:9000;',
  'backdrop-filter:blur(8px);box-shadow:0 8px 28px rgba(0,0,0,.45);display:none}',
  '.ah5d.open{display:block}',
  '.ah5d h4{margin:0 0 8px;font-size:11px;letter-spacing:.09em;text-transform:uppercase;',
  'color:#7fa8e0;font-weight:600}',
  '.ah5d .row{display:flex;justify-content:space-between;gap:10px;padding:1px 0}',
  '.ah5d .row span:first-child{color:#93a4bb}',
  '.ah5d .row span:last-child{font-variant-numeric:tabular-nums;font-weight:600}',
  '.ah5d .ecg{margin-top:9px;border-top:1px solid rgba(120,170,255,.18);padding-top:9px}',
  '.ah5d .ecg svg{display:block;width:100%;height:56px}',
  '.ah5d .ecg .base{stroke:rgba(255,255,255,.12);stroke-width:1}',
  '.ah5d .ecg .trace{fill:none;stroke:#5ee08c;stroke-width:1.6;stroke-linejoin:round}',
  '.ah5d .tag{display:inline-block;margin-top:8px;font-size:10px;letter-spacing:.05em;',
  'color:#7fa8e0}'
].join('');

function injectStyle(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  doc.head.appendChild(style);
}

/* Build the panel. Returns a controller; call update() once per frame and
   setVisible() when the atlas changes mode. */
export function mount(options) {
  const o = options || {};
  const doc = o.document || (typeof document !== 'undefined' ? document : null);
  if (!doc) throw new Error('atlas-panel: no document available');

  const getSnapshot = o.getSnapshot;
  if (typeof getSnapshot !== 'function') {
    throw new Error('atlas-panel: options.getSnapshot() is required');
  }

  const historyLength = o.historyLength === undefined ? 260 : o.historyLength;
  const parent = o.parent || doc.body;

  injectStyle(doc);

  const root = doc.createElement('div');
  root.className = 'ah5d';

  const title = doc.createElement('h4');
  title.textContent = 'Cardiac model';
  root.appendChild(title);

  const list = doc.createElement('div');
  root.appendChild(list);

  const ecg = doc.createElement('div');
  ecg.className = 'ecg';
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 260 56');
  svg.setAttribute('preserveAspectRatio', 'none');

  const base = doc.createElementNS('http://www.w3.org/2000/svg', 'line');
  base.setAttribute('class', 'base');
  base.setAttribute('x1', '0'); base.setAttribute('x2', '260');
  base.setAttribute('y1', '28'); base.setAttribute('y2', '28');
  svg.appendChild(base);

  const trace = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
  trace.setAttribute('class', 'trace');
  svg.appendChild(trace);

  ecg.appendChild(svg);

  const tag = doc.createElement('div');
  tag.className = 'tag';
  ecg.appendChild(tag);
  root.appendChild(ecg);

  parent.appendChild(root);

  /* rolling buffer of lead II, in millivolts */
  const buffer = new Float32Array(historyLength);
  let head = 0, filled = 0;
  let lastRows = null;
  let visible = false;

  function pushMv(v) {
    buffer[head] = v;
    head = (head + 1) % historyLength;
    if (filled < historyLength) filled++;
  }

  function orderedSamples() {
    const out = new Array(filled);
    for (let i = 0; i < filled; i++) {
      out[i] = buffer[(head - filled + i + historyLength * 2) % historyLength];
    }
    return out;
  }

  function renderRows(rows) {
    const changed = changedRows(lastRows, rows);
    if (!changed.length) return;

    /* rebuild only when the row count changes; otherwise patch in place */
    if (!lastRows || lastRows.length !== rows.length) {
      list.textContent = '';
      for (let i = 0; i < rows.length; i++) {
        const row = doc.createElement('div');
        row.className = 'row';
        const k = doc.createElement('span');
        const v = doc.createElement('span');
        row.appendChild(k); row.appendChild(v);
        list.appendChild(row);
      }
    }

    const nodes = list.children;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const node = nodes[i];
      if (!node) continue;
      node.children[0].textContent = r.label;
      node.children[1].textContent = r.unit ? (r.value + ' ' + r.unit) : r.value;
    }
    lastRows = rows;
  }

  function renderEcg(snapshot) {
    if (filled < 2) return;
    const points = ecgPolyline(orderedSamples(), 260, 56, -1.5, 1.5);
    trace.setAttribute('d', polylinePath(points));

    const source = snapshot && snapshot.ecgSource === 'tissue' ? 'PDE' : 'dipole';
    const lead = snapshot && snapshot.ecg ? snapshot.ecg.II : 0;
    tag.textContent = 'Lead II · ' + source + ' · ' + (lead >= 0 ? '+' : '') + lead.toFixed(2) + ' mV';
  }

  function update() {
    if (!visible) return null;
    const snapshot = getSnapshot();
    if (!snapshot) return null;

    if (snapshot.ecg && isFinite(snapshot.ecg.II)) pushMv(snapshot.ecg.II);
    renderRows(readoutRows(snapshot));
    renderEcg(snapshot);
    return snapshot;
  }

  function setVisible(v) {
    visible = !!v;
    root.classList.toggle('open', visible);
  }

  function destroy() {
    if (root.parentNode) root.parentNode.removeChild(root);
  }

  return { update, setVisible, destroy, element: root, isVisible: () => visible };
}

/* Convenience for the atlas: shows the panel only while the mode is 5D. */
export function mountForAtlas(options) {
  const o = options || {};
  const panel = mount(o);
  const modeOf = o.getMode || (() => (typeof window !== 'undefined' ? window.__atlasMode : '3D'));

  function tick() {
    panel.setVisible(modeOf() === '5D');
    panel.update();
  }

  return { panel, tick };
}
