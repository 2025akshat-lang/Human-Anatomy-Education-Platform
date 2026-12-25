# Scan slices

The page `public/sections/scan-slices.html` lets the user scroll through example CT or MRI scans in three directions, with an optional colour overlay and a structure list. The "Scan slices" chip in the detail view shows only when `public/data/scans/list.json` exists, so the site is safe without any data.

## Layout
```
public/data/scans/list.json          [{ "id": "ct-body", "name": "Body CT", "region": "..." }, ...]
public/data/scans/<id>/manifest.json name, modality, licence, credit, labels, palette
public/data/scans/<id>/index.json    centre slice per structure and direction (from build_scan_index.py)
public/data/scans/<id>/<axis>/NNN.webp and NNN_seg.webp
```
A tapped structure opens the first scan that has a matching label (rules in `public/js/ui/radiology-link.js`).

## Add a scan (Termux or Google Colab)
1. Pick a scan whose licence allows reuse. Read the licence on the dataset page. Keep it de-identified and public. Never use personal scans. Check the licence of each dataset separately.
2. `pip install numpy pillow nibabel`
3. Run (one id per scan, for example `ct-body`, `ct-head`):
   `python scripts/build_scan_slices.py scan.nii.gz --id ct-head --region "Head" --seg seg.nii.gz --labels labels.json --name "Head CT" --modality CT --license "<licence>" --credit "<authors and link>"`
   - The script writes `public/data/scans/<id>/`, builds `index.json` when `--seg` is given, and updates `list.json`.
   - `--n 64 --size 320` gives about 1 to 5 MB per scan. The script warns above 12 MB.
4. Commit `public/data/scans/` and open a PR.

## Rules
- The page shows the line "Example scan of one person. It is not the 3D model on screen and not for diagnosis."
- Licence and credit are written into `manifest.json` and shown on the page.
- No quiz or scoring features.
- Pages limit: the site must stay under 1 GB and traffic under about 100 GB a month. Slices load only when the page is opened.

## Colab notebook (easiest way)
Open `notebooks/build_scan.ipynb` in Colab:
https://colab.research.google.com/github/2025akshat-lang/Human-Anatomy-Education-Platform/blob/main/notebooks/build_scan.ipynb
Pick `ct-body` or `ct-head`, run all cells, and a zip downloads. Unzip it into `public/data/scans/` and add the scan to `list.json`.

## Licences
- TotalSegmentator CT small subset: CC BY 4.0 (zenodo.org/records/10047263). Credit is required and added by the notebook.
- TotalSegmentator MRI: CC BY-NC-SA 2.0 (zenodo.org/records/14710732). Non-commercial and share-alike. Use only if the site stays non-commercial, and cite arXiv 2405.19492.
- To check any dataset: open its Zenodo page and read the "License" box on the right side.
