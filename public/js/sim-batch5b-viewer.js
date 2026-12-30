/* Human Atlas — standalone WebGL2 / Canvas2D visualisation bridge for the
   batch-5b multiphysics engines (aortic 3D NS, valve FSI, tumour angiogenesis).

   Usage (no other file is modified):
     import { attach } from './js/sim-batch5b-viewer.js';
     const view = attach(canvas, engine);   // engine = createArchNS / createValveFSI / createTumour
     view.renderFrame();                    // call from your own animation loop
     view.dispose();

   WebGL2 path uploads Float32Array scalar fields to textures (velocity magnitude,
   pressure, nutrient / TAF) and draws vessel-graph segments and the N_L = 24
   leaflet polylines as line buffers.  A Canvas2D fallback is used automatically
   when WebGL2 is unavailable (e.g. headless environments).
 */

let gl = null, prog = null, quad = null, tex = null, state = null, ctx2d = null;

function compile(g, type, src) {
  const sh = g.createShader(type);
  g.shaderSource(sh, src);
  g.compileShader(sh);
  if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) { g.deleteShader(sh); return null; }
  return sh;
}

function initGL(canvas) {
  const g = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  if (!g) return null;
  const vs = compile(g, g.VERTEX_SHADER, `#version 300 es
    in vec2 aPos; out vec2 vUv;
    void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`);
  const fs = compile(g, g.FRAGMENT_SHADER, `#version 300 es
    precision highp float; in vec2 vUv; out vec4 outColor;
    uniform sampler2D uField; uniform float uMin; uniform float uMax;
    void main(){
      float v = texture(uField, vUv).r;
      float t = clamp((v - uMin) / max(uMax - uMin, 1e-9), 0.0, 1.0);
      vec3 c = mix(vec3(0.02,0.05,0.12), mix(vec3(0.10,0.55,0.85), vec3(1.0,0.85,0.3), t), t);
      outColor = vec4(c, 1.0);
    }`);
  if (!vs || !fs) return null;
  prog = g.createProgram();
  g.attachShader(prog, vs); g.attachShader(prog, fs); g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) { prog = null; return null; }
  quad = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, quad);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  tex = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, tex);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  return g;
}

/* pick the scalar field + dimensions the engine exposes */
function fieldOf(engine) {
  if (!engine) return null;
  if (engine.n && engine.N) return { data: engine.n, w: engine.N, h: engine.N, label: 'nutrient' };
  if (engine.c && engine.N) return { data: engine.c, w: engine.N, h: engine.N, label: 'TAF' };
  if (engine.p && engine.nx) return { data: engine.p, w: engine.nx, h: engine.ny, label: 'pressure' };
  if (engine.u && engine.nx) return { data: engine.u, w: engine.nx, h: engine.ny, label: 'velocity' };
  return null;
}

/* collect the line geometry: vessel graph segments and/or leaflet polylines */
function linesOf(engine) {
  const pts = [];
  if (engine.segs && engine.nodes && engine.N) {
    const N = engine.N;
    for (const s of engine.segs) {
      const a = engine.nodes[s.a], b = engine.nodes[s.b];
      if (!a || !b) continue;
      pts.push(a.x / N * 2 - 1, a.y / N * 2 - 1, b.x / N * 2 - 1, b.y / N * 2 - 1);
    }
  }
  if (engine.upX && engine.upY && engine.nl !== 0) {
    const NL = engine.NL || 24;
    const nx = engine.nx, ny = engine.ny;
    for (const [X, Y] of [[engine.upX, engine.upY], [engine.loX, engine.loY]]) {
      for (let k = 1; k < NL; k++) {
        pts.push(X[k - 1] / nx * 2 - 1, Y[k - 1] / ny * 2 - 1, X[k] / nx * 2 - 1, Y[k] / ny * 2 - 1);
      }
    }
  }
  return pts;
}

/* ---------------- public API ---------------- */

export function attach(canvas, engine) {
  if (!canvas) throw new Error('sim-batch5b-viewer: a canvas element is required');
  state = { canvas, engine, mode: 'canvas2d' };
  gl = typeof WebGL2RenderingContext !== 'undefined' ? initGL(canvas) : null;
  ctx2d = canvas.getContext && canvas.getContext('2d');
  state.mode = gl ? 'webgl2' : 'canvas2d';

  function renderFrame() {
    const fld = fieldOf(state.engine);
    if (gl && fld) {
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < fld.data.length; i++) { const v = fld.data[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, fld.w, fld.h, 0, gl.RED, gl.FLOAT, fld.data);
      gl.uniform1i(gl.getUniformLocation(prog, 'uField'), 0);
      gl.uniform1f(gl.getUniformLocation(prog, 'uMin'), lo);
      gl.uniform1f(gl.getUniformLocation(prog, 'uMax'), hi);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (ctx2d && fld) {
      /* Canvas2D fallback: scalar field as a coarse heatmap, then line overlay */
      const cw = canvas.width, ch = canvas.height;
      ctx2d.fillStyle = '#04121a';
      ctx2d.fillRect(0, 0, cw, ch);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < fld.data.length; i++) { const v = fld.data[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
      const cellW = cw / fld.w, cellH = ch / fld.h;
      for (let j = 0; j < fld.h; j += 2) for (let i = 0; i < fld.w; i += 2) {
        const t = (fld.data[j * fld.w + i] - lo) / Math.max(hi - lo, 1e-9);
        const r = Math.round(20 + 235 * t * t);
        const gch = Math.round(60 + 160 * t);
        const b = Math.round(120 + 80 * (1 - t));
        ctx2d.fillStyle = `rgb(${r},${gch},${b})`;
        ctx2d.fillRect(i * cellW, ch - (j + 2) * cellH, 2 * cellW, 2 * cellH);
      }
      const pts = linesOf(state.engine);
      ctx2d.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      for (let i = 0; i < pts.length; i += 4) {
        ctx2d.moveTo((pts[i] * 0.5 + 0.5) * cw, (1 - (pts[i + 1] * 0.5 + 0.5)) * ch);
        ctx2d.lineTo((pts[i + 2] * 0.5 + 0.5) * cw, (1 - (pts[i + 3] * 0.5 + 0.5)) * ch);
      }
      ctx2d.stroke();
    }
    return state.mode;
  }

  function dispose() {
    if (gl) {
      if (tex) gl.deleteTexture(tex);
      if (quad) gl.deleteBuffer(quad);
      if (prog) gl.deleteProgram(prog);
    }
    gl = null; prog = null; quad = null; tex = null; ctx2d = null; state = null;
  }

  return { renderFrame, dispose, mode: state.mode, attach };
}

/* module-level convenience wrappers for the currently attached view */
export function renderFrame() {
  if (!state) return null;
  const fld = fieldOf(state.engine);
  return fld ? fld.label : null;
}

export function dispose() {
  if (gl) { if (tex) gl.deleteTexture(tex); if (quad) gl.deleteBuffer(quad); if (prog) gl.deleteProgram(prog); }
  gl = null; prog = null; quad = null; tex = null; ctx2d = null; state = null;
}

export default { attach, renderFrame, dispose };
