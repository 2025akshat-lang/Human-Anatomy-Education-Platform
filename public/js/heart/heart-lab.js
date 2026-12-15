/* Human Atlas - HEART: "Conditions" view for the 5D live heart.

   Uses the simulation library in ./model/ (a second, more detailed model than
   heart-model.js). For the chosen condition it computes one beat, shows the
   values next to a normal heart, and changes the 3D left ventricle and valves.
   The electrical wave view replays frames written by
   scripts/heart-model/export-tissue-frames.mjs.
   Heart rhythm, ECG and sound stay with heart-beat.js. */
import { CONFIG } from './model/config.js';
import { createEngine } from './model/engine.js';
import { PATHOLOGIES } from './model/pathology/pathologies.js';
import { createAtlasPathology, geometryFor } from './model/render/atlas-pathology.js';
import { createValveLeaflets, splitValveMeshes } from './model/render/valve-leaflets.js';
import { createTissueSurface } from './model/render/tissue-surface.js';

const DT = 2e-4, BEATS = 18;
const cache = new Map();
let condition = 'none', rhythmKey = 'sinus', sheet = null, panel = null, view = null, wave = null, waveOn = false, last = 0, drawn = 0;

/* settle the circulation, then read one beat */
const RHYTHMS = { sinus: 'Normal sinus rhythm', afib: 'Atrial fibrillation', avBlockComplete: 'Complete heart block', pvc: 'Premature ventricular beat' };
function solve(name, rate, rhythm) {
  rhythm = rhythm || 'sinus';
  const key = name + rate + rhythm;
  if (cache.has(key)) return cache.get(key);
  const male = CONFIG.rate.male;
  CONFIG.rate.male = rate;
  const engine = createEngine();
  engine.setAutonomicEnabled(false);
  engine.setPathology(name);
  if (rhythm !== 'sinus') engine.setRhythm(rhythm);
  const beat = Math.round(60 / rate / DT);
  /* irregular rhythms are read over several beats */
  const window = rhythm === 'sinus' ? 1 : 6;
  for (let i = 0; i < beat * BEATS; i++) engine.step(DT);
  let sys = 0, dia = 1e9, lv = 0, edv = 0, esv = 1e9, la = 0, out = 0, n = 0;
  for (let i = 0; i < beat * window; i++) {
    engine.step(DT);
    if (i % 10) continue;
    const s = engine.snapshot();
    sys = Math.max(sys, s.P_ao); dia = Math.min(dia, s.P_ao); lv = Math.max(lv, s.P_lv);
    edv = Math.max(edv, s.V_lv); esv = Math.min(esv, s.V_lv);
    la += s.P_la; out += s.Q_sys; n++;
  }
  CONFIG.rate.male = male;
  const result = {
    bp: Math.round(sys) + '/' + Math.round(dia),
    lv: Math.round(lv),
    output: (out / n * 0.06).toFixed(1),
    ef: Math.round((edv - esv) / edv * 100),
    la: Math.round(la / n)
  };
  cache.set(key, result);
  return result;
}

/* ---------- 3D heart ---------- */
function snapshot() {
  const s = window.HeartBeat.state();
  return { pathologyKey: condition, pathology: condition,
    Q_mi: s.av ? 1e4 : 0, Q_tc: s.av ? 1e4 : 0, Q_ao: s.sl ? 1e4 : 0, Q_po: s.sl ? 1e4 : 0 };
}
const mesh3d = createAtlasPathology({ getSnapshot: snapshot });
const leaflets = createValveLeaflets({ getSnapshot: snapshot });

/* a narrowed valve also gets a smaller ring */
function rings(scale, valve) {
  const atlas = window.__atlasHeart;
  if (!atlas) return;
  atlas.vl.forEach(v => {
    const name = /Aortic/.test(v.P.n) ? 'aorticValve' : /Mitral/.test(v.P.n) ? 'mitralValve' : '';
    const k = name && name === valve ? scale : 1;
    splitValveMeshes(v.P.m).ring.forEach(m => m.scale.setScalar(k));
  });
}

function restoreHeart() {
  mesh3d.reset(); leaflets.reset(); rings(1, null);
  mesh3d.rebind(); leaflets.rebind();
}

/* ---------- text ---------- */
function render() {
  const rate = window.HeartBeat.bpm();
  const body = sheet.querySelector('.hbl-body');
  const main = panel.querySelector('.hbv');
  const rhythm = panel.querySelector('select');
  const active = condition !== 'none' || rhythmKey !== 'sinus';
  main.style.display = active ? 'none' : '';
  rhythm.disabled = active;
  const now = solve(condition, rate, rhythmKey), normal = solve('none', rate);
  const rows = [['Blood pressure (mmHg)', 'bp'], ['Left ventricle peak (mmHg)', 'lv'],
    ['Blood sent to body (L/min)', 'output'], ['Ejection fraction (%)', 'ef'], ['Left atrium pressure (mmHg)', 'la']];
  const murmur = PATHOLOGIES[condition].murmur;
  body.innerHTML = '<p>' + geometryFor(condition).note + '</p>' +
    '<table><tr><th></th><th>' + (active ? 'This heart' : 'Now') + '</th><th>Normal</th></tr>' +
    rows.map(r => '<tr><td>' + r[0] + '</td><td><b>' + now[r[1]] + '</b></td><td>' + normal[r[1]] + '</td></tr>').join('') + '</table>' +
    (murmur ? '<p>Murmur: heard in ' + (murmur.phase === 'systolic' ? 'systole (while the ventricles squeeze)' : 'diastole (while the ventricles fill)') + ', ' + murmur.character + '.</p>' : '');
}

function setCondition(name) {
  if (!PATHOLOGIES[name]) return;
  condition = name;
  sheet.querySelectorAll('select')[0].value = name;
  if (name === 'none') restoreHeart();
  else window.HeartBeat.setRhythm('normal');
  render();
}

function setRhythmKey(key) {
  if (!RHYTHMS[key]) return;
  rhythmKey = key;
  window.HeartBeat.setRhythm('normal');
  render();
}

/* ---------- electrical wave ---------- */
async function toggleWave(button) {
  waveOn = !waveOn;
  button.classList.toggle('on', waveOn);
  button.setAttribute('aria-pressed', waveOn);
  const box = sheet.querySelector('.hbl-wave');
  box.hidden = !waveOn;
  if (!waveOn || wave) return;
  wave = 'loading';
  try {
    const base = new URL('../../data/heart/tissue-frames', import.meta.url).href;
    const [head, bin] = await Promise.all([fetch(base + '.json'), fetch(base + '.dat')]);
    if (!head.ok || !bin.ok) throw new Error('missing frames');
    wave = createTissueSurface({ header: await head.json(), bytes: new Uint8Array(await bin.arrayBuffer()), width: 300, height: 220, scale: 7.5 });
    box.insertBefore(wave.element, box.firstChild);
  } catch (e) {
    wave = null;
    box.querySelector('p').textContent = 'The wave picture could not be loaded. Check the connection and try again.';
  }
}

/* ---------- panel ---------- */
function open(value) {
  view = value;
  sheet.hidden = !value;
  panel.parentElement.classList.toggle('hb-lab', value);
  const b = panel.querySelector('[data-lab]');
  b.classList.toggle('on', value);
  b.setAttribute('aria-pressed', value);
  if (value) { render(); requestAnimationFrame(frame); }
  else {
    condition = 'none';
    rhythmKey = 'sinus';
    sheet.querySelectorAll('select')[0].value = 'none';
    sheet.querySelectorAll('select')[1].value = 'sinus';
    restoreHeart();
    panel.querySelector('.hbv').style.display = '';
    panel.querySelector('select').disabled = false;
  }
}

function frame(t) {
  if (!view) return;
  if (panel.style.display === 'none') { open(false); return; }
  if (condition !== 'none') {
    mesh3d.update();
    leaflets.update();
    const geo = geometryFor(condition);
    rings(geo.valveScale, geo.valve);
  }
  if (waveOn && wave && wave.update && t - drawn > 60) {
    wave.update(Math.min(t - (drawn || t), 120));
    drawn = t;
  }
  if (t - last > 500) {
    last = t;
    if (sheet.dataset.rate !== String(window.HeartBeat.bpm())) { sheet.dataset.rate = window.HeartBeat.bpm(); render(); }
  }
  requestAnimationFrame(frame);
}

function build(found) {
  panel = found;
  const style = document.createElement('style');
  style.textContent = '.hb-lab #hbe{display:none}#hblab{position:absolute;z-index:8;left:8px;right:62px;bottom:calc(env(safe-area-inset-bottom,0px) + 58px);max-width:520px;max-height:40vh;overflow:auto;touch-action:pan-y;padding:8px 10px;border-radius:12px;background:rgba(8,16,22,.95);border:1px solid rgba(107,200,194,.45);color:#fff;font:11px/1.35 system-ui,sans-serif}#hblab[hidden]{display:none}#hblab .hbl-top{display:flex;gap:6px;flex-wrap:wrap}#hblab details{margin:5px 0}#hblab summary{cursor:pointer;min-height:24px}#hblab select{flex:1 1 40%;min-width:0;min-height:36px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:#14232e;color:#fff;font:12px system-ui,sans-serif}#hblab button{min-height:36px;padding:0 10px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:600 11px system-ui,sans-serif}#hblab button.on{background:#c0394a;border-color:#ff8a94}#hblab p{margin:5px 0}#hblab table{width:100%;border-collapse:collapse}#hblab td,#hblab th{text-align:right;padding:1px 4px}#hblab td:first-child{text-align:left;opacity:.8}#hblab canvas{max-width:100%;height:auto;margin:6px auto 0}#hblab small{display:block;opacity:.7}';
  document.head.appendChild(style);

  const row = document.createElement('div');
  row.className = 'hbs';
  row.innerHTML = '<button type="button" data-lab aria-pressed="false">Conditions</button>';
  panel.insertBefore(row, panel.querySelector('canvas'));
  row.firstChild.addEventListener('click', e => { e.stopPropagation(); open(sheet.hidden); });

  sheet = document.createElement('div');
  sheet.id = 'hblab';
  sheet.hidden = true;
  sheet.innerHTML = '<div class="hbl-top"><select aria-label="Heart condition">' +
    Object.keys(PATHOLOGIES).map(k => '<option value="' + k + '">' + PATHOLOGIES[k].label + '</option>').join('') +
    '</select><select aria-label="Heart rhythm">' + Object.keys(RHYTHMS).map(k => '<option value="' + k + '">' + RHYTHMS[k] + '</option>').join('') +
    '</select><button type="button" data-wave aria-pressed="false">VF wave</button><button type="button" data-shut aria-label="Close conditions">Close</button></div>' +
    '<div class="hbl-wave" hidden><p>Ventricular fibrillation: the electrical wave circles through the ventricle wall instead of giving one beat. Orange is active muscle.</p></div>' +
    '<div class="hbl-body" aria-live="polite"></div>' +
    '<details><summary>Torso model</summary><p>The torso is split into regions with different conductivity: lungs conduct 4 times worse than muscle (contrast -0.60) and the rib cage 2 times better (+0.33). The effect of these regions on the ECG is not calculated yet, so the ECG here does not use them.</p></details>' +
    '<small>Educational model, not for diagnosis. Size changes on the 3D heart are illustrative. The 3D heart, ECG and sound stay those of a normal rhythm; the table shows the chosen condition and rhythm together.</small>';
  panel.parentElement.appendChild(sheet);
  sheet.querySelectorAll('select')[0].addEventListener('change', e => setCondition(e.target.value));
  sheet.querySelectorAll('select')[1].addEventListener('change', e => setRhythmKey(e.target.value));
  sheet.querySelector('[data-wave]').addEventListener('click', e => { e.stopPropagation(); toggleWave(e.currentTarget); });
  sheet.querySelector('[data-shut]').addEventListener('click', e => { e.stopPropagation(); open(false); });
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'click'].forEach(n => sheet.addEventListener(n, e => e.stopPropagation()));
}

/* the heart panel is created by heart-beat.js the first time the live heart opens */
const wait = setInterval(() => {
  const found = document.getElementById('hbp');
  if (!found) return;
  clearInterval(wait);
  build(found);
}, 300);
