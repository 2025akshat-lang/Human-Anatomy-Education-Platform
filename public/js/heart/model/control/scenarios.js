/* Physiological states the controller can be driven into.

   These are not scripts that set a heart rate. They set the *inputs* the
   baroreflex responds to, and the resulting heart rate is whatever the loop
   settles at:

     exercise   -- metabolising muscle dilates the peripheral vessels, so total
                   peripheral resistance falls and blood pressure would drop.
                   The baroreflex sees that and drives heart rate and
                   contractility up. Central command from the motor cortex adds
                   to it. This is why heart rate rises in exercise.
     orthostatic -- standing pools blood in the legs, venous return falls,
                   stroke volume falls, pressure falls, reflex compensates.
     haemorrhage -- lost volume, so less to pump; the reflex trades stroke
                   volume for rate to defend pressure.

   bloodVolumeScale multiplies the initial chamber volumes. */
export const SCENARIOS = {
  rest: {
    label: 'Rest',
    baroreflexSetpoint: 93,
    centralCommand: 0.00,
    peripheralResistance: 1.00,
    bloodVolumeScale: 1.00
  },
  exercise: {
    label: 'Exercise',
    baroreflexSetpoint: 93,
    centralCommand: 0.75,
    peripheralResistance: 0.55,
    bloodVolumeScale: 1.00
  },
  orthostatic: {
    label: 'Standing up',
    baroreflexSetpoint: 93,
    centralCommand: 0.15,
    peripheralResistance: 1.25,
    bloodVolumeScale: 0.96
  },
  haemorrhage: {
    label: 'Haemorrhage (15%)',
    baroreflexSetpoint: 93,
    centralCommand: 0.10,
    peripheralResistance: 1.15,
    bloodVolumeScale: 0.85
  }
};

export function getScenario(name) {
  return SCENARIOS[name] || SCENARIOS.rest;
}
