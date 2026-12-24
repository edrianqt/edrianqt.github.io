"""Assembles, reduces, skins, shades and packs the astronaut.
    python3 suit.py cloth.npz && python3 build.py cloth.npz ../../src/scene"""
import gzip, os, sys, time
import numpy as np
from scipy.spatial import cKDTree
import fast_simplification
from shapes import *
import parts as P
from suit import S, E, W, H, K, A, side, along

cloth = np.load(sys.argv[1])
out = sys.argv[2]
CV, CT = cloth['v'], cloth['t']
CN = normals(CV, CT)
tree = cKDTree(CV)


def spread(q, k=60):
    d, i = tree.query(q, k)
    n = CN[i].mean(1)
    return CV[i].mean(1), n / ln(n)[:, None], d


def near(q):
    d, i = tree.query(q, 24)
    w = 1 / (d + 0.004) ** 2
    return (((q[:, None] - CV[i]) * CN[i]).sum(-1) * w).sum(1) / w.sum(1)


def project(q):
    q = np.asarray(q, float)
    c, n, _ = spread(q, 200)
    out = np.empty_like(q)
    for i, near_ in enumerate(tree.query_ball_point(q, 0.03)):
        near_ = near_ or [tree.query(q[i])[1]]
        out[i] = q[i] + n[i] * np.quantile((CV[near_] - q[i]) @ n[i], 0.9)
    return out, n


def front(y):
    k = (np.abs(CV[:, 0]) < 0.1) & (np.abs(CV[:, 1] - y) < 0.07)
    return np.quantile(CV[k, 2], 0.985)


def around(y, count):
    k = (np.abs(CV[:, 1] - y) < 0.02) & (np.abs(CV[:, 0]) < 0.3)
    a = np.arctan2(CV[k, 0], CV[k, 2])
    r = np.hypot(CV[k, 0], CV[k, 2])
    out = []
    for x in np.arange(count) / count * TAU:
        m = np.abs((a - x + np.pi) % TAU - np.pi) < 0.07
        out.append(np.quantile(r[m], 0.93))
    r = np.array(out)
    for _ in range(5):
        r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4
    x = np.arange(count) / count * TAU
    q = np.stack([np.sin(x) * r, np.full(count, y), np.cos(x) * r], -1)
    T = np.roll(q, -1, 0) - np.roll(q, 1, 0)
    n = np.cross([0, 1, 0], T)
    n /= ln(n)[:, None]
    if (n * q).sum() < 0:
        n = -n
    return q, n


def reach(o, d):
    lo, hi = 0.0, 0.3
    for _ in range(24):
        m = (lo + hi) / 2
        if near((o + d * m)[None])[0] < 0:
            lo = m
        else:
            hi = m
    return lo


def girth(c, d, q=0.72):
    """Radius at which a ring rests on the cloth around axis d."""
    d = np.asarray(d) / np.linalg.norm(d)
    u = np.cross(d, [0.0, 0, 1])
    u /= np.linalg.norm(u)
    v = np.cross(d, u)
    r = [reach(np.asarray(c, float), u * np.cos(a) + v * np.sin(a)) for a in np.arange(20) / 20 * TAU]
    return float(np.quantile([x for x in r if x < 0.2] or [0.12], q))


def reduce(v, t, target):
    v, t = weld(v, t, 1e-5)
    a, b = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=target, agg=3)
    return np.asarray(a, float), np.asarray(b, int)


def bend(q):
    """Bone pair and blend for anything that follows the fabric."""
    x = side(q)
    left = q[:, 0] < 0
    a, b, w = np.zeros(len(q), int), np.zeros(len(q), int), np.zeros(len(q))
    # waist
    a[:], b[:] = P.PELVIS, P.CHEST
    w[:] = smooth(q[:, 1], 0.055, 0.2)
    d = (E - S) / np.linalg.norm(E - S)
    u = (x - S) @ d
    from suit import arm as armfield, torso

    # ease the sleeve out of the chest so the armpit stretches, not tears
    own = smooth(torso(x) - armfield(x), -0.045, 0.035)
    # and keep the cloth still where the collar holds it
    own = own * np.where(x[:, 1] > 0.38, smooth(np.hypot(x[:, 0], x[:, 2] * 0.85), 0.165, 0.255), 1)
    arm = (x[:, 0] > 0.1) & (x[:, 1] > -0.12) & (u > -0.125) & (own > 0)
    k = arm
    a[k], b[k], w[k] = P.CHEST, P.UPPER, smooth(u[k], -0.12, 0.085) * own[k]
    f = (W - E) / np.linalg.norm(W - E)
    m = d + f
    m /= np.linalg.norm(m)
    e = (x - E) @ m
    k = arm & (u > 0.12) & (own > 0.97)
    a[k], b[k], w[k] = P.UPPER, P.FORE, smooth(e[k], -0.062, 0.062)
    k = arm & (((x - W) @ f) > -0.03) & (own > 0.97)
    a[k], b[k], w[k] = P.FORE, P.HAND, smooth(((x[k] - W) @ f), -0.02, 0.03)
    k = ~arm & (q[:, 1] < 0.03)
    a[k], b[k] = P.PELVIS, P.THIGH
    near_ = smooth(x[k, 0], 0.0, 0.05)
    w[k] = smooth(-q[k, 1], 0.03, 0.215) * np.maximum(near_, smooth(-q[k, 1], 0.17, 0.27))
    k = ~arm & (q[:, 1] < -0.34)
    a[k], b[k], w[k] = P.THIGH, P.SHIN, smooth(K[1] - q[k, 1], -0.075, 0.075)
    for z in (a, b):
        z[left & (z >= 3)] += 3
    return a, b, w


def livery(q):
    """Painted panels as a signed distance: negative is the dark cloth."""
    x = side(q)
    f = np.full(len(q), 0.08)
    c = np.interp(q[:, 1], [-0.86, -0.49, -0.1, 0.1, 0.42], [-0.012, 0.012, 0.0, 0.0, -0.01])
    half = np.interp(q[:, 1], [-0.86, -0.6, -0.49, -0.35, -0.1, 0.05, 0.26, 0.4], [0.02, 0.026, 0.05, 0.028, 0.032, 0.05, 0.062, 0.02])
    outer = (x[:, 0] > np.interp(q[:, 1], [-0.86, -0.3, -0.1, 0.3], [0.17, 0.14, 0.12, 0.12]))
    from suit import arm as armfield, torso

    arm = armfield(x) < torso(x) - 0.004
    arm &= x[:, 0] > 0.2
    k = ~arm
    f[k] = np.where(outer[k], np.abs(q[k, 2] - c[k]) - half[k], 0.08)
    # a gusset along the inside of the elbow, pointed at both ends
    d = (E - S) / np.linalg.norm(E - S)
    g = (W - E) / np.linalg.norm(W - E)
    s = np.where((x - E) @ (d + g) > 0, (x - E) @ g, (x - E) @ d)
    r = np.where((s > 0)[:, None], x - (E + s[:, None] * g), x - (E + s[:, None] * d))
    r /= np.maximum(ln(r), 1e-6)[:, None]
    down = np.arccos(np.clip(r @ (np.array([-0.62, -0.78, 0.0])), -1, 1)) * 0.095
    f[arm] = down[arm] - 0.062 * np.clip(1 - np.abs(s[arm] / 0.125) ** 2.2, -0.2, 1)
    return np.clip(f, -0.08, 0.08)


t0 = time.time()
kit = P.Kit()
P.helmet(kit)
P.neck(kit)
P.packs(kit, front)
P.straps(kit, project)
P.belt(kit, around)
P.limb_rings(kit, reach, girth)
P.gloves(kit, reduce)
P.boots(kit, reduce, girth)
P.pads(kit, reduce, near)
print('parts', len(kit), sum(len(p['v']) for p in kit), round(time.time() - t0, 1), flush=True)

# ---------- fabric ----------
x = side(CV)
f = (W - E) / np.linalg.norm(W - E)
gone = (CV[:, 1] > 0.6) | ((((x - W) @ f) > 0.012) & (x[:, 0] > 0.42)) | (CV[:, 1] < -0.79)
keep = ~gone[CT].any(1)
used = np.unique(CT[keep])
remap = np.full(len(CV), -1)
remap[used] = np.arange(len(used))
target = int(os.environ.get('FABRIC', 25000))
v, t = fast_simplification.simplify(CV[used].astype(np.float32), remap[CT[keep]].astype(np.int32), target_count=target, agg=7)
v, t = np.asarray(v, float), np.asarray(t, int)
_, n, _ = spread(v, 14)
kit.append(dict(v=v, t=t, n=n, m=P.FABRIC, b=None, p='suit', name='fabric', paint=livery(v)))
print('fabric', len(v), len(t), flush=True)


def outward(p):
    v, t = p['v'], p['t']
    c = v.mean(0)
    a = v[t[:, 0]] - c
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (a * n).sum() < 0:
        p['t'] = t[:, ::-1]
        return True


def soften(v, t, limit=38):
    """Split vertices across hard creases so machined edges stay crisp."""
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    area = ln(f)
    f = f / np.maximum(area, 1e-14)[:, None]
    cosl = np.cos(np.radians(limit))
    at = [[] for _ in range(len(v))]
    for i, tri in enumerate(t):
        for c in tri:
            at[c].append(i)
    nv, nn, nt = [], [], t.copy()
    for c, faces in enumerate(at):
        groups = []
        for i in faces:
            for g in groups:
                if f[i] @ (g[0] / max(np.linalg.norm(g[0]), 1e-12)) > cosl:
                    g[0] += f[i] * area[i]
                    g[1].append(i)
                    break
            else:
                groups.append([f[i] * max(area[i], 1e-12), [i]])
        for g in groups:
            for i in g[1]:
                nt[i][t[i] == c] = len(nv)
            nv.append(v[c])
            nn.append(g[0] / max(np.linalg.norm(g[0]), 1e-12))
    return np.array(nv), np.array(nn), nt


SWEPT = {'seal', 'halo', 'hose', 'mast', 'tip', 'tank', 'pod', 'strap', 'sidestrap', 'instep', 'bootcuff', 'cuff', 'collar'}
V, N, T, M, B0, B1, WT, PT = [], [], [], [], [], [], [], []
KEEP = []
base = 0
PARTS = []
flipped = [p['name'] for p in kit if outward(p)]
print('turned', flipped)
for p in kit:
    v, t = p['v'], p['t']
    if 'n' in p:
        n = p['n']
    elif p['name'] in ('shell', 'visor', 'visor-l'):
        n = normals(v, t)
    else:
        v, n, t = soften(v, t, 64 if p['name'].removesuffix('-l') in SWEPT else 38)
    if p['b'] is None:
        a, b, w = bend(v)
    else:
        a = b = np.full(len(v), p['b'])
        w = np.zeros(len(v))
    p.update(v=v, t=t, n=n)
    V.append(v), N.append(n), T.append(t + base), B0.append(a), B1.append(b), WT.append(w)
    M.append(np.full(len(v), p['m']))
    KEEP.append(np.full(len(v), p['name'].removesuffix('-l') in {'fabric', 'glove', 'boot', 'sole', 'knee'}))
    paint = p.get('paint')
    if paint is not None and len(paint) != len(v):
        raise SystemExit('paint lost on ' + p['name'])
    PT.append(np.full(len(v), 0.08) if paint is None else paint)
    PARTS.append(np.full(len(t), len(PARTS)))
    base += len(v)
V, N, T = map(np.concatenate, (V, N, T))
M, B0, B1, WT, PT = map(np.concatenate, (M, B0, B1, WT, PT))
from collections import Counter

tally = Counter()
for p in kit:
    tally[p['name'].removesuffix('-l')] += len(p['v'])
print(tally.most_common(30))
print('total', len(V), 'vertices', len(T), 'triangles', flush=True)


# ---------- occlusion ----------
def occlusion(rays, reach, lift):
    import bpy  # noqa: F401  (provides mathutils)
    from mathutils.bvhtree import BVHTree

    bvh = BVHTree.FromPolygons(V.tolist(), T.tolist())
    rng = np.random.default_rng(7)
    i = np.arange(rays) + 0.5
    r, a = np.sqrt(i / rays), np.pi * (1 + 5**0.5) * i
    local = np.stack([r * np.cos(a), r * np.sin(a), np.sqrt(1 - i / rays)], -1)
    res = np.zeros(len(V))
    for j in range(len(V)):
        n = N[j]
        u = np.cross(n, [0.0, 1, 0] if abs(n[1]) < 0.9 else [1.0, 0, 0])
        u /= np.linalg.norm(u)
        w = np.cross(n, u)
        th = rng.random() * TAU
        c, s = np.cos(th), np.sin(th)
        dirs = local[:, 0:1] * (u * c + w * s) + local[:, 1:2] * (w * c - u * s) + local[:, 2:3] * n
        o = V[j] + n * lift
        hit = 0.0
        for d in dirs:
            h = bvh.ray_cast(o, d, reach)
            if h[0] is not None:
                hit += 1 - (h[3] / reach) ** 0.8
        res[j] = hit / rays
    return res


t0 = time.time()
broad = occlusion(int(os.environ.get('RAYS', 72)), 0.42, 0.004)
fine = occlusion(int(os.environ.get('RAYS', 72)) // 2, 0.05, 0.0012)
print('occlusion', round(time.time() - t0, 1), 's', broad.mean(), fine.mean(), flush=True)

# smooth the bake over the surface
for k in range(1):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
    for arr in (broad, fine):
        s_, c_ = np.zeros(len(V)), np.zeros(len(V))
        np.add.at(s_, e[:, 0], arr[e[:, 1]])
        np.add.at(s_, e[:, 1], arr[e[:, 0]])
        np.add.at(c_, e[:, 0], 1)
        np.add.at(c_, e[:, 1], 1)
        arr[:] = arr * 0.5 + 0.5 * s_ / np.maximum(c_, 1)

np.savez_compressed(os.path.join(os.path.dirname(sys.argv[1]), 'model.npz'), V=V, N=N, T=T, M=M, B0=B0, B1=B1, W=WT, P=PT, broad=broad, fine=fine)

from pack import write

write(out, V, T, np.concatenate(PARTS), M, B0, B1, WT, PT, broad, fine, N, np.concatenate(KEEP))
