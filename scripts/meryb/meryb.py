# MeryCode in Blender: renders the 3D layer (transparent PNG) frame by frame from states.json,
# which scripts/meryb/dump.ts exports from src/Mery.tsx (same camera, timing and states as the Remotion version).
# usage: blender -b --factory-startup --python meryb.py -- <states.json> <bottle.png> <outdir> <start> <end> <scale%> <samples>
import bpy, math, sys, os, json, time
import numpy as np
import mathutils

argv = sys.argv[sys.argv.index('--') + 1:]
STATES, BOTTLE, OUTDIR = argv[0], argv[1], argv[2]
START, END = int(argv[3]), int(argv[4])
SCALE = int(argv[5]) if len(argv) > 5 else 50
SAMPLES = int(argv[6]) if len(argv) > 6 else 16
S = json.load(open(STATES))
END = min(END, len(S))
os.makedirs(OUTDIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
C4 = mathutils.Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # three (x,y,z) -> blender (x,-z,y)


def T(p):
    return (p[0], -p[2], p[1])


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def rr(i, k=1):
    x = math.sin(i * 127.1 + k * 311.7) * 43758.5453
    return x - math.floor(x)


# ---------------- geometry (ported 1:1 from src/s3/Lips3D.tsx) ----------------
A = 3.3
FL = dict(u0=-0.08, u1=0.1, v0=0.2, v1=0.55)


def lip_point(upper, u, v, inflate=0.0):
    e = max(0.0, 1 - u * u)
    bow = (1 + 0.17 * math.exp(-(((abs(u) - 0.17) / 0.09) ** 2)) - 0.13 * math.exp(-((u / 0.07) ** 2))) if upper else 1
    h = (1.05 if upper else 1.22) * e ** 0.55 * bow + 0.02
    tub = (0.18 * math.exp(-((u / 0.16) ** 2)) * math.exp(-(((v - 0.35) / 0.25) ** 2))) if upper else (0.12 * math.exp(-((u / 0.5) ** 2)) * math.exp(-(((v - 0.45) / 0.3) ** 2)))
    d = (0.95 if upper else 1.25) * e ** 0.5 + 0.04
    vv = min(v, 1)
    phi = vv * math.pi
    sy = (1 - math.cos(phi)) / 2
    sp = max(0.0, math.sin(phi))
    z = d * sp ** 0.72 + tub * e * e
    z += inflate * sp ** 0.5 + inflate * 0.3
    x = A * u * (1 - 0.05 * sy)
    y = (1 if upper else -1) * h * sy * (1 + inflate * 0.15) - 0.12 * u * u
    if v > 1:
        k = v - 1
        y += (1 if upper else -1) * k * 2.2
        z = -k * 0.35 + inflate
    return (x, y, z)


def flake_pt(u, v, lift, off=0.0):
    x, y, z = lip_point(False, u, v, 0.02 + off)
    s = clamp((FL['v1'] - v) / (FL['v1'] - FL['v0']))
    wob = math.sin(u * 40) * 0.012 * s * lift
    return (x + wob, y + 0.22 * s * lift + 0.25 * s * s * lift, z + 0.55 * s ** 1.5 * lift + 0.012 * s)


def grid_data(fn, nu, nv, flip=False):
    verts, faces, uvs = [], [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            verts.append(T(fn(i / nu, j / nv)))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            q = (a, a + 1, a + nu + 2, a + nu + 1)
            faces.append(q[::-1] if flip else q)
    return verts, faces


def make_mesh(name, verts, faces, nu=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if nu is not None:
        lay = me.uv_layers.new(name='UVMap')
        nv = len(verts) // (nu + 1) - 1
        uv = np.zeros((len(me.loops), 2), float)
        vi = np.zeros(len(me.loops), int)
        me.loops.foreach_get('vertex_index', vi)
        uv[:, 0] = (vi % (nu + 1)) / nu
        uv[:, 1] = (vi // (nu + 1)) / max(1, nv)
        lay.data.foreach_set('uv', uv.ravel())
    me.update()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return me


def grid_obj(name, fn, nu, nv, flip=False, mats=(), uv=True):
    v, f = grid_data(fn, nu, nv, flip)
    ob = bpy.data.objects.new(name, make_mesh(name, v, f, nu if uv else None))
    sc.collection.objects.link(ob)
    for m in mats:
        ob.data.materials.append(m)
    return ob


def swap_mesh(ob, verts, faces, nu=None):
    old = ob.data
    me = make_mesh(ob.name, verts, faces, nu)
    for m in old.materials:
        me.materials.append(m)
    ob.data = me
    bpy.data.meshes.remove(old)


# ---------------- materials ----------------
def node(nt, t, loc=(0, 0), **kw):
    n = nt.nodes.new(t)
    n.location = loc
    for k, v in kw.items():
        if k in n.inputs:
            n.inputs[k].default_value = v
        else:
            setattr(n, k, v)
    return n


def new_mat(name, clear=True):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    if clear:
        for n in list(m.node_tree.nodes):
            m.node_tree.nodes.remove(n)
    return m, m.node_tree


def lip_material():
    """procedural dry lip (cracks, flakes, furrows) blended to healthy glossy lip by the 'heal' value."""
    m, nt = new_mat('Lips')
    L = nt.links.new
    out = node(nt, 'ShaderNodeOutputMaterial', (1500, 0))
    bsdf = node(nt, 'ShaderNodeBsdfPrincipled', (1200, 0))
    heal = node(nt, 'ShaderNodeValue', (-1400, 700)); heal.name = 'heal'
    deep = node(nt, 'ShaderNodeValue', (-1400, 850)); deep.name = 'deep'
    tc = node(nt, 'ShaderNodeTexCoord', (-1600, 0))
    nz = node(nt, 'ShaderNodeTexNoise', (-1300, 400)); nz.inputs['Scale'].default_value = 2.0; nz.inputs['Detail'].default_value = 3.0
    sq = node(nt, 'ShaderNodeMapping', (-1300, 200)); sq.inputs['Scale'].default_value = (1.0, 1.0, 0.62)
    L(tc.outputs['Object'], sq.inputs['Vector'])
    L(tc.outputs['Object'], nz.inputs['Vector'])
    mixv = node(nt, 'ShaderNodeVectorMath', (-1100, 300), operation='MULTIPLY_ADD'); mixv.inputs[1].default_value = (0.08, 0.08, 0.08)
    L(nz.outputs['Color'], mixv.inputs[0]); L(sq.outputs['Vector'], mixv.inputs[2])
    vor = node(nt, 'ShaderNodeTexVoronoi', (-900, 250), feature='DISTANCE_TO_EDGE'); vor.inputs['Scale'].default_value = 3.6
    L(mixv.outputs['Vector'], vor.inputs['Vector'])
    crack = node(nt, 'ShaderNodeMapRange', (-700, 250)); crack.inputs['From Max'].default_value = 0.045; crack.inputs['To Min'].default_value = 1.0; crack.inputs['To Max'].default_value = 0.0
    L(vor.outputs['Distance'], crack.inputs['Value'])
    vorc = node(nt, 'ShaderNodeTexVoronoi', (-900, -50)); vorc.inputs['Scale'].default_value = 3.6
    L(mixv.outputs['Vector'], vorc.inputs['Vector'])
    sep = node(nt, 'ShaderNodeSeparateColor', (-700, -50)); L(vorc.outputs['Color'], sep.inputs['Color'])
    flake = node(nt, 'ShaderNodeMapRange', (-500, -50)); flake.inputs['From Min'].default_value = 0.74; flake.inputs['From Max'].default_value = 0.86
    L(sep.outputs['Red'], flake.inputs['Value'])
    wave = node(nt, 'ShaderNodeTexWave', (-900, -350), wave_type='BANDS', bands_direction='X')
    wave.inputs['Scale'].default_value = 4.2; wave.inputs['Distortion'].default_value = 6.0; wave.inputs['Detail'].default_value = 2.0
    L(tc.outputs['Object'], wave.inputs['Vector'])
    fur = node(nt, 'ShaderNodeMapRange', (-700, -350)); fur.inputs['From Max'].default_value = 0.35; fur.inputs['To Min'].default_value = 1.0; fur.inputs['To Max'].default_value = 0.0
    L(wave.outputs['Fac'], fur.inputs['Value'])
    # dry colour
    base = node(nt, 'ShaderNodeMix', (-300, 350), data_type='RGBA'); base.inputs['A'].default_value = (0.58, 0.12, 0.15, 1); base.inputs['B'].default_value = (0.30, 0.04, 0.06, 1)
    L(fur.outputs['Result'], base.inputs['Factor'])
    fl = node(nt, 'ShaderNodeMix', (-100, 350), data_type='RGBA'); fl.inputs['B'].default_value = (0.78, 0.50, 0.46, 1)
    L(base.outputs['Result'], fl.inputs['A'])
    flk = node(nt, 'ShaderNodeMath', (-300, 100), operation='MULTIPLY'); flk.inputs[1].default_value = 0.65
    L(flake.outputs['Result'], flk.inputs[0]); L(flk.outputs['Value'], fl.inputs['Factor'])
    crk = node(nt, 'ShaderNodeMath', (-300, 550), operation='MULTIPLY_ADD'); crk.inputs[1].default_value = 0.6  # deep cracks get wider/darker
    L(deep.outputs['Value'], crk.inputs[0]); crk.inputs[2].default_value = 0.0
    crk2 = node(nt, 'ShaderNodeMath', (-150, 550), operation='MULTIPLY'); L(crack.outputs['Result'], crk2.inputs[0])
    crk3 = node(nt, 'ShaderNodeMath', (-250, 650), operation='ADD'); crk3.inputs[1].default_value = 1.0; L(crk.outputs['Value'], crk3.inputs[0]); L(crk3.outputs['Value'], crk2.inputs[1])
    cr = node(nt, 'ShaderNodeMix', (100, 350), data_type='RGBA'); cr.inputs['B'].default_value = (0.22, 0.005, 0.02, 1); cr.clamp_factor = True
    L(fl.outputs['Result'], cr.inputs['A']); L(crk2.outputs['Value'], cr.inputs['Factor'])
    # healthy colour: smooth rosy lip with soft vertical lines
    hc = node(nt, 'ShaderNodeMix', (100, 600), data_type='RGBA'); hc.inputs['A'].default_value = (0.70, 0.10, 0.18, 1); hc.inputs['B'].default_value = (0.48, 0.05, 0.11, 1)
    fh = node(nt, 'ShaderNodeMath', (-100, 700), operation='MULTIPLY'); fh.inputs[1].default_value = 0.45; L(fur.outputs['Result'], fh.inputs[0]); L(fh.outputs['Value'], hc.inputs['Factor'])
    col = node(nt, 'ShaderNodeMix', (350, 450), data_type='RGBA'); L(cr.outputs['Result'], col.inputs['A']); L(hc.outputs['Result'], col.inputs['B']); L(heal.outputs['Value'], col.inputs['Factor'])
    L(col.outputs['Result'], bsdf.inputs['Base Color'])
    # roughness / coat
    rough = node(nt, 'ShaderNodeMapRange', (350, 100)); rough.inputs['To Min'].default_value = 0.45; rough.inputs['To Max'].default_value = 0.85
    L(flake.outputs['Result'], rough.inputs['Value'])
    rmix = node(nt, 'ShaderNodeMix', (550, 100)); rmix.inputs['B'].default_value = 0.2
    L(rough.outputs['Result'], rmix.inputs['A']); L(heal.outputs['Value'], rmix.inputs['Factor'])
    L(rmix.outputs['Result'], bsdf.inputs['Roughness'])
    coat = node(nt, 'ShaderNodeMapRange', (550, -50)); coat.inputs['To Min'].default_value = 0.08; coat.inputs['To Max'].default_value = 0.9
    L(heal.outputs['Value'], coat.inputs['Value']); L(coat.outputs['Result'], bsdf.inputs['Coat Weight'])
    bsdf.inputs['Coat Roughness'].default_value = 0.12
    bsdf.inputs['Subsurface Weight'].default_value = 0.35
    bsdf.inputs['Subsurface Radius'].default_value = (0.25, 0.06, 0.04)
    bsdf.inputs['Subsurface Scale'].default_value = 0.15
    bsdf.inputs['Sheen Weight'].default_value = 0.18
    # height -> bump, strength = (1 + deep*1.2) * (1 - 0.85*heal)
    h1 = node(nt, 'ShaderNodeMath', (350, -300), operation='MULTIPLY_ADD'); h1.inputs[1].default_value = -0.9
    L(crk2.outputs['Value'], h1.inputs[0]); L(flk.outputs['Value'], h1.inputs[2])
    h2 = node(nt, 'ShaderNodeMath', (500, -300), operation='MULTIPLY_ADD'); h2.inputs[1].default_value = -0.35
    L(fur.outputs['Result'], h2.inputs[0]); L(h1.outputs['Value'], h2.inputs[2])
    micro = node(nt, 'ShaderNodeTexNoise', (350, -550)); micro.inputs['Scale'].default_value = 60.0; micro.inputs['Detail'].default_value = 6.0
    L(tc.outputs['Object'], micro.inputs['Vector'])
    h3 = node(nt, 'ShaderNodeMath', (650, -400), operation='MULTIPLY_ADD'); h3.inputs[1].default_value = 0.12
    L(micro.outputs['Fac'], h3.inputs[0]); L(h2.outputs['Value'], h3.inputs[2])
    st1 = node(nt, 'ShaderNodeMath', (650, -650), operation='MULTIPLY_ADD'); st1.inputs[1].default_value = 1.2; st1.inputs[2].default_value = 1.0
    L(deep.outputs['Value'], st1.inputs[0])
    st2 = node(nt, 'ShaderNodeMath', (650, -800), operation='MULTIPLY_ADD'); st2.inputs[1].default_value = -0.85; st2.inputs[2].default_value = 1.0
    L(heal.outputs['Value'], st2.inputs[0])
    st = node(nt, 'ShaderNodeMath', (800, -700), operation='MULTIPLY'); L(st1.outputs['Value'], st[0] if False else st.inputs[0]); L(st2.outputs['Value'], st.inputs[1])
    st9 = node(nt, 'ShaderNodeMath', (900, -700), operation='MULTIPLY'); st9.inputs[1].default_value = 0.8; L(st.outputs['Value'], st9.inputs[0])
    bump = node(nt, 'ShaderNodeBump', (950, -350)); bump.inputs['Distance'].default_value = 0.04
    L(h3.outputs['Value'], bump.inputs['Height']); L(st9.outputs['Value'], bump.inputs['Strength'])
    L(bump.outputs['Normal'], bsdf.inputs['Normal'])
    L(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return m


def skin_material(name, col=(0.80, 0.52, 0.40), crease=True, fade=False):
    m, nt = new_mat(name, clear=False)
    L = nt.links.new
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*col, 1)
    bsdf.inputs['Subsurface Weight'].default_value = 0.5
    bsdf.inputs['Subsurface Radius'].default_value = (0.5, 0.18, 0.1)
    bsdf.inputs['Subsurface Scale'].default_value = 0.12
    bsdf.inputs['Roughness'].default_value = 0.45
    bsdf.inputs['Sheen Weight'].default_value = 0.2
    bsdf.inputs['Coat Weight'].default_value = 0.1
    tc = node(nt, 'ShaderNodeTexCoord', (-1000, 0))
    pores = node(nt, 'ShaderNodeTexVoronoi', (-700, 0)); pores.inputs['Scale'].default_value = 90.0
    L(tc.outputs['Object'], pores.inputs['Vector'])
    fine = node(nt, 'ShaderNodeTexNoise', (-700, -250)); fine.inputs['Scale'].default_value = 25.0; fine.inputs['Detail'].default_value = 8.0
    L(tc.outputs['Object'], fine.inputs['Vector'])
    add = node(nt, 'ShaderNodeMath', (-450, -100), operation='MULTIPLY_ADD'); add.inputs[1].default_value = 0.4
    L(pores.outputs['Distance'], add.inputs[0]); L(fine.outputs['Fac'], add.inputs[2])
    h = add.outputs['Value']
    if crease:
        wave = node(nt, 'ShaderNodeTexWave', (-700, -500), wave_type='RINGS'); wave.inputs['Scale'].default_value = 9.0; wave.inputs['Distortion'].default_value = 3.0
        L(tc.outputs['UV'], wave.inputs['Vector'])
        add2 = node(nt, 'ShaderNodeMath', (-300, -300), operation='MULTIPLY_ADD'); add2.inputs[1].default_value = 0.15
        L(wave.outputs['Fac'], add2.inputs[0]); L(h, add2.inputs[2])
        h = add2.outputs['Value']
    bump = node(nt, 'ShaderNodeBump', (-150, -200)); bump.inputs['Strength'].default_value = 0.35; bump.inputs['Distance'].default_value = 0.01
    L(h, bump.inputs['Height']); L(bump.outputs['Normal'], bsdf.inputs['Normal'])
    if fade:  # apron fades out away from the lip border (uv.y 0 -> 1)
        sepuv = node(nt, 'ShaderNodeSeparateXYZ', (-700, 300)); L(tc.outputs['UV'], sepuv.inputs['Vector'])
        inv = node(nt, 'ShaderNodeMapRange', (-500, 300)); inv.inputs['To Min'].default_value = 1.0; inv.inputs['To Max'].default_value = 0.0
        L(sepuv.outputs['Y'], inv.inputs['Value'])
        pw = node(nt, 'ShaderNodeMath', (-300, 300), operation='POWER'); pw.inputs[1].default_value = 1.6
        L(inv.outputs['Result'], pw.inputs[0])
        mu = node(nt, 'ShaderNodeMath', (-150, 300), operation='MULTIPLY'); mu.inputs[1].default_value = 0.9
        L(pw.outputs['Value'], mu.inputs[0]); L(mu.outputs['Value'], bsdf.inputs['Alpha'])
    return m


def simple(name, col, rough=0.3, coat=0.0, sss=0.0, alpha=1.0, trans=0.0, sheen=0.0, emit=None):
    m, nt = new_mat(name, clear=False)
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.05
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (0.4, 0.08, 0.06)
    b.inputs['Subsurface Scale'].default_value = 0.05
    b.inputs['Alpha'].default_value = alpha
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['Sheen Weight'].default_value = sheen
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1)
        b.inputs['Emission Strength'].default_value = emit[1]
    try:
        m.surface_render_method = 'BLENDED' if (alpha < 1 or trans > 0) else 'DITHERED'
    except Exception:
        pass
    return m


def wound_material():
    m, nt = new_mat('Wound', clear=False)
    L = nt.links.new
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.55, 0.03, 0.06, 1)
    b.inputs['Roughness'].default_value = 0.42
    b.inputs['Coat Weight'].default_value = 0.35
    b.inputs['Emission Color'].default_value = (0.35, 0.01, 0.04, 1)
    b.inputs['Emission Strength'].default_value = 0.25
    tc = node(nt, 'ShaderNodeTexCoord', (-900, 0))
    mp = node(nt, 'ShaderNodeMapping', (-700, 0)); mp.inputs['Location'].default_value = (-1, -1, 0); mp.inputs['Scale'].default_value = (2, 2, 1)
    L(tc.outputs['UV'], mp.inputs['Vector'])
    nz = node(nt, 'ShaderNodeTexNoise', (-700, -250)); nz.inputs['Scale'].default_value = 4.0
    L(tc.outputs['UV'], nz.inputs['Vector'])
    g = node(nt, 'ShaderNodeTexGradient', (-500, 0), gradient_type='SPHERICAL'); L(mp.outputs['Vector'], g.inputs['Vector'])
    ad = node(nt, 'ShaderNodeMath', (-350, 0), operation='MULTIPLY_ADD'); ad.inputs[1].default_value = 0.5
    L(nz.outputs['Fac'], ad.inputs[0]); L(g.outputs['Fac'], ad.inputs[2])
    sm = node(nt, 'ShaderNodeMapRange', (-200, 0)); sm.inputs['From Min'].default_value = 0.3; sm.inputs['From Max'].default_value = 0.55
    L(ad.outputs['Value'], sm.inputs['Value'])
    raw = node(nt, 'ShaderNodeValue', (-350, 250)); raw.name = 'raw'
    mu = node(nt, 'ShaderNodeMath', (-50, 100), operation='MULTIPLY'); L(sm.outputs['Result'], mu.inputs[0]); L(raw.outputs['Value'], mu.inputs[1])
    L(mu.outputs['Value'], b.inputs['Alpha'])
    bump = node(nt, 'ShaderNodeBump', (-200, -300)); bump.inputs['Strength'].default_value = 0.5
    nz2 = node(nt, 'ShaderNodeTexNoise', (-400, -350)); nz2.inputs['Scale'].default_value = 40.0
    L(tc.outputs['Object'], nz2.inputs['Vector']); L(nz2.outputs['Fac'], bump.inputs['Height']); L(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def bottle_material():
    m, nt = new_mat('Bottle', clear=False)
    L = nt.links.new
    b = nt.nodes['Principled BSDF']
    img = bpy.data.images.load(BOTTLE)
    tc = node(nt, 'ShaderNodeTexCoord', (-900, 0))
    mp = node(nt, 'ShaderNodeMapping', (-700, 0)); mp.inputs['Scale'].default_value = (2, 1, 1); mp.inputs['Location'].default_value = (0.5, 0, 0)
    L(tc.outputs['UV'], mp.inputs['Vector'])
    tx = node(nt, 'ShaderNodeTexImage', (-450, 0)); tx.image = img; tx.extension = 'REPEAT'
    L(mp.outputs['Vector'], tx.inputs['Vector'])
    L(tx.outputs['Color'], b.inputs['Base Color'])
    L(tx.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.18
    al = node(nt, 'ShaderNodeMath', (-200, -200), operation='GREATER_THAN'); al.inputs[1].default_value = 0.4
    L(tx.outputs['Alpha'], al.inputs[0]); L(al.outputs['Value'], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = 0.35
    b.inputs['Coat Weight'].default_value = 0.6
    b.inputs['Coat Roughness'].default_value = 0.08
    return m


# ---------------- build static scene ----------------
lipmat = lip_material()
apron = skin_material('Apron', (0.42, 0.18, 0.14), crease=False, fade=True)
try:
    apron.surface_render_method = 'BLENDED'
except Exception:
    pass
for up in (True, False):
    ob = grid_obj('lip_up' if up else 'lip_lo', lambda a, b, u=up: lip_point(u, a * 2 - 1, b), 200, 64, flip=not up, mats=[lipmat])
    s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = 1; s.render_levels = 1
    grid_obj('apron_up' if up else 'apron_lo', lambda a, b, u=up: lip_point(u, a * 2 - 1, 1 + b * 0.32), 160, 14, flip=not up, mats=[apron])

woundmat = wound_material()
wound = grid_obj('wound', lambda a, b: lip_point(False, FL['u0'] - 0.03 + (FL['u1'] - FL['u0'] + 0.06) * a, FL['v0'] - 0.03 + (FL['v1'] - FL['v0'] + 0.07) * b, 0.07), 40, 28, flip=True, mats=[woundmat])
try:
    woundmat.surface_render_method = 'BLENDED'
except Exception:
    pass

flake_top = simple('FlakeTop', (0.74, 0.48, 0.44), rough=0.85, sheen=0.8)
flake_bot = simple('FlakeUnder', (0.80, 0.33, 0.37), rough=0.25, coat=1.0, sss=0.3)
flake = bpy.data.objects.new('flake', bpy.data.meshes.new('flake')); sc.collection.objects.link(flake)
flake.data.materials.append(flake_top); flake.data.materials.append(flake_bot)
sol = flake.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.018; sol.offset = -1; sol.material_offset = 1
strand_mats = [simple('StrandA', (0.95, 0.80, 0.77), 0.22, coat=1, sheen=0.6), simple('StrandB', (0.90, 0.58, 0.60), 0.22, coat=1, sheen=0.6)]
strands = bpy.data.objects.new('strands', bpy.data.curves.new('strands', 'CURVE')); sc.collection.objects.link(strands)
strands.data.dimensions = '3D'; strands.data.bevel_resolution = 2
for m in strand_mats:
    strands.data.materials.append(m)

serum_mat = simple('Serum', (1.0, 0.95, 0.86), rough=0.0, coat=1.0, alpha=0.35, trans=1.0, emit=((0.95, 0.69, 0.38), 0.03))
serum_objs = [bpy.data.objects.new('serum%d' % i, bpy.data.meshes.new('serum%d' % i)) for i in range(2)]
for o in serum_objs:
    sc.collection.objects.link(o); o.data.materials.append(serum_mat)

drop_mat = simple('Drop', (1, 1, 1), rough=0.0, coat=1.0, trans=1.0, alpha=0.9)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1)
drop_proto = bpy.context.object.data
bpy.data.objects.remove(bpy.context.object)
drop_proto.materials.append(drop_mat)
for p in drop_proto.polygons:
    p.use_smooth = True
drops = []
for i in range(30):
    o = bpy.data.objects.new('drop%d' % i, drop_proto); sc.collection.objects.link(o); drops.append(o)

# fingers: one object per (r, L), posed every frame by its tip/dir/dorsal basis
fing_mat = skin_material('FingerSkin', (0.66, 0.36, 0.26))
nail_mat = simple('Nail', (0.86, 0.74, 0.70), rough=0.15, coat=1.0, sss=0.15)


def finger_mesh(r, L):
    nu, nv = 48, 90
    def P(i, j):
        v = j
        th = i * 2 * math.pi
        if v < 0.8:
            y = -L + (v / 0.8) * L
            kn = 1 + 0.06 * math.exp(-(((y + L * 0.64) / 0.14) ** 2)) + 0.045 * math.exp(-(((y + L * 0.36) / 0.12) ** 2))
            rad = r * (1.15 - 0.17 * (v / 0.8)) * kn
        else:
            a = ((v - 0.8) / 0.2) * (math.pi / 2)
            y = math.sin(a) * r
            rad = r * 0.98 * max(0.0, math.cos(a)) ** 0.9
        c = math.cos(th)
        pad = 1 + 0.16 * -c * math.exp(-(((v - 0.82) / 0.1) ** 2)) if c < 0 else 1
        return (rad * math.sin(th), y, rad * c * (0.72 if c > 0 else 0.86) * pad)
    vts, fcs = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            vts.append(P(i / nu, j / nv))  # local three coords, no T(): the object matrix converts
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            fcs.append((a + nu + 1, a + nu + 2, a + 1, a))
    fo = bpy.data.objects.new('finger', make_mesh('finger', vts, fcs, nu)); sc.collection.objects.link(fo)
    fo.data.materials.append(fing_mat)
    s = fo.modifiers.new('sub', 'SUBSURF'); s.levels = 1; s.render_levels = 1
    na, nl = 24, 40
    y0, ln = -r * 1.3, r * 2.15
    def N(i, j):
        l = j
        wl = 0.82 + 0.18 * math.sin((l / 0.55) * math.pi * 0.5) if l < 0.55 else math.sqrt(max(0.0, 1 - ((l - 0.55) / 0.45) ** 1.6))
        half = 0.9 * max(0.03, wl)
        aa = i * 2 - 1
        th = aa * half
        y = y0 + l * ln
        beyond = max(0.0, y)
        rr_ = r * 0.74 + 0.03 - beyond * 0.16
        z = rr_ * math.cos(th) * (1 + 0.15 * (1 - abs(aa))) - beyond * 0.1
        return (rr_ * math.sin(th) * 1.02, y, z)
    vts, fcs = [], []
    for j in range(nl + 1):
        for i in range(na + 1):
            vts.append(N(i / na, j / nl))
    for j in range(nl):
        for i in range(na):
            a = j * (na + 1) + i
            fcs.append((a + na + 1, a + na + 2, a + 1, a))
    no = bpy.data.objects.new('nail', make_mesh('nail', vts, fcs)); sc.collection.objects.link(no)
    no.data.materials.append(nail_mat)
    s2 = no.modifiers.new('sol', 'SOLIDIFY'); s2.thickness = 0.028; s2.offset = -1
    no.parent = fo
    return fo, no


FINGERS = {}


def finger_for(r, L, slot):
    k = (round(r, 3), round(L, 3), slot)
    if k not in FINGERS:
        FINGERS[k] = finger_mesh(r, L)
    return FINGERS[k]


def basis_matrix(tip, d, dorsal):
    yv = np.array(d, float); yv /= np.linalg.norm(yv)
    hv = np.array(dorsal, float)
    zv = hv - yv * hv.dot(yv); zv /= np.linalg.norm(zv)
    xv = np.cross(yv, zv)
    M = mathutils.Matrix.Identity(4)
    for i in range(3):
        M[i][0], M[i][1], M[i][2], M[i][3] = xv[i], yv[i], zv[i], tip[i]
    return C4 @ M


# bottle: open cylinder, label UV like three.js CylinderGeometry (u=0 faces +z)
bmat = bottle_material()
try:
    bmat.surface_render_method = 'DITHERED'
except Exception:
    pass
bottle = None


def build_bottle(h):
    r = h * 499 / 2101 / 2
    nu, nv = 64, 1
    vts, fcs = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            th = i / nu * 2 * math.pi
            vts.append((r * math.sin(th), h / 2 - h * j / nv, r * math.cos(th)))
    for i in range(nu):
        a = i
        fcs.append((a, a + nu + 1, a + nu + 2, a + 1))
    me = make_mesh('bottle', vts, fcs, nu)
    lay = me.uv_layers[0]
    vi = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', vi)
    uv = np.zeros((len(me.loops), 2)); uv[:, 0] = (vi % (nu + 1)) / nu; uv[:, 1] = 1 - (vi // (nu + 1))
    lay.data.foreach_set('uv', uv.ravel())
    o = bpy.data.objects.new('bottle', me); sc.collection.objects.link(o)
    o.data.materials.append(bmat)
    return o


# ---------------- lights, world, camera ----------------
world = bpy.data.worlds.new('W'); sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.32, 0.22, 0.22, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35


def area(name, loc, size, energy, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = energy; d.color = color
    ob = bpy.data.objects.new(name, d); sc.collection.objects.link(ob)
    ob.location = T(loc)
    dirv = -np.array(T(loc), float); dirv /= np.linalg.norm(dirv)
    ob.rotation_euler = mathutils.Vector(dirv).to_track_quat('-Z', 'Y').to_euler()


area('key', (-5, 6, 8), 6, 2200, (1, 0.95, 0.9))
area('fill', (6, -2, 6), 5, 600, (1, 0.85, 0.85))
area('rim', (2, 5, -6), 4, 1800, (1, 1, 1))

cam_d = bpy.data.cameras.new('cam')
cam_d.sensor_fit = 'VERTICAL'
cam_d.clip_start = 0.05
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.dof.use_dof = True

ids = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in ids else 'BLENDER_EEVEE'
sc.eevee.taa_render_samples = SAMPLES
for k, v in (('use_raytracing', True), ('use_shadows', True)):
    try:
        setattr(sc.eevee, k, v)
    except Exception:
        pass
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = SCALE
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = -0.6
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'

# ---------------- per-frame state ----------------
cache = {'lift': None, 'snap': None, 'serum': None}
STR = [(FL['u0'] + 0.02 + (FL['u1'] - FL['u0'] - 0.04) * rr(i, 2), FL['v0'] + (FL['v1'] - FL['v0']) * (0.3 + 0.45 * rr(i, 3)), rr(i, 5), 0.003 + 0.006 * rr(i, 6) ** 2, rr(i, 7), rr(i, 9)) for i in range(36)]


def set_flake(lift, snap, away):
    has = lift is not None and lift >= 0 and away < 1
    flake.hide_render = not has
    strands.hide_render = not (has and away < 0.05)
    if not has:
        return
    lq = round(lift * 90) / 90
    if cache['lift'] != lq:
        nu, nv = 40, 24
        def fp(a, b):
            u = FL['u0'] + (FL['u1'] - FL['u0']) * a
            v = FL['v0'] + (FL['v1'] - FL['v0']) * b
            if a in (0.0, 1.0) or b == 0.0:  # ragged torn edge
                i = int(a * 97 + b * 131)
                u += (rr(i, 11) - 0.5) * 0.02
                v += (rr(i, 13) - 0.5) * 0.03 if b == 0.0 else 0
            return flake_pt(u, v, lq, 0.045)
        v_, f_ = grid_data(fp, nu, nv, flip=True)
        swap_mesh(flake, v_, f_)
    sq = round(snap, 2)
    if cache['lift'] != lq or cache['snap'] != sq:
        cu = strands.data
        cu.splines.clear()
        for (u, v, du, r, k, sg) in STR:
            a = np.array(flake_pt(u, v, lq, 0.0))
            b = np.array(lip_point(False, u + (du - 0.5) * 0.02, v + 0.015, 0.012))
            snapped = k < sq
            end = b + (a - b) * 0.3 if snapped else a
            sag = 0.02 if snapped else 0.005 + 0.02 * sg * (1 - lq * 0.4)
            mid = (b + end) / 2 + np.array([0, -sag, sag * 0.6])
            sp = cu.splines.new('BEZIER')
            sp.bezier_points.add(2)
            sp.material_index = 0 if int(k * 97) % 3 == 0 else 1
            for pi, p in enumerate((b, mid, end)):
                bp = sp.bezier_points[pi]
                bp.co = T(p)
                bp.handle_left_type = bp.handle_right_type = 'AUTO'
                bp.radius = (r * (1.2 if snapped else 1.0)) / 0.005
        cu.bevel_depth = 0.005
    cache['lift'], cache['snap'] = lq, sq
    M = mathutils.Matrix.Translation((0, away * 2.6, away * 1.5)) @ mathutils.Euler((-away * 0.6, 0, away * 0.3), 'XYZ').to_matrix().to_4x4()
    flake.matrix_world = C4 @ M @ C4.inverted()


def set_serum(sv):
    sv = round(sv * 90) / 90
    for o in serum_objs:
        o.hide_render = sv <= 0.001
    if sv <= 0.001 or cache['serum'] == sv:
        return
    cache['serum'] = sv
    edgeU = -1 + 2 * sv
    bead = lambda u: 0.02 + 0.05 * math.exp(-(((u - edgeU + 0.04) / 0.05) ** 2)) * (1 if sv < 0.99 else 0)
    for o, up in zip(serum_objs, (True, False)):
        v_, f_ = grid_data(lambda a, b, u_=up: (lambda u: lip_point(u_, u, 0.03 + 0.97 * b, 0.035 + bead(u)))(-1 + (edgeU + 1) * a), 90, 28, flip=not up)
        swap_mesh(o, v_, f_)


def set_drops(evap, Tt):
    for i, o in enumerate(drops):
        if evap <= 0.001:
            o.hide_render = True
            continue
        o.hide_render = False
        u = -0.7 + 1.4 * rr(i, 21)
        up = rr(i, 24) > 0.5
        base = lip_point(up, u, 0.45 + 0.2 * rr(i, 26), 0.03)
        per = 1.8 + rr(i, 22) * 1.4
        ph = ((Tt + rr(i, 23) * per) % per) / per
        grow = clamp(ph / 0.3)
        rise = clamp((ph - 0.3) / 0.7)
        r = (0.035 + 0.06 * rr(i, 25)) * (0.4 + 0.6 * grow) * (1 - rise * 0.5)
        p = (base[0] + math.sin(rise * 5 + i) * 0.1, base[1] + rise * rise * 3.6 + r * 0.6, base[2] + r * 0.5 + rise * 0.4)
        o.location = T(p)
        o.scale = (r * evap,) * 3


def apply(s):
    g = lambda k, d: s[k] if k in s and s[k] is not None else d
    dry, deep = g('dry', 1), g('deep', 0)
    lipmat.node_tree.nodes['heal'].outputs[0].default_value = clamp(1 - dry)
    lipmat.node_tree.nodes['deep'].outputs[0].default_value = deep
    raw = g('raw', 0)
    woundmat.node_tree.nodes['raw'].outputs[0].default_value = clamp(raw)
    wound.hide_render = raw <= 0.001
    set_flake(g('lift', -1), g('snap', 0), g('flakeAway', 0))
    set_serum(g('serum', 0))
    serum_mat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.02 + g('serumGlow', 0) * 0.08
    set_drops(g('evap', 0), s['T'])
    # fingers
    used = set()
    for slot, fs in enumerate(g('fingers', [])):
        fo, no = finger_for(fs.get('r', 0.3), fs.get('L', 3.2), slot)
        fo.matrix_world = basis_matrix(fs['tip'], fs['dir'], fs['dorsal'])
        fo.hide_render = no.hide_render = False
        used.add(fo.name)
    for fo, no in FINGERS.values():
        if fo.name not in used:
            fo.hide_render = no.hide_render = True
    # bottle
    global bottle
    bs = s.get('bottle')
    if bs:
        if bottle is None or abs(bottle['h'] - bs['h']) > 1e-6:
            if bottle:
                bpy.data.objects.remove(bottle['o'])
            bottle = {'h': bs['h'], 'o': build_bottle(bs['h'])}
        k = max(0.001, bs.get('k', 1))
        M = mathutils.Matrix.Translation(bs['pos']) @ mathutils.Euler((0, bs.get('rotY', 0), bs.get('tilt', 0)), 'XYZ').to_matrix().to_4x4() @ mathutils.Matrix.Scale(k, 4)
        bottle['o'].matrix_world = C4 @ M
        bottle['o'].hide_render = False
    elif bottle:
        bottle['o'].hide_render = True
    # camera
    c = s['cam']
    pos, at = np.array(T(c['pos'])), np.array(T(c['at']))
    cam.location = pos
    cam.rotation_euler = mathutils.Vector(at - pos).to_track_quat('-Z', 'Y').to_euler()
    cam_d.angle_y = math.radians(c['fov'])
    dist = float(np.linalg.norm(at - pos))
    cam_d.dof.focus_distance = g('focus', dist)
    cam_d.dof.aperture_fstop = clamp(0.0056 / g('aperture', 0.0015), 1.2, 8.0)


t0 = time.time()
n = 0
for f in range(START, END):
    path = os.path.join(OUTDIR, 'f%04d.png' % f)
    if os.path.exists(path):
        continue
    apply(S[f])
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    n += 1
    print('FRAME', f, 'avg', round((time.time() - t0) / n, 1), flush=True)
print('DONE', START, END, round(time.time() - t0, 1))
