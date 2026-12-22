"""Every hard and sculpted part except the settled fabric.
Each part: v, t, m (material), b (bone, or None for skinned), p (paint field)."""
import numpy as np
from shapes import *
from suit import S, E, W, H, K, A, STRAP, SIDE, body, laid, side

FABRIC, SHELL, DARK, METAL, GLASS, GLOW, RUBBER, LENS, TRIM, HOSE = range(10)
PELVIS, CHEST, HEAD, UPPER, FORE, HAND = 0, 1, 2, 3, 4, 5
THIGH, SHIN, FOOT = 9, 10, 11


def aim(d, up=(0, 0, 1)):
    """Rotation whose local y follows d."""
    y = np.asarray(d, float) / np.linalg.norm(d)
    x = np.cross(y, up)
    x /= np.linalg.norm(x)
    return np.stack([x, y, np.cross(x, y)], -1)


class Kit(list):
    def put(self, mesh, m, b, p=None, both=False, name=''):
        v, t = mesh
        self.append(dict(v=np.asarray(v, float), t=np.asarray(t, int), m=m, b=b, p=p, name=name))
        if both:
            v, t = mirror(self[-1]['v'], self[-1]['t'])
            # left and right limbs sit three bones apart
            self.append(dict(v=v, t=t, m=m, b=b + 3 if b is not None and b >= 3 else b, p=p, name=name + '-l'))


# ---------- helmet ----------
HC = np.array([0, 0.806, 0.014])
HR = np.array([0.205, 0.212, 0.212])


def dome(theta, phi, k=1.0):
    """A sphere seen from the front whose lower half squares off into the neck."""
    d = np.stack([np.sin(theta) * np.cos(phi), np.sin(theta) * np.sin(phi), np.cos(theta)], -1)
    low = smooth(-d[..., 1], 0.0, 0.8)
    n = 2 + low * 1.1
    r = (np.hypot(d[..., 0], d[..., 2]) ** n + np.abs(d[..., 1]) ** n) ** (1 / n)
    return HC + HR * (d / r[..., None]) * np.asarray(k)[..., None]


def opening(phi, grow=0.0):
    a = 1.08 + grow
    b = np.where(np.sin(phi) > 0, 0.83, 0.70) + grow
    n = 2.7
    return ((np.abs(np.cos(phi)) / a) ** n + (np.abs(np.sin(phi)) / b) ** n) ** (-1 / n)


def helmet(kit):
    N = 72
    phi = np.arange(N) / N * TAU
    # shell: rolls inward at the opening, then runs back over the head
    rows = [(0.0, 0.93), (0.0, 0.985), (0.012, 1.006), (0.034, 1.012)]
    pts = [dome(opening(phi, g), phi, k) for g, k in rows]
    for s in np.linspace(0, 1, 22)[1:]:
        s = s**0.92
        start = opening(phi, 0.034)
        th = start + (np.pi - 1e-3 - start) * s
        pts.append(dome(th, phi, 1.012))
    kit.put(grid(np.array(pts), False, True), SHELL, HEAD, name='shell')
    # visor
    pts = []
    for s in np.linspace(0.0, 1, 17):
        th = opening(phi, -0.004) * max(s, 1e-3)
        q = dome(th, phi, 0.975)
        q[:, 2] += 0.016 * (1 - s * s)
        pts.append(q)
    kit.put(grid(np.array(pts), False, True), GLASS, HEAD, name='visor')
    # seal and a second, brighter rim
    q = np.linspace(0, TAU, 84, endpoint=False)
    kit.put(sweep(dome(opening(q, 0.004), q, 1.006), 0.0088, 8, True), DARK, HEAD, name='seal')
    kit.put(sweep(dome(opening(q, 0.052), q, 1.017), 0.0048, 6, True), GLOW, HEAD, name='halo')
    # raised brow
    f = np.linspace(np.radians(16), np.radians(164), 46)
    prof = [(0.075, 1.0), (0.07, 1.03), (0.085, 1.052), (0.12, 1.06), (0.2, 1.062), (0.3, 1.06), (0.37, 1.055), (0.4, 1.04), (0.405, 1.0)]
    env = np.sin((f - f[0]) / (f[-1] - f[0]) * np.pi) ** 0.32
    pts = np.array([dome(opening(f) + 0.075 + (g - 0.075) * (0.25 + 0.75 * env), f, 1 + (k - 1) * (0.05 + 0.95 * env)) for g, k in prof])
    kit.put(grid(pts), SHELL, HEAD, name='brow')
    # lamps under the brow line
    for s in (-1, 1):
        c = HC + np.array([s * 0.168, 0.128, 0.098])
        M = rot('y', s * 0.42) @ rot('x', 0.1)
        kit.put(slab(c, (0.025, 0.02, 0.034), 0.009, M), SHELL, HEAD, name='lamp')
        kit.put(slab(c + M @ [0, 0, 0.031], (0.018, 0.0135, 0.006), 0.004, M), LENS, HEAD, name='lens')
        # ear pods
        side_ = aim((s, 0.0, -0.05))
        o = HC + np.array([s * 0.186, -0.028, -0.03])
        pod = [(0.0745, 0), (0.0745, 0.018), (0.07, 0.0245), (0.06, 0.0265), (0.0575, 0.0215), (0.0535, 0.0215), (0.051, 0.0275), (0.044, 0.034), (0.022, 0.036), (0.0002, 0.036)]
        kit.put(lathe(pod, 36, o, side_), SHELL, HEAD, name='pod')
        kit.put(lathe([(0.0585, 0.018), (0.0585, 0.0235), (0.0525, 0.0235), (0.0525, 0.018)], 36, o, side_), GLOW, HEAD, name='podring')
        kit.put(lathe([(0.02, 0.034), (0.02, 0.041), (0.015, 0.044), (0.0002, 0.044)], 20, o, side_), METAL, HEAD, name='bolt')
    # mast
    base = HC + np.array([0.205, 0.02, -0.05])
    path = bezier([base, base + (0.012, 0.05, -0.012), base + (0.006, 0.14, -0.03), base + (-0.006, 0.225, -0.045)], 14)
    kit.put(sweep(path, np.linspace(0.0058, 0.0032, 14), 7), METAL, HEAD, name='mast')
    a = np.linspace(0, np.pi, 8)
    kit.put(lathe(np.stack([np.sin(a) * 0.0105 + 1e-5, -np.cos(a) * 0.0105], -1), 14, path[-1]), GLOW, HEAD, name='tip')
    # spine vents at the back of the head
    for i, y in enumerate((0.075, 0.03, -0.015)):
        kit.put(slab(HC + (0, y, -0.205 + 0.018 * i * 0), (0.058 - i * 0.006, 0.009, 0.022), 0.007, k=2), DARK, HEAD, name='vent')


def neck(kit):
    prof = [(0.132, -0.036), (0.166, -0.034), (0.178, -0.024), (0.18, -0.008), (0.173, -0.003), (0.173, 0.002), (0.18, 0.006), (0.18, 0.02), (0.176, 0.026), (0.158, 0.03), (0.15, 0.028)]
    kit.put(lathe(prof, 56, (0, 0.604, 0.006), scale=(1, 1.02)), METAL, CHEST, name='neck')
    prof = [(0.15, -0.066), (0.172, -0.06), (0.187, -0.048), (0.19, -0.034), (0.182, -0.024), (0.16, -0.022)]
    kit.put(lathe(prof, 56, (0, 0.604, 0.002), scale=(1.03, 1.0)), DARK, CHEST, name='collar')
    # locking tabs
    for a in np.arange(6) / 6 * TAU + 0.52:
        d = np.array([np.sin(a), 0, np.cos(a)])
        kit.put(slab(np.array([0, 0.61, 0.006]) + d * 0.182, (0.013, 0.011, 0.006), 0.004, aim((0, 1, 0), d), 2), SHELL, CHEST, name='tab')


# ---------- packs ----------
def bars(kit, c, M, s, m, b, depth=0.006, name='mark'):
    """The three-bar E."""
    for i, w in enumerate((1.0, 0.72, 1.0)):
        o = np.array([(w - 1.0) * s, (1 - i) * s * 0.74, 0])
        kit.put(slab(c + M @ o, (s * w, s * 0.19, depth), 0.0035, M, 2), m, b, name=name)


def packs(kit, front):
    # chest unit rides on the fabric
    z = front(0.29) + 0.022
    M = rot('x', -0.1)
    c = np.array([0, 0.292, z])
    kit.put(slab(c, (0.118, 0.079, 0.036), 0.017, M, 4), SHELL, CHEST, name='chest')
    kit.put(slab(c + M @ [0, 0.004, 0.0335], (0.1, 0.059, 0.0075), 0.006, M), DARK, CHEST, name='face')
    bars(kit, c + M @ [-0.047, 0.01, 0.0405], M, 0.032, GLOW, CHEST, 0.0045)
    for i, (x, y) in enumerate(((0.024, 0.032), (0.056, 0.032), (0.024, 0.002), (0.056, 0.002))):
        R = M @ rot('x', np.pi / 2)
        kit.put(lathe([(0.0122, 0), (0.0122, 0.0075), (0.0095, 0.0105), (0.0002, 0.0105)], 18, c + M @ [x + 0.004, y - 0.002, 0.04], R), METAL if i % 3 else SHELL, CHEST, name='knob')
    kit.put(slab(c + M @ [0.044, -0.034, 0.0405], (0.036, 0.0075, 0.004), 0.003, M), LENS, CHEST, name='readout')
    # life support pack
    P = np.array([0, 0.37, -0.268])
    kit.put(slab(P, (0.172, 0.258, 0.082), 0.044, k=5), SHELL, CHEST, name='pack')
    kit.put(slab(P + (0, 0.02, -0.078), (0.128, 0.196, 0.014), 0.012, k=4), SHELL, CHEST, name='panel')
    kit.put(slab(P + (0, 0.075, -0.091), (0.092, 0.094, 0.0065), 0.006), DARK, CHEST, name='plate')
    bars(kit, P + (0, 0.075, -0.0965), rot('y', np.pi), 0.056, GLOW, CHEST, 0.0055, 'backmark')
    for i in range(4):
        kit.put(slab(P + (0, -0.062 - i * 0.026, -0.092), (0.084, 0.0065, 0.0055), 0.004, k=2), DARK, CHEST, name='louvre')
    kit.put(slab(P + (0, 0.272, 0.004), (0.112, 0.036, 0.062), 0.02, k=4), SHELL, CHEST, name='cap')
    kit.put(slab(P + (0, 0.276, -0.004), (0.114, 0.0065, 0.064), 0.004), DARK, CHEST, name='capline')
    kit.put(slab(P + (0, -0.262, 0.0), (0.118, 0.03, 0.058), 0.018), DARK, CHEST, name='foot')
    a = np.linspace(-np.pi / 2, 0, 6)
    r, h = 0.052, 0.168
    prof = [(np.cos(x) * r + 1e-5, np.sin(x) * r * 0.75 - h) for x in a] + [(r, -0.1), (r, 0.1)] + [(np.cos(x) * r + 1e-5, -np.sin(x) * r * 0.75 + h) for x in a[::-1]]
    kit.put(lathe(prof, 26, P + (0.198, -0.03, 0.0)), SHELL, CHEST, both=True, name='tank')
    for y in (-0.128, 0.06):
        kit.put(lathe([(0.05, -0.012), (0.0565, -0.0105), (0.0565, 0.0105), (0.05, 0.012)], 26, P + (0.198, y, 0.0)), DARK, CHEST, both=True, name='band')
    kit.put(lathe([(0.012, 0), (0.012, 0.022), (0.02, 0.025), (0.02, 0.036), (0.0002, 0.036)], 14, P + (0.198, 0.172, 0.0)), METAL, CHEST, both=True, name='valve')
    # corrugated hoses: chest unit to pack, under the arms
    q = c + M @ [0.112, -0.034, 0.004]
    path = bezier([q, q + (0.05, -0.022, 0.0), (0.242, 0.17, 0.12), (0.288, 0.125, 0.0), (0.262, 0.13, -0.13), (0.186, 0.165, -0.232)], 46)
    kit.put(sweep(path, 0.0182, 9), HOSE, CHEST, both=True, name='hose')
    kit[-1]['paint'] = kit[-2]['paint'] = np.repeat(np.linspace(-0.078, 0.078, 46), 9)
    d = path[2] - path[0]
    kit.put(lathe([(0.0225, -0.012), (0.0245, -0.008), (0.0245, 0.014), (0.021, 0.018), (0.0165, 0.019)], 22, q, aim(d)), METAL, CHEST, both=True, name='union')


def straps(kit, project):
    kit.put(ribbon(laid(STRAP, 44), 0.019, 0.0065, project), DARK, CHEST, both=True, name='strap')
    kit.put(ribbon(laid(SIDE, 40), 0.0135, 0.006, project), DARK, CHEST, both=True, name='sidestrap')
    # buckles where the webbing meets the chest unit
    q, n = project(laid(STRAP, 44)[6:7])
    up = laid(STRAP, 44)[8] - laid(STRAP, 44)[4]
    M = aim(up, n[0])
    M = np.stack([np.cross(M[:, 1], n[0]), M[:, 1], n[0]], -1)
    kit.put(slab(q[0] + n[0] * 0.013, (0.0265, 0.0165, 0.0055), 0.0045, M, 2), METAL, CHEST, both=True, name='clip')


def ribbon(path, half, thick, project):
    """A flat band laid on the fabric."""
    q, n = project(path)
    q = np.stack([np.convolve(np.pad(q[:, i], 3, 'edge'), np.ones(7) / 7, 'valid') for i in range(3)], -1)
    n = np.stack([np.convolve(np.pad(n[:, i], 4, 'edge'), np.ones(9) / 9, 'valid') for i in range(3)], -1)
    n /= ln(n)[:, None]
    T = np.gradient(q, axis=0)
    T /= ln(T)[:, None]
    B = np.cross(T, n)
    B /= ln(B)[:, None]
    q = q + n * thick * 0.9
    prof = [(-1, 0), (-0.96, 0.7), (-0.8, 1), (0.8, 1), (0.96, 0.7), (1, 0), (0.96, -1.6), (-0.96, -1.6)]
    pts = np.stack([q + B * half * a + n * thick * b for a, b in prof], 1)
    return grid(pts, False, True)


def belt(kit, around):
    q, n = around(0.036, 96)
    prof = [(-0.024, 0.0), (-0.022, 0.011), (-0.016, 0.0145), (0.016, 0.0145), (0.022, 0.011), (0.024, 0.0)]
    up = np.array([0, 1, 0])
    pts = np.stack([q + up * a + n * b for a, b in prof], 1)
    kit.put(grid(pts, True, False, True), METAL, PELVIS, name='belt')
    prof = [(-0.0035, 0.0145), (-0.003, 0.0175), (0.003, 0.0175), (0.0035, 0.0145)]
    pts = np.stack([q + up * a + n * b for a, b in prof], 1)
    kit.put(grid(pts, True, False, True), TRIM, PELVIS, name='beltline')
    i = np.argmax(q[:, 2])
    kit.put(slab(q[i] + n[i] * 0.017, (0.034, 0.03, 0.013), 0.009, k=4), SHELL, PELVIS, name='buckle')
    kit.put(slab(q[i] + n[i] * 0.0305, (0.018, 0.0045, 0.003), 0.002), TRIM, PELVIS, name='buckleline')
    # hip pouches
    for a, h in ((1.18, (0.044, 0.056, 0.026)), (1.78, (0.036, 0.046, 0.022))):
        d = np.array([np.sin(a), 0, np.cos(a)])
        j = np.argmax((q * d).sum(-1))
        M = np.stack([np.cross(up, n[j]), up, n[j]], -1)
        c = q[j] + n[j] * 0.034 - up * 0.052
        kit.put(slab(c, h, 0.014, M, 3), FABRIC, PELVIS, both=True, name='pouch')
        kit.put(slab(c + M @ [0, h[1] * 0.52, 0.006], (h[0] * 1.04, h[1] * 0.42, h[2] * 0.96), 0.01, M, 3), DARK, PELVIS, both=True, name='flap')


# ---------- limbs ----------
def ring(r, h, lip=0.006, skirt=0.026):
    """A rounded strap of radius r and half height h."""
    return [(r - skirt, -h), (r, -h * 0.9), (r + lip, -h * 0.66), (r + lip, h * 0.66), (r, h * 0.9), (r - skirt, h)]


def line(r, h):
    return [(r - 0.004, -h), (r + 0.0024, -h * 0.8), (r + 0.0024, h * 0.8), (r - 0.004, h)]


def limb_rings(kit, reach, girth):
    d = (W - E) / np.linalg.norm(W - E)
    M = aim(d)
    prof = [(0.06, -0.03), (0.083, -0.029), (0.089, -0.022), (0.089, -0.008), (0.083, -0.003), (0.083, 0.003), (0.089, 0.008), (0.089, 0.02), (0.083, 0.027), (0.062, 0.03)]
    kit.put(lathe(prof, 34, W - d * 0.006, M), METAL, FORE, both=True, name='wrist')
    kit.put(lathe([(0.082, -0.0035), (0.0868, -0.0028), (0.0868, 0.0028), (0.082, 0.0035)], 34, W - d * 0.006, M), TRIM, FORE, both=True, name='wristline')
    d = (E - S) / np.linalg.norm(E - S)
    c = S + (E - S) * 0.5
    r = girth(c, d)
    kit.put(lathe(ring(r, 0.029), 36, c, aim(d)), DARK, UPPER, both=True, name='armband')
    kit.put(lathe(line(r + 0.006, 0.0052), 36, c, aim(d)), GLOW, UPPER, both=True, name='armline')
    # forearm console on one sleeve
    d = (W - E) / np.linalg.norm(W - E)
    out = np.array([0.25, 0.62, 0.74])
    out -= d * (out @ d)
    out /= np.linalg.norm(out)
    M = np.stack([np.cross(d, out), d, out], -1)
    c = E + (W - E) * 0.5
    c = c + out * (reach(c, out) + 0.004)
    for h, off, m, r in (((0.036, 0.052, 0.015), 0, SHELL, 0.011), ((0.0275, 0.03, 0.0035), 0.0145, LENS, 0.003)):
        kit.put(slab(c + out * off + d * (0.01 if off else 0), h, r, M, 3), m, FORE, name='console')
    for i in (-1, 0, 1):
        kit.put(slab(c + out * 0.0155 - d * 0.034 + M[:, 0] * i * 0.018, (0.0062, 0.0062, 0.0035), 0.0028, M, 2), TRIM if i == 0 else DARK, FORE, name='key')
    d = (K - H) / np.linalg.norm(K - H)
    c = H + (K - H) * 0.52
    r = girth(c, d)
    kit.put(lathe(ring(r, 0.023), 40, c, aim(d)), DARK, THIGH, both=True, name='thighband')
    kit.put(lathe(line(r + 0.006, 0.0042), 40, c, aim(d)), TRIM, THIGH, both=True, name='thighline')


def glove_field():
    """Relaxed open hand in local space: x length, y out of the palm, z thumb side."""
    fingers = []
    for z, l, spread, curl in ((0.0345, 0.082, 0.09, 0.2), (0.0118, 0.092, 0.02, 0.3), (-0.0115, 0.085, -0.05, 0.4), (-0.0335, 0.068, -0.14, 0.52)):
        p = np.array([0.104, 0.003, z])
        seg, ang = [], 0.05
        for part, r0, r1 in ((0.42, 0.0172, 0.0162), (0.32, 0.0162, 0.0152), (0.26, 0.0152, 0.0138)):
            ang += curl
            q = p + l * part * np.array([np.cos(ang) * np.cos(spread), -np.sin(ang), np.cos(ang) * np.sin(spread)])
            seg.append((p, q, r0, r1))
            p = q
        fingers.append(seg)
    thumb = [((0.028, -0.006, 0.034), (0.062, -0.02, 0.066), 0.0225, 0.0195), ((0.062, -0.02, 0.066), (0.098, -0.034, 0.08), 0.0192, 0.0155)]

    def f(P):
        d = box(P, (0.062, 0.002, 0.0), (0.05, 0.0245, 0.049), 0.0225)
        d = smin(d, ellipsoid(P, (0.046, -0.014, 0.024), (0.04, 0.022, 0.026)), 0.014)
        d = smin(d, cone(P, (-0.02, 0, 0), (0.03, 0, 0), 0.056, 0.036), 0.022)
        D = None
        for seg in fingers:
            e = None
            for i, (a, b, r0, r1) in enumerate(seg):
                g = cone(P, a, b, r0, r1)
                # soft joints between the pads
                g = g + 0.0016 * np.exp(-(((P - np.asarray(b)) ** 2).sum(-1)) / 0.00006)
                e = g if e is None else smin(e, g, 0.004)
            D = e if D is None else smin(D, e, 0.0022)
        d = smin(d, D, 0.009)
        e = smin(cone(P, *thumb[0]), cone(P, *thumb[1]), 0.005)
        d = smin(d, e, 0.012)
        # knuckle guard
        g = box(P, (0.098, 0.022, 0.0), (0.013, 0.0085, 0.046), 0.008)
        return smin(d, g, 0.004)

    return f


def hand_frame():
    d = (W - E) / np.linalg.norm(W - E)
    thumb = np.array([0.1, 0.1, 1.0])
    thumb -= d * (thumb @ d)
    thumb /= np.linalg.norm(thumb)
    out = np.cross(thumb, d)  # away from the palm
    return np.stack([d, out, thumb], -1), W + d * 0.034


def gloves(kit, reduce):
    f = glove_field()
    v, t = march(f, (-0.02, -0.12, -0.08), (0.23, 0.06, 0.12), 0.0036)
    v = v[:, :]
    v2, t2 = reduce(v, t, 3000)
    n = gradient(f, v2)
    M, o = hand_frame()
    mesh = (v2 @ M.T + o, t2)
    if volume(*mesh) < 0:
        mesh = (mesh[0], mesh[1][:, ::-1])
    kit.put(mesh, FABRIC, HAND, p='glove', both=True, name='glove')
    kit[-2]['n'] = n @ M.T
    kit[-1]['n'] = (n @ M.T) * [-1, 1, 1]
    # navy fingertips, painted as a signed field; the palm stays light so a
    # raised hand reads against the dark
    paint = 0.152 - v2[:, 0]
    kit[-2]['paint'] = kit[-1]['paint'] = paint
    # gauntlet cuff
    kit.put(lathe([(0.055, -0.024), (0.0735, -0.022), (0.0765, -0.012), (0.074, 0.006), (0.064, 0.016), (0.05, 0.02)], 40, o - M[:, 0] * 0.004, aim(M[:, 0])), DARK, HAND, both=True, name='cuff')


def foot_frame(P):
    c, s = np.cos(0.2), np.sin(0.2)
    Q = P - np.array([0.166, 0, 0.0])
    return np.stack([Q[:, 0] * c - Q[:, 2] * s, Q[:, 1], Q[:, 0] * s + Q[:, 2] * c], -1)


def boot_field(P):
    Q = foot_frame(P)
    d = cone(Q, (0, -0.79, -0.012), (0, -0.885, -0.012), 0.1, 0.086)
    foot = ellipsoid(Q, (0.004, -0.94, 0.045), (0.09, 0.086, 0.162))
    toe = ellipsoid(Q, (0.006, -0.947, 0.122), (0.084, 0.07, 0.092))
    d = smin(d, smin(foot, toe, 0.03), 0.045)
    d = smax(d, -(Q[:, 1] + 0.968), 0.008)
    # instep folds
    fold = np.sin((Q[:, 1] * 0.75 - Q[:, 2] * 0.62) * 145) * smooth(Q[:, 2], -0.02, 0.05) * (1 - smooth(Q[:, 2], 0.09, 0.13)) * smooth(Q[:, 1], -0.945, -0.9)
    return d - fold * 0.0032


def sole_field(P):
    Q = foot_frame(P)
    x, z = Q[:, 0], Q[:, 2]
    w = 0.08 + 0.015 * smooth(z, -0.02, 0.1)
    o = np.stack([x - 0.004, z], -1)
    a, b = np.array([0, -0.05]), np.array([0, 0.122])
    ba = b - a
    t = np.clip(((o - a) @ ba) / (ba @ ba), 0, 1)
    d2 = ln(o - a - t[:, None] * ba) - w
    dy = np.abs(Q[:, 1] + 0.977) - 0.021
    q = np.stack([d2 + 0.008, dy + 0.008], -1)
    d = ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - 0.008
    tread = np.abs(np.mod(z + 0.4, 0.03) - 0.015) - 0.0048
    cut = np.maximum(tread, np.maximum(Q[:, 1] + 0.984, -(d2 + 0.016)))
    return smax(d, -np.maximum(tread, Q[:, 1] + 0.985), 0.002)


def boots(kit, reduce, girth):
    v, t = march(boot_field, (0.02, -0.985, -0.14), (0.34, -0.77, 0.24), 0.0048)
    keep = reduce(v, t, 2200)
    kit.put(keep, SHELL, FOOT, p='boot', both=True, name='boot')
    n = gradient(boot_field, keep[0])
    kit[-2]['n'], kit[-1]['n'] = n, n * [-1, 1, 1]
    v, t = march(sole_field, (0.02, -1.01, -0.16), (0.36, -0.94, 0.26), 0.0036)
    keep = reduce(v, t, 1900)
    kit.put(keep, RUBBER, FOOT, both=True, name='sole')
    n = gradient(sole_field, keep[0], 8e-4)
    kit[-2]['n'], kit[-1]['n'] = n, n * [-1, 1, 1]
    # instep strap follows the boot
    c, s = np.cos(0.2), np.sin(0.2)
    for z0, z1, w, m in ((-0.015, 0.085, 0.0125, DARK), (0.03, 0.128, 0.0095, DARK)):
        u = np.linspace(-1, 1, 25)
        q = np.stack([u * 0.12, -0.86 - 0.11 * u * u, z0 + (z1 - z0) * (1 - u * u)], -1)
        q = np.stack([0.166 + q[:, 0] * c + q[:, 2] * s, q[:, 1], -q[:, 0] * s + q[:, 2] * c], -1)
        for _ in range(8):
            q = q - gradient(boot_field, q) * boot_field(q)[:, None]
        q[:, 1] = np.maximum(q[:, 1], -0.962)
        kit.put(ribbon(q, w, 0.0055, lambda e: (e, gradient(boot_field, e))), m, FOOT, both=True, name='instep')
    d = (A - K) / np.linalg.norm(A - K)
    c = K + (A - K) * 0.835
    r = max(girth(c, d, 0.9), 0.112)
    kit.put(lathe([(0.088, 0.036), (r - 0.004, 0.034), (r + 0.004, 0.024), (r + 0.006, 0.01), (r + 0.006, -0.014), (r + 0.001, -0.026), (r - 0.022, -0.03)], 38, c, aim(d)), DARK, SHIN, both=True, name='bootcuff')
    kit.put(lathe(line(r + 0.006, 0.0042), 38, c, aim(d)), TRIM, SHIN, both=True, name='bootline')


def pads(kit, reduce, near):
    """Knee guards: a rounded plate cut from an offset of the fabric."""
    def f(P):
        Q = side(P)
        shell = body(P) - 0.047
        cut = ellipsoid(Q, K + (0.0, 0.0, 0.13), (0.08, 0.1, 0.095))
        d = smax(shell, cut, 0.018)
        groove = np.abs(np.mod(Q[:, 1] - K[1] + 0.5 + 0.0 , 0.05) - 0.025) - 0.0024
        return smax(d, -np.maximum(groove, -(shell + 0.007)), 0.0025)

    v, t = march(f, (0.03, -0.62, 0.02), (0.26, -0.36, 0.26), 0.0045)
    v, t = reduce(v, t, 1500)
    kit.put((v, t), SHELL, SHIN, both=True, name='knee')
    n = gradient(f, v)
    kit[-2]['n'], kit[-1]['n'] = n, n * [-1, 1, 1]
