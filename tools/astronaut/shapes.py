"""Mesh helpers for the astronaut: signed distance fields for soft forms and
parametric grids (sweeps, lathes, rounded boxes) for machined parts."""
import numpy as np

TAU = np.pi * 2


# ---------- signed distance fields (P is an (n, 3) array) ----------
def ln(v):
    return np.sqrt((v * v).sum(-1))


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def cone(P, a, b, ra, rb):
    a, b = np.asarray(a, float), np.asarray(b, float)
    ba = b - a
    t = np.clip(((P - a) @ ba) / (ba @ ba), 0, 1)
    return ln(P - a - t[:, None] * ba) - (ra + (rb - ra) * t)


def ellipsoid(P, c, r):
    r = np.asarray(r, float)
    q = P - np.asarray(c, float)
    k0 = ln(q / r)
    k1 = np.maximum(ln(q / (r * r)), 1e-9)
    return k0 * (k0 - 1) / k1


def box(P, c, h, r):
    q = np.abs(P - np.asarray(c, float)) - (np.asarray(h, float) - r)
    return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r


def rot(axis, ang):
    c, s = np.cos(ang), np.sin(ang)
    return {
        'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]),
        'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]),
        'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]),
    }[axis]


def march(f, lo, hi, step):
    """Surface nets quality comes from a fine grid and gradient normals."""
    from skimage.measure import marching_cubes

    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    n = np.ceil((hi - lo) / step).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    out = np.empty(len(G))
    for i in range(0, len(G), 400000):
        out[i : i + 400000] = f(G[i : i + 400000])
    v, t, _, _ = marching_cubes(out.reshape(n), 0.0, spacing=(step,) * 3)
    v = v + lo
    for _ in range(3):  # project onto the true surface
        d = f(v)
        v = v - gradient(f, v) * d[:, None]
    return v, t


def gradient(f, v, e=1.5e-3):
    g = np.stack([f(v + np.eye(3)[i] * e) - f(v - np.eye(3)[i] * e) for i in range(3)], -1)
    return g / np.maximum(ln(g), 1e-9)[:, None]


# ---------- parametric grids ----------
def grid(points, close_u=False, close_v=False, flip=False):
    """points[i, j] -> indexed triangles."""
    nu, nv = points.shape[:2]
    idx = np.arange(nu * nv).reshape(nu, nv)
    iu = np.arange(nu if close_u else nu - 1)
    iv = np.arange(nv if close_v else nv - 1)
    a = idx[np.ix_(iu, iv)]
    b = idx[np.ix_((iu + 1) % nu, iv)]
    c = idx[np.ix_((iu + 1) % nu, (iv + 1) % nv)]
    d = idx[np.ix_(iu, (iv + 1) % nv)]
    t = np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)])
    return points.reshape(-1, 3), (t[:, ::-1] if flip else t)


def frames(path, closed):
    """Rotation-minimising frames along a polyline."""
    n = len(path)
    T = np.roll(path, -1, 0) - np.roll(path, 1, 0)
    if not closed:
        T[0], T[-1] = path[1] - path[0], path[-1] - path[-2]
    T /= ln(T)[:, None]
    u = np.cross(T[0], [0.13, 0.31, 0.94])
    u /= np.linalg.norm(u)
    U = [u]
    for i in range(1, n):
        v = U[-1] - T[i] * (U[-1] @ T[i])
        U.append(v / np.linalg.norm(v))
    U = np.array(U)
    return T, U, np.cross(T, U)


def sweep(path, radius, sides=10, closed=False, squash=1.0):
    """Tube with a radius per path point."""
    path = np.asarray(path, float)
    r = np.broadcast_to(radius, (len(path),))
    _, U, V = frames(path, closed)
    a = np.arange(sides) / sides * TAU
    ring = np.cos(a)[None, :, None] * U[:, None] + np.sin(a)[None, :, None] * V[:, None] * squash
    return grid(path[:, None] + ring * r[:, None, None], closed, True, True)


def lathe(profile, segments, origin=(0, 0, 0), M=np.eye(3), scale=(1, 1)):
    """profile: list of (radius, height). Revolves around local y."""
    p = np.asarray(profile, float)
    a = np.arange(segments) / segments * TAU
    pts = np.stack(
        [
            p[:, 0, None] * np.sin(a)[None] * scale[0],
            np.broadcast_to(p[:, 1, None], (len(p), segments)),
            p[:, 0, None] * np.cos(a)[None] * scale[1],
        ],
        -1,
    )
    return grid(pts @ np.asarray(M).T + np.asarray(origin, float), False, True, True)


def slab(c, h, r, M=np.eye(3), k=3, taper=0.0):
    """Rounded box with exact arcs on every edge. taper narrows the top."""
    h = np.asarray(h, float)
    r = min(r, h.min() * 0.999)
    ang = np.linspace(np.pi / 4, 0, k)
    nodes = [(-1, -a) for a in ang] + [(1, a) for a in ang[::-1]]
    V, T, base = [], [], 0
    for axis in range(3):
        for s in (-1, 1):
            u, v = (axis + 1) % 3, (axis + 2) % 3
            P = np.zeros((len(nodes), len(nodes), 3))
            for i, (su, au) in enumerate(nodes):
                for j, (sv, av) in enumerate(nodes):
                    d = np.zeros(3)
                    d[axis], d[u], d[v] = s, np.tan(au), np.tan(av)
                    d /= np.linalg.norm(d)
                    o = np.zeros(3)
                    o[axis], o[u], o[v] = s * (h[axis] - r), su * (h[u] - r), sv * (h[v] - r)
                    P[i, j] = o + d * r
            a, t = grid(P, flip=s < 0)
            V.append(a)
            T.append(t + base)
            base += len(a)
    V, T = np.concatenate(V), np.concatenate(T)
    if taper:
        V[:, [0, 2]] *= (1 - taper * (V[:, 1] / h[1] * 0.5 + 0.5))[:, None]
    return weld(V @ np.asarray(M).T + np.asarray(c, float), T)


def weld(v, t, eps=1e-6):
    key = np.round(v / eps).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    t = inv.reshape(-1)[t]
    ok = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])
    return v[first], t[ok]


def normals(v, t):
    n = np.zeros_like(v)
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for i in range(3):
        np.add.at(n, t[:, i], f)
    return n / np.maximum(ln(n), 1e-12)[:, None]


def mirror(v, t):
    return v * [-1, 1, 1], t[:, ::-1]


def bezier(points, n):
    """Catmull-Rom through the given points."""
    p = np.asarray(points, float)
    p = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    out = []
    for s in np.linspace(0, len(p) - 3 - 1e-9, n):
        i = int(s)
        t = s - i
        a, b, c, d = p[i : i + 4]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.array(out)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def nets(f, lo, hi, step, relax=6):
    """Naive surface nets: an even quad mesh, relaxed along the surface."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    n = np.ceil((hi - lo) / step).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.empty(len(G))
    for i in range(0, len(G), 400000):
        d[i : i + 400000] = f(G[i : i + 400000])
    d = d.reshape(n)
    s = d < 0
    corners = [s[i : n[0] - 1 + i, j : n[1] - 1 + j, k : n[2] - 1 + k] for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    count = sum(c.astype(int) for c in corners)
    live = (count > 0) & (count < 8)
    index = np.full(live.shape, -1)
    index[live] = np.arange(live.sum())
    cell = np.argwhere(live)
    v = lo + (cell + 0.5) * step
    quads = []
    for axis in range(3):
        a = [slice(None)] * 3
        b = [slice(None)] * 3
        a[axis], b[axis] = slice(0, n[axis] - 1), slice(1, n[axis])
        change = s[tuple(a)] != s[tuple(b)]
        e = np.argwhere(change)
        u, w = (axis + 1) % 3, (axis + 2) % 3
        ok = (e[:, u] > 0) & (e[:, w] > 0) & (e[:, u] < n[u] - 1) & (e[:, w] < n[w] - 1)
        e = e[ok]
        inside = s[tuple(a)][tuple(e.T)]
        o = np.zeros((4, 3), int)
        o[1, u] = o[2, u] = -1
        o[2, w] = o[3, w] = -1
        q = np.stack([index[tuple((e + k).T)] for k in o], -1)
        q[~inside] = q[~inside][:, ::-1]
        quads.append(q)
    q = np.concatenate(quads)
    for _ in range(4):
        v = v - gradient(f, v) * f(v)[:, None]
    for _ in range(relax):
        total, k = np.zeros_like(v), np.zeros(len(v))
        for i in range(4):
            np.add.at(total, q[:, i], v[q[:, (i + 1) % 4]] + v[q[:, i - 1]])
            np.add.at(k, q[:, i], 2)
        v = v + (total / k[:, None] - v) * 0.6
        for _ in range(2):
            v = v - gradient(f, v) * f(v)[:, None]
    return v, q


def volume(v, t):
    return (v[t[:, 0]] * np.cross(v[t[:, 1]], v[t[:, 2]])).sum() / 6
