"""Small helpers for procedural GLB models: noise, grids, normal maps, baked AO, GLB writer."""
import io, json, struct
import numpy as np, trimesh
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector

def noise(rng, shape, sigma, mode="wrap"):
    n = gaussian_filter(rng.standard_normal(shape), sigma, mode=mode); return n / n.std()
def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    return np.asarray(a) * (1 - t[..., None]) + np.asarray(b) * t[..., None]
def to8(c): return np.clip(c, 0, 255).astype(np.uint8)
def normal_map(h, dx, dy):
    """Tileable height map -> normal map. dx, dy: texel size in model units."""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * dx); gy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) / (2 * dy)
    n = np.stack([-gx, -gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return (n * 127.5 + 127.5).round().astype(np.uint8)
def grid(P, wrap=True):
    """Grid mesh (rows x cols x 3), closed in u when wrap; column direction x (towards row 0) points outward."""
    r, c = P.shape[:2]; du = np.gradient(P, axis=1)
    if wrap: du[:, 0] = du[:, -1] = (P[:, 1] - P[:, -2]) / 2
    N = np.cross(du, -np.gradient(P, axis=0)); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-12)
    for a, b in ((0, 1), (r - 1, r - 2)):
        if np.ptp(P[a], axis=0).max() < 1e-7: m = N[b].mean(0); N[a] = m / np.linalg.norm(m)
    i, j = np.meshgrid(np.arange(r - 1), np.arange(c - 1), indexing="ij"); a = (i * c + j).ravel()
    F = np.concatenate([np.stack([a, a + c, a + 1], 1), np.stack([a + 1, a + c, a + c + 1], 1)])
    return P.reshape(-1, 3), N.reshape(-1, 3), F

class Glb:
    def __init__(s, name, generator):
        s.name, s.buf, s.parts = name, bytearray(), []
        s.G = dict(asset=dict(version="2.0", generator=generator), scene=0, bufferViews=[], accessors=[], meshes=[], nodes=[], images=[], textures=[],
                   materials=[], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)])
    def _view(s, b, target=None):
        while len(s.buf) % 4: s.buf.append(0)
        s.G["bufferViews"].append(dict(buffer=0, byteOffset=len(s.buf), byteLength=len(b), **({"target": target} if target else {}))); s.buf.extend(b)
        return len(s.G["bufferViews"]) - 1
    def _acc(s, a, typ, ct, target, **kw):
        s.G["accessors"].append(dict(bufferView=s._view(a.tobytes(), target), componentType=ct, count=a.size if typ == "SCALAR" else len(a), type=typ, **kw))
        return len(s.G["accessors"]) - 1
    def _tex(s, img, name, q=91):
        b = io.BytesIO(); Image.fromarray(img).save(b, "JPEG", quality=q, subsampling=0)
        s.G["images"].append(dict(name=name, mimeType="image/jpeg", bufferView=s._view(b.getvalue()))); s.G["textures"].append(dict(source=len(s.G["images"]) - 1, sampler=0))
        return dict(index=len(s.G["textures"]) - 1)
    def material(s, name, rough, color=None, normal=None, factor=(1, 1, 1), coat=None, double=False, spec=None, glow=0, rough_map=None):
        """spec: dielectric specular strength. glow: self-lit share of the colour map, a cheap stand-in for translucency."""
        p = dict(metallicFactor=0, roughnessFactor=rough, baseColorFactor=[*factor, 1]); m = dict(name=name, pbrMetallicRoughness=p)
        if color is not None: p["baseColorTexture"] = s._tex(color, name + "_color")
        if normal is not None: m["normalTexture"] = s._tex(normal, name + "_normal")
        if rough_map is not None:          # 0..1 array, multiplied by rough
            p["metallicRoughnessTexture"] = s._tex(to8(np.stack([np.full_like(rough_map, 1.), rough_map, np.zeros_like(rough_map)], -1) * 255), name + "_roughness", 88)
        if double: m["doubleSided"] = True
        if glow:
            m["emissiveFactor"] = [glow * f for f in factor]
            if color is not None: m["emissiveTexture"] = p["baseColorTexture"]
        ext = {}
        if coat: ext["KHR_materials_clearcoat"] = dict(clearcoatFactor=coat[0], clearcoatRoughnessFactor=coat[1])
        if spec is not None: ext["KHR_materials_specular"] = dict(specularFactor=spec)
        if ext: m["extensions"] = ext; s.G["extensionsUsed"] = sorted(set(s.G.get("extensionsUsed", [])) | set(ext))
        s.G["materials"].append(m); return len(s.G["materials"]) - 1
    def add(s, name, p, n, f, mat, uv=None, tint=(.3, .3, .3), cull=True, power=1.0): s.parts.append((name, p, n, f, mat, uv, np.array(tint), cull, power))
    def save(s, path, scale, rng, rays=80, eps=.004, soften=0):
        """soften: smoothing passes over the baked occlusion, removes ray noise."""
        V = np.concatenate([p[1] for p in s.parts]); N = np.concatenate([p[2] for p in s.parts]); off = np.cumsum([0] + [len(p[1]) for p in s.parts])
        ray = RayMeshIntersector(trimesh.Trimesh(V, np.concatenate([p[3] + o for p, o in zip(s.parts, off)]), process=False)); AO = np.zeros(len(V))
        for _ in range(rays):
            d = rng.standard_normal(V.shape); d /= np.linalg.norm(d, axis=1, keepdims=True); d += N * 1.0001; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
            AO += ~ray.intersects_any(V + N * eps, d)
        AO /= rays; tris = 0; G = s.G
        for (name, p, n, f, mat, uv, tint, cull, power), o in zip(s.parts, off):
            ao = AO[o:o + len(p)]
            if soften:
                key = np.unique(p.round(6), axis=0, return_inverse=True)[1].ravel(); m = key.max() + 1; e = np.concatenate([key[f[:, [0, 1]]], key[f[:, [1, 2]]], key[f[:, [2, 0]]]]); e = np.r_[e, e[:, ::-1]]
                A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)).tocsr(); deg = np.maximum(np.asarray(A.sum(1)).ravel(), 1); w = np.bincount(key, ao) / np.bincount(key)
                for _ in range(soften): w = .4 * w + .6 * (A @ w) / deg
                ao = w[key]
            if cull: f = f[(ao[f] > 0).any(1)]
            a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; f = f[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-10]
            used, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 3); k = np.clip(ao[used] * 1.1, 0, 1)[:, None] ** power; col = tint * (1 - k) + k; tris += len(f)
            pp = (p[used] * scale).astype("<f4"); big = len(pp) > 65534
            at = dict(POSITION=s._acc(pp, "VEC3", 5126, 34962, min=pp.min(0).tolist(), max=pp.max(0).tolist()), NORMAL=s._acc(n[used].astype("<f4"), "VEC3", 5126, 34962),
                COLOR_0=s._acc(np.c_[(col * 255).round(), np.full(len(col), 255)].astype("u1"), "VEC4", 5121, 34962, normalized=True))
            if uv is not None: at["TEXCOORD_0"] = s._acc(uv[used].astype("<f4"), "VEC2", 5126, 34962)
            G["meshes"].append(dict(name=name, primitives=[dict(material=mat, attributes=at, indices=s._acc(f.astype("<u4" if big else "<u2").ravel(), "SCALAR", 5125 if big else 5123, 34963))]))
            G["nodes"].append(dict(name=name, mesh=len(G["meshes"]) - 1))
        G["nodes"].append(dict(name=s.name, children=list(range(len(G["nodes"]))))); G["scenes"] = [dict(nodes=[len(G["nodes"]) - 1])]
        while len(s.buf) % 4: s.buf.append(0)
        G["buffers"] = [dict(byteLength=len(s.buf))]; j = json.dumps(G, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); size = 28 + len(j) + len(s.buf)
        with open(path, "wb") as fh:
            fh.write(struct.pack("<III", 0x46546C67, 2, size) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(s.buf), 0x004E4942) + s.buf)
        print("triangles", tris, "bytes", size)
