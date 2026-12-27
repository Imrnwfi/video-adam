"""Builds red_velvet_cupcake.glb procedurally. Needs glbkit.py alongside (numpy, scipy, pillow, trimesh, embreex).
Usage: python build_red_velvet_cupcake.py out.glb   Units: metres, Y up, base on y=0."""
import sys
import numpy as np, trimesh
from scipy.interpolate import PchipInterpolator as PI
from scipy.spatial import cKDTree
from glbkit import Glb, noise, smooth, mix, to8, normal_map, grid

rng = np.random.default_rng(4); nz = lambda *a: noise(rng, *a)
SCALE, H, NP = 0.035, 1.15, 36                       # rim radius 1 -> 3.5 cm, liner height, pleats
G = Glb("RedVelvetCupcake", "build_red_velvet_cupcake.py")

# ---------- pleated paper liner ----------
def wall(y): return .745 + .235 * (y / H) + .02 * smooth(.8, 1, y / H)
def liner():
    C = NP * 14 + 1; th = np.linspace(0, 2 * np.pi, C); w = th * NP
    z = np.arcsin(.95 * np.cos(w)) / np.arcsin(.95)                           # +1 on outer folds
    g = np.random.default_rng(1); pj = np.interp(th / (2 * np.pi) * NP, np.arange(NP + 1), np.r_[(j := g.normal(0, 1, NP)), j[0]])
    amp = lambda y: .007 + .012 * smooth(0, .25, y / H) + .030 * smooth(.35, 1, y / H)
    P, vv = [], []
    for r in (0, .35, .66): P.append(np.stack([r * np.cos(th), np.full(C, .012), -r * np.sin(th)], -1)); vv.append(.995)
    out = np.r_[0, .006, .02, .05, np.linspace(.09, H, 34)]
    for inner, ys in ((0, out), (1, out[:12:-1])):
        for y in ys:
            r = wall(y) - .035 * (1 - smooth(-.03, .05, y)) - .010 * inner + amp(y) * z * (1 + .13 * pj)
            yy = y + smooth(.7, 1, y / H) * .012 * pj - .004 * inner * (y == H)
            P.append(np.stack([r * np.cos(th), np.broadcast_to(yy, C), -r * np.sin(th)], -1)); vv.append(1 - y / H)
    P = np.array(P)[::-1]; P[:, -1] = P[:, 0]; P[-1] = [0, .012, 0]; p, n, f = grid(P)
    uv = np.stack([np.tile(th / (2 * np.pi) * 4, len(P)), np.repeat(np.array(vv[::-1]) * .998 + .001, C)], 1)
    W, Hh = 2048, 1024; v = (np.arange(Hh) + .5) / Hh; q = (np.arange(W) + .5) / W * 9
    ridge = np.cos(2 * np.pi * q) * .5 + .5; d = 1 - 2 * np.abs((q + .5) % 1 - .5)   # d: 1 on fold, 0 in groove
    Y = np.broadcast_to(1 - v[:, None], (Hh, W)); jit = rng.normal(0, .022, 9)[np.floor(q + .5).astype(int) % 9]
    edge = .845 - (.20 + jit) * np.clip(d, 0, 1) ** 1.5 + .006 * nz((Hh, W), (10, 5)) + .003 * nz((Hh, W), 2)
    white = smooth(-.006, .014, Y - edge)
    m, s, big = nz((Hh, W), (9, 6)), nz((Hh, W), 1.6), nz((Hh, W), (60, 50))
    red = mix([104, 5, 16], [200, 26, 34], np.clip(.02 + .85 * ridge + .09 * big + .05 * m, 0, 1))
    red = mix(red, [112, 8, 20], .35 * smooth(.22, 0, Y)); red = mix(red, [226, 84, 80], .30 * smooth(1.6, 3, s))
    red = mix(red, [214, 70, 78], .5 * smooth(-.07, 0, Y - edge))              # paper dries out near the edge
    wh = mix([224, 206, 214], [250, 243, 245], np.clip(.25 + .7 * ridge + .05 * m, 0, 1))
    G.add("Paper_Liner", p, n, f, G.material("Paper_Liner", .55, to8(mix(red, wh, white)), normal_map(.0004 * m + .00012 * s, 1.5 / W, H / Hh)), uv, (.36, .10, .13), cull=False)

# ---------- cake top ----------
def cake():
    S = 1024                                                 # texture: one tile per model unit
    g = (np.stack(np.meshgrid(np.arange(36), np.arange(36)), -1).reshape(-1, 2) + rng.uniform(0, 1, (1296, 2))) / 36
    X = np.stack(np.meshgrid((np.arange(S) + .5) / S, (np.arange(S) + .5) / S), -1) + np.stack([nz((S, S), 7), nz((S, S), 7)], -1) * .005
    d, i = cKDTree(g, boxsize=1).query((X % 1).reshape(-1, 2), k=2, workers=-1)
    lump = smooth(0, .014, d[:, 1] - d[:, 0]).reshape(S, S); tone = rng.random(1296)[i[:, 0]].reshape(S, S); fine = nz((S, S), 3); mid = nz((S, S), 14)
    h = .009 * lump * (.4 + .6 * tone) + .0022 * fine + .003 * mid
    col = mix([92, 2, 14], [172, 14, 32], np.clip(.18 + .55 * lump * (.45 + .55 * tone) + .10 * fine + .10 * mid, 0, 1))
    col = mix(col, [206, 34, 44], .5 * smooth(1.5, 2.6, nz((S, S), 4)))
    R, C = 110, 300; t = np.linspace(0, 1, R); th = np.linspace(0, 2 * np.pi, C); T, _ = np.meshgrid(th, t)
    pr = PI([0, .45, .72, .88, 1], [0, .62, .86, .905, .885])(t); py = PI([0, .45, .72, .88, 1], [.17, .105, .015, -.07, -.26])(t) + H
    x, z = pr[:, None] * np.cos(T), -pr[:, None] * np.sin(T)
    arc = np.r_[0, np.cumsum(np.hypot(np.diff(pr), np.diff(py)))][:, None]       # unroll the shoulder so the crumb never stretches
    ux, uz = arc * np.cos(T), -arc * np.sin(T); hs = h[(uz % 1 * S).astype(int) % S, (ux % 1 * S).astype(int) % S]; hs = hs - h.mean()
    lum = sum(np.cos(a * x + b * z + c) for a, b, c in zip(rng.normal(0, 9, 8), rng.normal(0, 9, 8), rng.uniform(0, 6, 8))) * .0045
    dis = (hs * 1.3 + lum) * smooth(0, .03, t)[:, None] * (1 - .6 * smooth(.88, 1, t))[:, None]
    sl = smooth(.6, .95, t)[:, None]
    P = np.stack([x + dis * sl * np.cos(T), py[:, None] + dis * (1 - .5 * sl), z - dis * sl * np.sin(T)], -1); P[:, -1] = P[:, 0]; P[0] = P[0].mean(0)
    p, n, f = grid(P); G.add("Cake", p, n, f, G.material("Red_Velvet_Cake", .62, to8(col), normal_map(h * .8, 1 / S, 1 / S), coat=(.18, .3)), np.stack([ux.ravel(), uz.ravel()], 1), (.28, .05, .08))

# ---------- frosting ----------
def frosting():
    M, R = 4, 230; C = M * 46 + 1; t = np.linspace(0, 1, R)[:, None]; u = np.linspace(0, 2 * np.pi, C)[None]
    kt = [0, .06, .14, .28, .45, .62, .77, .88, .95, 1]
    r0 = PI(kt, [0, .055, .15, .32, .49, .625, .69, .69, .62, .45])(t); y0 = PI(kt, [1.36, 1.25, 1.12, .93, .70, .46, .26, .13, .065, .03])(t)
    tw = 2 * np.pi * 2.05 * (.25 * t + .75 * t ** 1.05)                         # turns from tip to base; columns follow the ridges
    th = u + tw + .10 * np.sin(5 * t + 1); p = (u / (2 * np.pi) * M) % 1; cell = np.floor(u / (2 * np.pi) * M).astype(int) % M
    sk = p ** 1.22; lobe = np.clip(np.sin(np.pi * sk), 0, 1) ** .62               # rounded ribbon, tight groove
    ribs = .10 * np.cos(2 * np.pi * 4 * sk) * np.sin(np.pi * p) ** .5            # fine star-tip lines on each ribbon
    size = np.array([1.12, .88, 1.05, .95])[cell]
    amp = .125 * smooth(.02, .42, t) * (1 - .25 * smooth(.85, 1, t)) * size
    d = amp * (lobe + ribs * .55 - .35) + .008 * np.sin(3 * th + 9 * t) * smooth(.1, .4, t)
    slope = np.arctan2(-np.gradient(y0[:, 0]), np.gradient(r0[:, 0]))[:, None]; ny = np.clip(np.cos(slope), -.15, .7); nr = np.sqrt(1 - ny ** 2)
    r = np.maximum(r0 + d * nr, 0); y = H + y0 + d * ny * .8 - .05 * amp * np.sin(2 * np.pi * p)
    y = np.maximum(y, H + .02 + 0 * y); lx = .05 * smooth(.16, 0, t) ** 2
    P = np.stack([r * np.cos(th) + lx + .012, y, -r * np.sin(th) + .3 * lx], -1); P[:, -1] = P[:, 0]; P[0] = P[0].mean(0)
    pp, n, f = grid(P); S = 512; m, q = nz((S, S), 20), nz((S, S), 2.5)
    col = to8(np.array([252, 240, 222]) * (1 + .010 * m + .005 * q)[..., None])
    uv = np.stack([np.broadcast_to(u / (2 * np.pi) * 6, r.shape).ravel(), np.broadcast_to(t * 3, r.shape).ravel()], 1)
    G.add("Frosting", pp, n, f, G.material("Cream_Cheese_Frosting", .48, col, normal_map(.0012 * m + .00025 * q, .7 / S, .6 / S)), uv, (.66, .47, .30))
    return pp, n, f

# ---------- red crumbs ----------
def crumbs(p, n, f):
    g = np.random.default_rng(12); tri = p[f]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1)
    c = tri.mean(1); nn = n[f].mean(1); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
    tree = cKDTree(c); out = np.hypot(c[:, 0], c[:, 2])
    ok = (nn[:, 1] > -.25) & (c[:, 1] > H + .10); w = area * ok
    # keep to exposed ribbon crowns: neighbourhood centre must lie behind the surface
    sub = g.choice(len(c), 6000, p=w / w.sum()); nb = np.array([c[k].mean(0) for k in tree.query_ball_point(c[sub], .06)])
    sub = sub[((c[sub] - nb) * nn[sub]).sum(1) > .002]; pts = []; picks = []
    for s in sub:                                                            # spaced cluster centres
        if len(picks) >= 78: break
        if all(np.linalg.norm(c[s] - c[k]) > .135 for k in picks): picks.append(s)
    ico = [trimesh.creation.icosphere(subdivisions=1), trimesh.creation.icosahedron()]; V, N, F, o = [], [], [], 0
    def grain(ctr, rad, lo):
        nonlocal o
        v = ico[lo].vertices; q = np.linalg.qr(g.standard_normal((3, 3)))[0]; q *= np.sign(np.linalg.det(q))
        a = v * (1 + g.uniform(-.3, .3, (len(v), 1))) * g.uniform(.8, 1.2, 3); a = a @ q.T
        V.append(ctr + a * rad); N.append(v @ q.T); F.append(ico[lo].faces + o); o += len(v)
    for i, s in enumerate(picks):
        k = int(np.clip(g.lognormal(3.0, .8), 4, 90)); R = .0135 * k ** .44; e = np.cross(nn[s], [.3, .2, 1]); e /= np.linalg.norm(e); b = np.cross(nn[s], e)
        for _ in range(k):
            a, q = g.uniform(0, 2 * np.pi), R * np.sqrt(g.random()); x = c[s] + e * q * np.cos(a) * 1.25 + b * q * np.sin(a)
            j = tree.query(x)[1]; lift = g.uniform(0, .85) * R * (1 - (q / R) ** 2) * .8
            grain(c[j] + nn[j] * (.006 + lift), g.uniform(.0075, .0165), 1)
    for s in g.choice(sub, 230): grain(c[s] + nn[s] * .003, g.uniform(.006, .013), 1)
    G.add("Crumbs", np.concatenate(V), np.concatenate(N), np.concatenate(F), G.material("Red_Crumbs", .7, factor=(.72, .012, .014)), None, (.42, .10, .10))

liner(); cake(); crumbs(*frosting()); G.save(sys.argv[1], SCALE, rng, rays=64)
