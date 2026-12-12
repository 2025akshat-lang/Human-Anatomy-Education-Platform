/* ==========================================================================
 * Skull cross-section add-on (standalone, no libraries). Used only by the
 * skull "Inside" view.
 *
 *   SkullCross.mount(el)     when the skull view opens
 *   SkullCross.unmount()     when it closes or another view replaces it
 *   SkullCross.setSlot('brain', function (body, info) { ... })  to add the brain later
 *
 * Everything stays inside `el`.
 * ======================================================================== */
(function () {
  'use strict';

  var C = { fro: '#6fb3d9', sph: '#e8c95c', tem: '#c4574c', par: '#6fae6a', occ: '#d98b4a', eth: '#c98bc4' };

  var INFO = {
    fro: ['Frontal bone', 'The orbital plates support the frontal lobes; the frontal crest anchors the falx cerebri.'],
    eth: ['Ethmoid: cribriform plate and crista galli', 'Olfactory nerve fibres pass through the holes of the cribriform plate.'],
    sph: ['Sphenoid: wings and sella turcica', 'The keystone of the cranial base. The pituitary gland sits in the sella turcica.'],
    tem: ['Temporal bone: squamous and petrous parts', 'The petrous part houses the middle and inner ear.'],
    par: ['Parietal bone', 'Forms the roof and side walls of the skull.'],
    occ: ['Occipital bone', 'Surrounds the foramen magnum and forms much of the posterior cranial fossa.'],
    optic: ['Optic canal', 'Optic nerve and ophthalmic artery.'],
    sof: ['Superior orbital fissure', 'Cranial nerves III, IV, V1, VI and ophthalmic veins.'],
    rot: ['Foramen rotundum', 'Maxillary nerve (V2).'],
    ova: ['Foramen ovale', 'Mandibular nerve (V3).'],
    spi: ['Foramen spinosum', 'Middle meningeal vessels.'],
    lac: ['Foramen lacerum', 'Filled with cartilage in life.'],
    iam: ['Internal acoustic meatus', 'Cranial nerves VII and VIII.'],
    jug: ['Jugular foramen', 'Cranial nerves IX, X, XI and the start of the internal jugular vein.'],
    hyp: ['Hypoglossal canal', 'Cranial nerve XII.'],
    mag: ['Foramen magnum', 'Medulla and spinal cord, vertebral arteries and the spinal roots of cranial nerve XI.']
  };

  /* ---- drawing: superior view, front upar, viewBox 400 x 500 ------------- */
  var OUT = 'M200 14C292 14 350 82 366 170C382 232 386 292 368 350C346 432 282 486 200 486' +
            'C118 486 54 432 32 350C14 292 18 232 34 170C50 82 108 14 200 14Z';
  var IN = 'M200 36C280 36 332 94 347 175C361 234 365 290 349 344C328 416 271 464 200 464' +
           'C129 464 72 416 51 344C35 290 39 234 53 175C68 94 120 36 200 36Z';

  function p(k, d, extra) {
    return '<path data-k="' + k + '" d="' + d + '" fill="' + C[k] + '" stroke="#5a4630" stroke-width="1.2" ' +
           'stroke-linejoin="round" ' + (extra || '') + '/>';
  }
  function hole(k, cx, cy, rx, ry, rot) {
    return '<ellipse data-k="' + k + '" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry +
           '" transform="rotate(' + (rot || 0) + ' ' + cx + ' ' + cy + ')" fill="#05090c" stroke="#fff4" stroke-width="1"/>';
  }
  function line(d, color, w) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w +
           '" stroke-linecap="round" pointer-events="none"/>';
  }
  function both(s) { return s + '<g transform="translate(400 0) scale(-1 1)">' + s + '</g>'; }

  function drawing() {
    var s = '<svg viewBox="0 0 400 500" role="img" aria-label="Cranial base, superior view">';
    s += '<defs><clipPath id="sxIn"><path d="' + IN + '"/></clipPath>' +
         '<clipPath id="sxOut"><path d="' + OUT + '"/></clipPath>' +
         '<radialGradient id="sxShade" cx="50%" cy="50%" r="55%">' +
         '<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>';

    /* cut rim of the vault */
    s += '<g clip-path="url(#sxOut)">' + p('par', OUT) +
         p('fro', 'M0 0H400V150L200 110L0 150Z') +
         p('occ', 'M0 500V420L75 388L200 420L325 388L400 420V500Z') + '</g>';

    /* floor */
    s += '<g clip-path="url(#sxIn)">';
    s += p('occ', IN);
    s += p('fro', 'M0 0H400V188C330 172 270 190 200 190C130 190 70 172 0 188Z');
    s += both(
      /* parietal strip */
      p('par', 'M400 250L352 262C354 300 348 340 322 388L400 420Z') +
      /* temporal: squama + petrous pyramid */
      p('tem', 'M352 215C318 232 298 250 280 262C255 262 232 254 217 250L214 266C232 290 250 312 268 334C292 356 318 372 336 378C356 340 362 270 352 215Z') +
      /* greater wing */
      p('sph', 'M200 200H262C296 190 326 184 356 182C358 205 352 225 345 236C322 246 298 268 282 284C268 290 250 278 236 268L214 262L200 258Z') +
      /* lesser wing */
      p('sph', 'M200 178C232 176 262 184 292 180C316 176 336 172 352 170C330 188 300 192 272 198C252 202 238 212 224 214L200 214Z')
    );
    /* sphenoid body + sella */
    s += p('sph', 'M172 184C188 176 212 176 228 184L230 252C216 262 184 262 170 252Z');
    s += '<ellipse cx="200" cy="224" rx="17" ry="13" fill="#b8963a" pointer-events="none"/>';
    s += line('M183 241Q200 247 217 241', '#7d6425', 6) + line('M184 208Q200 202 216 208', '#7d6425', 3);
    /* ethmoid */
    s += p('eth', 'M200 70C214 74 220 100 221 130L218 180C206 186 194 186 182 180L179 130C180 100 186 74 200 70Z');
    s += line('M200 84V132', '#7a3f76', 7) + line('M200 40V70', '#2f6f93', 4);
    for (var y = 112; y <= 172; y += 12) [-13, -7, 7, 13].forEach(function (dx) {
      s += '<circle cx="' + (200 + dx) + '" cy="' + y + '" r="1.9" fill="#4a1f48" pointer-events="none"/>';
    });
    /* relief: petrous crest, sinus grooves, crests */
    s += both(
      line('M218 252C248 276 290 314 340 350', '#7e2f28', 7) +
      line('M218 251C248 274 290 311 340 347', '#f0a79c', 1.6) +
      line('M340 364C300 372 310 334 258 334', '#9a5a26', 9) +
      line('M340 370C300 398 260 430 208 430', '#9a5a26', 8) +
      line('M262 276C290 268 310 246 340 228', '#8c3a32', 2) +
      line('M232 100C270 96 300 130 312 156M246 70C262 82 268 96 270 112', '#4a8cb3', 2)
    );
    s += line('M200 414V464', '#f3c08f', 5);
    s += '<path d="' + IN + '" fill="url(#sxShade)" pointer-events="none"/></g>';
    s += '<path d="' + IN + '" fill="none" stroke="#f3ead8" stroke-width="2.5" pointer-events="none"/>';

    /* foramina */
    s += hole('mag', 200, 368, 31, 40);
    s += both(
      hole('optic', 221, 199, 6.5, 6.5) + hole('sof', 246, 205, 17, 4, -24) +
      hole('rot', 233, 229, 5.5, 5.5) + hole('ova', 249, 252, 9, 6, 38) +
      hole('spi', 263, 267, 4, 4) + hole('lac', 224, 263, 8, 5.5, 40) +
      hole('iam', 262, 306, 7, 4, 42) + hole('jug', 250, 335, 13, 7.5, 40) +
      hole('hyp', 240, 358, 5, 5)
    );
    return s + '</svg>';
  }

  var ICONS = {
    base: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="8" ry="10"/><ellipse cx="12" cy="15" rx="2.2" ry="2.8"/><path d="M4.5 9Q12 12 19.5 9"/></svg>',
    brain: '<svg viewBox="0 0 24 24"><path d="M12 5C10 2.5 6 4 6.5 7C3.500 8 3 12 5.5 13.5C4.5 17 8 20 12 18C16 20 19.500 17 18.500 13.500C21 12 20.500 8 17.500 7C18 4 14 2.500 12 5V18"/></svg>'
  };

  var SLOTS = {
    base: { title: 'Cranial base (inside view)', render: renderBase },
    brain: { title: 'Brain cross-section', render: null }
  };

  var CSS =
    '.sx-rail{position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:30;display:flex;flex-direction:column;gap:10px}' +
    '.sx-btn{width:48px;height:48px;padding:11px;border-radius:14px;border:1px solid #24343a;background:#0b1418;color:#dce8ea;cursor:pointer}' +
    '.sx-btn svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.sx-btn:focus-visible{outline:2px solid #6cc5c0}' +
    '.sx-panel{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;overflow:hidden;background:#05090c;color:#e6eef0;box-sizing:border-box;padding:8px;font:14px/1.4 system-ui,sans-serif;touch-action:manipulation}' +
    '.sx-head{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:600}' +
    '.sx-close{width:40px;height:40px;flex:none;border-radius:12px;border:1px solid #24343a;background:#0b1418;color:inherit;font-size:20px}' +
    '.sx-body{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.sx-body>svg{width:100%;height:100%}' +
    '.sx-body [data-k]{cursor:pointer}' +
    '.sx-info{flex:none;min-height:58px;max-height:30%;overflow:auto;border-top:1px solid #1b282d;padding-top:6px}' +
    '.sx-info b{display:block}.sx-info span{color:#a9bcc2;font-size:13px}';

  var host = null, rail = null, panel = null, oldPosition = '';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function renderBase(box, info) {
    box.innerHTML = drawing();
    var on = null;
    function show(k) {
      info.replaceChildren(el('b', '', INFO[k][0]), el('span', '', INFO[k][1]));
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-k]');
      if (!t) return;
      if (on) on.style.filter = '';
      on = t; t.style.filter = 'brightness(1.3)';
      show(t.getAttribute('data-k'));
    });
    info.replaceChildren(el('b', '', 'Tap a bone or an opening'),
                         el('span', '', 'Seen from above. The top of the picture is the front.'));
  }

  function close() { if (panel) { panel.remove(); panel = null; } }

  function open(name) {
    if (!host) return;
    close();
    var slot = SLOTS[name];
    panel = el('div', 'sx-panel');
    var head = el('div', 'sx-head'), x = el('button', 'sx-close', '×');
    x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close;
    head.append(el('span', '', slot.title), x);
    var body = el('div', 'sx-body'), info = el('div', 'sx-info');
    panel.append(head, body, info);
    ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'click'].forEach(function (ev) {
      panel.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    host.appendChild(panel);
    if (slot.render) slot.render(body, info);
    else body.textContent = 'The brain interior will be added here.';
  }

  function unmount() {
    close();
    if (rail) rail.remove();
    if (host) host.style.position = oldPosition;
    rail = host = null;
  }

  function mount(target) {
    unmount();
    if (!target) return;
    host = target;
    oldPosition = host.style.position;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    if (!document.getElementById('sx-css')) {
      var st = el('style', '', CSS); st.id = 'sx-css';
      document.head.appendChild(st);
    }
    rail = el('div', 'sx-rail');
    Object.keys(SLOTS).forEach(function (name) {
      var b = el('button', 'sx-btn');
      b.type = 'button';
      b.setAttribute('aria-label', SLOTS[name].title);
      b.innerHTML = ICONS[name];
      b.addEventListener('click', function (e) { e.stopPropagation(); open(name); });
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      rail.appendChild(b);
    });
    host.appendChild(rail);
  }

  window.SkullCross = {
    mount: mount,
    unmount: unmount,
    open: open,
    close: close,
    setSlot: function (name, fn) { if (SLOTS[name]) SLOTS[name].render = fn; }
  };
})();
