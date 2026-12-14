import { toCss } from './colour-mapping.js';

/* A scrolling ECG strip.

   Keeps a ring buffer of samples and draws it. Deliberately not tied to any
   canvas library: `draw` takes anything with the standard 2D context API, so
   it works on a canvas, an offscreen buffer or a test double. */
export function createEcgTrace(options) {
  const opts = options || {};
  const capacity = opts.capacity || 600;
  const buffer = new Float32Array(capacity);
  const minMv = opts.minMv === undefined ? -1.5 : opts.minMv;
  const maxMv = opts.maxMv === undefined ? 1.5 : opts.maxMv;

  let head = 0;
  let filled = 0;

  function push(value) {
    buffer[head] = value;
    head = (head + 1) % capacity;
    if (filled < capacity) filled++;
  }

  /* Samples in chronological order, oldest first. */
  function samples() {
    const out = new Float32Array(filled);
    for (let i = 0; i < filled; i++) {
      out[i] = buffer[(head - filled + i + capacity * 2) % capacity];
    }
    return out;
  }

  function clear() {
    head = 0; filled = 0;
  }

  function draw(ctx, width, height, colour) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    /* baseline */
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    if (filled < 2) return;

    const data = samples();
    const span = maxMv - minMv;
    ctx.strokeStyle = colour || toCss({ r: 0.35, g: 0.95, b: 0.55 });
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const x = (i / (data.length - 1)) * width;
      const norm = (data[i] - minMv) / span;
      const y = height - norm * height;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return { push, samples, draw, clear, length: () => filled, capacity };
}
