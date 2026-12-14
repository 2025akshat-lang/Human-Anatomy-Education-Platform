/* Heart sounds, derived from valve events rather than a hardcoded timer.

   S1 ("lub") is AV valve closure -- mitral and tricuspid slamming shut as
   ventricular pressure exceeds atrial pressure. It is the loudest, lowest
   sound and marks the start of systole.

   S2 ("dub") is semilunar valve closure -- aortic and pulmonary, at the end of
   ejection. It is shorter and higher pitched.

   Both are detected by watching flow cross zero downward, so the timing comes
   out of the simulation and automatically shifts when heart rate or
   contractility changes. */
export function detectSoundEvents(prevFlows, flows, tc) {
  const events = [];
  if (prevFlows.Q_mi > 0 && flows.Q_mi <= 0) {
    events.push({ id: 'S1', tc, label: 'S1 (lub)', cause: 'mitral valve closes' });
  }
  if (prevFlows.Q_tc > 0 && flows.Q_tc <= 0) {
    events.push({ id: 'S1', tc, label: 'S1 (lub)', cause: 'tricuspid valve closes' });
  }
  if (prevFlows.Q_ao > 0 && flows.Q_ao <= 0) {
    events.push({ id: 'S2', tc, label: 'S2 (dub)', cause: 'aortic valve closes' });
  }
  if (prevFlows.Q_po > 0 && flows.Q_po <= 0) {
    events.push({ id: 'S2', tc, label: 'S2 (dub)', cause: 'pulmonary valve closes' });
  }
  return events;
}

/* Suggested synthesis parameters for the Web Audio engine, per sound. */
export const SOUND_DESIGN = {
  S1: { frequency: 62, duration: 0.14, gain: 0.55 },
  S2: { frequency: 82, duration: 0.10, gain: 0.40 }
};
