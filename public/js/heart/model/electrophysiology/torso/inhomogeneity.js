/* Conductivity regions inside the torso.

   A real torso is not one conductor. The lungs are air-filled and conduct far
   less than muscle; the rib cage conducts more; blood in the heart and great
   vessels conducts more still. A homogeneous torso gets the lead RELATIONSHIPS
   right -- those are algebra -- but it gets absolute amplitudes wrong, and it
   cannot show how lung volume shifts the surface potential.

   Conductivities are relative, normalised so that the torso muscle is 1. The
   ratios are the part that matters for the boundary element solve; the absolute
   scale drops out. */

export const CONDUCTIVITY = {
  torso: 1.00,     // skeletal muscle and soft tissue, the reference
  lung: 0.25,      // air-filled: roughly a quarter of muscle
  ribCage: 2.00,   // bone conducts better than muscle
  blood: 3.00,     // blood pool
  fat: 0.40
};

/* Contrast across an interface: (sigmaIn - sigmaOut) / (sigmaIn + sigmaOut).

   This is the coefficient that appears in the boundary element equation. It is
   zero when the two sides match -- which is exactly the homogeneous case, and
   that is what makes the implementation checkable. */
export function contrast(sigmaIn, sigmaOut) {
  const sum = sigmaIn + sigmaOut;
  if (Math.abs(sum) < 1e-12) return 0;
  return (sigmaIn - sigmaOut) / sum;
}

/* A lung as an ellipsoid. Position is in torso coordinates, centimetres. */
export function lungEllipsoids(options) {
  const o = options || {};
  const inflation = o.inflation === undefined ? 1 : o.inflation;

  return [
    {
      id: 'leftLung',
      centre: [8.0, 0, 6.0],
      radii: [6.5 * inflation, 7.5 * inflation, 12.0 * inflation],
      sigma: CONDUCTIVITY.lung
    },
    {
      id: 'rightLung',
      centre: [-8.0, 0, 6.0],
      radii: [6.5 * inflation, 7.5 * inflation, 12.0 * inflation],
      sigma: CONDUCTIVITY.lung
    }
  ];
}

/* The rib cage as a shell around the lungs.

   Modelled as a shell rather than individual ribs: for the forward problem the
   relevant fact is that bone conducts better than what surrounds it, and a
   shell captures that without needing a segmented skeleton. */
export function ribCageShell(options) {
  const o = options || {};
  const inflation = o.inflation === undefined ? 1 : o.inflation;

  return {
    id: 'ribCage',
    centre: [0, 0, 6.0],
    innerRadii: [14.0 * inflation, 9.0 * inflation, 15.0 * inflation],
    outerRadii: [15.5 * inflation, 10.0 * inflation, 16.5 * inflation],
    sigma: CONDUCTIVITY.ribCage
  };
}

/* Every region the solver needs to know about, in one place. */
export function buildRegions(options) {
  const o = options || {};
  const inflation = o.inflation === undefined ? 1 : o.inflation;
  const includeRibCage = o.includeRibCage === undefined ? true : !!o.includeRibCage;

  const regions = [
    { id: 'torso', kind: 'host', sigma: CONDUCTIVITY.torso }
  ];

  for (const lung of lungEllipsoids({ inflation })) {
    regions.push({ id: lung.id, kind: 'inclusion', sigma: lung.sigma, ellipsoid: lung });
  }

  if (includeRibCage) {
    const cage = ribCageShell({ inflation });
    regions.push({ id: cage.id, kind: 'shell', sigma: cage.sigma, ellipsoid: cage });
  }

  return regions;
}

/* Contrast table for the solver: each interface and its coefficient.

   A lung inside the torso has contrast(lung, torso); the rib cage has one
   surface against the torso on each side, and because the shell is thin the
   pair is folded into a single interface coefficient. */
export function interfaceContrasts(options) {
  const o = options || {};
  const sigmaLung = o.sigmaLung === undefined ? CONDUCTIVITY.lung : o.sigmaLung;
  const sigmaTorso = o.sigmaTorso === undefined ? CONDUCTIVITY.torso : o.sigmaTorso;
  const sigmaRib = o.sigmaRib === undefined ? CONDUCTIVITY.ribCage : o.sigmaRib;
  const includeRibCage = o.includeRibCage === undefined ? true : !!o.includeRibCage;

  const out = {
    lung: contrast(sigmaLung, sigmaTorso)
  };
  if (includeRibCage) out.ribCage = contrast(sigmaRib, sigmaTorso);
  return out;
}
