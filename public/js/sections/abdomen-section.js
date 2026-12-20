/* Button for the axial section of the upper abdomen. The section itself is
 * public/sections/abdomen-axial.html.
 *   AbdomenSection.sync(el, name)  shows the button if `name` is on the plate
 *   AbdomenSection.unmount()       removes it                                */
(function () {
  'use strict';

  var ORGANS = /^(Liver|Stomach|Spleen)\b|kidney|suprarenal|adrenal/i;
  var TITLE = 'Axial section of the upper abdomen';
  var BTN = 'position:absolute;border-radius:14px;border:1px solid #24343a;background:#0b1418;color:#dce8ea;cursor:pointer;';
  var button = null, panel = null;

  function close() { if (panel) { panel.remove(); panel = null; } }

  function open(host) {
    close();
    panel = document.createElement('div');
    panel.className = 'ax-panel';
    panel.style.cssText = 'position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;overflow:hidden;background:#05090c;color:#e6eef0;padding:8px;box-sizing:border-box;font:600 14px system-ui,sans-serif';
    var head = document.createElement('div');
    head.style.cssText = 'position:relative;min-height:40px;display:flex;align-items:center;padding-right:48px';
    head.textContent = TITLE;
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'ax-close'; x.textContent = '×'; x.setAttribute('aria-label', 'Close');
    x.style.cssText = BTN + 'right:0;top:0;width:40px;height:40px;font-size:20px';
    x.onclick = close;
    head.appendChild(x);
    var frame = document.createElement('iframe');
    frame.title = TITLE;
    frame.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    frame.onload = function () {                 /* the panel already has a title */
      var h = frame.contentDocument && frame.contentDocument.querySelector('header');
      if (h) h.style.display = 'none';
    };
    frame.src = 'sections/abdomen-axial.html?live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0');
    panel.append(head, frame);
    host.appendChild(panel);
  }

  function unmount() {
    close();
    if (button) { button.remove(); button = null; }
  }

  function sync(host, name) {
    unmount();
    if (!ORGANS.test(name || '')) return;
    button = document.createElement('button');
    button.type = 'button'; button.className = 'ax-btn';
    button.setAttribute('aria-label', TITLE);
    button.style.cssText = BTN + 'left:10px;top:50%;margin-top:-24px;z-index:30;width:48px;height:48px;padding:10px';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="12" rx="10" ry="7.5"/><circle cx="12" cy="15" r="2"/><path d="M5 9.5q4-3 7 0t-2 4q-3 1-5-4z"/><circle cx="16.500" cy="10.500" r="2"/></svg>';
    button.onclick = function () { open(host); };
    host.appendChild(button);
  }

  window.AbdomenSection = { sync: sync, unmount: unmount };
})();
