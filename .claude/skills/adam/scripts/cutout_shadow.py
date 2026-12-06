import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert('RGB'); a=np.asarray(im).astype(int)
br=a.mean(axis=2); sat=a.max(axis=2)-a.min(axis=2)
SAT=int(sys.argv[3]); BR=int(sys.argv[4])
cand=(sat<SAT)&(br>BR)
lab,n=nd.label(cand)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(edge))
# halo: 1px dilation into light low-sat pixels
ring=nd.binary_dilation(bg,iterations=2)&~bg&(sat<SAT+8)&(br>BR-20)
bg|=ring
m=~bg
lab2,n2=nd.label(m); s=nd.sum(m,lab2,range(1,n2+1)); m=lab2==(1+int(np.argmax(s)))
m=nd.binary_fill_holes(m)
alpha=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
out=im.convert('RGBA'); out.putalpha(alpha); out=out.crop(out.getbbox()); out.save(sys.argv[2]); print(out.size)
