/* Human Atlas — sparse matrix (CSR) utilities (educational only).

   CSR builder, sparse matrix–vector product (SpMV), Reverse Cuthill–McKee
   bandwidth-reduction reordering and a fill-in comparison vs dense storage.
 */
export function toCSR(rows) {
  const n = rows.length;
  let nnz = 0;
  for (const r of rows) for (let j = 0; j < r.length; j++) if (r[j] !== 0) nnz++;
  const values = new Float64Array(nnz), colIdx = new Int32Array(nnz), rowPtr = new Int32Array(n + 1);
  let k = 0;
  for (let i = 0; i < n; i++) {
    rowPtr[i] = k;
    for (let j = 0; j < rows[i].length; j++) {
      if (rows[i][j] !== 0) { values[k] = rows[i][j]; colIdx[k] = j; k++; }
    }
  }
  rowPtr[n] = k;
  return { n, nnz, values, colIdx, rowPtr };
}

export function spmv(csr, x) {
  const out = new Float64Array(csr.n);
  for (let i = 0; i < csr.n; i++) {
    let s = 0;
    for (let k = csr.rowPtr[i]; k < csr.rowPtr[i + 1]; k++) s += csr.values[k] * x[csr.colIdx[k]];
    out[i] = s;
  }
  return out;
}

/* Reverse Cuthill–McKee reordering of a symmetric sparsity pattern */
export function rcm(csr) {
  const n = csr.n;
  const adj = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let k = csr.rowPtr[i]; k < csr.rowPtr[i + 1]; k++) {
    const j = csr.colIdx[k];
    if (j !== i) adj[i].push(j);
  }
  for (let i = 0; i < n; i++) adj[i].sort((a, b) => a - b);
  const deg = adj.map((a) => a.length);
  const start = deg.indexOf(Math.min(...deg));
  const order = [], visited = new Uint8Array(n);
  let frontier = [start];
  while (order.length < n) {
    if (frontier.length === 0) {
      const next = deg.findIndex((_, i) => !visited[i]);
      if (next < 0) break;
      frontier = [next];
    }
    frontier.sort((a, b) => deg[a] - deg[b]);
    const v = frontier.shift();
    if (visited[v]) continue;
    visited[v] = 1; order.push(v);
    for (const u of adj[v]) if (!visited[u]) frontier.push(u);
  }
  return order.reverse();
}

export function bandwidth(csr, order = null) {
  const n = csr.n;
  const pos = new Int32Array(n);
  for (let i = 0; i < n; i++) pos[order ? order[i] : i] = i;
  let bw = 0;
  for (let i = 0; i < n; i++) for (let k = csr.rowPtr[i]; k < csr.rowPtr[i + 1]; k++) {
    bw = Math.max(bw, Math.abs(pos[i] - pos[csr.colIdx[k]]));
  }
  return bw;
}

export default { toCSR, spmv, rcm, bandwidth };
