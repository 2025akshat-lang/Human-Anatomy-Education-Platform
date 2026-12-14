/* A ventricle-shaped mask: a thick-walled ellipsoid shell.

   The cavity is empty, the wall is excitable tissue. This matters because the
   wall thickness is what turns a 2D spiral into a 3D scroll wave -- the
   wavefront can curl through the wall as well as around it.

   Returns a Uint8Array where 1 means tissue and 0 means nothing there. The
   solver uses it as a no-flux boundary, so the wave cannot leak into the
   cavity or out of the epicardium. */
export function ventricleMask(options) {
  const o = options || {};
  const nx = o.nx || 40;
  const ny = o.ny || 40;
  const nz = o.nz || 40;

  /* outer and inner semi-axes, in normalised units of the half-grid */
  const outer = o.outer || { x: 0.78, y: 0.78, z: 0.95 };
  const inner = o.inner || { x: 0.46, y: 0.46, z: 0.72 };

  const mask = new Uint8Array(nx * ny * nz);
  let count = 0;

  for (let z = 0; z < nz; z++) {
    const nzc = (z - (nz - 1) / 2) / ((nz - 1) / 2);
    for (let y = 0; y < ny; y++) {
      const nyc = (y - (ny - 1) / 2) / ((ny - 1) / 2);
      for (let x = 0; x < nx; x++) {
        const nxc = (x - (nx - 1) / 2) / ((nx - 1) / 2);

        const dOuter = (nxc / outer.x) ** 2 + (nyc / outer.y) ** 2 + (nzc / outer.z) ** 2;
        const dInner = (nxc / inner.x) ** 2 + (nyc / inner.y) ** 2 + (nzc / inner.z) ** 2;

        const i = z * nx * ny + y * nx + x;
        if (dOuter <= 1 && dInner > 1) { mask[i] = 1; count++; }
      }
    }
  }

  return { mask, nx, ny, nz, tissueCells: count };
}
