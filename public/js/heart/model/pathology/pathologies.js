/* Disease states, expressed as parameter patches rather than as new code.

   A pathology is a set of changes to the circulation. Nothing in the solver
   knows what "aortic stenosis" means -- it just sees a stiffer valve. That is
   what keeps the physics honest: the pressure gradient across a stenotic
   valve is not typed in, it emerges from the resistance.

   Fields:
     valveResistance  multiplier on a valve's resistance (>1 = narrowed)
     valveLeak        resistance of a regurgitant path in mmHg*s/mL
                      (lower = worse leak). Omit for a competent valve.
     chamber          remodelling per chamber:
                        emaxScale  contractility
                        eminScale  diastolic stiffness
                        v0Shift    unstressed volume (dilation)
     contractilityScale  global multiplier on both ventricles
     murmur           the sound the lesion produces
     label            what to show the user
*/
export const PATHOLOGIES = {
  none: {
    label: 'Normal',
    valveResistance: {},
    valveLeak: {},
    chamber: {},
    contractilityScale: 1,
    murmur: null
  },

  aorticStenosis: {
    label: 'Aortic stenosis',
    /* the orifice is narrowed, so resistance rises several-fold. The left
       ventricle has to generate a much higher pressure to eject the same
       stroke volume -- that gradient is the hallmark of the lesion. */
    valveResistance: { aortic: 6.0 },
    valveLeak: {},
    chamber: {
      lv: { emaxScale: 1.30, eminScale: 1.45, v0Shift: 0 }
    },
    contractilityScale: 1,
    murmur: { phase: 'systolic', character: 'crescendo-decrescendo', cause: 'turbulent flow through the stenotic aortic valve' }
  },

  mitralStenosis: {
    label: 'Mitral stenosis',
    /* narrowed mitral orifice: the atrium cannot empty quickly, so it dilates
       and the ventricle fills slowly. Stroke volume falls even though the
       ventricle itself is normal. */
    valveResistance: { mitral: 5.0 },
    valveLeak: {},
    chamber: {
      la: { emaxScale: 0.8, eminScale: 0.7, v0Shift: 25 }
    },
    contractilityScale: 1,
    murmur: { phase: 'diastolic', character: 'low-pitched rumbling', cause: 'turbulent flow through the stenotic mitral valve' }
  },

  aorticRegurgitation: {
    label: 'Aortic regurgitation',
    /* the valve does not close, so blood runs back into the ventricle during
       diastole. The ventricle dilates and the pulse pressure widens. */
    valveResistance: {},
    valveLeak: { aortic: 0.25 },
    chamber: {
      lv: { emaxScale: 1.10, eminScale: 0.75, v0Shift: 35 }
    },
    contractilityScale: 1,
    murmur: { phase: 'diastolic', character: 'early diastolic decrescendo', cause: 'backflow across the incompetent aortic valve' }
  },

  mitralRegurgitation: {
    label: 'Mitral regurgitation',
    /* blood is ejected backwards into the atrium during systole. Stroke volume
       looks normal but the forward output is not. */
    valveResistance: {},
    valveLeak: { mitral: 0.50 },
    chamber: {
      la: { emaxScale: 0.85, eminScale: 0.75, v0Shift: 20 },
      lv: { emaxScale: 1.05, eminScale: 0.85, v0Shift: 15 }
    },
    contractilityScale: 1,
    murmur: { phase: 'systolic', character: 'holosystolic blowing', cause: 'backflow into the left atrium across the incompetent mitral valve' }
  },

  systolicHeartFailure: {
    label: 'Systolic heart failure',
    /* the ventricle is dilated and weak: low Emax, larger unstressed volume.
       Ejection fraction falls below 40 % and cardiac output cannot be
       maintained at rest. */
    valveResistance: {},
    valveLeak: {},
    chamber: {
      lv: { emaxScale: 0.42, eminScale: 0.85, v0Shift: 45 }
    },
    contractilityScale: 1,
    murmur: null
  },

  concentricHypertrophy: {
    label: 'Concentric hypertrophy',
    /* thick, stiff wall: high Emax and a much stiffer diastole, with a small
       cavity. Ejection fraction is preserved but filling is impaired. */
    valveResistance: {},
    valveLeak: {},
    chamber: {
      lv: { emaxScale: 1.35, eminScale: 2.20, v0Shift: -8 }
    },
    contractilityScale: 1,
    murmur: null
  }
};

export function getPathology(name) {
  return PATHOLOGIES[name] || PATHOLOGIES.none;
}

export function pathologyNames() {
  return Object.keys(PATHOLOGIES);
}
