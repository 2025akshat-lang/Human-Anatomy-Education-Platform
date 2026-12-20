/* 4D / 5D tap router for the patch10 and patch11 GLB models.
   A tap opens a GLB only when its name is the same as a model's name or one of its part names (ignoring case, punctuation,
   left/right and a trailing plural s). The old table matched single words such as "Cell", "Zone" or "Superficial", so
   unrelated structures (for example the superficial temporal artery) opened the wrong model.
   Only structures that would otherwise show the empty "cutaway not yet available" page are replaced; every dedicated scene stays. */
(() => {
  let frame = null;
  let fromFallback = false;
  const prevClose = window.closeDetailView;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    const key = String(mKey || '').trim().replace(/\s+/g, '_');
    if (!key) return false;
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch11-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0') + '&m=' + encodeURIComponent(key);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:45;background:#05090d';
    document.body.appendChild(frame);
    return true;
  };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type !== 'organs:close') return;
    const closeBehind = fromFallback;
    remove();
    fromFallback = false;
    /* The empty cutaway page was opened behind the model; close it too so Back returns to the body. */
    if (closeBehind && prevClose) prevClose();
  });

  window.closeDetailView = () => { remove(); fromFallback = false; if (prevClose) prevClose(); };

  const norm = (s) => String(s || '').toLowerCase()
    .replace(/\((left|right|l|r)\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(left|right)\b/g, ' ')
    .split(' ').filter(Boolean)
    .map((w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))
    .join(' ');

  let index = null;
  let indexSize = -1;
  const buildIndex = () => {
    const data = window.ORGAN_DATA || {};
    const keys = Object.keys(data);
    if (index && keys.length === indexSize) return index;
    const exact = new Map();
    const prefix = new Map();
    const add = (map, name, key, single) => {
      const n = norm(name);
      if (n.length < 4) return;
      const list = map.get(n) || [];
      if (!list.some((x) => x.key === key)) list.push({ key, single });
      map.set(n, list);
    };
    keys.forEach((key) => {
      const cfg = data[key] || {};
      const parts = Object.values(cfg.parts || {});
      const single = parts.length <= 1;
      [cfg.title, ...parts.map((p) => p && p[0])].forEach((name) => {
        if (!name) return;
        add(exact, name, key, single);
        /* "Rectus Abdominis and Sheath" also answers to "Rectus abdominis" */
        const head = String(name).split(/\s+and\s+/i)[0];
        if (head !== name) add(prefix, head, key, single);
      });
    });
    index = { exact, prefix };
    indexSize = keys.length;
    return index;
  };

  const pick = (list) => {
    if (!list || !list.length) return null;
    const singles = list.filter((x) => x.single);
    if (singles.length === 1) return singles[0].key;
    if (!singles.length && list.length === 1) return list[0].key;
    return null; /* ambiguous: do not guess */
  };

  const findModel = (name) => {
    const n = norm(name);
    if (!n) return null;
    const { exact, prefix } = buildIndex();
    return pick(exact.get(n)) || pick(prefix.get(n));
  };

  const isPlaceholder = () => /not yet available/i.test(document.getElementById('dtt')?.textContent || '');

  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      const result = prevOpen(mesh, live);
      if (name && window.AtlasGlbGate?.allows(name) && isPlaceholder()) {
        const key = findModel(name);
        if (key && show(key)) fromFallback = true;
      }
      return result;
    };
  }
})();
