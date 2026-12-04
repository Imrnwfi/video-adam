"""Cut regions out of a character sheet with a flat light background (e.g. cream paper), making the background
transparent — including paper-coloured pockets enclosed by hair strands, arms, etc.
Usage: python3 -I cutout_sheet.py <sheet.png> <out_dir> name:x0,y0,x1,y1 [name:...] [protect:x0,y0,x1,y1 ...]
  protect boxes (sheet coords) keep paper-coloured details that belong to the drawing: teeth, eye whites, drool.
Background colour = median of the 4 sheet corners.
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

TOL = 26        # outer background flood tolerance
POCKET = 14     # enclosed pockets must match paper colour this closely
HALO = 48       # 1px fringe around removed areas is dropped if this close to paper

im = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(im).astype(int)
corners = np.array([a[2, 2], a[2, -3], a[-3, 2], a[-3, -3]])
bg = np.median(corners, axis=0)
dist_all = np.sqrt(((a - bg) ** 2).sum(axis=2))

crops, protect = [], np.zeros(a.shape[:2], bool)
for spec in sys.argv[3:]:
    name, box = spec.split(':')
    x0, y0, x1, y1 = map(int, box.split(','))
    if name == 'protect':
        protect[y0:y1, x0:x1] = True
    else:
        crops.append((name, x0, y0, x1, y1))

os.makedirs(sys.argv[2], exist_ok=True)
for name, x0, y0, x1, y1 in crops:
    c = a[y0:y1, x0:x1]
    d = dist_all[y0:y1, x0:x1]
    prot = protect[y0:y1, x0:x1]
    # 1) background connected to the crop border
    lab, _ = ndimage.label(d < TOL)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    m = np.isin(lab, list(border))
    # 2) enclosed paper-coloured pockets (anywhere), unless protected
    m |= (d < POCKET) & ~prot
    # 2b) light, unsaturated specks (sketchy paper-grey scribbles around hair) unless protected
    sat = c.max(axis=2) - c.min(axis=2)
    m |= (d < 70) & (sat < 28) & ~prot
    # 3) drop the light anti-aliased fringe next to removed areas
    grow = ndimage.binary_dilation(m, iterations=1)
    m |= grow & (d < HALO) & ~prot
    alpha = Image.fromarray(((~m) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.7))
    out = Image.fromarray(c.astype('uint8')).convert('RGBA')
    out.putalpha(alpha)
    out = out.crop(out.getbbox())
    out.save(os.path.join(sys.argv[2], name + '.png'))
    print(name, out.size)
