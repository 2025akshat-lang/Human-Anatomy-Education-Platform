/* Human Atlas — taste receptor transduction (educational only).
   Sweet/bitter/umami GPCR vs ENaC salt / proton sour currents. */
export const TASTE = { sweet: 0, bitter: 0, umami: 0, salt: 0, sour: 0 };
export function createTasteTransduction(opts = {}) {
  const P = Object.assign({}, TASTE, opts);
  function step() {
    const gpcr = (x) => x / (1 + x);
    const sweet = gpcr(P.sweet), bitter = gpcr(P.bitter), umami = gpcr(P.umami);
    const salt = P.salt / (1 + P.salt), sour = 1 / (1 + Math.exp(-(P.sour - 0.5) * 8));
    return { sweet, bitter, umami, salt, sour, total: sweet + bitter + umami + salt + sour };
  }
  return { P, step };
}
export default { TASTE, createTasteTransduction };
