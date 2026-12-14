/* Gaussian with the time difference wrapped into [-T/2, T/2), so a peak that
   sits near the cycle boundary is still found on the other side of it. */
export function gaussianWrapped(t, mu, sigma, period) {
  let d = (t - mu + 0.5 * period) % period;
  if (d < 0) d += period;
  d -= 0.5 * period;
  return Math.exp(-0.5 * (d / sigma) * (d / sigma));
}
