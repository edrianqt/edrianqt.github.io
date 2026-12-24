"""Quantise, reorder and delta-code the model, then gzip it.
src/scene/model.ts holds the matching reader. Normals are rebuilt there."""
import gzip, os, struct
import numpy as np
import meshoptimizer as mo

BITS = 14


def zigzag(d):
    return np.where(d >= 0, d * 2, -d * 2 - 1)


def planes(d):
    z = zigzag(d).astype(np.uint16)
    return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()


def bytes_delta(a):
    a = a.astype(np.int16)
    return np.diff(a, prepend=np.int16(0)).astype(np.uint8).tobytes()


def octahedral(n):
    n = n / np.abs(n).sum(-1, keepdims=True)
    xy = n[:, :2]
    back = (1 - np.abs(xy[:, ::-1])) * np.where(xy >= 0, 1, -1)
    return np.where(n[:, 2:] < 0, back, xy)


def write(folder, V, T, part, M, B0, B1, W, P, broad, fine, N, keep):
    # cache order inside each part keeps neighbours close in the file
    order = []
    for k in np.unique(part):
        t = T[part == k].astype(np.uint32)
        used, inv = np.unique(t, return_inverse=True)
        idx = inv.reshape(-1).astype(np.uint32)
        res = np.empty_like(idx)
        mo.optimize_vertex_cache(res, idx, len(idx), len(used))
        order.append(used[res])
    idx = np.concatenate(order)
    first = np.full(len(V), -1)
    seen, k = [], 0
    out = np.empty(len(idx), np.int64)
    for i, v in enumerate(idx):
        if first[v] < 0:
            first[v] = k
            seen.append(v)
            k += 1
        out[i] = first[v]
    seen = np.array(seen)
    lo, hi = V.min(0), V.max(0)
    span = (hi - lo).max()
    q = np.round((V[seen] - lo) / span * (2**BITS - 1)).astype(np.int32)
    body = struct.pack('<4sIII4f', b'EDRN', 1, len(seen), len(out), *lo, span)
    # high-water mark coding: fresh vertices cost a zero
    top = np.maximum.accumulate(np.concatenate([[-1], out[:-1]])) + 1
    gap = (top - out).astype(np.uint16)
    body += (gap & 255).astype(np.uint8).tobytes() + (gap >> 8).astype(np.uint8).tobytes()
    for axis in range(3):
        d = np.diff(q[:, axis], prepend=0)
        body += planes(d)
    u8 = lambda a: np.clip(np.round(a * 255), 0, 255)
    body += bytes_delta(u8(1 - broad[seen]))
    body += bytes_delta(u8(1 - fine[seen]))
    body += bytes_delta(np.clip(np.round(P[seen] / 0.08 * 127), -127, 127) + 128)
    body += u8(W[seen]).astype(np.uint8).tobytes()
    # sculpted parts carry the fine surface's normals; the rest are rebuilt
    own = keep[seen]
    body += (M[seen] | (own << 7)).astype(np.uint8).tobytes()
    body += (B0[seen] | (B1[seen] << 4)).astype(np.uint8).tobytes()
    o = np.round(octahedral(N[seen][own]) * 127).astype(np.int16)
    body += bytes_delta(o[:, 0]) + bytes_delta(o[:, 1])
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, 'astronaut.bin')
    with open(path, 'wb') as f:
        f.write(gzip.compress(body, 9, mtime=0))
    print('packed', len(seen), 'vertices', len(out) // 3, 'triangles', len(body), '->', os.path.getsize(path), 'bytes')
