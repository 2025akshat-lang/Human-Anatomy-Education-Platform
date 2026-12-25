#!/usr/bin/env python3
"""Turn one open CT/MRI volume (NIfTI or .npy) into small WebP slices for the Scan slices page.

Run on your phone (Termux) or on Google Colab, NOT in the browser:
  pip install numpy pillow nibabel
  python scripts/build_scan_slices.py scan.nii.gz --id ct-body --seg labels.nii.gz --labels labels.json \
      --name "Example CT" --license "CC BY 4.0" --credit "Dataset authors, source link" --modality CT

Output: public/data/scans/<id>/{axial,coronal,sagittal}/NNN.webp (+ optional seg overlays), manifest.json, and an entry in public/data/scans/list.json.
Only use scans whose licence allows reuse, and fill --license and --credit correctly.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image


def load(path):
    if path.endswith('.npy'):
        return np.load(path).astype(np.float32), (1.0, 1.0, 1.0)
    import nibabel as nib  # imported only when needed
    img = nib.as_closest_canonical(nib.load(path))
    return np.asarray(img.dataobj).astype(np.float32), tuple(float(z) for z in img.header.get_zooms()[:3])


def window(v, modality):
    if modality.upper() == 'CT':
        lo, hi = -160.0, 240.0  # soft tissue window
    else:
        lo, hi = np.percentile(v, 1), np.percentile(v, 99.5)
    return (np.clip((v - lo) / max(hi - lo, 1e-6), 0, 1) * 255).astype(np.uint8)


def take(vol, axis, i):
    s = np.take(vol, i, axis=axis)
    s = np.rot90(s)  # x,y,z (RAS) -> picture orientation
    return s


def fit(arr, size, aspect, resample):
    im = Image.fromarray(arr)
    w, h = im.size
    h2 = max(1, int(round(h * aspect)))
    im = im.resize((w, h2), resample)
    sc = size / max(w, h2)
    return im.resize((max(1, int(w * sc)), max(1, int(h2 * sc))), resample)


def main():
    a = argparse.ArgumentParser()
    a.add_argument('volume'); a.add_argument('--seg'); a.add_argument('--labels', help='json {"1":"Spleen",...}')
    a.add_argument('--id', required=True, help='short id, for example ct-body or mri-head'); a.add_argument('--region', default='')
    a.add_argument('--out', default=None, help='default: public/data/scans/<id>'); a.add_argument('--n', type=int, default=64)
    a.add_argument('--size', type=int, default=320); a.add_argument('--modality', default='CT')
    a.add_argument('--name', default='Example scan'); a.add_argument('--license', required=True); a.add_argument('--credit', required=True)
    a.add_argument('--quality', type=int, default=70)
    o = a.parse_args()
    o.out = o.out or f'public/data/scans/{o.id}'

    vol, zoom = load(o.volume)
    img8 = window(vol, o.modality)
    seg = None
    if o.seg:
        seg, _ = load(o.seg); seg = seg.astype(np.int32)
        if seg.shape != vol.shape: sys.exit('segmentation and volume must have the same shape')
    names = json.load(open(o.labels)) if o.labels else {}
    rng = np.random.RandomState(7)
    palette = {int(k): [int(x) for x in rng.randint(70, 255, 3)] for k in names}

    axes = {'sagittal': 0, 'coronal': 1, 'axial': 2}
    man = {'name': o.name, 'modality': o.modality, 'license': o.license, 'credit': o.credit,
           'note': 'Example scan of one person. It is not the 3D model on screen and not for diagnosis.',
           'axes': {}, 'labels': {str(k): v for k, v in names.items()}, 'size': o.size}
    total = 0
    for nm, ax in axes.items():
        os.makedirs(f'{o.out}/{nm}', exist_ok=True)
        n = vol.shape[ax]; idx = np.unique(np.linspace(0.04 * n, 0.96 * n, o.n).astype(int))
        # after rot90 the picture has rows = second remaining axis; keep square pixels by stretching rows
        remain = [j for j in range(3) if j != ax]
        aspect = zoom[remain[1]] / zoom[remain[0]]
        for k, i in enumerate(idx):
            sl = take(img8, ax, int(i))
            fit(sl, o.size, aspect, Image.BILINEAR).save(f'{o.out}/{nm}/{k:03d}.webp', quality=o.quality, method=6)
            total += os.path.getsize(f'{o.out}/{nm}/{k:03d}.webp')
            if seg is not None:
                ss = take(seg, ax, int(i)); rgba = np.zeros(ss.shape + (4,), np.uint8)
                for lab, col in palette.items():
                    m = ss == lab; rgba[m, :3] = col; rgba[m, 3] = 120
                im = Image.fromarray(rgba, 'RGBA')
                w, h = im.size; h2 = max(1, int(round(h * aspect))); im = im.resize((w, h2), Image.NEAREST)
                sc = o.size / max(w, h2); im = im.resize((max(1, int(w * sc)), max(1, int(h2 * sc))), Image.NEAREST)
                im.save(f'{o.out}/{nm}/{k:03d}_seg.webp', quality=o.quality, method=6)
                total += os.path.getsize(f'{o.out}/{nm}/{k:03d}_seg.webp')
        man['axes'][nm] = {'count': int(len(idx)), 'seg': seg is not None}
    if seg is not None:
        man['palette'] = {str(k): v for k, v in palette.items()}
    json.dump(man, open(f'{o.out}/manifest.json', 'w'), indent=1)
    lst = os.path.join(os.path.dirname(o.out.rstrip('/')), 'list.json')
    items = json.load(open(lst)) if os.path.exists(lst) else []
    items = [x for x in items if x['id'] != o.id] + [{'id': o.id, 'name': o.name, 'region': o.region}]
    json.dump(items, open(lst, 'w'), indent=1)
    if seg is not None:
        import subprocess
        subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_scan_index.py'), o.out], check=True)
    print(f'done: {total/1e6:.1f} MB of slices in {o.out}')
    if total > 12e6: print('warning: over 12 MB. Lower --n, --size or --quality before committing.')


if __name__ == '__main__':
    main()
