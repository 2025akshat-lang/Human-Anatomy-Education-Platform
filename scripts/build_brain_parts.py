#!/usr/bin/env python3
"""Turn a labelled 3D volume (NIfTI) into ONE low-data GLB with one named, coloured mesh per structure.

  python scripts/build_brain_parts.py atlas.nii.gz --labels labels.json --prefix b06 --out public/organs/models/brain-b06-subcortical.glb

labels.json: {"<value in the volume>": "Structure name", ...}   (several values may share one name; they are merged)
Mesh names become "<prefix>-<structure-name-with-dashes>", the same pattern as brain-b01-lateral.glb, so the viewer can match them to parts.

Output frame (same for every file): x = patient right (+), y = up (+), z = posterior (+), 1 unit = 50 mm, centred on the volume's labelled centre.
Needs: numpy, scipy, scikit-image, nibabel. Optional: fast-simplification (better low-poly). Without it a built-in vertex-clustering reducer is used.
"""
import argparse, colorsys, json, struct, sys
import numpy as np


def load_volume(path):
    if path.endswith('.npy'):
        return np.load(path), np.eye(4)
    import nibabel as nib
    img = nib.load(path)
    return np.asarray(img.dataobj), img.affine


def cluster_reduce(v, f, target):
    """Reduce triangles by snapping vertices to a grid; grid size is searched until about `target` triangles remain."""
    if len(f) <= target:
        return v, f
    lo, hi = 1e-4, float(np.ptp(v, axis=0).max())
    best = (v, f)
    for _ in range(18):
        mid = (lo + hi) / 2
        q = np.round((v - v.min(0)) / mid).astype(np.int64)
        key = q[:, 0] * 1_000_003 + q[:, 1] * 1_009 + q[:, 2]
        uniq, first, inv = np.unique(key, return_index=True, return_inverse=True)
        sums = np.zeros((len(uniq), 3)); np.add.at(sums, inv, v)
        cnt = np.bincount(inv, minlength=len(uniq))[:, None]
        nv = sums / cnt
        nf = inv[f]
        keep = (nf[:, 0] != nf[:, 1]) & (nf[:, 1] != nf[:, 2]) & (nf[:, 0] != nf[:, 2])
        nf = nf[keep]
        if len(nf) > target:
            lo = mid
        else:
            hi = mid
            best = (nv, nf)
    nv, nf = best
    used = np.unique(nf)
    remap = -np.ones(len(nv), np.int64); remap[used] = np.arange(len(used))
    return nv[used], remap[nf]


def reduce_mesh(v, f, target):
    if len(f) <= target:
        return v, f
    try:
        import fast_simplification
        nv, nf = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_reduction=1 - target / len(f))
        return nv.astype(np.float64), nf.astype(np.int64)
    except Exception:
        return cluster_reduce(v, f, target)


def vertex_normals(v, f):
    n = np.zeros_like(v)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3):
        np.add.at(n, f[:, k], fn)
    ln = np.linalg.norm(n, axis=1, keepdims=True); ln[ln == 0] = 1
    return n / ln


def write_glb(meshes, path):
    """meshes: list of (name, verts(float), faces(int), rgb(0-255)). Plain glTF 2.0, no Draco, no textures."""
    blob = bytearray(); views = []; acc = []; msh = []; nodes = []

    def add(arr, target, ctype, typ, minmax=False, norm=False):
        while len(blob) % 4: blob.append(0)
        views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': arr.nbytes, 'target': target})
        blob.extend(arr.tobytes())
        a = {'bufferView': len(views) - 1, 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if minmax: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        if norm: a['normalized'] = True
        acc.append(a); return len(acc) - 1

    for name, v, f, rgb in meshes:
        v32 = v.astype(np.float32); n32 = vertex_normals(v, f).astype(np.float32)
        col = np.tile(np.array([*rgb, 255], np.uint8), (len(v), 1))
        wide = len(v) > 65535
        idx = f.astype(np.uint32 if wide else np.uint16).reshape(-1)
        ii = add(idx, 34963, 5125 if wide else 5123, 'SCALAR')
        pi = add(v32, 34962, 5126, 'VEC3', True)
        ci = add(col, 34962, 5121, 'VEC4', False, True)
        ni = add(n32, 34962, 5126, 'VEC3')
        msh.append({'primitives': [{'attributes': {'POSITION': pi, 'COLOR_0': ci, 'NORMAL': ni}, 'indices': ii, 'mode': 4}]})
        nodes.append({'name': name, 'mesh': len(msh) - 1})
    js = {'asset': {'version': '2.0', 'generator': 'scripts/build_brain_parts.py'}, 'scene': 0,
          'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': msh,
          'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
    j = json.dumps(js, separators=(',', ':')).encode()
    while len(j) % 4: j += b' '
    while len(blob) % 4: blob.append(0)
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + 8 + len(blob))
    out += struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
    open(path, 'wb').write(out)
    return len(out)


def slug(s):
    return ''.join(c if c.isalnum() else '-' for c in s.lower()).strip('-').replace('--', '-')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('volume'); ap.add_argument('--labels', required=True); ap.add_argument('--prefix', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--tris', type=int, default=1500, help='triangles per structure')
    ap.add_argument('--smooth', type=float, default=0.8, help='gaussian sigma in voxels before meshing')
    a = ap.parse_args()
    from scipy.ndimage import gaussian_filter
    from skimage.measure import marching_cubes
    vol, aff = load_volume(a.volume)
    vol = np.rint(vol).astype(np.int64)
    lab = {int(k): v for k, v in json.load(open(a.labels)).items()}
    names = sorted(set(lab.values()), key=lambda n: list(lab.values()).index(n))
    # RAS in mm -> viewer frame
    to_ras = lambda ijk: (aff @ np.c_[ijk, np.ones(len(ijk))].T).T[:, :3]
    parts = []
    for nm in names:
        m = np.isin(vol, [k for k, v in lab.items() if v == nm]).astype(np.float32)
        if m.sum() < 30:
            print('skip (too small):', nm); continue
        m = gaussian_filter(m, a.smooth)
        try:
            v, f, _, _ = marching_cubes(m, 0.5)
        except Exception as e:
            print('skip (no surface):', nm, e); continue
        ras = to_ras(v)
        parts.append([nm, np.c_[ras[:, 0], ras[:, 2], -ras[:, 1]], f.astype(np.int64)])
    if not parts:
        sys.exit('no structure found')
    allv = np.vstack([p[1] for p in parts]); ctr = (allv.min(0) + allv.max(0)) / 2
    out = []
    for i, (nm, v, f) in enumerate(parts):
        v = (v - ctr) / 50.0
        if np.linalg.det(aff[:3, :3]) < 0: f = f[:, ::-1]   # keep outward-facing triangles for flipped axes
        v, f = reduce_mesh(v, f, a.tris)
        rgb = [int(255 * c) for c in colorsys.hsv_to_rgb(i / max(len(parts), 1), 0.55, 0.9)]
        out.append((a.prefix + '-' + slug(nm), v, f, rgb))
        print('%-34s %5d verts %5d tris' % (nm, len(v), len(f)))
    size = write_glb(out, a.out)
    print('wrote %s : %d parts, %.0f KB' % (a.out, len(out), size / 1024))


if __name__ == '__main__':
    main()
