"""Builds pandan_cake_slice.glb procedurally (numpy, scipy, pillow, trimesh, embreex).
Usage: python build_pandan_cake_slice.py out.glb   Units: metres, Y up, base on y=0, tip towards +Z."""
import sys, io, json, struct
import numpy as np, trimesh
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector

rng = np.random.default_rng(11)
SCALE, H, HALF = 0.10, 0.65, np.radians(20.5)      # slice radius 1 -> 10 cm
BEV, FIL, FROST = 0.010, 0.045, 0.034               # top bevel, back-top fillet, frosting thickness
# layer boundaries as height fractions: sponge, cream, sponge, cream, sponge, cream, glaze plate
LAY = np.array([.168, .315, .486, .640, .855, .940]) * H
C_WALL, C_MID, C_PORE = [212, 220, 132], [176, 196, 92], [104, 134, 44]
C_CREAM, C_CREAM2, C_FROST = [122, 156, 70], [136, 170, 80], [160, 194, 106]

def nz(shape, sigma, mode="reflect"):
    n = gaussian_filter(rng.standard_normal(shape), sigma, mode=mode); return n / n.std()
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    return np.asarray(a) * (1 - t[..., None]) + np.asarray(b) * t[..., None]
def normal_map(h, dx, dy):
    n = np.stack([-np.gradient(h, axis=1) / dx, np.gradient(h, axis=0) / dy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True); return (n * 127.5 + 127.5).round().astype(np.uint8)
def grid(P, wrap=False):
    """rows x cols x 3; column direction x (up = towards row 0) must point outward."""
    r, c = P.shape[:2]; du = np.gradient(P, axis=1)
    if wrap: du[:, 0] = du[:, -1] = (P[:, 1] - P[:, -2]) / 2
    N = np.cross(du, -np.gradient(P, axis=0)); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-12)
    for a, b in ((0, 1), (r - 1, r - 2)):
        if np.ptp(P[a], axis=0).max() < 1e-7: m = N[b].mean(0); N[a] = m / np.linalg.norm(m)
    i, j = np.meshgrid(np.arange(r - 1), np.arange(c - 1), indexing="ij"); a = (i * c + j).ravel()
    F = np.concatenate([np.stack([a, a + c, a + 1], 1), np.stack([a + 1, a + c, a + c + 1], 1)])
    u, v = np.meshgrid(np.linspace(0, 1, c), np.linspace(0, 1, r))
    return P.reshape(-1, 3), N.reshape(-1, 3), np.stack([u, v], -1).reshape(-1, 2), F

# ---------- body ----------
def r_back(y):                                      # outer radius, rounded at top and slightly at base
    t = np.clip((y - (H - FIL)) / FIL, 0, 1); b = np.clip((.014 - y) / .014, 0, 1)
    return 1 - FIL * (1 - np.sqrt(1 - t ** 2)) - .014 * (1 - np.sqrt(1 - b ** 2))
def bevel(y):
    t = np.clip((y - (H - BEV)) / BEV, 0, 1); return BEV * (1 - np.sqrt(1 - t ** 2))

def cut_texture(W=2048, Hh=1280):
    """Colour, normal, roughness and relief of a cut face; u: tip -> back, v: top -> base."""
    s = (np.arange(W) + .5) / W; y = H * (1 - (np.arange(Hh) + .5) / Hh); S, Y = np.meshgrid(s, y)
    k = np.arange(W) / W; edges = []
    for i, e in enumerate(LAY):
        a = .0055 if i < 4 else .0012
        edges.append(e + a * (np.sin(2 * np.pi * (k * rng.uniform(.6, 1.2) + rng.random())) + .4 * np.sin(2 * np.pi * (k * 3 + rng.random()))))
    rough_e = nz((Hh, W), 7) * .0016 + nz((Hh, W), 3) * .0008
    yy = Y + rough_e; sd = np.full(S.shape, -1.0)    # signed distance to sponge region
    for lo, hi in ((np.full(W, -1.), edges[0]), (edges[1], edges[2]), (edges[3], edges[4])):
        sd = np.maximum(sd, np.minimum(yy - lo, hi - yy))
    sd = np.minimum(sd, 1 - FROST - S + rough_e * 1.5); sp = smooth(-.0008, .0014, sd)
    # crumb: warped cellular pores of two sizes
    wx, wy = nz((Hh, W), 6) * .0022, nz((Hh, W), 6) * .0022
    Q = np.stack([S + wx, Y + wy], -1).reshape(-1, 2)
    def cells(p):
        nx, ny = int(1.04 / p), int((H + .04) / p); g = np.stack(np.meshgrid(np.arange(nx), np.arange(ny)), -1).reshape(-1, 2) * p - .02
        d, i = cKDTree(g + rng.uniform(-.48, .48, g.shape) * p).query(Q, k=2, workers=-1)
        return (d[:, 1] - d[:, 0]).reshape(S.shape), rng.random(len(g))[i[:, 0]].reshape(S.shape)
    f1, r1 = cells(.0140); f2, _ = cells(.0068)
    pore = smooth(.0012, .0065, f1) * (.55 + .45 * r1); micro = smooth(.0006, .0034, f2)
    hole = np.zeros(S.shape); hc = np.c_[rng.uniform(.03, .95, 60), rng.uniform(0, H, 60)]
    d, i = cKDTree(hc).query(Q, workers=-1); hole = (1 - smooth(.55, 1.1, d / rng.uniform(.005, .0105, 60)[i])).reshape(S.shape)
    depth = np.clip(.72 * pore + .26 * micro + .8 * hole, 0, 1.2)
    big, fine = nz((Hh, W), 45), nz((Hh, W), 1.3)
    c_sp = mix(C_WALL, C_MID, np.clip(depth * 1.5 + .10 * big, 0, 1)); c_sp = mix(c_sp, C_PORE, np.clip((depth - .40) * 1.5, 0, .9))
    c_sp = c_sp * (1 + .035 * fine[..., None])
    c_cr = mix(C_CREAM, C_CREAM2, smooth(-.001, .001, Y - edges[4]))
    c_cr = mix(c_cr, C_FROST, np.maximum(smooth(-.0008, .0008, Y - edges[5]), smooth(-.001, .001, S - (1 - FROST) - rough_e)))
    c_cr = c_cr * (1 + .018 * nz((Hh, W), 30) + .008 * nz((Hh, W), 4))[..., None]
    nick = np.zeros(S.shape); nc = np.c_[rng.uniform(.05, .9, 12), rng.choice([.24, .565], 12) * H + rng.normal(0, .016, 12)]
    for (a, b) in nc: nick = np.maximum(nick, np.exp(-((S - a) / rng.uniform(.003, .009)) ** 2 - ((Y - b) / .0016) ** 2))
    line = np.exp(-((Y - edges[5]) / .0022) ** 2) + .5 * np.exp(-((Y - edges[5] + .017) / .0014) ** 2)
    line *= smooth(1.0 - FROST, .95 - FROST, S)
    c_cr = c_cr * (1 - .28 * np.clip(line, 0, 1) - .3 * nick)[..., None]
    col = mix(c_cr, c_sp, sp)
    fineh = (-.0030 * depth + .0004 * fine) * sp + (1 - sp) * (-.004 * np.clip(line, 0, 1) - .0025 * nick + .00012 * nz((Hh, W), 14))
    fineh = gaussian_filter(fineh, .8)
    relief = gaussian_filter(-.0075 * depth * sp + (1 - sp) * (.001 - .007 * np.clip(line, 0, 1)), 2.5) + .0007 * nz((Hh, W), 90)
    ro = .92 * sp + .42 * (1 - sp); orm = (np.stack([np.ones_like(ro), ro, np.zeros_like(ro)], -1) * 255).astype(np.uint8)
    return np.clip(col, 0, 255).astype(np.uint8), normal_map(fineh, 1 / W, H / Hh), orm[::2, ::2], relief

def cut_face(side, relief, C=150):
    y = np.r_[H - BEV * (1 - np.sin(np.linspace(np.pi / 2, 0, 5))), np.linspace(H - BEV, 0, 92)[1:]]
    off = bevel(y); s0 = off / np.tan(HALF); s1 = np.sqrt(r_back(y) ** 2 - off ** 2)
    t = np.linspace(0, 1, C); s = s0[:, None] + (s1 - s0)[:, None] * t
    Hh, W = relief.shape; Yg = np.broadcast_to(y[:, None], s.shape)
    d = map_coordinates(relief, [(1 - Yg / H) * Hh - .5, s * W - .5], order=1, mode="nearest")
    d = d * smooth(0, .010, s) * smooth(0, .012, s1[:, None] - s) * smooth(0, .006, Yg) * smooth(0, .012, H - Yg)
    e, n = np.array([np.sin(HALF) * side, 0, -np.cos(HALF)]), np.array([np.cos(HALF) * side, 0, np.sin(HALF)])
    P = s[..., None] * e + (d - off[:, None])[..., None] * n; P[..., 1] = Yg
    uv = np.stack([s, 1 - Yg / H], -1)
    if side < 0: P, uv = P[:, ::-1], uv[:, ::-1]
    p, nn, _, f = grid(P); return p, nn, uv.reshape(-1, 2), f

def sector(y, off, rad, up, rows=24, C=49):
    """Flat wedge whose straight sides are inset by `off`."""
    ph = np.linspace(-HALF, HALF, C); a = off / np.sin(HALF)       # apex on axis
    ro = -a * np.cos(ph) + np.sqrt(rad ** 2 - (a * np.sin(ph)) ** 2)
    q = np.linspace(1, 0, rows)[:, None] * ro
    P = np.stack([q * np.sin(ph), np.full(q.shape, y), -a - q * np.cos(ph)], -1)
    if not up: P = P[::-1]
    p, n, _, f = grid(P); n[:] = [0, 1 if up else -1, 0]
    return p, n, np.stack([p[:, 0], p[:, 2]], 1) * 1.5, f

def back():
    y = np.r_[H - FIL * (1 - np.sin(np.linspace(np.pi / 2, 0, 12))), np.linspace(H - FIL, .014, 22)[1:], .014 * (1 - np.sin(np.linspace(0, np.pi / 2, 5)[1:]))]
    R = r_back(y); a = HALF - np.arcsin(bevel(y) / R); t = np.linspace(1, -1, 65)
    ph = a[:, None] * t; e = smooth(0, .1, 1 - np.abs(t)) * smooth(0, .1, H - y)[:, None] * smooth(0, .05, y)[:, None]
    rr = R[:, None] + .0022 * e * nz(ph.shape, (4, 7))
    P = np.stack([rr * np.sin(ph), np.broadcast_to(y[:, None], ph.shape), -rr * np.cos(ph)], -1)
    p, n, _, f = grid(P); return p, n, np.stack([-ph.ravel() * 1.5, -np.repeat(y, 65) * 1.5], 1), f

# ---------- decoration ----------
def rosette(ang, k):
    g = np.random.default_rng(k); Rw, C, NR = 48, 9 * 18 + 1, 9
    t = np.linspace(0, 1, Rw)[:, None]; th = np.linspace(0, 2 * np.pi, C)[None]
    tw = 2.35 * (1 - t) ** 1.25; u = th; th = th - tw          # columns follow the ridges, so grooves stay clean
    al = np.radians(90 - 128 * t); ca = np.cos(al); base = np.sin(np.radians(38))
    R0 = .108 * g.uniform(.97, 1.04); phase = NR / 2 * u
    ridge = np.abs(np.cos(phase)) ** .75                              # rounded ridges, tight grooves
    amp = .023 * smooth(0, .42, t) * (1 - .45 * smooth(.75, 1, t))
    r = R0 * np.clip(ca, 0, None) ** .82 * (1 + .025 * np.sin(2 * th + g.uniform(0, 6))) - amp * (1 - ridge) * 1.1 + amp * .25
    r[0] = 0; r = np.maximum(r, 0)
    y = .092 * (np.sin(al) + base) - .010 * (1 - ridge) * smooth(.02, .35, t) * (1 - smooth(.4, .7, t)) - .004
    lean = .016 * smooth(.5, 0, t)
    c = np.array([.862 * np.sin(ang), H, -.862 * np.cos(ang)]); la = g.uniform(0, 6); th = th + la
    P = np.stack([c[0] + r * np.cos(th) + lean * np.cos(la), H + np.broadcast_to(y, r.shape), c[2] - r * np.sin(th) + lean * np.sin(la)], -1)
    P[:, -1] = P[:, 0]; return grid(P, True)

def shred(c, d, L, w, g, n=9, m=7):
    d = d / np.linalg.norm(d); a = np.cross(d, [.3, 1, .2]); a /= np.linalg.norm(a); b = np.cross(d, a)
    t = np.linspace(1, -1, n); th = np.linspace(0, 2 * np.pi, m)
    prof = np.where(np.abs(t) > .99, 0, 1.) * (1 - .25 * np.abs(t) ** 3) * g.uniform(.8, 1.2, n)
    tt = np.where(np.abs(t) > .99, np.sign(t) * .985, t); tt[1], tt[-2] = .97, -.97
    lob = 1 + g.uniform(-.3, .3, (n, m)); lob[:, -1] = lob[:, 0]; bd = g.normal(0, .10) * L
    x, y = prof[:, None] * lob * np.cos(th) * w, prof[:, None] * lob * np.sin(th) * w * .62
    ctr = c + (tt * L / 2)[:, None] * d + (bd * (tt ** 2 - .3))[:, None] * b
    P = ctr[:, None] + x[..., None] * a + y[..., None] * b
    low = P[..., 1].min() - (H - .002)
    if low < 0: P[..., 1] -= low
    return grid(P, True)
def coconut():
    g = np.random.default_rng(5); ms = []; cz = -.585; RP, HP = .165, .185
    for _ in range(260):
        q = RP * g.random() ** .62; a = g.uniform(0, 2 * np.pi); o = np.array([np.cos(a), 0, np.sin(a)])
        y = H + .008 + HP * (1 - q / RP) ** 1.15 * g.uniform(.55, 1.0)
        d = o * g.normal(.75, .5) + np.array([-o[2], 0, o[0]]) * g.normal(0, .8) + np.array([0, -g.normal(.55, .5), 0])
        ms.append(shred(np.array([0, y, cz]) + o * q, d, g.uniform(.05, .115), g.uniform(.0066, .0104), g))
    for _ in range(26):                                # loose crumbs around the pile
        q = RP * g.uniform(1.02, 1.42); a = g.uniform(-.35, np.pi + .35)
        x, z = q * np.cos(a), cz + q * np.sin(a)
        if abs(x) > -z * np.tan(HALF) - .025: continue
        for _ in range(g.integers(1, 4)):
            ms.append(shred(np.array([x, H + .003, z]) + np.r_[g.normal(0, .007), 0, g.normal(0, .007)], g.normal(0, 1, 3) * [1, .3, 1], g.uniform(.010, .024), g.uniform(.0040, .0062), g, 6))
    off = np.cumsum([0] + [len(m[0]) for m in ms])
    return tuple(np.concatenate([m[i] for m in ms]) for i in range(3)) + (np.concatenate([m[3] + o for m, o in zip(ms, off)]),)

# ---------- glTF ----------
buf = bytearray(); G = dict(asset=dict(version="2.0", generator="build_pandan_cake_slice.py"), scene=0, bufferViews=[], accessors=[], meshes=[], nodes=[],
    images=[], textures=[], materials=[], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)])
def view(b, target=None):
    while len(buf) % 4: buf.append(0)
    G["bufferViews"].append(dict(buffer=0, byteOffset=len(buf), byteLength=len(b), **({"target": target} if target else {}))); buf.extend(b)
    return len(G["bufferViews"]) - 1
def acc(a, typ, ct, target, **kw):
    G["accessors"].append(dict(bufferView=view(a.tobytes(), target), componentType=ct, count=a.size if typ == "SCALAR" else len(a), type=typ, **kw)); return len(G["accessors"]) - 1
def tex(img, name, q=90):
    b = io.BytesIO(); Image.fromarray(img).save(b, "JPEG", quality=q, subsampling=0)
    G["images"].append(dict(name=name, mimeType="image/jpeg", bufferView=view(b.getvalue()))); G["textures"].append(dict(source=len(G["images"]) - 1, sampler=0))
    return dict(index=len(G["textures"]) - 1)
def material(name, rough, col=None, nm=None, orm=None, factor=(1, 1, 1)):
    p = dict(metallicFactor=0, roughnessFactor=rough, baseColorFactor=[*factor, 1]); m = dict(name=name, pbrMetallicRoughness=p)
    if col is not None: p["baseColorTexture"] = tex(col, name + "_color")
    if orm is not None: p["metallicRoughnessTexture"] = tex(orm, name + "_roughness", 85)
    if nm is not None: m["normalTexture"] = tex(nm, name + "_normal")
    G["materials"].append(m); return len(G["materials"]) - 1

parts = []
def job(seed):
    global rng
    rng = np.random.default_rng(seed); return cut_texture()
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
with ProcessPoolExecutor(2, mp_context=get_context("fork")) as ex: cuts = list(ex.map(job, (21, 22)))
for side, nme, (c, n, o, rel) in ((1, "Right", cuts[0]), (-1, "Left", cuts[1])):
    parts.append(("Cut_" + nme, cut_face(side, rel), material("Cut_Face_" + nme, 1, c, n, o)))
S = 512; m1, m2 = nz((S, S), 22, "wrap"), nz((S, S), 3, "wrap")
fc = np.clip(np.array(C_FROST) * (1 + .010 * m1 + .006 * m2)[..., None], 0, 255).astype(np.uint8)
frost = material("Pandan_Frosting", .42, fc, normal_map(.0004 * m1 + .00008 * m2, 1 / S, 1 / S))
base = material("Sponge_Base", .9, factor=tuple((np.array(C_MID) / 255) ** 2.2)); coco = material("Coconut", .55, factor=(.93, .93, .91))
parts += [("Top_Glaze", sector(H, BEV, 1 - FIL, True), frost), ("Back_Frosting", back(), frost), ("Base", sector(0, 0, 1 - .014, False), base)]
parts += [(f"Rosette_{i+1}", rosette(a, 40 + i), frost) for i, a in enumerate(np.radians([-13.6, 0, 13.6]))] + [("Coconut", coconut(), coco)]

V = np.concatenate([p[1][0] for p in parts]); Nn = np.concatenate([p[1][1] for p in parts]); off = np.cumsum([0] + [len(p[1][0]) for p in parts])
ray = RayMeshIntersector(trimesh.Trimesh(V, np.concatenate([p[1][3] + o for p, o in zip(parts, off)]), process=False)); AO = np.zeros(len(V)); NR = 80
for _ in range(NR):
    d = rng.standard_normal(V.shape); d /= np.linalg.norm(d, axis=1, keepdims=True); d += Nn * 1.0001; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
    AO += ~ray.intersects_any(V + Nn * .0025, d)
AO /= NR; tris = 0
shift = np.array([0, 0, .5]); green, white = np.array([.30, .46, .08]), np.array([.74, .77, .70])
for (name, (p, n, uv, f), mat), o in zip(parts, off):
    ao = AO[o:o + len(p)]; ao = np.ones(len(p)) if name == "Base" else ao
    f = f[(ao[f] > 0).any(1)]; a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; f = f[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-10]
    used, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 3); p, n, uv, ao = p[used], n[used], uv[used], ao[used]
    k = np.clip(ao * 1.1, 0, 1)[:, None]; col = (white if name == "Coconut" else green) * (1 - k) + k; tris += len(f)
    pp = ((p + shift) * SCALE).astype("<f4"); at = dict(POSITION=acc(pp, "VEC3", 5126, 34962, min=pp.min(0).tolist(), max=pp.max(0).tolist()), NORMAL=acc(n.astype("<f4"), "VEC3", 5126, 34962),
        COLOR_0=acc(np.c_[(col * 255).round(), np.full(len(col), 255)].astype("u1"), "VEC4", 5121, 34962, normalized=True))
    if "baseColorTexture" in G["materials"][mat]["pbrMetallicRoughness"]: at["TEXCOORD_0"] = acc(uv.astype("<f4"), "VEC2", 5126, 34962)
    assert len(p) < 65535
    G["meshes"].append(dict(name=name, primitives=[dict(material=mat, attributes=at, indices=acc(f.astype("<u2").ravel(), "SCALAR", 5123, 34963))])); G["nodes"].append(dict(name=name, mesh=len(G["meshes"]) - 1))
G["nodes"].append(dict(name="PandanCakeSlice", children=list(range(len(G["nodes"]))))); G["scenes"] = [dict(nodes=[len(G["nodes"]) - 1])]
while len(buf) % 4: buf.append(0)
G["buffers"] = [dict(byteLength=len(buf))]; j = json.dumps(G, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
with open(sys.argv[1], "wb") as fh:
    fh.write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + buf)
print("triangles", tris, "bytes", 28 + len(j) + len(buf))
