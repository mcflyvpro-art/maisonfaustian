"""photos Cycles -> images du site. relance sans risque"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import os,sys,numpy as np,cv2; sys.path.insert(0,LAB+'rendu')
from PIL import Image; from tone import tone
R=LAB+'montres/out/p/'; D=LAB+'../public/images/'; os.makedirs(D+'affiche',exist_ok=True)
N=(.05,.84,1.05,.45); C=(.06,.86,1.05,.45)
T={'instant-fenetre':(.08,.84,1.05,.5),'instant-fenetre-tel':(.08,.84,1.05,.5),'noir-ecran-tel':(.0,.93,.80,.35),'noir-macro':(.0,.72,1.0,.4),'noir-ecran':(.0,.80,1.0,.4),'affiche-noir':(.0,.72,1.0,.4),'bobine':(.0,.80,1.0,.4),'bobine-mobile':(.0,.80,1.0,.4)}
NOMS={'bobine':'bobine-instant','bobine-mobile':'bobine-instant-tel','ecrin':'ecrin-ouvert','trio':'trois-montres','trio-tel':'trois-montres-tel'}
def grain(o,s=1.4,k=3): return np.clip(o+np.random.default_rng(k).normal(0,s,o.shape),0,255).astype(np.uint8)
def un(n):
    src=R+n+'.png'; dst=D+(n.replace('affiche-','affiche/') if n.startswith('affiche-') else NOMS.get(n,n))+'.webp'
    if os.path.exists(dst) and os.path.getmtime(dst)>os.path.getmtime(src): return
    o,_=tone(src,*T.get(n,N)); Image.fromarray(grain(o)).convert('RGB').save(dst,quality=86,method=5); print(n,o.shape,os.path.getsize(dst)//1024,'Ko')
for f in sorted(os.listdir(R)):
    if f.endswith('.png') and (len(sys.argv)<2 or f[:-4] in sys.argv[1:]): un(f[:-4])
