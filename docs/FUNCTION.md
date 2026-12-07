# 5D Function modules

5D opens how a structure works. Function modules live in `public/js/function/` and are routed by `function-router.js`.

- `AtlasFunction.register({node:'fnelbow', match:/^(Humerus|Ulna)$/})`: in 5D, tapping a structure whose name matches opens that node.
- Each node is a normal `EYX.N.<id>` scene (same API as the eye and brain scenes) and is tagged `5D` with `AtlasModes.tag`.
- `AtlasDetail.open(mesh, nodeId)` (bridge in `human-atlas-3d.html`) opens a node for a tapped structure.
- Animations use `fx.push(s=>...)` and the status line `txt()`.

Current modules (`fn-biomech.js`): `fnelbow` (elbow flexion: muscles, load, torque graph), `fnknee` (knee flexion), `fnlever` (lever classes). Values are approximate teaching numbers.

Planned: haemodynamics, neural logic (reflex arc, action potential), respiratory mechanics, shoulder and hip circumduction.
