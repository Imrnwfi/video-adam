"""Builds strawberry_tart.glb procedurally (numpy, scipy, pillow, trimesh, embreex).
Usage: python build_strawberry_tart.py out.glb    Units: metres, Y up, base on y=0."""
import sys, io, json, struct
import numpy as np, trimesh
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from PIL import Image

rng = np.random.default_rng(7)
SCALE = 0.05            # model units -> metres (rim radius 1 -> 5 cm)
N_FL, H, YS = 28, 0.462, 1.10     # flutes, filling level, crust height stretch
CREAM = H - 0.055

def nz(shape, sigma, wrap=("reflect", "wrap")):
    n = gaussian_filter(rng.standard_normal(shape), sigma, mode=wrap)
    return n / n.std()
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    return np.asarray(a) * (1 - t[..., None]) + np.asarray(b) * t[..., None]
def normal_map(h, dx, dy):
    """h in model units; dx,dy = size of one texel (arrays or scalars). Green = image up."""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * dx)
    gy = -np.gradient(h, axis=0) / dy
    n = np.stack([-gx, -gy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return (n * 127.5 + 127.5).round().astype(np.uint8)
def grid(P, wrap_u=True):
    """P: rows x cols x 3, right x up = outward (row 0 = image top)."""
    r, c = P.shape[:2]
    du = np.gradient(P, axis=1)
    if wrap_u: du[:, 0] = du[:, -1] = (P[:, 1] - P[:, -2]) / 2
    N = np.cross(du, -np.gradient(P, axis=0))
    L = np.linalg.norm(N, axis=-1, keepdims=True); N = N / np.maximum(L, 1e-12)
    for row, nb in ((0, 1), (r - 1, r - 2)):      # degenerate poles
        if np.ptp(P[row], axis=0).max() < 1e-9:
            m = N[nb, :-1].mean(0); N[row] = m / np.linalg.norm(m)
    i, j = np.meshgrid(np.arange(r - 1), np.arange(c - 1), indexing="ij")
    a = (i * c + j).ravel(); b = a + 1; d = a + c; e = d + 1
    F = np.concatenate([np.stack([a, d, b], 1), np.stack([b, d, e], 1)])
    u, v = np.meshgrid(np.linspace(0, 1, c), np.linspace(0, 1, r))
    return P.reshape(-1, 3), N.reshape(-1, 3), np.stack([u, v], -1).reshape(-1, 2), F

# ---------- strawberries ----------
def berry_profile(phi, k=0.30):                   # phi 0 = tip, pi = stem end
    z = np.cos(phi)
    return np.sin(phi) ** 0.92 * (1 - k * z - 0.10 * z * z), z
BL, BW = 0.335, 0.225                              # canonical half length / half width

def berry_texture(W=2048, Hh=1024):
    phi = (np.arange(Hh) + .5) / Hh * np.pi
    r, z = berry_profile(phi); r = r * BW; z = z * BL
    ds = np.maximum(np.hypot(np.gradient(r), np.gradient(z)), 1e-6)
    s = np.cumsum(ds); pitch = 0.050
    seeds = []
    rows = np.arange(0.05, s[-1] - 0.03, pitch * .86)
    for q, sv in enumerate(rows):
        i = np.searchsorted(s, sv); n = max(4, int(round(2 * np.pi * r[i] / pitch)))
        for m in range(n):
            t = (m + .5 * (q % 2) + rng.normal(0, .10)) / n * 2 * np.pi
            ii = np.clip(np.searchsorted(s, sv + rng.normal(0, .005)), 0, Hh - 1)
            seeds.append((r[ii] * np.cos(t), r[ii] * np.sin(t), z[ii], t, s[ii]))
    seeds = np.array(seeds)
    th = (np.arange(W) + .5) / W * 2 * np.pi
    T = np.broadcast_to(th, (Hh, W)); Rr = np.broadcast_to(r[:, None], (Hh, W))
    P = np.stack([Rr * np.cos(T), Rr * np.sin(T), np.broadcast_to(z[:, None], (Hh, W))], -1)
    near, idx = cKDTree(seeds[:, :3]).query(P.reshape(-1, 3), k=4, workers=-1); idx = idx[:, 0].reshape(Hh, W)
    dt = (T - seeds[idx, 3] + np.pi) % (2 * np.pi) - np.pi
    x = dt * np.maximum(Rr, .02); y = seeds[idx, 4] - s[:, None]    # y>0 towards tip
    size = rng.uniform(.8, 1.15, len(seeds))[idx]; hue = rng.random(len(seeds))[idx]
    a, b = .0050 * size, .0086 * size
    es = np.sqrt((x / (a * (1 - .35 * np.clip(y / b, -1, 1)))) ** 2 + (y / b) ** 2)
    seed = 1 - smooth(.75, 1.1, es)
    dim = np.exp(-(near / .0145) ** 2).sum(1).reshape(Hh, W)   # summed: no cell borders
    pole = smooth(.0, .09, r)[:, None]              # fade noise where the UVs pinch
    lump = nz((Hh, W), (26, 26)) * pole
    h = -.0055 * dim + .0034 * np.sqrt(np.clip(1 - es ** 2, 0, 1)) + .0007 * lump
    n1, n2 = nz((Hh, W), (60, 70)) * pole, nz((Hh, W), (5, 5)) * pole
    col = mix([158, 2, 8], [204, 12, 12], np.clip(.5 + .28 * n1 + .06 * n2, 0, 1))
    col = mix(col, [96, 0, 5], .5 * np.clip(dim - seed, 0, 1))
    col = mix(col, [214, 60, 36], .4 * smooth(.88, 1, phi / np.pi)[:, None] * np.ones((1, W)))
    sc = mix([250, 196, 84], [214, 116, 34], hue)
    col = col * (1 - seed[..., None] * .92) + sc * seed[..., None] * .92
    nm = normal_map(h, np.maximum(2 * np.pi * r / W, 4e-5)[:, None], ds[:, None])
    return np.clip(col, 0, 255).astype(np.uint8), nm

def berry_mesh(pos, axis, face, L, W, T, seed):
    """axis: tip direction, face: direction of the visible convex side."""
    g = np.random.default_rng(seed); R, C = 52, 81
    ph = np.linspace(0, np.pi, R); th = np.linspace(0, 2 * np.pi, C)
    r, z = berry_profile(ph, g.uniform(.24, .38)); ang, zz = np.meshgrid(th, z)
    lob = 1 + .030 * np.cos(2 * ang + g.uniform(0, 6)) + .022 * np.cos(3 * ang + 2 * zz + g.uniform(0, 6)) \
            + .016 * np.sin(5 * ang + 3 * zz + g.uniform(0, 6))
    x = r[:, None] * np.cos(ang) * lob; y = r[:, None] * np.sin(ang) * lob
    y = np.where(y < 0, y * .8, y)                 # flatter underside (halved fruit)
    bend = g.uniform(-.10, .10)
    A = axis / np.linalg.norm(axis); Fv = face - A * (face @ A); Fv /= np.linalg.norm(Fv)
    X = np.cross(Fv, A)
    P = pos + (x * W + bend * W * zz ** 2)[..., None] * X + (y * T)[..., None] * Fv + (zz * L)[..., None] * A
    # keep the fruit inside the shell: soft radial limit that relaxes above the rim
    rad = np.hypot(P[..., 0], P[..., 2]); lim = .860 + .16 * smooth(H - .10, H + .34, P[..., 1])
    k = lim - .20; new = np.where(rad > k, k + .20 * np.tanh((rad - k) / .20), rad)
    P[..., [0, 2]] *= (new / np.maximum(rad, 1e-6))[..., None]
    P[0], P[-1] = P[0].mean(0), P[-1].mean(0)
    p, n, uv, f = grid(P); uv[:, 0] += g.random()  # rotate seed pattern
    return p, n, uv, f

def place():
    out = []; k = 100
    # ring: count, centre radius, height, inward lean of tip, size
    for cnt, rad, y, lean, sz, off in ((10, .622, H + .115, .74, 1.0, .1), (6, .355, H + .255, 1.25, .93, .35), (2, .10, H + .325, 1.75, .86, .9)):
        for i in range(cnt):
            t = (i + off + rng.normal(0, .07)) / cnt * 2 * np.pi
            o = np.array([np.cos(t), 0, -np.sin(t)]); tan = np.array([-np.sin(t), 0, -np.cos(t)])
            up = np.array([0, 1., 0]); ln = lean + rng.normal(0, .10); tw = rng.normal(0, .24)
            ax = up * np.cos(ln) - o * np.sin(ln) + tan * tw
            fc = o * np.cos(ln) + up * np.sin(ln)
            s = sz * rng.uniform(.94, 1.09)
            pos = o * (rad + rng.normal(0, .012)) + up * (y + rng.normal(0, .014))
            k += 1
            out.append((pos, ax, fc, BL * s * rng.uniform(.95, 1.08), BW * s * rng.uniform(.98, 1.1), .205 * s, k))
    return out

# ---------- crust ----------
def crust():
    C, th = N_FL * 14 + 1, None
    th = np.linspace(0, 2 * np.pi, C)
    # profile (radius, height, flute weight): centre underside -> wall -> rim -> inside
    ctrl = [(0, .012, 0), (.45, .012, 0), (.70, .010, .15), (.765, .004, .6), (.795, .012, .85), (.812, .04, 1), (.86, .16, 1),
            (.91, .28, 1), (.948, .365, 1.05), (.966, .405, 1.12), (.962, .435, 1.12), (.938, .452, 1.0), (.905, .448, .8),
            (.880, .425, .6), (.868, .385, .5), (.850, .30, .4), (.835, .25, .3)]
    ctrl = np.array(ctrl); d = np.r_[0, np.cumsum(np.hypot(*np.diff(ctrl[:, :2], axis=0).T))]
    from scipy.interpolate import PchipInterpolator as PI
    q = np.unique(np.r_[np.linspace(0, d[2], 8), np.linspace(d[2], d[-1], 62)]); pr = PI(d, ctrl)(q)
    g = np.random.default_rng(3); jit = g.normal(0, 1, (N_FL, 3))
    fi = th / (2 * np.pi) * N_FL; cell = np.floor(fi).astype(int) % N_FL; fr = fi % 1
    prof = np.sqrt(np.clip(np.abs(np.sin(np.pi * fr)), 0, 1) ** 1.25 + .012)   # rounded lobe, tight groove
    lobe = np.sin(np.pi * fr) ** 2
    amp = .062 * prof * (1 + .07 * jit[cell, 0] * lobe) - .012
    wob = sum(g.normal(0, .0035) * np.cos(m * th + g.uniform(0, 6)) for m in range(2, 9))
    P = np.zeros((len(q), C, 3)); rows = []
    for i, (r, y, w) in enumerate(pr):
        top = smooth(.36, .45, np.array(y))
        rr = np.maximum(r + w * amp + (wob if r > .5 else 0), 0) if i else np.zeros(C)
        yy = y + top * (.016 * (lobe - .5) + .006 * jit[cell, 1] * lobe + 1.6 * wob)
        # small hand-made irregularities on the rim
        yy = yy + top * .004 * np.sin(61 * th + 9 * r) * np.sin(17 * th + 2)
        P[i] = np.stack([rr * np.cos(th), yy * YS, -rr * np.sin(th)], -1)
    P[:, -1] = P[:, 0]
    P = P[::-1]; s = d[-1] - q[::-1]
    p, n, uv, f = grid(P); uv[:, 1] = np.repeat(s / d[-1], C)
    # texture
    W, Hh = 2048, 1024
    v = (np.arange(Hh) + .5) / Hh; dist = d[-1] * (1 - v); yv = np.interp(dist, d, ctrl[:, 1])
    fi = (np.arange(W) + .5) / W * N_FL; gro = np.exp(-((np.abs((fi + .5) % 1 - .5)) / .10) ** 2)
    big, mid, fine = nz((Hh, W), (75, 50)), nz((Hh, W), (12, 8)), nz((Hh, W), (2.4, 1.6))
    col = mix([236, 190, 108], [247, 212, 140], np.clip(.5 + .22 * big + .16 * mid + .05 * fine, 0, 1))
    wall = smooth(.0, .10, yv)[:, None]
    col = mix(col, [222, 158, 74], np.clip(.30 * gro * wall + .35 * (1 - wall), 0, 1))
    rim = smooth(.39, .45, yv)[:, None]
    col = mix(col, [228, 164, 80], np.clip(rim * (.22 + .22 * mid), 0, .6))
    sp = nz((Hh, W), (3.0, 2.0)); col = mix(col, [196, 128, 56], .35 * smooth(2.1, 3.2, sp))
    pores = nz((Hh, W), (3.6, 2.4)); h = .0005 * mid + .00022 * fine - .0016 * smooth(1.5, 3, pores)
    nm = normal_map(h, 2 * np.pi * .9 / W, d[-1] / Hh)
    return (p, n, uv, f), np.clip(col, 0, 255).astype(np.uint8), nm

def cream(berries):
    R, C = 40, 193; rr = np.linspace(0, .915, R)[::-1]; th = np.linspace(0, 2 * np.pi, C)
    r, t = np.meshgrid(rr, th, indexing="ij"); x, z = r * np.cos(t), -r * np.sin(t)
    y = CREAM + .012 * np.sin(9 * t + 1) * np.sin(5 * t) + .010 * np.sin(17 * t + 2) + .014 * np.sin(11 * x + 2) * np.sin(13 * z)
    y += .035 * np.exp(-((r - .80) / .06) ** 2) * (.6 + .4 * np.sin(23 * t)) - .03 * smooth(.86, .915, r)
    P = np.stack([x, y, z], -1); P[:, -1] = P[:, 0]; P[-1] = P[-1].mean(0)
    # rows go outer -> centre, so image-up is outwards: flip columns to face upward
    P = P[::-1]; p, n, uv, f = grid(P)
    if n[len(n) // 2, 1] < 0: n = -n; f = f[:, ::-1]
    uv = np.stack([p[:, 0] / 2 + .5, p[:, 2] / 2 + .5], 1)
    S = 512; m = nz((S, S), 10, "wrap"); col = mix([250, 230, 178], [255, 243, 208], np.clip(.5 + .3 * m, 0, 1))
    return (p, n, uv, f), col.astype(np.uint8), normal_map(.0016 * m, 2 / S, 2 / S)

# ---------- assemble ----------
crust_m, crust_c, crust_n = crust()
bl = place(); cream_m, cream_c, cream_n = cream(bl)
parts = [("Crust", crust_m, 0), ("Cream", cream_m, 1)]
parts += [(f"Strawberry_{i+1:02d}", berry_mesh(*b), 2 + i % 2) for i, b in enumerate(bl)]

# bake ambient occlusion into vertex colours, drop triangles that can never be seen
V = np.concatenate([p[1][0] for p in parts]); off = np.cumsum([0] + [len(p[1][0]) for p in parts])
scene = trimesh.Trimesh(V, np.concatenate([p[1][3] + o for p, o in zip(parts, off)]), process=False)
from trimesh.ray.ray_pyembree import RayMeshIntersector
ray = RayMeshIntersector(scene); NR = 96
AO = np.zeros(len(V)); Nn = np.concatenate([p[1][1] for p in parts])
for _ in range(NR):
    d = rng.standard_normal(V.shape); d /= np.linalg.norm(d, axis=1, keepdims=True)
    d = d + Nn * 1.0001; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
    AO += ~ray.intersects_any(V + Nn * .004, d)
AO /= NR

buf = bytearray(); G = dict(asset=dict(version="2.0", generator="build_strawberry_tart.py"), scene=0, bufferViews=[], accessors=[],
    meshes=[], nodes=[], images=[], textures=[], materials=[], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)],
    extensionsUsed=["KHR_materials_clearcoat"])
def view(b, target=None):
    while len(buf) % 4: buf.append(0)
    G["bufferViews"].append(dict(buffer=0, byteOffset=len(buf), byteLength=len(b), **({"target": target} if target else {}))); buf.extend(b)
    return len(G["bufferViews"]) - 1
def acc(a, typ, ct, target, **kw):
    G["accessors"].append(dict(bufferView=view(a.tobytes(), target), componentType=ct, count=len(a) if typ != "SCALAR" else a.size, type=typ, **kw))
    return len(G["accessors"]) - 1
def tex(img, name, q):
    b = io.BytesIO(); Image.fromarray(img).save(b, "JPEG", quality=q, subsampling=0)
    G["images"].append(dict(name=name, mimeType="image/jpeg", bufferView=view(b.getvalue())))
    G["textures"].append(dict(source=len(G["images"]) - 1, sampler=0)); return len(G["textures"]) - 1
def material(name, col, nm, rough, ns=1.0, coat=None):
    c, n = tex(col, name + "_color", 92), tex(nm, name + "_normal", 94)
    m = dict(name=name, pbrMetallicRoughness=dict(baseColorTexture=dict(index=c), metallicFactor=0, roughnessFactor=rough), normalTexture=dict(index=n, scale=ns))
    if coat: m["extensions"] = dict(KHR_materials_clearcoat=dict(clearcoatFactor=coat[0], clearcoatRoughnessFactor=coat[1], clearcoatNormalTexture=dict(index=n, scale=coat[2])))
    G["materials"].append(m)
material("Pastry", crust_c, crust_n, .78)
material("Custard", cream_c, cream_n, .4, coat=(.35, .2, .5))
for q in "AB":
    c, n = berry_texture(); material("Glazed_Strawberry_" + q, c, n, .55, coat=(1.0, .05, .5))

tint = [np.array([.42, .20, .07]), np.array([.55, .33, .14]), np.array([.16, .02, .03]), np.array([.16, .02, .03])]
tris = 0
for (name, (p, n, uv, f), mat), o in zip(parts, off):
    ao = AO[o:o + len(p)]
    if name != "Crust": f = f[(ao[f] > 0).any(1)]
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]
    f = f[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-9]
    used, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 3); p, n, uv, ao = p[used], n[used], uv[used], ao[used]
    if name == "Crust": ao = np.where(p[:, 1] < .02, np.maximum(ao, .6), ao)
    k = np.clip(ao * 1.12, 0, 1)[:, None] ** .8; col = tint[mat] * (1 - k) + k
    pp = (p * SCALE).astype("<f4"); tris += len(f)
    G["meshes"].append(dict(name=name, primitives=[dict(material=mat, attributes=dict(
        POSITION=acc(pp, "VEC3", 5126, 34962, min=pp.min(0).tolist(), max=pp.max(0).tolist()), NORMAL=acc(n.astype("<f4"), "VEC3", 5126, 34962),
        TEXCOORD_0=acc(uv.astype("<f4"), "VEC2", 5126, 34962),
        COLOR_0=acc(np.c_[(col * 255).round(), np.full(len(col), 255)].astype("u1"), "VEC4", 5121, 34962, normalized=True)),
        indices=acc(f.astype("<u2").ravel(), "SCALAR", 5123, 34963))]))
    G["nodes"].append(dict(name=name, mesh=len(G["meshes"]) - 1))
G["nodes"].append(dict(name="StrawberryTart", children=list(range(len(G["nodes"]))))); G["scenes"] = [dict(nodes=[len(G["nodes"]) - 1])]
while len(buf) % 4: buf.append(0)
G["buffers"] = [dict(byteLength=len(buf))]
j = json.dumps(G, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
with open(sys.argv[1], "wb") as fh:
    fh.write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + buf)
print("triangles", tris, "bytes", 28 + len(j) + len(buf))
