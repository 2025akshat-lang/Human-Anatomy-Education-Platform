/* Human Atlas — stochastic vascular network (educational only).

   Murray's law (r_parent^3 = r_1^3 + r_2^3) stochastic space-filling
   arterial tree generator (CCO-style) solving Kirchhoff Poiseuille pressures
   and branch flow distribution.  Units: um, mmHg, mL/min.
 */
export const VASCULAR = {
  N: 40,                  // terminal nodes
  rootRadius: 200,        // um
  domain: 1000,           // um square
  perfusion: 0.5,         // mmHg·min/mL at the terminals
  inflow: 1.0,            // mL/min root inflow
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Murray's law bifurcation: r1, r2 from the parent radius and a random split */
export function murraySplit(rParent, frac, rng) {
  const r1 = rParent * Math.cbrt(frac), r2 = rParent * Math.cbrt(1 - frac);
  return [r1, r2];
}

export function createVascularTree(opts = {}) {
  const P = Object.assign({}, VASCULAR, opts);
  const rng = mulberry32(P.seed);
  /* nodes: {x, y, parent, radius, flow, pressure} */
  const nodes = [{ x: P.domain / 2, y: P.domain / 2, parent: -1, radius: P.rootRadius, flow: P.inflow }];
  let frontier = [0];
  while (nodes.length < P.N) {
    const pIdx = frontier[Math.floor(rng() * frontier.length)];
    const p = nodes[pIdx];
    const frac = 0.4 + 0.2 * rng();
    const [r1, r2] = murraySplit(p.radius, frac, rng);
    for (const r of [r1, r2]) {
      const ang = rng() * 2 * Math.PI;
      const dist = P.domain * 0.08;
      nodes.push({
        x: Math.max(0, Math.min(P.domain, p.x + Math.cos(ang) * dist)),
        y: Math.max(0, Math.min(P.domain, p.y + Math.sin(ang) * dist)),
        parent: pIdx, radius: Math.max(5, r), flow: 0,
      });
    }
    frontier = frontier.filter((i) => i !== pIdx);
    frontier.push(nodes.length - 2, nodes.length - 1);
    if (frontier.length > 30) frontier.splice(0, frontier.length - 30);
  }

  /* Kirchhoff: Poiseuille resistance R = 8 mu L / (pi r^4), flow conservation */
  function solveFlows() {
    /* propagate terminal flows backwards: each leaf gets equal share */
    const leaves = [];
    for (let i = 0; i < nodes.length; i++) if (!nodes.some((nd) => nd.parent === i)) leaves.push(i);
    for (const i of leaves) nodes[i].flow = P.inflow / leaves.length;
    for (let i = nodes.length - 1; i > 0; i--) {
      const nd = nodes[i];
      if (nd.parent >= 0) nodes[nd.parent].flow = (nodes[nd.parent].flow || 0) + nd.flow;
    }
    nodes[0].flow = P.inflow;
    /* pressures via Poiseuille drop along each edge */
    nodes[0].pressure = 100;
    for (let i = 1; i < nodes.length; i++) {
      const nd = nodes[i], par = nodes[nd.parent];
      const L = Math.hypot(nd.x - par.x, nd.y - par.y);
      const R = 8 * 1e-3 * L / (Math.PI * Math.pow(nd.radius, 4));
      nd.pressure = par.pressure - R * nd.flow;
    }
    return nodes;
  }

  return { P, nodes, solveFlows, murraySplit };
}

export default { VASCULAR, murraySplit, mulberry32, createVascularTree };
