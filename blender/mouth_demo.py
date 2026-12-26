# Blender demo: glossy toy-style mouth close-up (Farah) rendered with Cycles.
# Run: <python-with-bpy> blender/mouth_demo.py <out.png> [samples] [res_scale]
import math
import sys

import bpy
import bmesh
from mathutils import Vector

out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/mouth.png"
samples = int(sys.argv[2]) if len(sys.argv) > 2 else 96
res = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
yellow = float(sys.argv[4]) if len(sys.argv) > 4 else 0.7

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(name, color, rough=0.4, coat=0.0, sss=0.0, sss_col=None, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    b.inputs["Specular IOR Level"].default_value = spec
    if sss > 0:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = sss_col or (1.0, 0.35, 0.2)
        b.inputs["Subsurface Scale"].default_value = 0.08
    return m


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def mix(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b))


M_TOOTH = mat("tooth", mix(srgb("#F7F2E6"), srgb("#E8C46A"), yellow), rough=0.22, coat=0.6, sss=0.15, sss_col=(1, 0.8, 0.5), spec=0.6)
M_LIP = mat("lip", srgb("#D9607A"), rough=0.3, coat=1.0, sss=0.25)
M_SKIN = mat("skin", srgb("#EDBFA2"), rough=0.45, coat=0.15, sss=0.3)
M_IN = mat("inside", srgb("#1A0405"), rough=0.7)
M_TONGUE = mat("tongue", srgb("#B04458"), rough=0.35, coat=0.6, sss=0.3)


def rounded_box(name, w, h, d, bev, loc, rot_z=0.0, material=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    o.rotation_euler = (0, 0, rot_z)
    md = o.modifiers.new("bev", "BEVEL")
    md.width = bev
    md.segments = 8
    md.limit_method = "NONE"
    sub = o.modifiers.new("sub", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 2
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    return o


# ---------- teeth on an arch (x across, y depth, z up) ----------
R = 2.6
UP = [(1.0, 1.5), (0.86, 1.32), (0.78, 1.26), (0.7, 1.1)]
LO = [(0.64, 1.1), (0.64, 1.05), (0.66, 1.0)]


def row(spec, z_edge, up, depth_off, tag):
    s = 0.04
    for side in (1, -1):
        acc = 0.03
        for i, (w, h) in enumerate(spec):
            c = acc + w / 2
            acc += w + s
            a = c / R
            x = side * math.sin(a) * R
            y = R * (1 - math.cos(a)) + depth_off
            z = z_edge + (h / 2 if up else -h / 2)
            rounded_box(f"{tag}{side}{i}", w, h, 0.55, min(w, h) * 0.3, (x, y, z), rot_z=-side * a, material=M_TOOTH)


row(UP, 0.0, True, 0.0, "U")
row(LO, -0.5, False, 0.35, "L")

# interior: dark back + tongue
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 4.0, 0), rotation=(math.pi / 2, 0, 0))
bpy.context.object.data.materials.append(M_IN)
bpy.ops.mesh.primitive_uv_sphere_add(radius=2.4, location=(0, 2.6, -2.9))
o = bpy.context.object
o.scale = (1.3, 1, 0.8)
o.data.materials.append(M_TONGUE)
bpy.ops.object.shade_smooth()

# ---------- mouth opening outline (x,z) ----------
W, ZC, ZT, ZB = 2.55, 0.95, 1.12, -1.75


def opening(n=80):
    pts = []
    for i in range(n + 1):  # top edge L→R
        u = i / n
        x = -W + 2 * W * u
        pts.append((x, ZC + (ZT - ZC) * math.sin(math.pi * u) ** 0.35))
    for i in range(1, n):  # bottom U R→L
        u = i / n
        x = W - 2 * W * u
        q = abs(x) / W
        pts.append((x, ZC + (ZB - ZC) * (1 - q**2.2) ** 0.8))
    return pts


# ---------- lips: closed curve along the opening with a round bevel; radius thicker at the bottom ----------
cd = bpy.data.curves.new("lips", "CURVE")
cd.dimensions = "3D"
cd.bevel_depth = 0.42
cd.bevel_resolution = 10
cd.resolution_u = 4
sp = cd.splines.new("NURBS")
pts = opening(40)
sp.points.add(len(pts) - 1)
for p, (x, z) in zip(sp.points, pts):
    q = abs(x) / W
    upper = z > ZC - 0.01 and p is not None
    # offset the lip centreline outwards from the opening
    is_top = pts.index((x, z)) <= 40
    zz = z + (0.3 if is_top else -0.45) * (1 - q**3)
    bow = 0.1 * math.exp(-(((abs(x) - 0.4) / 0.25) ** 2)) - 0.09 * math.exp(-((x / 0.13) ** 2)) if is_top else 0
    rad = (0.95 if is_top else 1.15) * (0.55 + 0.45 * (1 - q**2.5))
    p.co = (x * 1.05, -0.75 - 0.07 * x * x, zz + bow, 1)
    p.radius = rad
sp.use_cyclic_u = True
sp.order_u = 4
lips = bpy.data.objects.new("lips", cd)
bpy.context.collection.objects.link(lips)
lips.data.materials.append(M_LIP)
lips.scale = (1, 0.55, 1)  # flatten front-back → pillow lips

# ---------- skin: thick plane with the mouth opening cut out ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=120, y_subdivisions=120, size=26, location=(0, -0.55, 0), rotation=(math.pi / 2, 0, 0))
skin = bpy.context.object
for v in skin.data.vertices:
    x = v.co.x
    v.co.z += 0.035 * x * x  # face curves back to the sides (local z → world +y)
md = skin.modifiers.new("sol", "SOLIDIFY")
md.thickness = 0.3
# cutter = extruded outer lip outline
bm = bmesh.new()
outline = [(x * 1.06, z + (0.25 if z >= ZC - 0.01 else -0.35)) for x, z in opening(60)]
vs = [bm.verts.new((x, -3, z)) for x, z in outline]
f = bm.faces.new(vs)
r = bmesh.ops.extrude_face_region(bm, geom=[f])
for v in [e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)]:
    v.co.y += 6
cm = bpy.data.meshes.new("cut")
bm.to_mesh(cm)
cut = bpy.data.objects.new("cut", cm)
bpy.context.collection.objects.link(cut)
cut.hide_render = True
cut.hide_viewport = True
bo = skin.modifiers.new("hole", "BOOLEAN")
bo.object = cut
bo.operation = "DIFFERENCE"
sub = skin.modifiers.new("sub", "SUBSURF")
sub.levels = 1
sub.render_levels = 1
skin.data.materials.append(M_SKIN)
bpy.context.view_layer.objects.active = skin
bpy.ops.object.shade_smooth()

# philtrum groove: two soft ridges
for sd in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(sd * 0.33, -0.72, ZT + 1.6))
    o = bpy.context.object
    o.scale = (0.14, 0.05, 0.8)
    o.data.materials.append(M_SKIN)
    bpy.ops.object.shade_smooth()

# ---------- camera + lights ----------
cam = bpy.data.cameras.new("cam")
cam.lens = 85
co = bpy.data.objects.new("cam", cam)
bpy.context.collection.objects.link(co)
co.location = (0, -22, 0.3)
co.rotation_euler = (math.radians(90), 0, 0)
sc.camera = co
cam.dof.use_dof = True
cam.dof.focus_distance = 21.3
cam.dof.aperture_fstop = 8


def area(name, loc, energy, size, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.size = size
    l.color = color
    o = bpy.data.objects.new(name, l)
    bpy.context.collection.objects.link(o)
    o.location = loc
    d = Vector((0, 0, 0)) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


area("key", (-6, -12, 8), 2600, 8, (1, 0.96, 0.92))
area("fill", (8, -10, 1), 900, 10, (1, 0.9, 0.86))
area("top", (0, -4, 10), 700, 6)
area("inner", (0, -3, 0.2), 60, 2, (1, 0.85, 0.8))
w = bpy.data.worlds.new("w")
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.25, 0.18, 0.15, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.3
sc.world = w

sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = samples
sc.cycles.use_denoising = True
sc.render.resolution_x = int(1080 * res)
sc.render.resolution_y = int(1920 * res)
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("done", out)
