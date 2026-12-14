/* Torso surface mesh: an ellipsoid parameterised by latitude and longitude.

   Not an anatomical torso -- a smooth closed surface of roughly the right
   proportions. That is enough for the boundary element method, which only
   needs a closed surface with consistent outward normals. Real anatomy would
   improve absolute amplitudes, not the lead relationships. */
export function buildTorsoMesh(options) {
  const o = options || {};
  const lat = o.lat || 12;              // bands from pole to pole
  const lon = o.lon || 24;              // bands around
  const a = o.a === undefined ? 15 : o.a;   // half-width,  cm (left-right)
  const b = o.b === undefined ? 10 : o.b;   // half-depth,  cm (front-back)
  const c = o.c === undefined ? 30 : o.c;   // half-height, cm (up-down)

  const vertices = [];
  const triangles = [];

  /* index of the vertex at (i, j); poles are single points, so the ring at
     i = 0 and i = lat-1 collapses */
  function vid(i, j) {
    if (i === 0) return 0;
    if (i === lat - 1) return 1 + (lat - 2) * lon;
    return 1 + (i - 1) * lon + (j % lon);
  }

  vertices.push([0, 0, c]);                       // north pole
  for (let i = 1; i < lat - 1; i++) {
    const phi = Math.PI * i / (lat - 1);
    const sp = Math.sin(phi), cp = Math.cos(phi);
    for (let j = 0; j < lon; j++) {
      const theta = 2 * Math.PI * j / lon;
      vertices.push([a * sp * Math.cos(theta), b * sp * Math.sin(theta), c * cp]);
    }
  }
  vertices.push([0, 0, -c]);                      // south pole

  /* Triangle generation, one case per band type.

     The caps need their own handling. At the bottom band the two lower
     vertices collapse onto the same south pole, so the "quad" case emits a
     triangle with two identical indices -- zero area, a normal of NaN, and a
     solid angle that corrupts the whole boundary element system. That bug is
     invisible in the geometry (the mesh still looks closed) and only shows up
     as the transfer matrix failing its constant-input test. */
  const northPole = 0;
  const southPole = 1 + (lat - 2) * lon;

  for (let j = 0; j < lon; j++) {
    triangles.push([northPole, vid(1, j), vid(1, j + 1)]);
  }

  for (let i = 1; i < lat - 2; i++) {
    for (let j = 0; j < lon; j++) {
      const v00 = vid(i, j), v01 = vid(i, j + 1);
      const v10 = vid(i + 1, j), v11 = vid(i + 1, j + 1);
      triangles.push([v00, v10, v11]);
      triangles.push([v00, v11, v01]);
    }
  }

  for (let j = 0; j < lon; j++) {
    triangles.push([vid(lat - 2, j), southPole, vid(lat - 2, j + 1)]);
  }

  /* outward normal of each triangle, and its area */
  const normals = [];
  const areas = [];
  for (let t = 0; t < triangles.length; t++) {
    const [i0, i1, i2] = triangles[t];
    const p0 = vertices[i0], p1 = vertices[i1], p2 = vertices[i2];
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (len < 1e-12) {
      throw new Error('torso-mesh: degenerate triangle ' + t +
        ' -- two of its vertices are the same point');
    }
    areas.push(len / 2);
    normals.push([nx / len, ny / len, nz / len]);
  }

  return {
    vertices, triangles, normals, areas,
    nodeCount: vertices.length,
    triangleCount: triangles.length,
    axes: { a, b, c }
  };
}

/* Point on the torso surface at a given latitude and longitude, used to place
   electrodes by anatomical landmark rather than by hand-tuned coordinates. */
export function surfacePoint(mesh, phi, theta) {
  const { a, b, c } = mesh.axes;
  const sp = Math.sin(phi), cp = Math.cos(phi);
  return [
    a * sp * Math.cos(theta),
    b * sp * Math.sin(theta),
    c * cp
  ];
}
