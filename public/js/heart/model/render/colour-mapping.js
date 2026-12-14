/* Colour maps for the 5D view.

   Everything here is a linear interpolation between two endpoints in sRGB.
   Kept deliberately simple and explicit: a colour map that is hard to read
   off the code is a colour map nobody trusts. */

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(x) {
  return x < 0 ? 0 : (x > 1 ? 1 : x);
}

/* Pressure, 0..200 mmHg: deep blue at low pressure, deep red at high. */
const PRESSURE_LOW = { r: 0.16, g: 0.32, b: 0.68 };
const PRESSURE_HIGH = { r: 0.78, g: 0.16, b: 0.14 };

export function pressureColour(pressure, maxPressure) {
  const max = maxPressure === undefined ? 200 : maxPressure;
  const t = clamp01(pressure / max);
  return {
    r: lerp(PRESSURE_LOW.r, PRESSURE_HIGH.r, t),
    g: lerp(PRESSURE_LOW.g, PRESSURE_HIGH.g, t),
    b: lerp(PRESSURE_LOW.b, PRESSURE_HIGH.b, t)
  };
}

/* Blood oxygenation, 0..1: dark venous red to bright arterial red.
   The two endpoints are the standard anatomical-model convention. */
const VENOUS = { r: 0.42, g: 0.24, b: 0.42 };
const ARTERIAL = { r: 0.85, g: 0.14, b: 0.16 };

export function bloodColour(oxygenSaturation) {
  const t = clamp01(oxygenSaturation);
  return {
    r: lerp(VENOUS.r, ARTERIAL.r, t),
    g: lerp(VENOUS.g, ARTERIAL.g, t),
    b: lerp(VENOUS.b, ARTERIAL.b, t)
  };
}

/* Electrical activation, 0..1: how brightly a patch of tissue should glow
   while the depolarisation wavefront is passing through it. */
const RESTING = { r: 0.28, g: 0.30, b: 0.36 };
const ACTIVE = { r: 1.00, g: 0.82, b: 0.25 };

export function activationColour(activation) {
  const t = clamp01(activation);
  return {
    r: lerp(RESTING.r, ACTIVE.r, t),
    g: lerp(RESTING.g, ACTIVE.g, t),
    b: lerp(RESTING.b, ACTIVE.b, t)
  };
}

/* A CSS string, for canvas 2D traces and HTML overlays. */
export function toCss(c) {
  return 'rgb(' + Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' +
         Math.round(c.b * 255) + ')';
}
