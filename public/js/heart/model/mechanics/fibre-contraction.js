/* From fibre shortening to wall motion.

   HONEST SCOPE. This is a reduced-order kinematic-mechanical model, not a
   finite element solution of equilibrium. It does not solve for stress
   balance in a deforming body; it computes the strain pattern that a given
   fibre shortening must produce, from the geometry of the fibre field.

   What that buys: the characteristic behaviour of a real ventricle -- fibres
   shortening along their own axis, the wall thickening because muscle is
   nearly incompressible, and the layers rotating in opposite directions
   because the fibre angle changes sign through the wall. That counter-rotation
   is the wringing motion, and it falls out of the geometry rather than being
   animated.

   What it does not buy: absolute strains, pressures or volumes under load.
   Those need a constitutive law and a solver, which is a different project. */

export const DEFAULT_CONTRACTION = {
  maxFibreShortening: 0.15,   // 15 % at full activation
  shells: 8,
  innerRadius: 0.46,
  outerRadius: 0.78,
  epiAngle: -60,
  endoAngle: 60,
  /* how much each shell contributes to the net torque. The outer shells have
     the longer lever arm, so they dominate the twist even though the inner
     shells generate more force per unit area. */
  torqueWeighting: 'radius'
};

/* Fibre shortening at a given activation. Negative: the fibre gets shorter. */
export function fibreStrain(activation, cfg) {
  const c = cfg || DEFAULT_CONTRACTION;
  const a = activation < 0 ? 0 : (activation > 1 ? 1 : activation);
  return -c.maxFibreShortening * a;
}

/* Strain resolved into the wall frame.

   A fibre at angle alpha to the circumferential direction, shortening by
   epsilon_f, produces:

     circumferential strain   eps_theta = eps_f cos^2(alpha)
     shear                    gamma     = eps_f sin(alpha) cos(alpha)

   The sin*cos term is the one that matters: it is zero when the fibres run
   purely circumferential, and it changes sign when the fibre angle crosses
   zero. That sign change is what makes the inner and outer layers rotate in
   opposite directions. */
export function resolveStrain(epsF, alphaDeg) {
  const a = alphaDeg * Math.PI / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return {
    circumferential: epsF * c * c,
    shear: epsF * s * c,
    longitudinal: epsF * s * s
  };
}

/* Wall thickening. Muscle is close to incompressible, so shortening in one
   direction must be balanced by thickening in another. */
export function wallThickening(epsF, alphaDeg) {
  const st = resolveStrain(epsF, alphaDeg);
  const inPlane = st.circumferential + st.longitudinal;
  /* volume preserved: (1+e1)(1+e2)(1+e3) = 1 */
  return 1 / ((1 + st.circumferential) * (1 + st.longitudinal)) - 1;
}

/* Build the shells through the wall, each with its own radius and fibre angle. */
export function buildShells(cfg) {
  const c = Object.assign({}, DEFAULT_CONTRACTION, cfg || {});
  const shells = [];
  for (let i = 0; i < c.shells; i++) {
    const f = c.shells === 1 ? 0 : i / (c.shells - 1);
    const r = c.outerRadius + (c.innerRadius - c.outerRadius) * f;
    const alpha = c.epiAngle + (c.endoAngle - c.epiAngle) * f;
    shells.push({ index: i, radius: r, depth: f, fibreAngle: alpha });
  }
  return shells;
}

/* Rotation of each shell.

   A shear gamma at radius r corresponds to a twist per unit length of
   gamma / r. Scaling by the shell radius gives the rotation a viewer actually
   sees at that depth, which is what the renderer needs. */
export function shellRotations(activation, cfg) {
  const c = Object.assign({}, DEFAULT_CONTRACTION, cfg || {});
  const shells = buildShells(c);
  const epsF = fibreStrain(activation, c);

  return shells.map(sh => {
    const st = resolveStrain(epsF, sh.fibreAngle);
    const twistRate = st.shear / Math.max(1e-6, sh.radius);
    return {
      index: sh.index,
      depth: sh.depth,
      radius: sh.radius,
      fibreAngle: sh.fibreAngle,
      shear: st.shear,
      rotation: twistRate,
      thickening: wallThickening(epsF, sh.fibreAngle)
    };
  });
}

/* Net twist of the whole wall, in the same arbitrary units as the rotations.

   Weighted by the torque arm, because a shell at a larger radius contributes
   more angular momentum for the same shear. Without that weighting the inner
   and outer contributions cancel exactly and the net twist is zero, which is
   not what a ventricle does. */
export function netTwist(activation, cfg) {
  const c = Object.assign({}, DEFAULT_CONTRACTION, cfg || {});
  const rows = shellRotations(activation, c);

  let weighted = 0, totalWeight = 0;
  for (let i = 0; i < rows.length; i++) {
    const w = c.torqueWeighting === 'radius'
      ? rows[i].radius * rows[i].radius
      : 1;
    weighted += rows[i].rotation * w;
    totalWeight += w;
  }
  return totalWeight > 0 ? weighted / totalWeight : 0;
}

/* Basal and apical rotation. The apex rotates opposite the base in a real
   ventricle, and that opposition is what a viewer reads as wringing rather
   than simple squeezing. */
export function wringing(activation, cfg) {
  const rows = shellRotations(activation, cfg);
  if (rows.length === 0) return { base: 0, apex: 0, opposition: 0, shells: [] };

  const outer = rows[0].rotation;
  const inner = rows[rows.length - 1].rotation;

  return {
    base: outer,
    apex: inner,
    opposition: Math.abs(outer - inner),
    net: netTwist(activation, cfg),
    shells: rows
  };
}

/* Everything the renderer needs for one frame, from one activation value. */
export function contractionFrame(activation, cfg) {
  const w = wringing(activation, cfg);
  const c = Object.assign({}, DEFAULT_CONTRACTION, cfg || {});
  const epsF = fibreStrain(activation, c);

  return {
    activation,
    fibreStrain: epsF,
    fibreShorteningPercent: -epsF * 100,
    netTwist: w.net,
    base: w.base,
    apex: w.apex,
    opposition: w.opposition,
    shells: w.shells
  };
}
