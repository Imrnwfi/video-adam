"""Builds mango_pudding.glb procedurally. Needs glbkit.py alongside (numpy, scipy, pillow, trimesh, embreex).
Usage: python build_mango_pudding.py out.glb   Units: metres, Y up, base on y=0, reference front = +Z."""
import sys
import numpy as np, trimesh
from scipy.interpolate import PchipInterpolator as PI
from scipy.ndimage import map_coordinates
from glbkit import Glb, noise, smooth, mix, to8, normal_map, grid

rng = np.random.default_rng(6); nz = lambda *a: noise(rng, *a)
SCALE, TOP, NL = 0.05, 0.80, 12                      # base radius 1 -> 5 cm, height, lobes
G = Glb("MangoPudding", "build_mango_pudding.py")
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def frame(n, d):
    n = unit(n); a = unit(np.asarray(d, float) - n * np.dot(n, d)); return np.stack([np.cross(a, n), a, n])   # rows: across, along, normal
def merge(ms):
    off = np.cumsum([0] + [len(m[0]) for m in ms])
    return [np.concatenate([m[i] for m in ms]) for i in (0, 1)] + [np.concatenate([m[2] + o for m, o in zip(ms, off)])] + ([np.concatenate([m[3] for m in ms])] if len(ms[0]) > 3 else [])

# ---------- pudding ----------
VOL = [noise(np.random.default_rng(90 + i), (96, 96, 96), 1.6) for i in range(3)]
def n3(P, size, i=0, stretch=(1, 1, 1)):
    """Smooth 3D noise sampled on the surface, so nothing pinches or repeats at the poles. size ~ blob diameter."""
    return map_coordinates(VOL[i % 3], np.moveaxis(P / np.asarray(stretch) / size * 4.5 + 31.7 * i, -1, 0), order=1, mode="grid-wrap").astype(np.float32)

def pudding():
    c = np.array([(0, TOP), (.25, TOP), (.42, .789), (.545, .752), (.645, .680), (.735, .550), (.825, .36), (.905, .165), (.932, .085), (.926, .042), (.895, .011), (.83, 0), (0, 0)])
    k = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; t = np.r_[np.linspace(0, k[-3], 150), np.linspace(k[-3], k[-1], 8)[1:]]
    fr, fy = PI(k, c[:, 0]), PI(k, c[:, 1]); r0, y = fr(t), fy(t); C = NL * 30 + 1; th = np.linspace(0, 2 * np.pi, C); g = np.random.default_rng(8)
    # no two lobes alike: uneven spacing, width and depth
    tw = th + .15 + sum(g.normal(0, .020) * np.cos(m * th + g.uniform(0, 6)) for m in range(1, 7)); jl = g.normal(0, 1, (2, NL)); li = np.arange(NL + 1) * 2 * np.pi / NL
    amp = 1 + .13 * np.interp(th, li, np.r_[jl[0], jl[0, 0]]); foot = np.interp(th, li, np.r_[jl[1], jl[1, 0]])
    lob = np.sqrt(np.cos(NL / 2 * tw) ** 2 + .16); lob = (lob - lob.min()) / np.ptp(lob)
    a = (.135 * smooth(.30, .78, r0) * (1 - .25 * smooth(.45, .04, y)))[:, None] * np.where(np.arange(len(t)) > 150, .8, 1)[:, None] * amp
    wob = sum(g.normal(0, .006) * np.cos(m * th + g.uniform(0, 6)) for m in range(2, 7)) + .010 * foot * lob
    r = np.maximum(r0[:, None] + a * (lob - .52) + wob * (smooth(.2, .7, r0) * smooth(.75, .1, y))[:, None], 0); r[[0, -1]] = 0
    yy = y[:, None] - .030 * (1 - lob) * (smooth(.32, .60, r0) * smooth(.30, .62, y))[:, None]
    P = np.stack([r * np.cos(th), yy, -r * np.sin(th)], -1); P[:, -1] = P[:, 0]; _, n, _ = grid(P); n = n.reshape(P.shape)
    lump = (.0050 * n3(P, .34, 0) + .0026 * n3(P, .13, 1, (1, 2.2, 1))) * smooth(.0, .06, y)[:, None]           # soft, sagging skin
    P = P + n * lump[..., None]; P[:, -1] = P[:, 0]; P[0] = P[0].mean(0); p, n, f = grid(P)

    # unwrapped skin texture: 1 texel ~ 0.0015 units
    W, Hh = 4096, 1024; L = k[-3]; sv = (np.arange(Hh) + .5) / Hh * L; rv, yv = np.maximum(fr(sv), 1e-3), fy(sv); tv = (np.arange(W) + .5) / W * 2 * np.pi
    Q = np.stack([rv[:, None] * np.cos(tv), np.broadcast_to(yv[:, None], (Hh, W)), -rv[:, None] * np.sin(tv)], -1).astype(np.float32)
    mid, fine, micro, big = n3(Q, .060, 1), n3(Q, .022, 2), n3(Q, .0085, 0), n3(Q, .42, 2); drag = n3(Q, .030, 0, (1, 9, 1)); side = smooth(.74, .60, yv)[:, None]
    torn = smooth(.55, 1.05, n3(Q, .10, 2, (1, 1.8, 1)) + .30 * fine + .12 * micro)                            # patches where skin stuck to the mould
    h = .00085 * mid + .00015 * fine * (.4 + torn) + .00055 * drag * side * smooth(-.4, .9, n3(Q, .3, 0)) - .0013 * torn + .00024 * micro * torn
    pit, pale, ring = np.zeros((Hh, W), np.float32), np.zeros((Hh, W), np.float32), np.zeros((Hh, W), np.float32)
    def stamp(theta, s0, rad):
        """Window of texels around a feature with its local coordinates in units of rad."""
        i0 = s0 / L * Hh; hw = int(1.7 * rad / L * Hh) + 2; rows = np.arange(max(int(i0) - hw, 0), min(int(i0) + hw + 1, Hh)); rr = max(np.interp(s0, sv, rv), .03)
        cw = min(int(1.7 * rad / rr / (2 * np.pi) * W) + 2, W // 2 - 1); j0 = theta / (2 * np.pi) * W; cols = np.arange(int(j0) - cw, int(j0) + cw + 1)
        x = (cols - j0) * 2 * np.pi / W * rr / rad; yq = (rows - i0) * L / Hh / rad; return np.ix_(rows, cols % W), np.meshgrid(x, yq)
    def spot():                                                                                                  # area-uniform position on the skin
        while True:
            s0 = g.uniform(.03, L - .05)
            if g.random() < np.interp(s0, sv, rv) / .95: return g.uniform(0, 2 * np.pi), s0
    def hole(theta, s0, rad, deep, blister=False):
        ix, (x, yq) = stamp(theta, s0, rad); a = g.uniform(0, 3); e = g.uniform(.78, 1); X, Y = x * np.cos(a) + yq * np.sin(a), (yq * np.cos(a) - x * np.sin(a)) / e
        an = np.arctan2(Y, X); d = np.hypot(X, Y) * (1 + .07 * np.sin(2 * an + a) + .05 * np.sin(3 * an + 2 * a))
        rim = np.exp(-((d - 1.06) / .17) ** 2)
        if blister: h[ix] += rad * (.20 * np.sqrt(np.clip(1 - d ** 2, 0, 1)) - .10 * np.exp(-((d - 1.05) / .13) ** 2)); ring[ix] = np.maximum(ring[ix], rim)
        else:
            h[ix] += -deep * rad * np.clip(1 - d ** 2, 0, 1) ** .6 + .035 * rad * rim; pit[ix] = np.maximum(pit[ix], smooth(1.05, .30, d)); pale[ix] = np.maximum(pale[ix], .22 * rim)
    for _ in range(330): hole(*spot(), g.uniform(.0028, .0058), .75)                                             # pinholes
    for _ in range(17):                                                                                          # bubbles gather in little groups
        q0, s0 = spot(); rr = np.interp(s0, sv, rv)
        for _ in range(g.integers(3, 11)): hole((q0 + g.normal(0, .035) / rr) % (2 * np.pi), np.clip(s0 + g.normal(0, .035), .03, L - .04), np.clip(g.lognormal(-4.95, .42), .0035, .017), g.uniform(.5, .85))
    for _ in range(26): hole(*spot(), g.uniform(.009, .020), g.uniform(.30, .52))                                 # open air holes
    for _ in range(20): hole(*spot(), g.uniform(.014, .027), 0, True)                                             # bubbles trapped under the skin
    for _ in range(30):                                                                                          # chipped flecks
        rad = g.uniform(.012, .032); ix, (x, yq) = stamp(*spot(), rad); d = np.hypot(x, yq * g.uniform(.6, 1.6)) + .30 * fine[ix] + .16 * micro[ix]; m = smooth(.72, .55, d)
        h[ix] += -.10 * rad * m + .0011 * micro[ix] * m; pale[ix] = np.maximum(pale[ix], .9 * m)
    col = mix([252, 186, 0], [255, 206, 2], np.clip(.5 + .20 * big + .10 * mid + .05 * fine, 0, 1)); pulp = smooth(1.5, 2.6, n3(Q, .016, 1, (1, 2.5, 1)))
    col = mix(col, [240, 150, 0], .25 * pulp); col = mix(col, [255, 214, 60], .22 * torn); col = mix(col, [255, 226, 120], np.clip(pale, 0, 1) * .75); col = mix(col, [214, 128, 0], .48 * pit); col = mix(col, [236, 158, 0], .28 * ring)
    ro = np.clip(.215 + .035 * mid + .15 * torn + .05 * n3(Q, .2, 1) + .30 * np.maximum(pit, pale), .16, .85)
    nm = normal_map(h, (2 * np.pi * np.maximum(rv, .02) / W)[:, None], L / Hh); nm[[0, 1, 2, -1]] = [128, 128, 255]
    uv = np.stack([np.tile(th / (2 * np.pi), len(t)), np.repeat(np.minimum(t / L, 1) * .998 + .001, C)], 1)
    G.add("Pudding", p, n, f, G.material("Mango_Pudding", 1.0, to8(col), nm, spec=.75, glow=.10, rough_map=ro), uv, (.62, .175, .0), power=2.5)
    return trimesh.Trimesh(p, f, process=False)

def mango_texture(S=1024):
    """Left half: cut along the fibres. Right half: across them."""
    H2 = S // 2; o = lambda *s: nz((S, H2), *s)
    fib, thin, m, f = o((70, 3.5)), o((34, 1.3)), o((26, 26)), o((2.2, 2.2)); grain = np.clip(.55 * fib + .45 * thin, -2.5, 2.5); gap = smooth(1.1, 2.4, fib * .6 + thin * .8)
    e1, e2 = o((9, 9)), o((3, 3)); dots = smooth(1.2, 2.3, e2 + .4 * e1); knife = np.sin(np.arange(S)[:, None] / 21 + .8 * m + .4 * fib) * .5
    hL = .00026 * grain - .0011 * gap + .0011 * m + .00022 * knife + .00007 * f; hR = .0005 * e1 - .0011 * dots + .0011 * m + .00010 * f
    cL = mix([255, 172, 4], [255, 202, 14], np.clip(.55 + .13 * grain + .16 * m, 0, 1)); cL = mix(cL, [246, 132, 0], .30 * gap); cL = mix(cL, [255, 218, 74], .22 * smooth(1.3, 2.5, thin - fib * .3))
    cR = mix([254, 168, 0], [255, 198, 10], np.clip(.5 + .22 * e1 + .14 * m, 0, 1)); cR = mix(cR, [255, 214, 80], .25 * dots)
    ro = np.clip(np.concatenate([.29 + .06 * m + .03 * grain + .12 * gap, .33 + .06 * m + .12 * dots], 1), .15, .9)
    return to8(np.concatenate([cL, cR], 1)), normal_map(.40 * np.concatenate([hL, hR], 1), .3 / H2, .32 / S), ro

def chunk(cx, cz, dims, rot, y, tilt, seed):
    """A hand-cut mango piece: skewed box, wavy knife faces, uneven soft edges."""
    g = np.random.default_rng(seed); m = 33; a = np.linspace(-1, 1, m); a = np.sign(a) * np.abs(a) ** .72; ms = []; uvs = []; dims = np.array(dims); corner = g.normal(0, 1, (2, 2, 2, 3)) * dims * .050
    def shape(q):                                                                                                # q in [-1, 1]^3
        w = [(1 - q[..., i]) / 2 for i in range(3)]; off = sum(corner[i, j, l] * ((w[0] if i == 0 else 1 - w[0]) * (w[1] if j == 0 else 1 - w[1]) * (w[2] if l == 0 else 1 - w[2]))[..., None] for i in (0, 1) for j in (0, 1) for l in (0, 1))
        rad = (.030 + .010 * n3(q * dims / 2, .22, seed))[..., None]; b = q * dims / 2; core = np.clip(b, -dims / 2 + rad, dims / 2 - rad); d = b - core; d /= np.maximum(np.linalg.norm(d, axis=-1, keepdims=True), 1e-9)
        P = core + d * rad; bump = .0070 * n3(P, .26, seed + 1) + .0016 * n3(P, .085, seed + 2, (1, 1, 2.5)); return P + off + d * bump[..., None]
    for ax in range(3):
        for s in (1, -1):
            u, v = np.meshgrid(a, a[::-1]); q = np.zeros((m, m, 3)); q[..., ax] = s; q[..., (ax + 1) % 3] = u * s; q[..., (ax + 2) % 3] = v
            p, _, f = grid(shape(q), False); ms.append((p, p * 0, f)); x, z = (u * .5 + .5).ravel(), (.5 - v * .5).ravel(); o = g.uniform(0, .12, 2)
            if ax == 1: x, z = z, 1 - x                                                                          # keep fibres running along local z
            uvs.append(np.stack([(.5 if ax == 2 else 0) + .02 + o[0] * .4 + x * .40, .02 + o[1] + z * .84], 1))
    p, _, f = merge(ms); key = np.unique(p.round(5), axis=0, return_inverse=True)[1].ravel(); fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); acc = np.zeros((key.max() + 1, 3))
    for i in range(3): np.add.at(acc, key[f[:, i]], fn)
    n = acc[key]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); M = trimesh.transformations.euler_matrix(tilt[0], np.radians(rot), tilt[1], "sxyz")[:3, :3]
    p = p @ M.T; return p + [cx, y - np.percentile(p[:, 1], 2), cz], n @ M.T, f, np.concatenate(uvs)

# ---------- thin sheets: petals, leaves ----------
def sheet(o, n, d, L, width, bend, R=26, C=15):
    """width(t) -> half width, bend(s, t) -> height; both relative to L. t runs base -> tip."""
    t = np.linspace(1, 0, R)[:, None]; s = np.linspace(-1, 1, C)[None]; w = width(t)
    P = np.stack([np.broadcast_to(s * w, (R, C)), np.broadcast_to(t, (R, C)), np.broadcast_to(bend(s, t), (R, C))], -1) * L
    p, nn, f = grid(P, False); bad = np.linalg.norm(nn, axis=1) < .5; nn[bad] = [0, 0, 1]; M = frame(n, d)
    uv = np.stack([np.broadcast_to(s * .5 + .5, (R, C)), np.broadcast_to(1 - t, (R, C))], -1).reshape(-1, 2) * .996 + .002
    return p @ M + o, nn @ M, f, uv
def tube(pts, r, m=8):
    pts = np.asarray(pts, float)[::-1]; T = np.gradient(pts, axis=0); th = np.linspace(0, 2 * np.pi, m + 1); P = []
    for i, (c, a) in enumerate(zip(pts, T)):
        a = -unit(a); x = unit(np.cross(a, [.31, .2, .93])); y = np.cross(a, x); rr = 0 if i in (0, len(pts) - 1) else r
        P.append(c + a * (0 if rr else r * .3 * (1 if i == 0 else -1)) + rr * (np.cos(th)[:, None] * x + np.sin(th)[:, None] * y))
    p, n, f = grid(np.array(P)); return p, n, f

pud = pudding()
cubes = [chunk(.095, -.37, (.36, .285, .30), 24, TOP - .030, (-.07, .05), 3), chunk(-.185, .135, (.245, .285, .27), 12, TOP - .014, (.05, .07), 7), chunk(.180, .185, (.30, .250, .325), 36, TOP - .014, (.03, -.05), 12)]
mc, mn, mr = mango_texture(); mango = G.material("Mango_Flesh", 1.0, mc, mn, spec=.65, coat=(.25, .16), glow=.09, rough_map=mr)
for i, q in enumerate(cubes): G.add(f"Mango_Cube_{i+1}", *q[:3], mango, q[3], (.74, .19, .0), power=1.6)
scene = trimesh.util.concatenate([pud] + [trimesh.Trimesh(c[0], c[2], process=False) for c in cubes])
from trimesh.ray.ray_pyembree import RayMeshIntersector
rays = {"all": RayMeshIntersector(scene), "pud": RayMeshIntersector(pud)}; meshes = {"all": scene, "pud": pud}
EL = np.radians(32); FWD = np.array([0, -np.sin(EL), -np.cos(EL)]); UP = np.array([0, np.cos(EL), -np.sin(EL)])
def at(px, py, on="pud"):
    """Reference-photo pixel (first view) -> point and normal on the model."""
    o = np.array([(px - 313) / 270, TOP, 0]) + UP * (190 - py) / 270 - FWD * 4
    loc, _, tri = rays[on].intersects_location(o[None], FWD[None], multiple_hits=False)
    if not len(tri): return at(px + 4 * np.sign(313 - px), py, on)                   # off the silhouette: step inwards
    return loc[0], meshes[on].face_normals[tri[0]]

# petals
S = 768; v, u = np.meshgrid((np.arange(S) + .5) / S, (np.arange(S) + .5) / S, indexing="ij"); t = 1 - v; s = 2 * u - 1
vein = nz((S, S), (90, 3.0)) * .6 + nz((S, S), (60, 8)) * .4; pn = nz((S, S), (60, 60))
heart = t + .16 * s * s - .13 * s + .035 * vein + .03 * pn                       # pale heart, stronger on one side
c = mix([255, 168, 204], [246, 44, 134], smooth(.16, .46, heart)); c = mix(c, [226, 0, 88], smooth(.40, .86, heart)); c = mix(c, [255, 226, 176], smooth(.21, .02, heart))
c = c * (1 + .014 * vein)[..., None]; c = mix(c, [255, 120, 176], .45 * smooth(.95, 1, np.abs(s)) + .30 * smooth(.985, 1, t))
pmat = G.material("Rose_Petal", .48, to8(c), normal_map(.00035 * vein, .8 / S, 1 / S), double=True, spec=.5, glow=.05)
def rose(t): t = np.clip(t, 0, 1); return .40 * t ** .50 * np.sqrt(np.clip(1 - t ** 4.2, 0, 1)) * 1.12 + .004
def petal(name, px, py, L, d, on="pud", cup=.55, lift=.018, n=None, curl=.10, seed=0, drape=True):
    o, nn = at(px, py, on); n = unit(nn if n is None else n); a = frame(n, d)[1]; k = np.random.default_rng(seed).uniform(0, 6)
    # curl follows the pudding along the petal, rims lift off slightly
    bend = lambda s, t: cup * (s * rose(t)) ** 2 - curl * (2 * t - 1) ** 2 + .018 * np.sin(5 * t + k) * s + .012 * np.cos(7 * s + k) * t ** 3
    p = list(sheet(o + n * lift - a * L * .5, n, d, L, rose, bend, R=40, C=25)); q = p[0]
    tt, ss = 1 - p[3][:, 1], 2 * p[3][:, 0] - 1; q = q - a * (L * (.085 * np.exp(-((ss - .42) / .10) ** 2) + .02 * np.sin(6 * ss + k)) * tt ** 7)[:, None]   # nick in the tip
    loc, ri, _ = rays["pud"].intersects_location(q + n * .4, np.tile(-n, (len(q), 1)), multiple_hits=False)   # drape over the pudding
    h = np.full(len(q), -9.); h[ri] = .4 - np.linalg.norm(loc - (q + n * .4)[ri], axis=1); gap = -h
    up = np.where((gap < .05) & drape, .012 + .038 * np.exp(np.clip((gap - .012) / .038, -9, 1) - 1) - gap, 0); q = q + n * np.maximum(up, 0)[:, None]
    gr = grid(q.reshape(40, 25, 3), False); bad = np.linalg.norm(gr[1], axis=1) < .5; p[0], p[1] = q, np.where(bad[:, None], n, gr[1]); G.add(name, *p[:3], pmat, p[3], (.50, .02, .14), cull=False)
petal("Petal_1", 296, 256, .330, (1, -.25, .15), n=(-.03, .80, .60), lift=.034, seed=1)
petal("Petal_2", 447, 189, .285, (1, .15, -.30), n=(.25, .85, .40), lift=.040, seed=2)
petal("Petal_3", 444, 239, .285, (1, -.35, .05), n=(.30, .80, .52), lift=.040, seed=3)
petal("Petal_4", 520, 420, .330, (.70, -.50, .0), n=(.45, .42, .79), curl=.10, lift=.095, cup=.35, seed=4, drape=False)
o4 = np.array([-.150, TOP + .215, -.115]); k4 = sheet(o4, (-.35, .70, .62), (.55, .50, .02), .235, rose, lambda s, t: .5 * (s * rose(t)) ** 2 + .05 * t)
G.add("Petal_5", *k4[:3], pmat, k4[3], (.50, .02, .14), cull=False)

# mint
NV = 6.0
def leafw(t):
    t = np.clip(t, 0, 1); q = (t * NV) % 1; tooth = np.where(q < .78, (q / .78) ** .8, (1 - q) / .22)     # forward-pointing teeth
    return .345 * np.sin(np.pi * t ** .82) ** .80 * (1 + .15 * (tooth - .6) * smooth(.05, .18, t) * (1 - .5 * smooth(.85, 1, t))) + .004
q = (t - .40 * np.abs(s) ** 1.15 * (1 - .45 * t)) * NV + .25; lat = np.abs(q - np.round(q)) / NV; lat2 = np.abs((q + 1.7 * np.sin(9 * np.abs(s) + 2 * np.round(q)) * .12) * 3 % 1 - .5) / (3 * NV)
web = nz((S, S), 9); fine = nz((S, S), 2.5); mids = np.exp(-(s / (.045 * (1.3 - t))) ** 2)
ve = np.maximum(np.exp(-(lat / .0075) ** 2) * (1 - .55 * np.abs(s)), mids); v2 = np.exp(-(lat2 / .004) ** 2) * (1 - ve)
puff = smooth(0, .055, lat) * smooth(.01, .22, np.abs(s))
c = mix([64, 120, 6], [138, 190, 28], np.clip(.18 + .52 * puff + .10 * web + .04 * fine, 0, 1)); c = mix(c, [172, 208, 74], np.clip(.62 * ve + .14 * v2, 0, 1)); c = mix(c, [150, 196, 40], .5 * smooth(.93, 1, np.abs(s)))
lmat = G.material("Mint_Leaf", .36, to8(c), normal_map(.014 * puff - .007 * ve - .0012 * v2 + .0016 * web + .0002 * fine, .6 / S, 1 / S), double=True, spec=.6, glow=.07)
def leaf(o, n, d, L, arch=.22, fold=.5):
    b = lambda s, t: fold * .5 * np.abs(s * leafw(t)) - arch * t ** 2 + .012 * np.cos(2 * np.pi * ((t - .40 * np.abs(s) ** 1.15 * (1 - .45 * t)) * NV + .75)) * smooth(.05, .4, np.abs(s)) + .02 * np.sin(5 * t + 3 * s)
    return sheet(np.asarray(o, float), n, d, L, leafw, b, R=127, C=21)
base = np.array([-.315, TOP - .01, -.13]); top1 = base + [-.01, .13, -.03]; rb = np.array([.29, TOP + .02, -.10])
sprig = [leaf(top1, (-.05, .50, .85), (.42, 1, -.35), .37), leaf(top1 - [0, .015, 0], (.10, .62, .75), (-.62, .85, -.35), .29), leaf(top1 - [0, .035, -.01], (-.1, .85, .50), (-1, .18, .25), .30),
         leaf(top1 + [0, -.005, .02], (.1, .3, .95), (-.12, 1, .15), .15, arch=-.1), leaf(top1 + [0, -.01, .02], (-.5, .3, .8), (.5, .6, .25), .11), leaf(top1 - [0, .02, .02], (0, .75, -.66), (-.35, .5, -.8), .24)]
sprig2 = [leaf(rb + [.02, .05, 0], (-.10, .62, .75), (.90, .50, -.35), .35), leaf(rb + [0, .03, -.03], (.1, .9, -.45), (.45, .25, -.9), .26)]
o, _ = at(214, 224); tiny = [leaf(o + [.01, .012, -.03], (.10, .80, .60), (-1, -.05, .05), .25, arch=-.75)]
for nme, m in (("Mint_Left", sprig), ("Mint_Right", sprig2), ("Mint_Small", tiny)):
    m = merge(m); G.add(nme, *m[:3], lmat, m[3], (.20, .34, .02), cull=False)
st = merge([tube([base + [.01, -.03, 0], base + [0, .05, 0], base + [-.005, .10, -.02], top1 + [.0, .005, 0], top1 + [0, .012, 0]], .010),
            tube([rb - [.03, .06, 0], rb, rb + [.012, .035, 0], rb + [.03, .056, 0], rb + [.035, .06, 0]], .009)])
G.add("Mint_Stems", *st, G.material("Mint_Stem", .55, factor=(.16, .34, .05)), None, (.2, .3, .1))

# white blossoms
ln = nz((S, S), (80, 9))
c = mix([246, 243, 232], [252, 250, 244], np.clip(.5 + .3 * ln, 0, 1)); c = mix(c, [206, 212, 150], .85 * smooth(.26, .04, t + .03 * ln)); c = mix(c, [232, 224, 200], .5 * np.exp(-(s / .07) ** 2) * smooth(.9, .3, t))
fmat = G.material("White_Blossom", .5, to8(c), normal_map(.0022 * ln - .004 * np.exp(-(s / .08) ** 2), .5 / S, 1 / S), double=True, spec=.6, glow=.05); cmat = G.material("Blossom_Centre", .6, factor=(.50, .52, .10)); amat = G.material("Blossom_Anthers", .7, factor=(.16, .15, .09))
ico = trimesh.creation.icosphere(subdivisions=2)
def ball(c, r, sc=(1, 1, 1), M=np.eye(3)): return (ico.vertices * r * sc) @ M + c, unit_rows(ico.vertices / sc) @ M, ico.faces
def unit_rows(a): return a / np.linalg.norm(a, axis=1, keepdims=True)
def flower(name, o, n, L, seed):
    g = np.random.default_rng(seed); M = frame(n, (g.normal(), g.normal(), g.normal())); w = lambda t: .335 * np.sin(np.pi * np.clip(t, 0, 1) ** .86) ** .86 * (1 - .18 * np.clip(t, 0, 1) ** 3) + .003; ms, ce, an = [], [], []
    for i in range(5):
        a = 2 * np.pi * i / 5 + g.normal(0, .07); d = np.cos(a) * M[0] + np.sin(a) * M[1]; lift = g.uniform(.18, .34); dd = unit(d + M[2] * lift)
        ms.append(sheet(o + d * .006 + M[2] * .002 * (i % 2), unit(M[2] - d * lift), dd, L * g.uniform(.92, 1.06), w, lambda s, t: 1.5 * (s * w(t)) ** 2 - .30 * t ** 2.4 + .02 * np.sin(4 * t + 2 * s + i), R=26, C=13))
    m = merge(ms); G.add(name, *m[:3], fmat, m[3], (.62, .58, .42), cull=False, power=1.2)
    ce.append(ball(o + M[2] * .008, .017, (1, 1, .8), M))
    for i in range(11):
        a = 2 * np.pi * i / 11 + g.normal(0, .15); d = np.cos(a) * M[0] + np.sin(a) * M[1]; e = o + d * g.uniform(.014, .036) + M[2] * g.uniform(.036, .048)
        ce.append(tube([o + d * .008, o + d * .014 + M[2] * .018, (o + d * .012 + M[2] * .02 + e) / 2, e, e + M[2] * .001], .0022, 6)); an.append(ball(e, .0040, (1, 1.7, 1), M))
    G.add(name + "_Centre", *merge(ce), cmat, None, (.35, .4, .1)); G.add(name + "_Anthers", *merge(an), amat, None, (.4, .4, .3))
o, _ = at(300, 152, "all"); flower("Blossom_1", np.array([-.035, TOP + .245, .315]), (-.05, .55, .85), .140, 1)
o, n = at(221, 226); flower("Blossom_2", o + [-.055, .055, .035], (-.12, .55, .85), .122, 5)
G.save(sys.argv[1], SCALE, rng, rays=112, soften=10)
