# Multi-part brain models (low data)

`brain-b01-lateral.glb` shows the idea: one GLB, one named mesh per structure, about 0.6 MB for 27 parts. `scripts/build_brain_parts.py` makes more of them from any labelled volume.

- Colab: https://colab.research.google.com/github/2025akshat-lang/Human-Anatomy-Education-Platform/blob/main/notebooks/build_brain_parts.ipynb
- Mesh names are `<prefix>-<structure-name-with-dashes>`. The viewer matches them to scene parts by name.
- Output frame: x right (+), y up (+), z posterior (+), 1 unit = 50 mm.
- Plain glTF, no Draco (the viewer reader `GLBLite` has no Draco support).
- Atlas licence: Harvard-Oxford or Pauli 2017 (CC BY 4.0) (via nilearn) is under the FSL non-commercial licence. Keep the site non-commercial or use another atlas.
- Free atlases give whole structures only. Small nuclei (thalamic nuclei, hypothalamic nuclei) stay as schematic shapes.
- `brain-b06-subcortical.glb` (16 parts) comes from the Pauli 2017 atlas, CC BY 4.0. Credit: Pauli, Nili and Tyszka, Scientific Data 2018. Full list in `CREDITS.md`.
