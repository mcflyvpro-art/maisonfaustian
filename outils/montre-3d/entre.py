"""images intermediaires par flot optique : 50 -> 99. python3 entre.py p|l"""
import sys, glob, cv2, numpy as np
from tone import tone
from export2 import rgba, D, S
m=sys.argv[1]; EC=m=='e'; HD=len(sys.argv)>2; ps=sorted(glob.glob('out/c/eclate_*.png' if EC else f'out/film/{m}{"h" if HD else ""}_*.png')); N=len(ps)
def lire(p):
    o,al=tone(p,*((.045,.82,1.1,.4) if EC else S)); al=np.ones(o.shape,np.float32) if al is None else al
    return o.astype(np.float32),al.astype(np.float32)
def pre(a): return np.dstack([a[0]*a[1],a[1]*255]).astype(np.float32)
def gris(a): return np.clip(a[0]*a[1]+(1-a[1])*110,0,255).astype(np.uint8)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); dis.setPatchSize(12); dis.setPatchStride(4); dis.setVariationalRefinementIterations(8)
def sauver(pr,i):
    if EC:
        from PIL import Image; o=np.clip(pr[...,0],0,255).astype(np.uint8); o[(o>=237)&(o<=241)]=239; Image.fromarray(o).convert('RGB').save(f'{D}film/e-{i:02d}.webp',quality=80,method=5); return
    al=np.clip(pr[...,1]/255,0,1); o=np.where(al>.003,pr[...,0]/np.maximum(al,.003),0); rgba(np.clip(o,0,255).astype(np.uint8),al,f'{D}film/{m}-{i:02d}.webp',62 if HD else 70)
prev=lire(ps[0]); sauver(pre(prev),0); h,w=prev[1].shape; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
for i in range(1,N):
    cur=lire(ps[i]); a,b=gris(prev),gris(cur); f=dis.calc(a,b,None); g=dis.calc(b,a,None)
    f=cv2.GaussianBlur(f,(0,0),3); g=cv2.GaussianBlur(g,(0,0),3)
    wa=cv2.remap(pre(prev),X-f[...,0]*.5,Y-f[...,1]*.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); wb=cv2.remap(pre(cur),X-g[...,0]*.5,Y-g[...,1]*.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    sauver((wa+wb)/2,2*i-1); sauver(pre(cur),2*i); prev=cur
print(2*N-1)
