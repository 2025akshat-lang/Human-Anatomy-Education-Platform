/* Numerically guarded logistic. Clamped because exp() overflows past ~700. */
export function logistic(x) {
  if (x > 60) return 1;
  if (x < -60) return 0;
  return 1 / (1 + Math.exp(-x));
}
