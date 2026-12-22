"""Quick clay stills of any mesh through Cycles, for judging the sculpt."""
import sys
import numpy as np


def render(parts, out, angles=(0, 35, 90, 180), size=(520, 900), centre=(0, 0.0, 0), span=2.2, samples=24, smooth=True):
    import bpy

    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 3
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.09, 0.14, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    root = bpy.data.objects.new('root', None)
    sc.collection.objects.link(root)
    for i, p in enumerate(parts):
        v, t = np.asarray(p['v']), np.asarray(p['t'])
        # y up -> blender z up
        q = np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1)
        m = bpy.data.meshes.new('p%d' % i)
        m.vertices.add(len(q))
        m.vertices.foreach_set('co', q.astype(np.float32).ravel())
        m.loops.add(len(t) * 3)
        m.loops.foreach_set('vertex_index', t.astype(np.int32).ravel())
        m.polygons.add(len(t))
        m.polygons.foreach_set('loop_start', np.arange(len(t), dtype=np.int32) * 3)
        m.polygons.foreach_set('use_smooth', np.ones(len(t), bool) if smooth else np.zeros(len(t), bool))
        m.update(calc_edges=True)
        if 'n' in p:
            n = np.stack([p['n'][:, 0], -p['n'][:, 2], p['n'][:, 1]], -1)
            m.normals_split_custom_set_from_vertices(n.astype(np.float32))
        o = bpy.data.objects.new('p%d' % i, m)
        o.parent = root
        sc.collection.objects.link(o)
        mat = bpy.data.materials.new('m%d' % i)
        mat.use_nodes = True
        b = mat.node_tree.nodes['Principled BSDF']
        c = p.get('color', (0.72, 0.76, 0.8))
        b.inputs['Base Color'].default_value = (*c, 1)
        b.inputs['Roughness'].default_value = p.get('rough', 0.62)
        b.inputs['Metallic'].default_value = p.get('metal', 0.0)
        if p.get('emit'):
            b.inputs['Emission Color'].default_value = (*c, 1)
            b.inputs['Emission Strength'].default_value = p['emit']
        m.materials.append(mat)

    def light(name, loc, power, size, color):
        l = bpy.data.lights.new(name, 'AREA')
        l.energy, l.size, l.color = power, size, color
        o = bpy.data.objects.new(name, l)
        o.location = loc
        from mathutils import Vector

        o.rotation_euler = (Vector((0, 0, 0.1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        sc.collection.objects.link(o)

    light('key', (-2.2, -2.6, 2.6), 170, 1.4, (0.75, 1, 1))
    light('rim', (2.4, 2.2, 1.4), 220, 1.2, (0.72, 0.66, 1))
    light('fill', (2.6, -2.0, -0.6), 40, 2.5, (0.5, 0.8, 1))
    cam = bpy.data.cameras.new('c')
    co = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(co)
    sc.camera = co
    cam.lens = 85
    cam.sensor_width = 36
    cam.sensor_fit = 'VERTICAL'
    cam.sensor_height = 36
    d = span * 85 / 36
    co.location = (centre[0], -d, centre[1])
    co.rotation_euler = (np.pi / 2, 0, 0)
    files = []
    for a in angles:
        root.rotation_euler = (0, 0, np.radians(a))
        f = f'/tmp/look-{a}.png'
        sc.render.filepath = f
        bpy.ops.render.render(write_still=True)
        files.append(f)
    from PIL import Image

    ims = [Image.open(f).convert('RGB') for f in files]
    W = Image.new('RGB', (sum(i.width for i in ims), ims[0].height))
    x = 0
    for i in ims:
        W.paste(i, (x, 0))
        x += i.width
    W.save(out)


COLORS = {0: ((0.66, 0.72, 0.78), 0.8, 0), 1: ((0.72, 0.79, 0.85), 0.32, 0), 2: ((0.02, 0.045, 0.08), 0.55, 0), 3: ((0.4, 0.5, 0.58), 0.28, 1), 4: ((0.004, 0.012, 0.02), 0.03, 0), 5: ((0.1, 0.95, 0.85), 0.4, 0), 6: ((0.015, 0.03, 0.05), 0.75, 0), 7: ((0.45, 0.95, 1.0), 0.3, 0), 8: ((0.05, 0.5, 0.5), 0.45, 0)}


def model(path):
    d = np.load(path)
    out = []
    for m, (c, r, k) in COLORS.items():
        t = d['T'][d['M'][d['T'][:, 0]] == m]
        if not len(t):
            continue
        dark = (d['P'][t].mean(1) < 0) if m == 0 else np.zeros(len(t), bool)
        for pick, col in ((~dark, c), (dark, COLORS[2][0])):
            u = t[pick]
            if not len(u):
                continue
            used, inv = np.unique(u, return_inverse=True)
            out.append(dict(v=d['V'][used], n=d['N'][used], t=inv.reshape(-1, 3), color=col, rough=r, metal=k, emit=2.2 if m in (5, 7) else 0))
    return out


if __name__ == '__main__':
    d = np.load(sys.argv[1])
    angles = tuple(int(a) for a in sys.argv[3].split(',')) if len(sys.argv) > 3 else (0, 35, 90, 180)
    kw = {}
    if len(sys.argv) > 4:
        x, y, span = map(float, sys.argv[4].split(','))
        kw = dict(centre=(x, y, 0), span=span)
    if 'V' in d:
        render(model(sys.argv[1]), sys.argv[2], angles, **kw)
    else:
        render([{'v': d['v'], 't': d['t']}], sys.argv[2], angles, **kw)
