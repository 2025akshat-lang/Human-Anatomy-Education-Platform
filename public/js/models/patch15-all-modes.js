(function () {
  if (typeof window.AtlasModes === "undefined") return console.warn("patch15-all-modes: AtlasModes missing");
  var F = { m: "5D", g: "Function" };
  window.AtlasModes.tag({
    p15_baroreceptor: F,
    p15_blood_pressure: F,
    p15_cardiac_arrhythmia: F,
    p15_cardiac_ca_oscillation: F,
    p15_cardiac_reentry: F,
    p15_cardiac_spiral: F,
    p15_connectome: F,
    p15_defibrillation: F,
    p15_enzyme_network: F,
    p15_excitable_tissue_rd: F,
    p15_fhn_rd: F,
    p15_glucose_insulin: F,
    p15_hh_network: F,
    p15_hormonal_circadian: F,
    p15_hpa_axis: F,
    p15_intracellular_ca_wave: F,
    p15_jansen_rit: F,
    p15_kuramoto: F,
    p15_metabolic_flux: F,
    p15_morris_lecar: F,
    p15_multiscale_grn: F,
    p15_neural_field: F,
    p15_nonlinear_eeg: F,
    p15_oxygen_hb: F,
    p15_pulmonary_gas_exchange: F,
    p15_raas: F,
    p15_respiratory_rhythm: F,
    p15_vf_wave: F,
    p15_wilson_cowan: F
  });
})();
