/* Valve leaflet motion, driven by the computed flow.

   The opening fraction is the flow normalised against a physiological peak,
   so a valve is fully open exactly when blood is moving fastest through it and
   shut when flow has stopped. Nothing is keyframed.

   Peak flows are resting adult values in mL/s. */
export const PEAK_FLOW = {
  mitral: 500,
  aortic: 450,
  tricuspid: 400,
  pulmonary: 400
};

export function valveOpenFraction(flow, peakFlow) {
  if (flow <= 0) return 0;
  const f = flow / peakFlow;
  return f > 1 ? 1 : f;
}

/* Leaflet angle in radians. Closed is not quite zero -- real leaflets meet at
   a coaptation angle rather than lying flat. */
export const VALVE_ANGLE = {
  mitral:    { closed: 0.00, open: 1.20, axis: 'x' },
  tricuspid: { closed: 0.00, open: 1.15, axis: 'x' },
  aortic:    { closed: 0.05, open: 1.30, axis: 'z' },
  pulmonary: { closed: 0.05, open: 1.25, axis: 'z' }
};

export function valveAngle(flow, valveName) {
  const cfg = VALVE_ANGLE[valveName] || VALVE_ANGLE.aortic;
  const frac = valveOpenFraction(flow, PEAK_FLOW[valveName] || 450);
  return cfg.closed + (cfg.open - cfg.closed) * frac;
}

export function valveStates(snapshot) {
  return {
    mitral:    valveAngle(snapshot.Q_mi, 'mitral'),
    tricuspid: valveAngle(snapshot.Q_tc, 'tricuspid'),
    aortic:    valveAngle(snapshot.Q_ao, 'aortic'),
    pulmonary: valveAngle(snapshot.Q_po, 'pulmonary')
  };
}
