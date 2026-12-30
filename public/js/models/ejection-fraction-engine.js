/* Human Atlas — ejection fraction from LV geometry (educational only).

   Thick-walled prolate-spheroid LV shell model: mid-wall fibre shortening
   relates cavity volume, wall thickness and EF = (EDV - ESV)/EDV.
   Contrasts concentric (thick wall, small cavity) and dilated (thin wall, large
   cavity) geometry at matched fibre strain.  Units: mL, cm.
 */
export const EF = {
  EDV: 120,               // mL end-diastolic volume
  wallThickness: 1.0,     // cm end-diastolic wall thickness
  fibreShortening: 0.20,  // mid-wall circumferential fibre shortening fraction
  longAxisRatio: 2.0,     // long / short axis of the prolate spheroid
};

/* cavity volume of a prolate spheroid from its short-axis radius and long axis */
export function spheroidVolume(r, ratio = 2.0) {
  return (4 / 3) * Math.PI * r * r * (r * ratio);
}

export function ejectionFraction(p = EF) {
  /* at matched mid-wall fibre shortening the mid-wall radius shrinks by the
     fibre-shortening fraction; the cavity radius follows from wall geometry */
  const V = p.EDV;
  const rED = Math.cbrt(V / ((4 / 3) * Math.PI * p.longAxisRatio));
  const rMid = rED + p.wallThickness / 2;
  const rMidES = rMid * (1 - p.fibreShortening);
  const rES = Math.max(0.05, rMidES - p.wallThickness / 2);
  const ESV = spheroidVolume(rES, p.longAxisRatio);
  return { EDV: V, ESV, SV: V - ESV, EF: (V - ESV) / V };
}

export function createEjectionFraction(opts = {}) {
  const P = Object.assign({}, EF, opts);
  const concentric = () => ejectionFraction(Object.assign({}, P, { wallThickness: P.wallThickness * 1.4, EDV: P.EDV * 0.8 }));
  const dilated = () => ejectionFraction(Object.assign({}, P, { wallThickness: P.wallThickness * 0.7, EDV: P.EDV * 1.6 }));
  return { P, ef: () => ejectionFraction(P), concentric, dilated };
}

export default { EF, spheroidVolume, ejectionFraction, createEjectionFraction };
