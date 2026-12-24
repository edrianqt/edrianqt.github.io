"""Soft pressure garment. The body is a signed distance field; Blender's cloth
solver then settles a slightly oversized fabric between the hard rings."""
import os, sys, time
import numpy as np
from shapes import *

S = np.array([0.256, 0.45, -0.008])
E = np.array([0.43, 0.224, -0.02])
W = np.array([0.582, 0.018, 0.034])
H = np.array([0.118, -0.11, 0.0])
K = np.array([0.15, -0.49, 0.014])
A = np.array([0.166, -0.85, -0.012])


def side(P):
    Q = P.copy()
    Q[:, 0] = np.abs(Q[:, 0])
    return Q


def torso(P):
    d = ellipsoid(P, (0, 0.375, -0.012), (0.25, 0.22, 0.17))
    d = smin(d, ellipsoid(P, (0, 0.14, 0.0), (0.206, 0.22, 0.16)), 0.09)
    d = smin(d, ellipsoid(P, (0, -0.045, -0.006), (0.198, 0.145, 0.154)), 0.07)
    d = smin(d, ellipsoid(P, (0, 0.035, 0), (0.216, 0.075, 0.176)), 0.03)
    return smin(d, cone(P, (0, 0.5, 0), (0, 0.63, 0.004), 0.15, 0.142), 0.05)


def arm(P):
    d = cone(P, (0.17, 0.456, -0.01), S, 0.124, 0.117)
    d = smin(d, cone(P, S, E, 0.115, 0.096), 0.03)
    return smin(d, cone(P, E, W, 0.096, 0.072), 0.02)


def leg(P):
    d = cone(P, H, K, 0.121, 0.104)
    d = smin(d, cone(P, K, A, 0.106, 0.092), 0.02)
    return smin(d, ellipsoid(P, K + (0, 0.0, 0.02), (0.1, 0.11, 0.102)), 0.03)


def body(P):
    Q = side(P)
    d = smin(torso(Q), arm(Q), 0.055)
    L = leg(Q)
    M = Q * [-1, 1, 1]
    L = smin(L, leg(M), 0.012)
    return smin(d, L, 0.045)


STRAP = [(0.088, 0.33, 0.2), (0.1, 0.4, 0.19), (0.112, 0.48, 0.16), (0.128, 0.555, 0.07), (0.132, 0.575, -0.03), (0.13, 0.54, -0.12), (0.12, 0.5, -0.2)]
SIDE = [(0.1, 0.24, 0.21), (0.17, 0.19, 0.14), (0.232, 0.17, 0.03), (0.226, 0.18, -0.08), (0.16, 0.21, -0.2)]


def laid(points, n=60, lift=0.01):
    """A path resting on the body."""
    q = bezier(points, n)
    for _ in range(12):
        q = q - gradient(body, q) * (body(q) - lift)[:, None]
    return q


def along(P, a, b):
    ba = b - a
    return ((P - a) @ ba) / (ba @ ba)


def pins(P):
    """1 where hard rings clamp the fabric, soft falloff around them."""
    Q = side(P)
    w = smooth(Q[:, 1], 0.575, 0.60) * (Q[:, 0] < 0.2)
    ring = lambda t, c, h, f: 1 - smooth(np.abs(t - c), h, h + f)
    tf, tu = along(Q, E, W), along(Q, S, E)
    ts, tt = along(Q, K, A), along(Q, H, K)
    isarm = arm(Q) < torso(Q) - 0.01
    low = Q[:, 1] < -0.2
    w = np.maximum(w, smooth(tf, 0.9, 0.95) * isarm)
    w = np.maximum(w, ring(tu, 0.5, 0.055, 0.06) * isarm * (tf < 0))
    w = np.maximum(w, smooth(ts, 0.88, 0.93) * low)
    w = np.maximum(w, ring(tt, 0.5, 0.03, 0.04) * low * (ts < 0))
    w = np.maximum(w, ring(Q[:, 1], 0.03, 0.02, 0.02) * ~isarm)
    # webbing presses the cloth down, so it swells on either side
    from scipy.spatial import cKDTree

    for points, half in ((STRAP, 0.02), (SIDE, 0.0145)):
        d = cKDTree(laid(points)).query(Q)[0]
        w = np.maximum(w, 1 - smooth(d, half, half + 0.012))
    return w


def cloth(frames=40, step=0.0112, slack=float(os.environ.get('SLACK', 0.23))):
    import bpy

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    def add(name, v, t):
        m = bpy.data.meshes.new(name)
        m.from_pydata(v.tolist(), [], t.tolist())
        o = bpy.data.objects.new(name, m)
        scene.collection.objects.link(o)
        return o

    lo, hi = (-0.72, -0.98, -0.24), (0.72, 0.7, 0.24)
    inner = add('inner', *march(lambda P: body(P) + 0.004, lo, hi, 0.016))
    c = inner.modifiers.new('c', 'COLLISION')
    inner.collision.thickness_outer = 0.004
    inner.collision.cloth_friction = 3
    v, q = nets(lambda P: body(P) - 0.01, lo, hi, step)
    fabric = add('fabric', v, q)
    print('fabric', len(v), flush=True)
    g = fabric.vertex_groups.new(name='pin')
    for i, w in enumerate(pins(v)):
        if w > 0.001:
            g.add([i], float(w), 'REPLACE')
    m = fabric.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.quality = 5
    s.mass = 0.25
    s.air_damping = 2
    s.tension_stiffness = s.compression_stiffness = 26
    s.shear_stiffness = 9
    s.bending_stiffness = float(os.environ.get('BEND', 0.7))
    s.tension_damping = s.compression_damping = 6
    s.vertex_group_mass = 'pin'
    s.pin_stiffness = 1
    s.shrink_min = -slack
    s.use_pressure = True
    s.uniform_pressure_force = float(os.environ.get('PUFF', 0.75))
    s.effector_weights.gravity = 0.16
    k = m.collision_settings
    k.collision_quality = 2
    k.distance_min = 0.003
    k.use_self_collision = True
    k.self_distance_min = 0.004
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    scene.frame_start, scene.frame_end = 1, frames
    t0 = time.time()
    for f in range(1, frames + 1):
        scene.frame_set(f)
        if f % 2 == 0:
            print('frame', f, round(time.time() - t0), 's', flush=True)
    dg = bpy.context.evaluated_depsgraph_get()
    ev = fabric.evaluated_get(dg)
    sub = add('settled', np.zeros((0, 3)), np.zeros((0, 3), int))
    sub.data = bpy.data.meshes.new_from_object(ev)
    sm = sub.modifiers.new('sub', 'SUBSURF')
    sm.levels = 1
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(sub.evaluated_get(dg))
    me.calc_loop_triangles()
    v = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('co', v)
    tri = np.empty(len(me.loop_triangles) * 3, int)
    me.loop_triangles.foreach_get('vertices', tri)
    return v.reshape(-1, 3), tri.reshape(-1, 3)


if __name__ == '__main__':
    v, t = cloth()
    print('settled', v.shape, t.shape, v.min(0), v.max(0))
    np.savez_compressed(sys.argv[1], v=v, t=t)
