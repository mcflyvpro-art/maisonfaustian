"""les images du site : le poignet nu une fois, puis la partie de la photo où se trouve chaque montre"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import numpy as np,glob,os,sys; from PIL import Image; import compose as C
D=LAB+'../public/images/porte/'; os.makedirs(D,exist_ok=True)
np.save('/tmp/vide.npy',np.zeros((1139,1042,4),np.float16)); f=C.poser('/tmp/vide.npy',1600); Image.fromarray(f).convert('RGB').save(D+'poignet.webp',quality=86,method=5)
x,y,w,h=319,327,1042,1139
for p in sorted(glob.glob(LAB+'porte/out/*.npy')):
    n=os.path.basename(p)[:-4]; q=D+n+'.webp'
    if os.path.exists(q) and os.path.getmtime(q)>os.path.getmtime(p) and '-f' not in sys.argv: continue
    o=C.poser(p,1600)[y:y+h,x:x+w]; b=f[y:y+h,x:x+w]; e=np.abs(o.astype(int)-b); m=np.concatenate([e[:20].ravel(),e[-20:].ravel(),e[:,:20].ravel(),e[:,-20:].ravel()]).max()
    Image.fromarray(o).convert('RGB').save(q,quality=88,method=5); print(n,os.path.getsize(q)//1024,'Ko','bord',m)
