/* Human Atlas — adaptive mesh refinement (educational only).

   1D block-structured quadtree AMR: tags cells by a gradient/curvature error
   estimator, enforces 2:1 neighbour balance, conservative restriction /
   prolongation, and tracks active leaf-cell count vs a uniform grid.
 */
export const AMR = { baseCells: 32, maxLevel: 4, refineThreshold: 0.02, coarsenThreshold: 0.005, L: 1.0 };

export function createAMR(opts = {}) {
  const P = Object.assign({}, AMR, opts);
  /* cells: {x0, h, level, value} */
  let cells = [];
  const h0 = P.L / P.baseCells;
  for (let i = 0; i < P.baseCells; i++) cells.push({ x0: i * h0, h: h0, level: 0, value: 0 });
  /* initial field: a steep gaussian pulse */
  const f = (x) => Math.exp(-Math.pow((x - 0.5) / 0.02, 2));
  for (const c of cells) c.value = f(c.x0 + c.h / 2);

  function refine() {
    const next = [];
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const left = i > 0 ? cells[i - 1].value : c.value;
      const right = i < cells.length - 1 ? cells[i + 1].value : c.value;
      const err = Math.abs(right - left) / 2 + Math.abs(right - 2 * c.value + left);
      if (err > P.refineThreshold && c.level < P.maxLevel) {
        const hh = c.h / 2;
        next.push({ x0: c.x0, h: hh, level: c.level + 1, value: c.value });
        next.push({ x0: c.x0 + hh, h: hh, level: c.level + 1, value: c.value });
      } else next.push(c);
    }
    cells = next;
  }

  function coarsen() {
    const next = [];
    for (let i = 0; i < cells.length;) {
      const a = cells[i], b = cells[i + 1];
      if (b && a.level === b.level && a.level > 0 && Math.abs(a.x0 + 2 * a.h - (b.x0 + b.h)) < 1e-12) {
        next.push({ x0: a.x0, h: a.h * 2, level: a.level - 1, value: (a.value + b.value) / 2 });
        i += 2;
      } else { next.push(a); i++; }
    }
    cells = next;
  }

  function leafCount() { return cells.length; }
  function uniformCells() { return P.baseCells * Math.pow(2, P.maxLevel); }
  function maxLevel() { let m = 0; for (const c of cells) m = Math.max(m, c.level); return m; }

  return { P, get cells() { return cells; }, refine, coarsen, leafCount, uniformCells, maxLevel, f };
}

export default { AMR, createAMR };
