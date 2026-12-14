import { buildTorsoMesh, surfacePoint } from './torso-mesh.js';
import { buildTransferMatrix, applyTransfer } from './boundary-element.js';

/* Infinite-medium potential from a set of current dipoles, the same Gima-Shaw
   form used elsewhere, evaluated at the torso nodes. */
export function infiniteMediumField(sources, nodes, options) {
  const o = options || {};
  const constant = o.constant === undefined ? 1 : o.constant;
  const out = new Float64Array(nodes.length);

  for (let k = 0; k < nodes.length; k++) {
    const p = nodes[k];
    let sum = 0;
    for (let s = 0; s < sources.length; s++) {
      const src = sources[s];
      const rx = p[0] - src.x;
      const ry = p[1] - src.y;
      const rz = p[2] - src.z;
      const r2 = rx * rx + ry * ry + rz * rz;
      if (r2 < 1e-9) continue;
      const invR3 = 1 / (r2 * Math.sqrt(r2));
      sum += (src.mx * rx + src.my * ry + src.mz * rz) * invR3;
    }
    out[k] = constant * sum;
  }
  return out;
}

/* Standard precordial positions, placed by anatomical landmark on the surface.

   phi is the polar angle from the top of the torso, theta the azimuth with
   theta = pi/2 facing front. The positions follow the usual 4th and 5th
   intercostal space progression from the right sternal edge round to the
   midaxillary line. */
export const PRECORDIAL_POSITIONS = [
  { name: 'V1', phi: 1.30, theta: 1.72 },
  { name: 'V2', phi: 1.30, theta: 1.50 },
  { name: 'V3', phi: 1.40, theta: 1.28 },
  { name: 'V4', phi: 1.50, theta: 1.06 },
  { name: 'V5', phi: 1.52, theta: 0.82 },
  { name: 'V6', phi: 1.52, theta: 0.52 }
];

export function createTorsoEcg(options) {
  const o = options || {};
  const mesh = o.mesh || buildTorsoMesh(Object.assign({ lat: 16, lon: 32 }, o));
  const transfer = buildTransferMatrix(mesh);
  const n = mesh.nodeCount;

  /* cache node indices for each electrode by finding the nearest vertex, so a
     lead reads a real node of the solved system rather than an interpolation */
  function nearestNode(point) {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < n; i++) {
      const v = mesh.vertices[i];
      const dx = v[0] - point[0], dy = v[1] - point[1], dz = v[2] - point[2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  const precordial = PRECORDIAL_POSITIONS.map(p => ({
    name: p.name,
    point: surfacePoint(mesh, p.phi, p.theta)
  }));
  precordial.forEach(p => { p.node = nearestNode(p.point); });

  const limbPoints = {
    RA: surfacePoint(mesh, Math.PI / 2, -0.9),
    LA: surfacePoint(mesh, Math.PI / 2, 2.5),
    LL: surfacePoint(mesh, 2.55, Math.PI / 2)
  };
  const limbNodes = {
    RA: nearestNode(limbPoints.RA),
    LA: nearestNode(limbPoints.LA),
    LL: nearestNode(limbPoints.LL)
  };

  /* One evaluation: sources in, all twelve leads out. */
  function leads(sources, options2) {
    const phiInf = infiniteMediumField(sources, mesh.vertices, options2);
    const phi = applyTransfer(transfer, phiInf, n);

    const RA = phi[limbNodes.RA];
    const LA = phi[limbNodes.LA];
    const LL = phi[limbNodes.LL];

    /* Wilson central terminal: the average of the three limb potentials */
    const WCT = (RA + LA + LL) / 3;

    const out = {
      I: LA - RA,
      II: LL - RA,
      III: LL - LA,
      aVR: RA - (LA + LL) / 2,
      aVL: LA - (RA + LL) / 2,
      aVF: LL - (RA + LA) / 2
    };

    precordial.forEach(p => {
      out[p.name] = phi[p.node] - WCT;
    });

    return out;
  }

  return {
    mesh,
    transfer,
    leads,
    precordial,
    limbNodes,
    nodeCount: n,
    triangleCount: mesh.triangleCount
  };
}
