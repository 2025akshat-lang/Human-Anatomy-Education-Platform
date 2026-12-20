(() => {
  const REG = new Map();
  let running = null;

  const enabled = () => {
    try {
      const live = window.AtlasModes && AtlasModes.isLive && AtlasModes.isLive();
      const flag = !window.AtlasFlags || window.AtlasFlags.get('sim5d');
      return !!(live && flag);
    } catch (e) { return false; }
  };

  const stop = () => {
    if (!running) return;
    try { const s = REG.get(running); if (s && s.stop) s.stop(); } catch (e) {}
    running = null;
  };

  const start = (id) => {
    const s = REG.get(id);
    if (!s) return console.warn('sim-router: unknown sim', id);
    if (!enabled()) return console.warn('sim-router: 5D simulation is off');
    if (running === id) return;
    stop();
    try { s.start && s.start(); running = id; }
    catch (e) { console.warn('sim-router: start failed', id, e && e.message); }
  };

  window.AtlasSim = {
    register(id, spec) { REG.set(id, spec || {}); return id; },
    list() { return [...REG.keys()]; },
    start, stop,
    isEnabled: enabled,
    get running() { return running; }
  };
})();
