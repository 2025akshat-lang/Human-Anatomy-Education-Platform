# Human Anatomy Education Platform - file map

235 JS files, 8 HTML files. This page says what each part does, so nobody has to guess.

## The five files that do the core work

| Job | File |
|---|---|
| Dashboard, tabs, mode switch (3D / 4D / 5D) | `public/js/modes.js` |
| Whole body model, detail view, camera, animation loop | `public/human-atlas-3d.html` (main script) |
| Part detail panel (name, info, "Open cutaway") | `public/js/detail-ui.js` |
| GLB name to model routing | `public/js/organs/glb-map-open.js`, `glb-map.js`, `glb-alias.js` |
| GLB parent mapping and chips | `public/js/organs/glb-parents.js`, `glb-chips.js`, `glb-extra.js` |

Everything else is an organ module or a helper around these five.

## Folders

| Folder | Files | What it holds |
|---|---|---|
| `public/js/heart` | 112 | Heart simulation library: model, rhythm, ECG, tissue, bidomain, renderers |
| `public/js/brain` | 59 | One 3D builder per brain category (thalamus, cortex, tracts) |
| `public/js/body` | 20 | Whole body parts |
| `public/js/organs` | 13 | GLB routers: patch8/9/10/11, glb-map, glb-parents, glb-chips, vessel fallback |
| `public/js/eye` | 7 | Eye module (root, retina, cornea, iris, orbit) |
| `public/js` (root) | 6 | `modes.js`, `detail-ui.js`, `zoom-pan.js`, `camera-views.js`, `anatomy-layers.js`, `extra-structures.js` |
| `public/js/skull` | 5 | Skull and cross-section |
| `public/js/ui` | 4 | `side-controls.js` (left strip), `back-fix.js` (back stack), `side-fit.js` (height fit), `mode-gate.js` (4D/5D split) |
| `public/js/sections` | 3 | Thorax, abdomen, female section openers |
| `public/js/scapula` | 3 | Scapula shape and section |
| `public/js/function` | 2 | 5D function router |
| `public/js/placenta` | 1 | Placenta opener |

## HTML entry points

| File | Opened by | Notes |
|---|---|---|
| `public/human-atlas-3d.html` | root page | The real dashboard |
| `public/organs/index.html` | GLB routers | One model per iframe |
| `public/placenta/index.html` | `placenta-open.js` | Placenta module |
| `public/sections/female-reproductive.html` | `female-section.js` | Female repro module |
| `public/sections/thorax-axial.html` | `thorax-section.js` | Thorax section |
| `public/sections/abdomen-axial.html` | `abdomen-section.js` | Abdomen section |
| `public/sections/coronal-face.html` | `skull-cross-section.js` | Face section |
| `public/404.html` | GitHub Pages | Error page |

## How a tap becomes a view

1. Tap a mesh in the body model.
2. `openDV(mesh, live)` runs. `live` is true only in 5D.
3. Wrappers run in reverse load order: function router, vessel fallback, patch routers, GLB name map, then the app's own router.
4. The app router picks the organ module (heart, eye, kidney, skull, and so on).
5. If a GLB model is mapped to that name, `organs/index.html?m=<key>` opens in an iframe.

## Mode rules

- 3D: model only, no detail view (`AtlasModes.canOpenDetail()` is false).
- 4D: detail views open, animations stay off.
- 5D: animations and simulations run (`AtlasModes.isLive()`).

Gates that enforce this: `public/js/organs/glb-gate.js`, the `live` checks inside `anim()`, and `public/js/ui/mode-gate.js` inside iframe pages.

## Adding a new GLB model

1. Put the `.glb` in `public/models/patchN/`.
2. Add an entry to `public/organs/patchN-data.js` (title, model path, order, parts).
3. Add the key to `public/js/organs/glb-parents.js` under the right parent bucket.
4. Add the script tag to `public/organs/index.html` if it is a new data file.

## Known limits

- Many organ modules are copy-paste variants, so the same bug can exist in several files.
- `public/js/ui/mode-gate.js` must be loaded in every iframe page, otherwise 4D runs the full simulation.
- Direct URLs to `organs/index.html` or `placenta/index.html` still work; there is no guard yet.
