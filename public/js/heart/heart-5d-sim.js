/* Educational Heart 5D simulation helper (not for medical diagnosis). */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function pulseWindow(p, start, width) {
    var d = ((p - start) % 1 + 1) % 1;
    if (d > width) return 0;
    return Math.sin((d / width) * Math.PI);
  }

  function compute(opts) {
    var o = opts || {};
    var age = clamp(Number(o.age != null ? o.age : 30), 20, 80);
    var bpm = clamp(Number(o.bpm != null ? o.bpm : 72), 35, 200);
    var preload = clamp(Number(o.preload != null ? o.preload : 1.0), 0.6, 1.5);
    var afterload = clamp(Number(o.afterload != null ? o.afterload : 1.0), 0.6, 1.6);
    var contractility = clamp(Number(o.contractility != null ? o.contractility : 1.0), 0.5, 1.6);
    var p = ((Number(o.phase || 0) % 1) + 1) % 1;

    var ageFactor = (age - 20) / 60;
    var stiffness = +(1 + 0.55 * ageFactor).toFixed(2);
    var maxHr = Math.round(220 - age);
    var prMs = Math.round(150 + 28 * ageFactor);
    var qtcMs = Math.round(405 + 22 * ageFactor);

    var edv = Math.round(clamp(120 * preload * (1 - 0.06 * ageFactor), 65, 190));
    var esvBase = 50 * (afterload / contractility);
    var esv = Math.round(clamp(esvBase, 20, edv - 20));
    var sv = edv - esv;
    var ef = Math.round((sv / edv) * 100);

    var sysBp = Math.round(clamp((116 + 26 * ageFactor) * Math.sqrt(afterload) * (0.85 + 0.15 * contractility), 80, 210));
    var diaBp = Math.round(clamp((76 + 4 * ageFactor) * (0.8 + 0.2 * afterload) * (1 - 0.12 * ageFactor), 45, 125));
    var pulsePressure = sysBp - diaBp;

    var rrSec = 60 / bpm;
    var sysSec = clamp(0.30 - 0.0008 * (bpm - 70), 0.16, 0.34);
    var diaSec = Math.max(0.08, rrSec - sysSec);
    var diastolicFraction = +(diaSec / rrSec).toFixed(2);
    var coronaryIndex = +clamp((diastolicFraction / 0.64) / (0.85 + 0.15 * stiffness), 0.25, 1.25).toFixed(2);

    return {
      age: age,
      bpm: bpm,
      maxHr: maxHr,
      stiffness: stiffness,
      intervalsMs: { pr: prMs, qtc: qtcMs, rr: Math.round(rrSec * 1000) },
      pv: { edv: edv, esv: esv, sv: sv, ef: ef },
      bp: { systolic: sysBp, diastolic: diaBp, pulsePressure: pulsePressure },
      coronary: { diastolicFraction: diastolicFraction, perfusionIndex: coronaryIndex },
      conduction: {
        sa: +pulseWindow(p, 0.00, 0.08).toFixed(2),
        av: +pulseWindow(p, 0.09, 0.10).toFixed(2),
        his: +pulseWindow(p, 0.18, 0.06).toFixed(2),
        purkinje: +pulseWindow(p, 0.22, 0.10).toFixed(2)
      },
      sounds: {
        s1: +pulseWindow(p, 0.24, 0.05).toFixed(2),
        s2: +pulseWindow(p, 0.56, 0.05).toFixed(2),
        systolicMurmur: +pulseWindow(p, 0.28, 0.24).toFixed(2),
        diastolicMurmur: +pulseWindow(p, 0.62, 0.26).toFixed(2)
      }
    };
  }

  global.Heart5DSim = { compute: compute };
})(typeof window !== 'undefined' ? window : globalThis);
