(() => {
  const M = window.AtlasModes;
  if (!M || typeof M.isLive !== 'function' || M.__guarded) return;
  const orig = M.isLive.bind(M);
  M.isLive = () => orig() && (!window.AtlasFlags || window.AtlasFlags.get('sim5d'));
  M.__guarded = true;
})();
