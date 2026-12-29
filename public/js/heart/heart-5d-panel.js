/* Educational Heart 5D interactive controls & S1/S2 Web Audio synth (not for medical diagnosis). */
(function (global) {
  'use strict';

  var audioCtx = null;
  var lastS1 = false;
  var lastS2 = false;

  function ensureAudio() {
    if (!audioCtx) {
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playThump(freq, dur, gainPeak) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var now = ctx.currentTime;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      var t = i / ctx.sampleRate;
      var env = Math.sin(Math.min(1, t / 0.018) * Math.PI * 0.5) * Math.exp(-t * (freq < 60 ? 22 : 28));
      d[i] = (Math.sin(2 * Math.PI * freq * t) * 0.8 + (Math.random() * 2 - 1) * 0.25) * env;
    }
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = freq < 60 ? 120 : 155;
    var g = ctx.createGain();
    g.gain.value = gainPeak;
    src.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  function playMurmur(dur, gainPeak) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 1.4;
    var gain = ctx.createGain();
    var now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + dur * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function mount(container, opts) {
    if (!container || !global.Heart5DSim) return null;
    var state = {
      age: 30,
      preload: 1.0,
      afterload: 1.0,
      contractility: 1.0,
      murmur: 'none',
      sound: false
    };
    var getBpm = (opts && opts.getBpm) || function () {
      return global.HeartBeat && global.HeartBeat.bpm ? global.HeartBeat.bpm() : 72;
    };

    var box = document.createElement('div');
    box.className = 'heart-5d-box';
    box.style.cssText = 'padding:10px;border:1px solid #2f3a4a;border-radius:8px;background:#121822;color:#e6edf5;font:12px/1.4 system-ui,sans-serif;margin-top:8px;';
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
        '<b>5D Physiology Sandbox (Study Only)</b>' +
        '<button type="button" data-role="snd" style="padding:3px 8px;border-radius:5px;border:1px solid #445368;background:#1c2635;color:#fff;font-size:11px;">Lub-Dub: OFF</button>' +
      '</div>' +
      '<label style="display:block;margin:4px 0;">Age: <span data-v="age">30</span> yrs <input data-k="age" type="range" min="20" max="80" step="1" value="30" style="width:100%;"></label>' +
      '<label style="display:block;margin:4px 0;">Preload (EDV): <span data-v="preload">1.00</span>x <input data-k="preload" type="range" min="0.6" max="1.5" step="0.05" value="1.0" style="width:100%;"></label>' +
      '<label style="display:block;margin:4px 0;">Afterload: <span data-v="afterload">1.00</span>x <input data-k="afterload" type="range" min="0.6" max="1.6" step="0.05" value="1.0" style="width:100%;"></label>' +
      '<label style="display:block;margin:4px 0;">Contractility: <span data-v="contractility">1.00</span>x <input data-k="contractility" type="range" min="0.5" max="1.6" step="0.05" value="1.0" style="width:100%;"></label>' +
      '<label style="display:block;margin:4px 0;">Murmur: <select data-k="murmur" style="background:#1c2635;color:#fff;border:1px solid #445368;border-radius:4px;padding:2px 4px;">' +
        '<option value="none">None</option>' +
        '<option value="systolic">Systolic</option>' +
        '<option value="diastolic">Diastolic</option>' +
      '</select></label>' +
      '<div data-role="out" style="margin-top:6px;padding-top:6px;border-top:1px solid #263140;font-size:11px;color:#b8c7d9;"></div>' +
      '<div data-role="cond" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:6px;font-size:10px;text-align:center;">' +
        '<div data-n="sa" style="padding:3px;border-radius:4px;background:#1c2430;">SA</div>' +
        '<div data-n="av" style="padding:3px;border-radius:4px;background:#1c2430;">AV</div>' +
        '<div data-n="his" style="padding:3px;border-radius:4px;background:#1c2430;">His</div>' +
        '<div data-n="purkinje" style="padding:3px;border-radius:4px;background:#1c2430;">Purkinje</div>' +
      '</div>';
    container.appendChild(box);

    var out = box.querySelector('[data-role="out"]');
    var sndBtn = box.querySelector('[data-role="snd"]');
    var nodeEls = {
      sa: box.querySelector('[data-n="sa"]'),
      av: box.querySelector('[data-n="av"]'),
      his: box.querySelector('[data-n="his"]'),
      purkinje: box.querySelector('[data-n="purkinje"]')
    };

    sndBtn.onclick = function () {
      state.sound = !state.sound;
      if (state.sound) ensureAudio();
      sndBtn.textContent = state.sound ? 'Lub-Dub: ON' : 'Lub-Dub: OFF';
    };

    box.querySelectorAll('input, select').forEach(function (el) {
      el.oninput = function () {
        var k = el.getAttribute('data-k');
        state[k] = k === 'murmur' ? el.value : Number(el.value);
        var span = box.querySelector('[data-v="' + k + '"]');
        if (span) span.textContent = k === 'age' ? String(state[k]) : state[k].toFixed(2);
      };
    });

    var start = performance.now();
    var timer = setInterval(function () {
      var bpm = getBpm();
      var periodMs = (60 / Math.max(35, bpm)) * 1000;
      var phase = ((performance.now() - start) % periodMs) / periodMs;
      var res = global.Heart5DSim.compute({
        age: state.age,
        bpm: bpm,
        preload: state.preload,
        afterload: state.afterload,
        contractility: state.contractility,
        phase: phase
      });

      out.textContent =
        'BP ' + res.bp.systolic + '/' + res.bp.diastolic + ' mmHg (PP ' + res.bp.pulsePressure + ') | ' +
        'EDV ' + res.pv.edv + ' / ESV ' + res.pv.esv + ' mL | EF ' + res.pv.ef + '% | ' +
        'PR ' + res.intervalsMs.pr + ' ms | QTc ' + res.intervalsMs.qtc + ' ms | ' +
        'Coronary ' + Math.round(res.coronary.perfusionIndex * 100) + '%';

      ['sa', 'av', 'his', 'purkinje'].forEach(function (k) {
        var v = res.conduction[k];
        nodeEls[k].style.background = v > 0.15 ? 'rgba(255,138,61,' + (0.25 + v * 0.75).toFixed(2) + ')' : '#1c2430';
        nodeEls[k].style.color = v > 0.45 ? '#10141a' : '#cfd9e6';
      });

      var s1Now = res.sounds.s1 > 0.45;
      var s2Now = res.sounds.s2 > 0.45;
      if (state.sound && s1Now && !lastS1) {
        playThump(52, 0.14, 0.85);
        if (state.murmur === 'systolic') playMurmur(0.16, 0.035);
      }
      if (state.sound && s2Now && !lastS2) {
        playThump(66, 0.11, 0.65);
        if (state.murmur === 'diastolic') playMurmur(0.18, 0.03);
      }
      lastS1 = s1Now;
      lastS2 = s2Now;
    }, 50);

    return {
      destroy: function () {
        clearInterval(timer);
        if (box.parentNode) box.parentNode.removeChild(box);
      }
    };
  }

  global.Heart5DPanel = { mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
