/* Valve = diode with resistance, smoothed by a sigmoid.

       Q = (pUp - pDown) / R * sigmoid(k * (pUp - pDown))

   The sigmoid stops the solver chattering when the pressure gradient crosses
   zero, which an ideal diode would do every step. */
export function valveFlow(pUp, pDown, resistance, k) {
  const dp = pUp - pDown;
  const x = k * dp;
  const s = x > 60 ? 1 : (x < -60 ? 0 : 1 / (1 + Math.exp(-x)));
  return (dp / resistance) * s;
}
