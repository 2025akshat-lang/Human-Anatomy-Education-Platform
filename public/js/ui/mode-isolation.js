(() => {
  const clear = () => {
    ['gs', 'flows', 'cells', 'cm', 'vl', 'pk'].forEach((n) => {
      try {
        const a = (0, eval)(n);
        if (Array.isArray(a) && a.length) a.length = 0;
      } catch (e) {}
    });
  };
  const reset = () => {
    try { if (window.closeDetailView) window.closeDetailView(); } catch (e) {}
    clear();
    try { if (typeof ret !== 'undefined') ret = null; } catch (e) {}
    try { if (typeof curV !== 'undefined') curV = null; } catch (e) {}
  };
  const M = window.AtlasModes;
  if (M && typeof M.onChange === 'function') M.onChange(reset);
  window.AtlasModeIsolation = { reset: reset };
})();
