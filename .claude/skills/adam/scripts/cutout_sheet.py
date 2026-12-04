"""Cut regions out of a character sheet with a flat light background (e.g. cream), making the background transparent.
Usage: python3 -I cutout_sheet.py <sheet.png> <out_dir> name:x0,y0,x1,y1 [name:...]
Background colour = median of the 4 corners; pixels within TOL of it that connect to the crop edge become transparent.
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from collections import deque

TOL = 26
im = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(im).astype(int)
corners = np.array([a[2, 2], a[2, -3], a[-3, 2], a[-3, -3]])
bg = np.median(corners, axis=0)
os.makedirs(sys.argv[2], exist_ok=True)
for spec in sys.argv[3:]:
    name, box = spec.split(':')
    x0, y0, x1, y1 = map(int, box.split(','))
    c = a[y0:y1, x0:x1]
    h, w, _ = c.shape
    dist = np.sqrt(((c - bg) ** 2).sum(axis=2))
    near = dist < TOL
    exact = dist < 10  # pockets must match the paper colour closely (keeps eye whites / teeth)
    m = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not m[y, x]: m[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not m[y, x]: m[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and near[ny, nx] and not m[ny, nx]:
                m[ny, nx] = True; q.append((ny, nx))
    # small background-coloured pockets enclosed by hair strands (top 12% of the crop only — eyes/teeth can be paper-coloured too) -> transparent too
    seen = m.copy()
    for sy in range(int(h * 0.12)):
        for sx in range(w):
            if exact[sy, sx] and not seen[sy, sx]:
                comp = [(sy, sx)]; seen[sy, sx] = True; k = 0
                while k < len(comp):
                    y, x = comp[k]; k += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and exact[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; comp.append((ny, nx))
                if len(comp) < 2500:
                    for y, x in comp: m[y, x] = True
    alpha = Image.fromarray(((~m) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.fromarray(c.astype('uint8')).convert('RGBA')
    out.putalpha(alpha)
    out = out.crop(out.getbbox())
    out.save(os.path.join(sys.argv[2], name + '.png'))
    print(name, out.size)
