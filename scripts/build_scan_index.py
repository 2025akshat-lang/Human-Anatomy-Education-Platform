#!/usr/bin/env python3
"""Writes public/data/scans/<id>/index.json: for each labelled structure, the slice (per direction) where it is centred.
Run it after build_scan_slices.py when the scan has a segmentation:  python scripts/build_scan_index.py public/data/scans/<id>"""
import json, sys
import numpy as np
from PIL import Image

d = sys.argv[1] if len(sys.argv) > 1 else sys.exit('usage: python scripts/build_scan_index.py public/data/scans/<id>')
m = json.load(open(d + '/manifest.json'))
pal = m.get('palette', {})
idx = {lab: {} for lab in pal}
for ax, info in m['axes'].items():
    if not info.get('seg'):
        continue
    w = {lab: np.zeros(info['count']) for lab in pal}
    for k in range(info['count']):
        a = np.array(Image.open(f'{d}/{ax}/{k:03d}_seg.webp').convert('RGBA'))
        vis = a[..., 3] > 40
        for lab, col in pal.items():
            w[lab][k] = (vis & (np.abs(a[..., :3].astype(int) - np.array(col)).sum(-1) <= 24)).sum()
    for lab in pal:
        idx[lab][ax] = int(round((w[lab] * np.arange(len(w[lab]))).sum() / w[lab].sum())) if w[lab].sum() > 0 else None
json.dump(idx, open(d + '/index.json', 'w'))
print('wrote', d + '/index.json')
