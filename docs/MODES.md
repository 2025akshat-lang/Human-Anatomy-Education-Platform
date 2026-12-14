# Mode system (3D / 4D / 5D)

One module, `public/js/modes.js` (`window.AtlasModes`), owns the mode. No other file hard-codes mode names or rules.

| Mode | Name | What the user sees | Detail view | Live motion |
|---|---|---|---|---|
| 3D | Model | Whole-body model: rotate, zoom, select, labels, layers, camera views | no | no |
| 4D | Inside | Tap a structure: cross-sections, sub-sections, micro / histology, nested atlases (eye, brain...) | yes (structure) | no |
| 5D | Function | How it works: live heart/lung/muscle motion, physics, logic, biomechanics, graphs | yes (processes) | yes |

No quiz, test or assessment feature in any mode. The platform only visualises anatomy.

## API
- `AtlasModes.get()` current mode. `AtlasModes.set('4D')`. `AtlasModes.onChange(fn)`.
- `AtlasModes.canOpenDetail()` true in 4D and 5D. `AtlasModes.isLive()` true only in 5D.
- `AtlasModes.tag({nodeId:'4D'|'5D'|{m,g}})`: tag a detail node. Untagged nodes are 4D / Structure.
- `AtlasModes.badge(nodeId)`: small HTML badge shown in the detail title (added automatically).

## Rules for new content
1. Static structure (layers, sections, nuclei maps, histology) = 4D. Tag nothing, or tag `'4D'`.
2. A process in time, or a physics / logic / mechanics model (flow, reflex, optics, joint motion, graphs) = 5D. Tag `'5D'`.
3. Clinical / applied content (diseases, surgery, drugs) = 5D with group `Applied`.
4. Each module keeps its tags in its own `*-modes.js` file next to its other files.
5. Main-viewer live motion (heartbeat, breathing, muscle contraction) runs only when `AtlasModes.isLive()`.
6. 5D function modules live in `public/js/function/` and register through `AtlasModes.tag` + the module's own node.
7. The 5D heart takes motion, valve timing, sounds and pressures from `public/js/heart/heart-model.js`, a port of `scripts/model/heart_model.py`. Change both together.
