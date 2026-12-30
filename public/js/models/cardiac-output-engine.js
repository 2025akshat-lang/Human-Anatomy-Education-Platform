/* Human Atlas — rate-dependent cardiac output (educational only).

   CO = HR * SV with a diastolic filling-time limitation: the available filling
   time is  t_diastole = 60/HR - t_systole  and SV falls as filling time drops,
   so cardiac output peaks and then declines at extreme tachycardia.
   Units: beats/min, mL, L/min, s.
 */
export const CO = { HR: 70, SVmax: 90, tSystole: 0.30, tauFill: 0.25 };

export function strokeVolumeAtHR(hr, p = CO) {
  const T = 60 / Math.max(hr, 1e-6);
  const tDia = Math.max(0, T - p.tSystole);
  /* mono-exponential filling: SV ~ SVmax (1 - exp(-t_dia / tau)) */
  return p.SVmax * (1 - Math.exp(-tDia / p.tauFill));
}

export function cardiacOutput(hr, p = CO) {
  if (!Number.isFinite(arguments[0]) || arguments[0] <= 0) throw new RangeError("HR must be a positive finite number");
  return hr * strokeVolumeAtHR(hr, p) / 1000;      // L/min
}

export function createCardiacOutput(opts = {}) {
  const P = Object.assign({}, CO, opts);
  function curve(hrFrom = 40, hrTo = 220, n = 40) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const hr = hrFrom + (hrTo - hrFrom) * i / (n - 1);
      out.push({ HR: hr, SV: strokeVolumeAtHR(hr, P), CO: cardiacOutput(hr, P) });
    }
    return out;
  }
  function peak() {
    let best = { HR: 0, CO: 0 };
    for (const pt of curve(40, 220, 90)) if (pt.CO > best.CO) best = pt;
    return best;
  }
  return { P, sv: (hr) => strokeVolumeAtHR(hr, P), co: (hr) => cardiacOutput(hr, P), curve, peak };
}

export default { CO, strokeVolumeAtHR, cardiacOutput, createCardiacOutput };
