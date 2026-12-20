/* Full-screen female reproductive model. The model itself is
 * public/sections/female-reproductive.html.
 *   FemaleSection.mount(name, close)  shows it, on the view that suits `name`
 *   FemaleSection.unmount()           removes it                              */
(function () {
  'use strict';

  var TITLE = 'Female reproductive system';
  var panel = null;

  function viewFor(name) {
    if (/cervix|vagina(?!l vest)/i.test(name)) return 'canal';
    if (/uterus/i.test(name)) return 'cut';
    if (/clitoris/i.test(name)) return 'deep';
    if (/labi|vestib|external/i.test(name)) return 'vulva';
    return 'real';
  }

  function unmount() {
    if (panel) { panel.remove(); panel = null; }
  }

  /* The panel sits on <body>, not inside #dv: #dv blocks touch scrolling,
     which the model needs for its rows of part names. */
  function mount(name, close) {
    unmount();
    panel = document.createElement('div');
    panel.className = 'fr-panel';
    panel.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#0b0d12;color:#f1ecea;padding-top:env(safe-area-inset-top);font:600 16px system-ui,sans-serif';
    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px 0 16px';
    var title = document.createElement('span');
    title.textContent = TITLE;
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'fr-close'; x.textContent = '\u00d7'; x.setAttribute('aria-label', 'Close');
    x.style.cssText = 'flex:none;width:40px;height:40px;border-radius:14px;border:1px solid #2b3240;background:#151922;color:#f1ecea;font-size:20px;cursor:pointer';
    x.onclick = function () { unmount(); if (close) close(); };
    head.append(title, x);
    var frame = document.createElement('iframe');
    frame.title = TITLE;
    frame.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    frame.onload = function () {                 /* the panel already has a title */
      var h = frame.contentDocument && frame.contentDocument.querySelector('h1');
      if (h) h.style.display = 'none';
    };
    frame.src = 'sections/female-reproductive.html?live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0') + '#' + viewFor(name || '');
    panel.append(head, frame);
    document.body.appendChild(panel);
  }

  window.FemaleSection = { mount: mount, unmount: unmount };
})();
