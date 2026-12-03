import sys
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
im=Image.open(sys.argv[1]).convert('RGB'); a=np.asarray(im).astype(int)
h,w,_=a.shape
near=(a.min(axis=2)>232)&((a.max(axis=2)-a.min(axis=2))<18)
bg=np.zeros((h,w),bool); q=deque()
for x in range(w):
    for y in (0,h-1):
        if near[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
for y in range(h):
    for x in (0,w-1):
        if near[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
while q:
    y,x=q.popleft()
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        ny,nx=y+dy,x+dx
        if 0<=ny<h and 0<=nx<w and near[ny,nx] and not bg[ny,nx]: bg[ny,nx]=True; q.append((ny,nx))
alpha=Image.fromarray(((~bg)*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
out=im.convert('RGBA'); out.putalpha(alpha)
out=out.crop(out.getbbox())
out.save(sys.argv[2]); print(out.size)
