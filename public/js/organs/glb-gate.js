/* Shared gate for the patch8-patch11 GLB routers.
   A GLB route may take over a tap in 4D (Inside) and 5D (Function), never in 3D.
   In 5D the organs that already have their own live scene (heart, lungs, liver, kidney, knee) keep it. */
(() => {
  const LIVE_OWNED = /^(Heart|Right (ventricle|atrium|auricle)|Left (ventricle|atrium|auricle)|Coronary|Cardiac vein|Myocardium)|lung|Trachea|ronch|kidney|Renal pelvis|Ureter|^(Liver|Gallbladder|Bile duct)|^(Knee joint)$|meniscus|cruciate ligament|collateral ligament|tibial articular cartilage|Patellar ligament/i;
  window.AtlasGlbGate = {
    allows(name) {
      const modes = window.AtlasModes;
      if (!name || !modes || typeof modes.get !== 'function') return false;
      const mode = modes.get();
      if (mode === '3D') return false;
      if (mode === '5D' && LIVE_OWNED.test(name)) return false;
      return true;
    }
  };
})();
