/* Human Atlas — spiral wave (rotor) dynamics in cardiac tissue (educational only).

   Built on the BOCF tissue solver from cardiac-arrhythmia-engine.js.
   S1–S2 cross-field protocol spawns a single rotor; the phase-singularity (PS)
   tip tracker evaluates the topological charge around every 2x2 plaquette:
       phi(x,y,t) = atan2(u - u*, -(v - v*))
       n_t = (1 / 2 pi) * closed-loop line integral of grad(phi)
   (+1 counterclockwise rotor, -1 clockwise). The tip trajectory is recorded so
   rigid rotation, meander and breakup can be classified.
 */
import { createCardiacTissue } from './cardiac-arrhythmia-engine.js';

export function createSpiral(opts = {}) {
  const Nx = opts.Nx ?? 128, Ny = opts.Ny ?? 128;
  const dx = opts.dx ?? 0.25;
  const tissue = createCardiacTissue({
    Nx, Ny, dx,
    D_L: opts.D_L ?? 0.05, D_T: opts.D_T ?? 0.0125,
    fiber: opts.fiber ?? (() => 0),
  });
  const uStar = opts.uStar ?? 0.5, vStar = opts.vStar ?? 0.3;
  const tips = [];               // trajectory: {t, x, y, charge}
  let t = 0;

  function wrap(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }

  /* topological charge of every 2x2 plaquette */
  function singularities() {
    const out = [];
    const ang = (i, j) => {
      const k = j * Nx + i;
      return Math.atan2(tissue.u[k] - uStar, -(tissue.v[k] - vStar));
    };
    for (let j = 0; j < Ny - 1; j++) for (let i = 0; i < Nx - 1; i++) {
      const a = ang(i, j), b = ang(i + 1, j), c = ang(i + 1, j + 1), d = ang(i, j + 1);
      let sum = wrap(b - a) + wrap(c - b) + wrap(d - c) + wrap(a - d);
      const n = sum / (2 * Math.PI);
      if (Math.abs(n) > 0.5) out.push({ i, j, charge: Math.sign(n) });
    }
    return out;
  }

  /* S1–S2 cross-field protocol: S1 planar wave from the left, S2 applied to the
     bottom half after the S1 wave has crossed ~40% of the sheet (vulnerable
     window behind the refractory tail). */
  function s1s2(p = {}) {
    const s1 = p.s1 ?? 1.0, s2 = p.s2 ?? 1.0;
    const dur1 = p.dur1 ?? 4, dur2 = p.dur2 ?? 4, gap = p.gap ?? 25;
    const dt = p.dt ?? 0.02;
    tissue.stimulateRect(0, 0, 2, Ny, s1);
    for (let k = 0; k < Math.round(dur1 / dt); k++) { tissue.step(dt); t += dt; }
    tissue.clearStimulus();
    for (let k = 0; k < Math.round(gap / dt); k++) { tissue.step(dt); t += dt; }
    tissue.stimulateRect(0, 0, Nx, Math.floor(Ny / 2), s2);
    for (let k = 0; k < Math.round(dur2 / dt); k++) { tissue.step(dt); t += dt; }
    tissue.clearStimulus();
  }

  function step(dt = 0.02) {
    tissue.step(dt); t += dt;
    const s = singularities();
    if (s.length) {
      /* centroid of the rotor tip(s) */
      let sx = 0, sy = 0, sc = 0;
      for (const q of s) { sx += q.i; sy += q.j; sc += q.charge; }
      tips.push({ t, x: (sx / s.length) * dx, y: (sy / s.length) * dx, charge: Math.sign(sc) });
    }
    return s;
  }

  /* dominant rotation frequency from the tip trajectory: mean angular rate
     around the tip centroid. */
  function dominantFrequency() {
    if (tips.length < 8) return 0;
    const n = tips.length;
    const cx = tips.reduce((a, p) => a + p.x, 0) / n, cy = tips.reduce((a, p) => a + p.y, 0) / n;
    let total = 0;
    for (let k = 1; k < n; k++) {
      const a0 = Math.atan2(tips[k - 1].y - cy, tips[k - 1].x - cx);
      const a1 = Math.atan2(tips[k].y - cy, tips[k].x - cx);
      total += wrap(a1 - a0);
    }
    const dur = (tips[n - 1].t - tips[0].t) / 1000;   // s
    if (dur <= 0) return 0;
    return Math.abs(total / (2 * Math.PI)) / dur;      // Hz
  }

  return { Nx, Ny, dx, tissue, tips, s1s2, step, singularities, dominantFrequency, t: () => t };
}

export default { createSpiral };
