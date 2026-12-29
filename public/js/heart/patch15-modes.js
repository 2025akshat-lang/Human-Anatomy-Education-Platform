(function () {
  if (!window.AtlasModes) return console.warn('patch15-modes: AtlasModes missing');
  var F = { m: '5D', g: 'Function' };
  window.AtlasModes.tag({
    p15_tissue: F,
    p15_calcium: F,
    p15_reentry_ring: F,
    p15_dual_pathway: F,
    p15_spiral: F,
    p15_vf: F,
    p15_defibrillation: F
  });
})();
