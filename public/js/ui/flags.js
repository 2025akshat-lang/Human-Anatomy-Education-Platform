(() => {
  const DEFAULTS = {
    sim5d: true,
    placentaJourney: true,
    femaleSim: true,
    sideStrip: true,
    modeGate: true
  };
  const KEY = 'atlasFlags';
  const load = () => {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  };
  let flags = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(flags)); } catch (e) {} };
  const apply = () => {
    document.documentElement.classList.toggle('flag-no-sim5d', !flags.sim5d);
    document.documentElement.classList.toggle('flag-no-strip', !flags.sideStrip);
  };
  window.AtlasFlags = {
    get: (k) => (k in flags ? flags[k] : true),
    all: () => Object.assign({}, flags),
    set(k, v) { flags[k] = !!v; save(); apply(); return flags[k]; },
    reset() { flags = Object.assign({}, DEFAULTS); save(); apply(); }
  };
  apply();
})();
