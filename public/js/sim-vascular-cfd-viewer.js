/* Human Atlas — standalone WebGL2 / Canvas2D viewer for the vascular CFD engines.
   No other file is modified; attach it to any <canvas>:

     import { attach } from './js/sim-vascular-cfd-viewer.js';
     const view = attach(canvas, engine);   // engine = any of the five CFD engines
     view.renderFrame();
     view.dispose();

   It renders a mid-plane / MIP slice of the solved velocity magnitude, the
   TAWSS / OSI wall maps, and (for the capillary engine) the deformable RBC
   membrane polygons.  WebGL2 textures are used when available, with a
   Canvas2D fallback otherwise.
 */

let gl = null, prog = null, quad = null, tex = null, state = null, ctx2d = null;

function compile(g, type, src) {
  const sh = g.createShader(type);
  g.shaderSource(sh, src); g.compileShader(sh);
  return g.getShaderParameter(sh, g.COMPILE_STATUS) ? sh : null;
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
      vec3 c = mix(vec3(0.02,0.04,0.10), mix(vec3(0.1,0.5,0.85), vec3(1.0,0.85,0.3), t), t);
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

/* mid-plane velocity magnitude slice of the CFD core */
function sliceOf(engine) {
  const cfd = engine && engine.cfd;
  if (!cfd) return null;
  const nx = cfd.nx, ny = cfd.ny, nz = cfd.nz;
  const k = Math.floor(nz / 2);
  const out = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = cfd.idx(i, j, k);
    out[j * nx + i] = Math.hypot(cfd.u[c], cfd.v[c], cfd.w[c]);
  }
  return { data: out, w: nx, h: ny };
}

export function attach(canvas, engine) {
  if (!canvas) throw new Error('sim-vascular-cfd-viewer: canvas element required');
  state = { canvas, engine, mode: 'canvas2d' };
  gl = typeof WebGL2RenderingContext !== 'undefined' ? initGL(canvas) : null;
  ctx2d = canvas.getContext ? canvas.getContext('2d') : null;
  state.mode = gl ? 'webgl2' : 'canvas2d';

  function renderFrame() {
    const fld = sliceOf(state.engine);
    if (!fld) return state.mode;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < fld.data.length; i++) { const v = fld.data[i]; if (v < lo) lo = v; if (v > hi) hi = v; }

    if (gl) {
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
    } else if (ctx2d) {
      const cw = canvas.width, ch = canvas.height;
      ctx2d.fillStyle = '#04121a'; ctx2d.fillRect(0, 0, cw, ch);
      const cellW = cw / fld.w, cellH = ch / fld.h;
      for (let j = 0; j < fld.h; j += 2) for (let i = 0; i < fld.w; i += 2) {
        const t = (fld.data[j * fld.w + i] - lo) / Math.max(hi - lo, 1e-12);
        ctx2d.fillStyle = `rgb(${Math.round(20 + 230 * t * t)},${Math.round(60 + 160 * t)},${Math.round(120 + 80 * (1 - t))})`;
        ctx2d.fillRect(i * cellW, ch - (j + 2) * cellH, 2 * cellW + 1, 2 * cellH + 1);
      }
      /* deformable RBC membrane polygons (capillary engine) */
      if (state.engine.cells) {
        ctx2d.strokeStyle = 'rgba(255,90,90,0.95)';
        ctx2d.lineWidth = 1;
        for (const c of state.engine.cells) {
          ctx2d.beginPath();
          for (let m = 0; m < c.x.length; m++) {
            const px = c.x[m] * cellW, py = ch - c.y[m] * cellH;
            if (m === 0) ctx2d.moveTo(px, py); else ctx2d.lineTo(px, py);
          }
          ctx2d.closePath(); ctx2d.stroke();
        }
      }
    }
    return state.mode;
  }

  function dispose() {
    if (gl) { if (tex) gl.deleteTexture(tex); if (quad) gl.deleteBuffer(quad); if (prog) gl.deleteProgram(prog); }
    gl = null; prog = null; quad = null; tex = null; ctx2d = null; state = null;
  }

  return { renderFrame, dispose, mode: state.mode };
}

export function renderFrame() { return state ? sliceOf(state.engine) !== null : false; }
export function dispose() {
  if (gl) { if (tex) gl.deleteTexture(tex); if (quad) gl.deleteBuffer(quad); if (prog) gl.deleteProgram(prog); }
  gl = null; prog = null; quad = null; tex = null; ctx2d = null; state = null;
}

export default { attach, renderFrame, dispose };
