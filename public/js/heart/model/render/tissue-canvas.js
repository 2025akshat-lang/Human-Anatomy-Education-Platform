import { activationColour } from './colour-mapping.js';
import { createTissuePlayer } from './tissue-view.js';

/* Drawing the 3D tissue cloud on a plain 2D canvas.

   No WebGL, no Three.js, no scene graph. The point cloud is projected by hand
   and painted with the painter's algorithm: sort by depth, draw back to front.
   For a few thousand points that is faster than setting up a second renderer,
   and it means the same code runs in node for tests.

   The projection is a rotation about the vertical axis followed by a weak
   perspective divide. Weak perspective is enough here: the cloud is small
   relative to the camera distance, so a full projection matrix would add
   arithmetic without changing what you see. */

/* Rotate about the vertical axis, then project to screen coordinates.
   Returns [sx, sy, depth] where depth grows away from the viewer. */
export function projectPoint(x, y, z, angle, options) {
  const o = options || {};
  const width = o.width === undefined ? 260 : o.width;
  const height = o.height === undefined ? 200 : o.height;
  const scale = o.scale === undefined ? 1 : o.scale;
  const camera = o.camera === undefined ? 6 : o.camera;

  const ca = Math.cos(angle), sa = Math.sin(angle);
  const rx = x * ca - z * sa;
  const rz = x * sa + z * ca;
  const ry = y;

  const denom = camera + rz;
  const persp = denom > 0.05 ? camera / denom : camera / 0.05;

  return [
    width / 2 + rx * scale * persp,
    height / 2 - ry * scale * persp,
    rz
  ];
}

/* Project every point. Returns a flat Float32Array of [sx, sy, depth] triples. */
export function projectCloud(positions, angle, options) {
  const count = positions.length / 3;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = projectPoint(
      positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
      angle, options
    );
    out[i * 3] = p[0];
    out[i * 3 + 1] = p[1];
    out[i * 3 + 2] = p[2];
  }
  return out;
}

/* Draw order: farthest first. Returns indices sorted by descending depth. */
export function depthOrder(projected) {
  const count = projected.length / 3;
  const order = new Uint16Array(count);
  for (let i = 0; i < count; i++) order[i] = i;
  const arr = Array.prototype.slice.call(order);
  arr.sort((a, b) => projected[b * 3 + 2] - projected[a * 3 + 2]);
  return arr;
}

/* Paint one frame.

   `colours` is an RGB buffer, one triple per point, as produced by
   colourFromFrame. Anything with the standard 2D context API works, which is
   what makes this testable with a stub. */
export function drawCloud(ctx, projected, colours, order, options) {
  const o = options || {};
  const radius = o.radius === undefined ? 1.4 : o.radius;
  const background = o.background;

  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, o.width || 260, o.height || 200);
  }

  const n = order.length;
  for (let k = 0; k < n; k++) {
    const i = order[k];
    const r = Math.round(colours[i * 3] * 255);
    const g = Math.round(colours[i * 3 + 1] * 255);
    const b = Math.round(colours[i * 3 + 2] * 255);
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.beginPath();
    ctx.arc(projected[i * 3], projected[i * 3 + 1], radius, 0, 6.28318);
    ctx.fill();
  }
  return n;
}

/* A self-contained viewer: takes exported frames and draws them on a canvas,
   rotating slowly so the scroll wave reads as three-dimensional. */
export function createTissueCanvas(options) {
  const o = options || {};
  const doc = o.document || (typeof document !== 'undefined' ? document : null);
  if (!doc) throw new Error('tissue-canvas: no document available');

  const header = o.header;
  const bytes = o.bytes;
  if (!header || !bytes) throw new Error('tissue-canvas: header and bytes are required');

  const player = createTissuePlayer(header, bytes);
  const cellIndices = Int32Array.from(header.cellIndices);
  const positions = Float32Array.from(header.positions);
  const count = cellIndices.length;

  const width = o.width === undefined ? 260 : o.width;
  const height = o.height === undefined ? 200 : o.height;
  const spin = o.spin === undefined ? 0.35 : o.spin;
  const scale = o.scale === undefined ? 46 : o.scale;

  const canvas = doc.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '8px';

  const ctx = canvas.getContext('2d');
  const colours = new Float32Array(count * 3);

  let angle = 0;
  let elapsed = 0;
  let running = true;

  function draw() {
    if (!ctx) return 0;
    const frame = player.frameAt(elapsed);

    for (let i = 0; i < count; i++) {
      const c = activationColour(frame[cellIndices[i]] / 255);
      colours[i * 3] = c.r;
      colours[i * 3 + 1] = c.g;
      colours[i * 3 + 2] = c.b;
    }

    const projected = projectCloud(positions, angle, {
      width, height, scale, camera: 6
    });
    const order = depthOrder(projected);

    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, width, height);

    return drawCloud(ctx, projected, colours, order, {
      width, height, radius: 1.3
    });
  }

  /* Advance by a wall-clock delta, so the animation speed does not depend on
     how often the caller happens to call. */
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
    isRunning: () => running,
    pointCount: count,
    durationMs: player.durationMs
  };
}
