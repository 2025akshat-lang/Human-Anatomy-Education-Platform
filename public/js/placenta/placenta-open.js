/* Opens public/placenta/ over the viewer when the placenta, umbilical cord or umbilicus is opened. */
(() => {
  const names = /^(Placenta|Umbilical cord|Umbilicus)$/;
  let frame = null;
  const remove = () => {
    if (frame) frame.remove();
    frame = null;
  };

  const openDetail = window.openDV;
  window.openDV = (mesh, live) => {
    if (!names.test(mesh?.userData?.name || '')) return openDetail(mesh, live);
    remove();
    frame = document.createElement('iframe');
    frame.id = 'placenta-view';
    frame.title = 'Placenta and umbilical cord';
    frame.src = './placenta/index.html?embed=1&live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0');
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:40;background:#05090d';
    document.body.appendChild(frame);
  };

  const closeDetail = window.closeDetailView;
  window.closeDetailView = () => {
    remove();
    if (closeDetail) closeDetail();
  };

  window.addEventListener('message', (e) => {
    if (e.origin === location.origin && e.source === frame?.contentWindow && e.data?.type === 'placenta:close') remove();
  });
})();
