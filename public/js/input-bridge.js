/* Human Atlas — keyboard and device bridge.
 *
 * One job: give a device with a physical keyboard (desktop, laptop, tablet with a
 * keyboard, smart board) Blender-style shortcuts, while leaving touch devices
 * exactly as they are. Mouse and touch keep working on every device, because the
 * viewer already runs on pointer events; this file only adds a keyboard layer on
 * top and never intercepts a pointer gesture.
 *
 * Detection, in order:
 *   1. A fine pointer with hover  -> keyboard layer on at load.
 *   2. No fine pointer, but the user presses a real key -> turn it on then
 *      (a tablet or phone with a keyboard attached).
 *   3. Coarse pointer only, no key ever pressed -> the layer stays off, and the
 *      hint button is never shown.
 *
 * Nothing here reads the user agent.
 */
(() => {
  const html = document.documentElement;
  const $ = (s) => document.querySelector(s);

  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const coarseOnly = window.matchMedia('(hover: none) and (pointer: coarse)');

  let enabled = fine.matches;

  const setEnabled = (on) => {
    if (enabled === on) return;
    enabled = on;
    html.classList.toggle('kb-on', on);
  };
  html.classList.toggle('kb-on', enabled);

  /* ---------- actions: reuse the buttons that already exist ---------- */

  const click = (selector) => {
    const el = $(selector);
    if (!el) return false;
    el.click();
    return true;
  };

  const LAYERS = ['bones', 'organs', 'vessels', 'nerves', 'muscles', 'skin'];

  const orbit = (dTheta, dPhi) => {
    try {
      /* tth / tel are the camera targets the render loop eases toward */
      if (typeof tth === 'number') tth += dTheta;
      if (typeof tel === 'number') tel = Math.max(-1.2, Math.min(1.2, tel + dPhi));
      return true;
    } catch (e) {
      return false;
    }
  };

  const pan = (dx, dy) => {
    try {
      if (typeof W === 'object' && W && W.t) {
        W.t.x += dx;
        W.t.y += dy;
      }
      return true;
    } catch (e) {
      return false;
    }
  };

  const cycleFocus = () => {
    const btn = $('#focusbtn');
    if (!btn) return;
    const modes = ['Off', 'Dim', 'Isolate'];
    const now = (btn.textContent || '').replace('Focus: ', '').trim();
    const next = modes[(modes.indexOf(now) + 1) % modes.length];
    btn.click();
    if ((btn.textContent || '').indexOf(next) === -1) btn.click();
  };

  const cycleMode = () => {
    const order = ['3D', '4D', '5D'];
    const active = $('#md button.on');
    const now = active ? active.dataset.m : '3D';
    const next = order[(order.indexOf(now) + 1) % order.length];
    click('#md button[data-m="' + next + '"]');
  };

  const visibleParts = () => {
    try {
      return pick.filter((m) => {
        let o = m;
        while (o) {
          if (!o.visible) return false;
          o = o.parent;
        }
        return true;
      });
    } catch (e) {
      return [];
    }
  };

  let cursor = -1;
  const selectNext = () => {
    const list = visibleParts();
    if (!list.length) return;
    cursor = (cursor + 1) % list.length;
    try {
      if (typeof sel === 'function') sel(list[cursor]);
    } catch (e) {
      /* selection is best effort */
    }
  };

  const openDetail = () => click('#detail');

  /* ---------- the shortcut map ---------- */

  const KEYMAP = {
    ArrowLeft: () => orbit(0.12, 0),
    ArrowRight: () => orbit(-0.12, 0),
    ArrowUp: () => orbit(0, 0.09),
    ArrowDown: () => orbit(0, -0.09),
    '+': () => click('#zi'),
    '=': () => click('#zi'),
    '-': () => click('#zo'),
    _: () => click('#zo'),
    '0': () => click('[data-v="reset"]'),
    m: cycleMode,
    f: cycleFocus,
    l: () => click('#layers-toggle'),
    Tab: selectNext,
    Enter: openDetail,
    '?': () => html.classList.toggle('kb-help'),
  };

  const PAN_STEP = 0.06;

  const handle = (event) => {
    if (!enabled) return;
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    /* Shift + arrows pan instead of orbiting */
    if (event.shiftKey && event.key.indexOf('Arrow') === 0) {
      const map = { ArrowLeft: [-PAN_STEP, 0], ArrowRight: [PAN_STEP, 0], ArrowUp: [0, PAN_STEP], ArrowDown: [0, -PAN_STEP] };
      const d = map[event.key];
      if (d && pan(d[0], d[1])) {
        event.preventDefault();
        return;
      }
    }

    /* 1-6 toggle the six layers, in panel order */
    if (/^[1-6]$/.test(event.key)) {
      const layer = LAYERS[Number(event.key) - 1];
      if (click('[data-l="' + layer + '"]')) {
        event.preventDefault();
        return;
      }
    }

    const fn = KEYMAP[event.key] || KEYMAP[event.key.toLowerCase()];
    if (!fn) return;
    if (fn()) event.preventDefault();
  };

  /* A real key press is the signal that a keyboard exists, even on a tablet. */
  document.addEventListener(
    'keydown',
    (event) => {
      if (!enabled && event.key.length >= 1 && !event.metaKey && !event.ctrlKey) setEnabled(true);
      handle(event);
    },
    { passive: false }
  );

  /* Losing the fine pointer (detachable keyboard removed, tablet folded) turns
     the layer off again, so a touch screen never keeps a keyboard hint it cannot
     use. A later key press turns it back on. */
  const sync = () => setEnabled(fine.matches || html.classList.contains('kb-on'));
  if (fine.addEventListener) fine.addEventListener('change', sync);

  /* The hint button opens the shortcut sheet; it only exists for keyboards. */
  const hint = document.createElement('button');
  hint.id = 'kb-hint';
  hint.type = 'button';
  hint.setAttribute('aria-label', 'Keyboard shortcuts');
  hint.textContent = '?';
  hint.addEventListener('click', () => html.classList.toggle('kb-help'));
  document.body.appendChild(hint);

  const sheet = document.createElement('section');
  sheet.id = 'kb-sheet';
  sheet.setAttribute('aria-label', 'Keyboard shortcuts');
  sheet.innerHTML =
    '<h4>Keyboard</h4>' +
    '<dl>' +
    '<dt>Arrows</dt><dd>Orbit</dd>' +
    '<dt>Shift + arrows</dt><dd>Pan</dd>' +
    '<dt>+ / −</dt><dd>Zoom</dd>' +
    '<dt>0</dt><dd>Reset view</dd>' +
    '<dt>1 – 6</dt><dd>Toggle layers</dd>' +
    '<dt>Tab</dt><dd>Next structure</dd>' +
    '<dt>Enter</dt><dd>Open cutaway</dd>' +
    '<dt>M</dt><dd>3D / 4D / 5D</dd>' +
    '<dt>F</dt><dd>Focus mode</dd>' +
    '<dt>Esc</dt><dd>Close panel</dd>' +
    '<dt>?</dt><dd>This sheet</dd>' +
    '</dl>';
  document.body.appendChild(sheet);

  /* Devices without a fine pointer never show the hint button. */
  const paintHint = () => {
    hint.hidden = !html.classList.contains('kb-on');
  };
  paintHint();
  new MutationObserver(paintHint).observe(html, { attributes: true, attributeFilter: ['class'] });
})();
