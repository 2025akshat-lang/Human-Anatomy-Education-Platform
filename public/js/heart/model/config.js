/* All physiological constants in one place.

   TIMING IS IN CYCLE PHASE, NOT SECONDS.

   Every activation and conduction time below is a fraction of one cardiac
   cycle, in [0, 1). At the resting 72 bpm these reproduce the same absolute
   times as before (0.864 * 0.8333 s = 0.720 s), but they stay correctly
   shaped when the autonomic system changes heart rate. Absolute-second
   constants would silently break as soon as T is no longer 0.8333 s. */
export const CONFIG = {
  rate: { male: 72, female: 78 },

  chamber: {
    la: { V0: 10, Emin: 0.100, Emax: 0.35 },
    lv: { V0: 20, Emin: 0.0925, Emax: 3.82 },
    ra: { V0: 10, Emin: 0.080, Emax: 0.30 },
    rv: { V0: 20, Emin: 0.040, Emax: 0.62 }
  },

  valve: { mitral: 0.006, aortic: 0.004, tricuspid: 0.008, pulmonary: 0.008 },
  resistance: { systemic: 1.157, venous: 0.010, pulmonary: 0.09, pulmonaryVenous: 0.010 },
  compliance: { aorta: 1.457, systemicVeins: 60.0, pulmonaryArtery: 3.00, pulmonaryVeins: 5.00 },

  /* phase fractions of one cycle */
  timing: {
    atrial:      { on: 0.864, duration: 0.156, wOn: 0.018, wOff: 0.018 },
    ventricular: { on: 0.020, duration: 0.362, wOn: 0.024, wOff: 0.029 }
  },

  /* electromechanical delay: the muscle starts to squeeze this long after the
     QRS, so the ventricles do not contract on top of atrial systole */
  emd: 0.045,

  valveSharpness: 2.0,

  /* conduction pathway, phase fractions. These sum to 1.020, which wraps to
     0.020 -- exactly where ventricular activation begins. */
  conduction: {
    saFire: 0.828,
    atrialSpread: 0.036,
    avDelay: 0.108,
    hisPurkinje: 0.024,
    purkinjeToMyocardium: 0.024
  },

  /* cellular */
  calcium: { rest: 0.05, release: 30.0, uptake: 30.0 },
  crossbridge: { kOn: 40.0, kOff: 20.0 },
  sarcomere: { rest: 1.85, min: 1.60, max: 2.30, maxTension: 120 },

  /* coronary */
  coronary: { resistance: 17, intramyocardial: 0.55 },

  /* autonomic: resting tones, and the gains applied around them */
  autonomic: {
    restingSympathetic: 0.50,
    restingParasympathetic: 0.50,
    hrSympatheticGain: 1.20,
    hrParasympatheticGain: 0.45,
    contractilityGain: 1.50,
    resistanceGain: 0.80,
    venousToneGain: 1.00,
    minHeartRate: 40,
    maxHeartRate: 200
  },

  baroreflex: { max: 1.0, k: 0.09, set: 93, tauSymp: 5.0, tauPara: 1.5 },

  respiratory: { freq: 0.25, amplitude: 3.0, hrSwing: 0.03 },

  initial: [50, 112, 50, 112, 85, 4.86, 14, 9, 0.05, 0.10],
  solver: { dt: 5e-5, settleCycles: 16, sampleHz: 500 }
};

export const STATE_SIZE = 10;
export const HAEMO_SIZE = 8;
export const IDX = {
  V_la: 0, V_lv: 1, V_ra: 2, V_rv: 3,
  P_ao: 4, P_sv: 5, P_pa: 6, P_pv: 7,
  Ca: 8, xb: 9
};
