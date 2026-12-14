import { activationColour } from './colour-mapping.js';

/* Rendering the 3D tissue state.

   The solver cannot run at frame rate, so the same pattern as the ECG bridge
   applies: precompute the frames, store the potential field compactly, and
   colour them at draw time.

   Storing the potential as one byte per cell rather than RGB per cell is what
   keeps the file small -- a 28^3 ventricle with 100 frames is about 660 KB of
   Uint8 instead of 2 MB of RGB, and it means the colour map can be changed
   without re-exporting anything.

   Everything here is framework agnostic: it produces typed arrays and writes
   into any object that exposes setAttribute, which is what a Three.js
   BufferGeometry does. */

/* Positions of every tissue cell, centred on the origin and scaled to cm.
   Called once; the result is reused for every frame. */
export function buildTissuePoints(tissue, options) {
  const o = options || {};
  const scale = o.scale === undefined ? 1 : o.scale;
  const mask = tissue.mask;
  const nx = tissue.nx, ny = tissue.ny, nz = tissue.nz;
  const nxy = nx * ny;
  const dx = tissue.dx || 1;

  let count = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]) count++;

  const positions = new Float32Array(count * 3);
  const cellIndices = new Int32Array(count);

  const cx = (nx - 1) / 2, cy = (ny - 1) / 2, cz = (nz - 1) / 2;
  let k = 0;

  for (let z = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = z * nxy + y * nx + x;
        if (!mask[i]) continue;
        positions[k * 3] = (x - cx) * dx * scale;
        positions[k * 3 + 1] = (y - cy) * dx * scale;
        positions[k * 3 + 2] = (z - cz) * dx * scale;
        cellIndices[k] = i;
        k++;
      }
    }
  }

  return { positions, cellIndices, count };
}

/* Colour one frame into an RGB buffer. `frame` is a Uint8Array of the whole
   grid, one byte per cell, as produced by the exporter. */
export function colourFromFrame(frame, cellIndices, out) {
  const n = cellIndices.length;
  for (let i = 0; i < n; i++) {
    const u = frame[cellIndices[i]] / 255;
    const c = activationColour(u);
    out[i * 3] = c.r;
    out[i * 3 + 1] = c.g;
    out[i * 3 + 2] = c.b;
  }
  return out;
}

/* Colour directly from a live tissue object, for the case where the solver is
   running locally rather than being replayed. */
export function colourFromTissue(tissue, cellIndices, out) {
  const n = cellIndices.length;
  for (let i = 0; i < n; i++) {
    const c = activationColour(tissue.u[cellIndices[i]]);
    out[i * 3] = c.r;
    out[i * 3 + 1] = c.g;
    out[i * 3 + 2] = c.b;
  }
  return out;
}

/* Write the arrays into anything that looks like a BufferGeometry. */
export function applyToGeometry(geometry, positions, colours) {
  if (!geometry || typeof geometry.setAttribute !== 'function') return false;
  geometry.setAttribute('position', positions);
  if (colours) geometry.setAttribute('color', colours);
  return true;
}

/* Replays exported frames against wall-clock time.

   `data` is the parsed header: { nx, ny, nz, frameMs, frames, cellCount }.
   `bytes` is the raw Uint8 payload, frames concatenated. */
export function createTissuePlayer(data, bytes) {
  const frameSize = data.nx * data.ny * data.nz;
  const frameCount = data.frames;

  function frameAt(timeMs) {
    const idx = Math.floor(timeMs / data.frameMs) % frameCount;
    const start = idx * frameSize;
    return bytes.subarray(start, start + frameSize);
  }

  function frameByIndex(i) {
    const idx = ((i % frameCount) + frameCount) % frameCount;
    const start = idx * frameSize;
    return bytes.subarray(start, start + frameSize);
  }

  return {
    frameAt,
    frameByIndex,
    frameCount,
    frameMs: data.frameMs,
    durationMs: frameCount * data.frameMs,
    frameSize
  };
}
