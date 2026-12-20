/* Button for the axial section of the thorax. The section itself is
 * public/sections/thorax-axial.html.
 *   ThoraxSection.sync(el, name)  shows the button if `name` is at this level
 *   ThoraxSection.unmount()       removes the button and the section        */
(function () {
  'use strict';

  var PARTS = /lung|bronch|sternum|oesophagus|esophagus|^heart/i;
  var TITLE = 'Axial section of the thorax';
  var BTN = 'border-radius:14px;border:1px solid #24343a;background:#0b1418;color:#dce8ea;cursor:pointer;';
  var button = null, panel = null;

  function close() { if (panel) { panel.remove(); panel = null; } }

  /* The panel sits on <body>, not inside #dv: #dv blocks touch scrolling,
     which the row of part names needs. */
  function open() {
    close();
    panel = document.createElement('div');
    panel.className = 'tx-panel';
    panel.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#050a0f;color:#e8f1f2;padding-top:env(safe-area-inset-top);font:600 16px system-ui,sans-serif';
    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px 0 14px';
    var title = document.createElement('span');
    title.textContent = TITLE;
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'tx-close'; x.textContent = '×'; x.setAttribute('aria-label', 'Close');
    x.style.cssText = BTN + 'flex:none;width:40px;height:40px;font-size:20px';
    x.onclick = close;
    head.append(title, x);
    var frame = document.createElement('iframe');
    frame.title = TITLE;
    frame.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    frame.onload = function () {                 /* the panel already has a title */
      var h = frame.contentDocument && frame.contentDocument.querySelector('h1');
      if (h) h.style.display = 'none';
    };
    frame.src = 'sections/thorax-axial.html?live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0');
    panel.append(head, frame);
    document.body.appendChild(panel);
  }

  function unmount() {
    close();
    if (button) { button.remove(); button = null; }
  }

  function sync(host, name) {
    unmount();
    if (!PARTS.test(name || '')) return;
    button = document.createElement('button');
    button.type = 'button'; button.className = 'tx-btn';
    button.setAttribute('aria-label', TITLE);
    button.title = TITLE;
    button.style.cssText = BTN + 'position:absolute;left:10px;top:50%;margin-top:-24px;z-index:30;width:48px;height:48px;padding:10px';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="12" rx="10.500" ry="7.500"/><path d="M10 7q-6 0-5 6t4 3q2-2 1-4zM14 7q6 0 5 6t-4 3q-2-2-1-4z"/><circle cx="12" cy="16.500" r="1.600"/></svg>';
    button.onclick = open;
    host.appendChild(button);
  }

  window.ThoraxSection = { sync: sync, unmount: unmount };
})();
