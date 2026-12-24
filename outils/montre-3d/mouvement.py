"""images finales des films. python3 mouvement.py e (vue eclatee + carte de mouvement) | p | l (ouverture)"""
import sys, glob, cv2, numpy as np
from PIL import Image
from tone import tone
from export2 import rgba, D, S
FORCE, COL, LIG, R = .04, 10, 5, 4          # voir components/Eclate.tsx
def eclate():
    ims=[]
    for k in range(51):
        o,_=tone(f'out/c/eclatn_{k:02d}.png',.045,.82,1.1,.4); o=np.clip(o,0,255).astype(np.uint8); o[(o>=237)&(o<=241)]=239; ims.append(o); Image.fromarray(o).convert('RGB').save(f'{D}film/e-{k:02d}.webp',quality=80,method=5)
    h,w=ims[0].shape; Y,X=np.mgrid[0:h,0:w].astype(np.float32)
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); dis.setPatchSize(12); dis.setPatchStride(4); dis.setVariationalRefinementIterations(8)
    A=np.zeros((LIG*(h//R),COL*(w//R)),np.uint8)
    for k in range(50):
        f,g=dis.calc(ims[k],ims[k+1],None),dis.calc(ims[k+1],ims[k],None); F=(f-g)/2
        for _ in range(4): F=(cv2.remap(f,X-F[...,0]*.5,Y-F[...,1]*.5,1,borderMode=1)-cv2.remap(g,X+F[...,0]*.5,Y+F[...,1]*.5,1,borderMode=1))/2
        v=cv2.resize(cv2.medianBlur(F[...,1].astype(np.float32),5),(w//R,h//R),interpolation=cv2.INTER_AREA)
        y,x=(k//COL)*(h//R),(k%COL)*(w//R); A[y:y+h//R,x:x+w//R]=np.clip(np.round(128+v/h/FORCE*255),1,255)
        print(k,round(float(np.abs(v).max()),1),end=' ',flush=True)
    Image.fromarray(A).convert('RGB').save(f'{D}film/e-mouvement.webp',lossless=True,quality=100,method=6); print(A.shape)
def film(m,q):
    for p in sorted(glob.glob(f'out/film/{m}n_*.png')):
        o,al=tone(p,*S); rgba(o,al,f"{D}film/{m}-{p[-6:-4]}.webp",q)
if __name__=='__main__': eclate() if sys.argv[1]=='e' else film(sys.argv[1],int(sys.argv[2]))
