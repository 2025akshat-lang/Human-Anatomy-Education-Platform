/* Classical fourth-order Runge-Kutta with preallocated scratch buffers.

   Allocating inside the integrator is the single easiest way to make a
   simulation stutter: this runs ~20,000 times per second of model time. */
const N = 16;
const k1 = new Float64Array(N), k2 = new Float64Array(N),
      k3 = new Float64Array(N), k4 = new Float64Array(N),
      yt = new Float64Array(N);

export function rk4Step(t, y, dt, n, deriv) {
  let i;
  deriv(t, y, k1);
  for (i = 0; i < n; i++) yt[i] = y[i] + 0.5 * dt * k1[i];
  deriv(t + 0.5 * dt, yt, k2);
  for (i = 0; i < n; i++) yt[i] = y[i] + 0.5 * dt * k2[i];
  deriv(t + 0.5 * dt, yt, k3);
  for (i = 0; i < n; i++) yt[i] = y[i] + dt * k3[i];
  deriv(t + dt, yt, k4);
  for (i = 0; i < n; i++) {
    y[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return y;
}
