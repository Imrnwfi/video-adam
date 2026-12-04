import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src=np.asarray(Image.open(sys.argv[1]).convert('L')).astype(float)
src=nd.gaussian_filter(src,1.5)
# rebuild mask from cut_white logic, then trim per-column below the darkest bottom line
im=Image.open(sys.argv[1]).convert('RGB'); a=np.asarray(im).astype(int)
g=a.mean(axis=2); e=np.hypot(nd.sobel(g,1),nd.sobel(g,0))
m=(e>18)|(a.min(axis=2)<228); m[1372:]=False
m=nd.binary_closing(m,iterations=6); m=nd.binary_fill_holes(m)
lab,n=nd.label(m); s=nd.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(s))); m=nd.binary_opening(m,iterations=3)
cols=np.where(m.any(0))[0]; x0,x1=cols[0],cols[-1]
ys=[]
for x in range(x0,x1+1):
    seg=src[1300:1372,x]; ys.append(1300+int(np.argmin(seg)))
ys=nd.median_filter(np.array(ys),25)
for i,x in enumerate(range(x0,x1+1)): m[ys[i]+1:,x]=False
alpha=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
out=im.convert('RGBA'); out.putalpha(alpha); out=out.crop(out.getbbox()); out.save(sys.argv[2]); print(out.size, ys[:5], ys[len(ys)//2], ys[-5:])
