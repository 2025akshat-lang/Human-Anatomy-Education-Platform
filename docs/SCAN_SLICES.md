# Scan slices

A page (`public/sections/scan-slices.html`) that lets the user scroll through an example CT or MRI scan in three directions. A "Scan slices" chip shows in the detail view only when `public/data/slices/manifest.json` exists, so the site is safe without any data.

## Add scan data (Termux or Google Colab, once)
1. Pick a scan whose licence allows reuse (for example a TotalSegmentator CT or MRI case from Zenodo). Read its licence page. Keep it de-identified and public. Never use personal scans.
2. `pip install numpy pillow nibabel`
3. Run:
   `python scripts/build_scan_slices.py scan.nii.gz --seg seg.nii.gz --labels labels.json --name "Example CT" --modality CT --license "<licence name>" --credit "<authors and link>"`
   - `--seg` and `--labels` are optional (colour overlay of structures). `labels.json` is `{"1":"Spleen","2":"Kidney"}`.
   - `--n 64 --size 320` gives about 3 to 5 MB for three directions. The script warns above 12 MB.
4. Commit `public/data/slices/` and open a PR.

## Rules
- The page shows the line "Example scan of one person. It is not the 3D model on screen and not for diagnosis."
- Licence and credit are written into `manifest.json` and shown on the page.
- No quiz or scoring features.
- Pages limit: the site must stay under 1 GB and traffic under about 100 GB a month. Slices load only when the page is opened.
