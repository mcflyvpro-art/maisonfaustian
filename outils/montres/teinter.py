"""les anciennes images en noir et blanc prennent une pointe de chaleur : clairs chauds, ombres un peu brunes. Elles gardent leur dessin."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,os
from PIL import Image
I=LAB+'../public/images/'; D=I+'3/'
def chaud(a,k=1.):
    x=a.astype(np.float32)/255; l=x[...,:3].mean(-1,keepdims=True); m=np.sin(np.pi*np.clip(l,0,1)); t=np.concatenate([.022*m+.004*l,-.004*m,-.024*m-.012*l],-1)*k; o=np.clip(l+t,0,1); return np.concatenate([o,x[...,3:]],-1)
def papier(a):
    x=a.astype(np.float32); l=x[...,:3].mean(-1,keepdims=True); return np.clip(l*np.array([241/239,1.,236/239]),0,255)/255
def un(src,dst,f,q=86):
    a=Image.open(I+src); a=np.asarray(a if a.mode in('RGB','RGBA') else a.convert('RGB')); o=(f(a)*255+.5).astype(np.uint8); os.makedirs(os.path.dirname(D+dst),exist_ok=True); Image.fromarray(o).save(D+dst,quality=q,method=5)
for n in ('bobine-instant','bobine-instant-tel','ecran','ecrin-ouvert','instant-debout','instant-fenetre','instant-fenetre-tel','noir-ecran','noir-ecran-tel','pellicule','pellicule-roulee','affiche/instant','affiche/noir','affiche/seance'): un(n+'.webp',n+'.webp',chaud)
for f in os.listdir(I+'dessin'): un('dessin/'+f,'dessin/'+f,papier)
print('ok')
