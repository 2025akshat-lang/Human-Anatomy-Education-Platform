import { activationColour } from './colour-mapping.js';
import { createTissuePlayer } from './tissue-view.js';
import { projectPoint } from './tissue-canvas.js';

/* The tissue as a surface, not a cloud of dots.

   A point cloud shows where the tissue is; a surface shows its shape. The
   difference matters most in fibrillation, where the wavefront is a sheet
   moving through a wall and dots cannot convey that.

   The geometry is static -- the mask does not change -- so the surface is
   extracted ONCE and only the colours are recomputed per frame. That is the
   whole reason this is affordable: extracting a surface every frame would be
   thousands of times more work than recolouring one.

   Extraction is the standard boundary walk: for every tissue cell, look at its
   six neighbours, and emit a quad wherever the neighbour is not tissue. Faces
   between two tissue cells are interior and are dropped, which is what makes
   the result a surface rather than a pile of cubes. */

/* Rebuild the occupancy mask from the cell list the exporter wrote.

   The frame buffer cannot be used for this: a resting cell and an empty cell
   both store 0, so the mask is not recoverable from the potential alone. The
   header's cellIndices is the authoritative list. */
export function maskFromCells(header) {
  const n = header.nx * header.ny * header.nz;
  const mask = new Uint8Array(n);
  const idx = header.cellIndices;
  for (let i = 0; i < idx.length; i++) mask[idx[i]] = 1;
  return mask;
}

/* Extract the boundary surface.

   Returns vertices as a flat [x, y, z] array, quads as four vertex indices
   each, and the cell each quad belongs to so it can be coloured. */
/* Taubin smoothing: a shrinking pass followed by an inflating pass, so the
   blocky steps round off without the surface collapsing. The vertices are
   shared between quads, so each one averages its real neighbours. */
function smoothPositions(positions, quads, count, passes) {
  const nb = Array.from({ length: count }, () => new Set());
  for (let q = 0; q < quads.length; q += 4) {
    for (let k = 0; k < 4; k++) {
      nb[quads[q + k]].add(quads[q + (k + 1) % 4]);
      nb[quads[q + k]].add(quads[q + (k + 3) % 4]);
    }
  }
  const next = new Float32Array(positions.length);
  const pass = f => {
    for (let i = 0; i < count; i++) {
      let sx = 0, sy = 0, sz = 0, n = 0;
      nb[i].forEach(j => { sx += positions[j * 3]; sy += positions[j * 3 + 1]; sz += positions[j * 3 + 2]; n++; });
      for (let c = 0; c < 3; c++) {
        const mean = [sx, sy, sz][c] / (n || 1);
        next[i * 3 + c] = n ? positions[i * 3 + c] + f * (mean - positions[i * 3 + c]) : positions[i * 3 + c];
      }
    }
    positions.set(next);
  };
  for (let p = 0; p < passes; p++) { pass(0.5); pass(-0.53); }
}

export function extractSurface(mask, nx, ny, nz, smooth) {
  const nxy = nx * ny;

  const vertices = [];
  const vertexIndex = new Map();
  const quads = [];
  const quadCell = [];

  function vid(x, y, z) {
    const key = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791);
    const hit = vertexIndex.get(key);
    if (hit !== undefined) {
      /* hash collision guard: verify the stored vertex really matches */
      const v = vertices[hit];
      if (v[0] === x && v[1] === y && v[2] === z) return hit;
    }
    const index = vertices.length;
    vertices.push([x, y, z]);
    vertexIndex.set(key, index);
    return index;
  }

  /* Half-cell offset.

     Cell INDICES run 0..n-1, but cell CORNERS run 0..n. Centring on (n-1)/2
     therefore leaves the surface half a cell off the origin -- a full-grid
     block came out with a mean corner x of 0.5 instead of 0. The corner span
     is what has to be centred, so the divisor is n/2. */
  const cx = nx / 2, cy = ny / 2, cz = nz / 2;

  for (let z = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = z * nxy + y * nx + x;
        if (!mask[i]) continue;

        /* six neighbours; a quad goes on every face that faces empty space */
        const faces = [
          { d: x > 0 ? i - 1 : -1, v: [[x, y, z], [x, y + 1, z], [x, y + 1, z + 1], [x, y, z + 1]] },
          { d: x < nx - 1 ? i + 1 : -1, v: [[x + 1, y, z], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z]] },
          { d: y > 0 ? i - nx : -1, v: [[x, y, z], [x, y, z + 1], [x + 1, y, z + 1], [x + 1, y, z]] },
          { d: y < ny - 1 ? i + nx : -1, v: [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] },
          { d: z > 0 ? i - nxy : -1, v: [[x, y, z], [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z]] },
          { d: z < nz - 1 ? i + nxy : -1, v: [[x, y, z + 1], [x, y + 1, z + 1], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]] }
        ];

        for (let f = 0; f < faces.length; f++) {
          const nb = faces[f].d;
          /* outside the grid, or a neighbour that is not tissue */
          if (nb >= 0 && mask[nb]) continue;

          const v = faces[f].v;
          const a = vid(v[0][0], v[0][1], v[0][2]);
          const b = vid(v[1][0], v[1][1], v[1][2]);
          const c = vid(v[2][0], v[2][1], v[2][2]);
          const d = vid(v[3][0], v[3][1], v[3][2]);
          quads.push(a, b, c, d);
          quadCell.push(i);
        }
      }
    }
  }

  /* centre on the origin and scale to grid units */
  const positions = new Float32Array(vertices.length * 3);
  for (let i = 0; i < vertices.length; i++) {
    positions[i * 3] = vertices[i][0] - cx;
    positions[i * 3 + 1] = vertices[i][1] - cy;
    positions[i * 3 + 2] = vertices[i][2] - cz;
  }

  if (smooth) smoothPositions(positions, quads, vertices.length, smooth.passes || 5);

  return {
    positions,
    quads: Int32Array.from(quads),
    quadCell: Int32Array.from(quadCell),
    vertexCount: vertices.length,
    quadCount: quads.length / 4
  };
}

/* Project every vertex once, then order the quads back to front. */
export function projectSurface(surface, angle, options) {
  const projected = new Float32Array(surface.vertexCount * 3);
  for (let i = 0; i < surface.vertexCount; i++) {
    const p = projectPoint(
      surface.positions[i * 3],
      surface.positions[i * 3 + 1],
      surface.positions[i * 3 + 2],
      angle, options
    );
    projected[i * 3] = p[0];
    projected[i * 3 + 1] = p[1];
    projected[i * 3 + 2] = p[2];
  }

  const order = new Int32Array(surface.quadCount);
  const depths = new Float32Array(surface.quadCount);
  for (let q = 0; q < surface.quadCount; q++) {
    const a = surface.quads[q * 4], b = surface.quads[q * 4 + 1];
    const c = surface.quads[q * 4 + 2], d = surface.quads[q * 4 + 3];
    depths[q] = (projected[a * 3 + 2] + projected[b * 3 + 2] +
                 projected[c * 3 + 2] + projected[d * 3 + 2]) / 4;
    order[q] = q;
  }

  const sorted = Array.prototype.slice.call(order);
  sorted.sort((p, q) => depths[q] - depths[p]);

  return { projected, order: sorted, depths };
}

/* Paint the quads, farthest first. */
export function drawSurface(ctx, surface, projected, colours, order, options) {
  const o = options || {};
  const stroke = o.stroke;
  let drawn = 0;

  for (let k = 0; k < order.length; k++) {
    const q = order[k];
    const cell = surface.quadCell[q];

    const i0 = surface.quads[q * 4], i1 = surface.quads[q * 4 + 1];
    const i2 = surface.quads[q * 4 + 2], i3 = surface.quads[q * 4 + 3];

    /* facing the viewer = bright, edge-on = darker: gives the smooth surface its shape */
    let light = 1;
    if (o.shade) {
      const ax = projected[i1 * 3] - projected[i0 * 3], ay = projected[i1 * 3 + 1] - projected[i0 * 3 + 1];
      const bx = projected[i3 * 3] - projected[i0 * 3], by = projected[i3 * 3 + 1] - projected[i0 * 3 + 1];
      const area = Math.abs(ax * by - ay * bx);
      const size = Math.hypot(ax, ay) * Math.hypot(bx, by) || 1;
      light = 0.6 + 0.4 * Math.min(1, area / size);
    }
    const r = Math.round(colours[cell * 3] * 255 * light);
    const g = Math.round(colours[cell * 3 + 1] * 255 * light);
    const b = Math.round(colours[cell * 3 + 2] * 255 * light);
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';

    ctx.beginPath();
    ctx.moveTo(projected[i0 * 3], projected[i0 * 3 + 1]);
    ctx.lineTo(projected[i1 * 3], projected[i1 * 3 + 1]);
    ctx.lineTo(projected[i2 * 3], projected[i2 * 3 + 1]);
    ctx.lineTo(projected[i3 * 3], projected[i3 * 3 + 1]);
    ctx.closePath();
    ctx.fill();

    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    drawn++;
  }
  return drawn;
}

/* A viewer that draws the surface instead of the point cloud.

   Same inputs as createTissueCanvas, so it is a drop-in replacement. */
export function createTissueSurface(options) {
  const o = options || {};
  const doc = o.document || (typeof document !== 'undefined' ? document : null);
  if (!doc) throw new Error('tissue-surface: no document available');

  const header = o.header;
  const bytes = o.bytes;
  if (!header || !bytes) throw new Error('tissue-surface: header and bytes are required');

  const player = createTissuePlayer(header, bytes);
  const mask = maskFromCells(header);
  const surface = extractSurface(mask, header.nx, header.ny, header.nz, { passes: 14 });
  const cellIndices = Int32Array.from(header.cellIndices);

  const width = o.width === undefined ? 260 : o.width;
  const height = o.height === undefined ? 200 : o.height;
  const spin = o.spin === undefined ? 0.35 : o.spin;
  const scale = o.scale === undefined ? 4.2 : o.scale;

  const canvas = doc.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '8px';

  const ctx = canvas.getContext('2d');
  const colours = new Float32Array(header.nx * header.ny * header.nz * 3);

  let angle = 0;
  let elapsed = 0;
  let running = true;

  function draw() {
    if (!ctx) return 0;
    const frame = player.frameAt(elapsed);

    for (let i = 0; i < cellIndices.length; i++) {
      const cell = cellIndices[i];
      const c = activationColour(frame[cell] / 255);
      colours[cell * 3] = c.r;
      colours[cell * 3 + 1] = c.g;
      colours[cell * 3 + 2] = c.b;
    }

    /* the camera has to sit outside the grid, which is measured in cells */
    const view = { width, height, scale, camera: header.nx * 3 };
    const proj = projectSurface(surface, angle, view);

    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, width, height);

    return drawSurface(ctx, surface, proj.projected, colours, proj.order, { width, height, shade: true });
  }

  function update(deltaMs) {
    if (!running) return draw();
    const dt = deltaMs === undefined ? 16 : deltaMs;
    elapsed = (elapsed + dt) % player.durationMs;
    angle += spin * (dt / 1000);
    return draw();
  }

  function setRunning(v) { running = !!v; }
  function reset() { elapsed = 0; angle = 0; return draw(); }

  return {
    canvas, update, draw, setRunning, reset,
    element: canvas,
    surface,
    isRunning: () => running,
    quadCount: surface.quadCount,
    vertexCount: surface.vertexCount,
    durationMs: player.durationMs
  };
}
