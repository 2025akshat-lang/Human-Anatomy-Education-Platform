/* Human Atlas — arterial blood-pressure waveform (educational only).

   Forward systolic ejection wave + reflected diastolic wave + dicrotic-notch
   closure over a Windkessel exponential decay.  Reports SBP, DBP, MAP and the
   pulse pressure.  Units: mmHg, s.
 */
export const BPW = {
  HR: 70,
  SBP: 120, DBP: 80,
  tau: 1.2,                // s Windkessel time constant
  reflGain: 0.35,          // reflection amplitude fraction
  reflDelay: 0.18,         // s round-trip reflection delay
  dt: 0.005,               // s
};

export function createBPWaveform(opts = {}) {
  const P = Object.assign({}, BPW, opts);
  const T = 60 / P.HR;
  const PP = P.SBP - P.DBP;
  const samples = Math.round(T / P.dt);
  const wave = new Float32Array(samples);

  /* one beat: systolic ejection (half-sine), reflected wave, dicrotic notch */
  for (let i = 0; i < samples; i++) {
    const t = i * P.dt;
    let p = P.DBP;
    const tsys = 0.32 * T;
    if (t < tsys) p += PP * 0.85 * Math.pow(Math.sin(Math.PI * t / tsys), 1.2);
    else p += PP * 0.85 * Math.exp(-(t - tsys) / P.tau);
    /* reflected wave arrives at reflDelay */
    const tr = t - P.reflDelay;
    if (tr > 0) p += P.reflGain * PP * 0.5 * Math.exp(-tr / (0.4 * P.tau)) * Math.sin(Math.PI * Math.min(1, tr / (0.5 * tsys)));
    /* dicrotic notch */
    if (t > tsys && t < tsys + 0.06) p -= 0.08 * PP * Math.exp(-Math.pow((t - tsys - 0.02) / 0.015, 2));
    wave[i] = Math.max(P.DBP * 0.9, p);
  }

  function stats() {
    let sbp = 0, dbp = Infinity, mean = 0;
    for (let i = 0; i < samples; i++) { sbp = Math.max(sbp, wave[i]); dbp = Math.min(dbp, wave[i]); mean += wave[i]; }
    mean /= samples;
    return { SBP: sbp, DBP: dbp, MAP: mean, PP: sbp - dbp };
  }

  return { P, wave, dt: P.dt, stats };
}

export default { BPW, createBPWaveform };
