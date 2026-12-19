(() => {
  const st = document.createElement('style');
  st.textContent =
    '#dl{position:fixed!important;right:auto!important;left:8px!important;bottom:auto!important;' +
    'top:50%!important;transform:translateY(-50%)!important;display:flex!important;flex-direction:column!important;' +
    'gap:6px!important;max-height:72vh!important;overflow-y:auto!important;overflow-x:hidden!important;' +
    'padding:4px!important;z-index:35!important;touch-action:pan-y!important;scrollbar-width:none!important}' +
    '#dl::-webkit-scrollbar{display:none}' +
    '#dl button{width:46px!important;min-width:46px!important;height:46px!important;min-height:46px!important;' +
    'padding:0!important;margin:0!important;border-radius:12px!important;display:flex!important;' +
    'align-items:center!important;justify-content:center!important;font-size:0!important;line-height:0!important;' +
    'background:rgba(8,18,26,.92)!important;border:1px solid #1d3b4d!important;color:#7fe0f0!important}' +
    '#dl button svg{width:22px!important;height:22px!important;stroke:currentColor;fill:none;stroke-width:2;' +
    'stroke-linecap:round;stroke-linejoin:round;pointer-events:none}' +
    '#dl button.on,#dl button[aria-pressed="true"]{color:#ff8a80!important;border-color:#ff8a80!important;' +
    'background:rgba(255,138,128,.12)!important}';
  document.head.appendChild(st);
  const P = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const ICONS = [
    [/extern|outside|surface|whole/i, P('<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16"/>')],
    [/cross|section|slice|cut/i, P('<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/>')],
    [/explod|layers|tunic/i, P('<path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 17l8 4 8-4"/>')],
    [/micro|zoom|histo/i, P('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/><path d="M9 11h4M11 9v4"/>')],
    [/func|live|flow|pulse/i, P('<path d="M3 12h4l2-6 3 12 2-6h7"/>')],
    [/label|tag/i, P('<path d="M20 12l-8 8-8-8 8-8h8v8z"/><circle cx="15" cy="9" r="1.4"/>')],
    [/oedema|fluid|water|swell/i, P('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>')],
    [/collagen|fibre|fiber|fibril/i, P('<path d="M4 6c4 0 4 4 8 4s4-4 8-4"/><path d="M4 14c4 0 4 4 8 4s4-4 8-4"/>')],
    [/proteo|matrix|ground/i, P('<circle cx="7" cy="9" r="2"/><circle cx="15" cy="7" r="2"/><circle cx="11" cy="15" r="2"/><circle cx="18" cy="16" r="2"/>')],
    [/nerve|neuron|axon/i, P('<circle cx="6" cy="12" r="2.5"/><path d="M9 12h6"/><path d="M17 9l4 3-4 3"/>')],
    [/muscle|sarcomere/i, P('<path d="M4 9h16M4 15h16"/><path d="M8 6v12M16 6v12"/>')],
    [/bone|skelet/i, P('<path d="M7 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0 4h10a2.5 2.5 0 1 0 0-4 2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0-5z"/>')],
    [/vessel|artery|vein/i, P('<path d="M6 3v18M18 3v18"/><path d="M6 9c4 0 4 6 12 6"/>')]
  ];
  const fallback = (t) => P('<text x="12" y="17" text-anchor="middle" font-size="12" fill="currentColor" stroke="none">' + (t || '?').trim().charAt(0).toUpperCase() + '</text>');
  const paint = () => {
    const dl = document.getElementById('dl');
    if (!dl) return;
    dl.querySelectorAll('button').forEach((b) => {
      if (b.dataset.iconed) return;
      const label = (b.textContent || '').trim();
      if (!label) return;
      b.dataset.iconed = '1';
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
      const hit = ICONS.find((i) => i[0].test(label));
      b.innerHTML = hit ? hit[1] : fallback(label);
    });
  };
  setInterval(paint, 700);
})();
