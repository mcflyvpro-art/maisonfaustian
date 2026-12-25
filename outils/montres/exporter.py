"""rendus Cycles -> photos du site, en couleur, avec le même tirage pour toutes. Relance sans risque : ne refait que ce qui a changé"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,os,sys,glob
from PIL import Image
G=LAB+'montres/out/g/'; E=LAB+'montres/out/e/'; W=LAB+'porte-gris/out/'; D=LAB+'../public/images/3/'
def tirage(a,sat=.86,noir=.05,blanc=.83,gam=.92,k=.16):
    x=a.astype(np.float32)/255; y=np.clip((x-noir)/(blanc-noir),0,1)**gam; y=y+k*(y*y*(3-2*y)-y); h,w=y.shape[:2]; yy,xx=np.ogrid[0:h,0:w]
    y=y*(1-.14*np.clip(((xx/w-.5)**2+(yy/h-.5)**2)*2-.25,0,1)).astype(np.float32)[...,None]
    l=(y@np.array([.114,.587,.299],np.float32))[...,None]; y=l+(y-l)*sat+np.array([-.010,0,.010],np.float32)*(l-.35)*2
    y+=np.random.default_rng(3).normal(0,.0045,(h,w,1)).astype(np.float32); return (np.clip(y,0,1)*255+.5).astype(np.uint8)
def ecrire(dst,bgr,q): os.makedirs(os.path.dirname(dst),exist_ok=True); Image.fromarray(bgr[...,::-1]).save(dst,quality=q,method=5)
def neuf(src,dst): return not os.path.exists(dst) or os.path.getmtime(dst)<os.path.getmtime(src)
MACRO=dict(blanc=.90,gam=.95,k=.20)      # les gros plans d'acier : on garde du détail dans les reflets
CLAIR={'instant-croix','instant-doigt','noir-macro','noir-rouage','seance-macro','seance-ruban','masse','dos-seance','couronne'}
ACIER=dict(blanc=.90); POLI={'bracelets-croises','trois-montres','trois-montres-tel'}
n=0
for f in sorted(glob.glob(G+'*.png')):
    d=D+'studio/'+os.path.basename(f)[:-4]+'.webp'
    if neuf(f,d):
        a=cv2.imread(f); a=a if a.shape[1]==1080 else cv2.resize(a,(1080,1350),interpolation=cv2.INTER_AREA); o=tirage(a,**(MACRO if '/macro-' in f else dict(noir=.17,blanc=.86,gam=1.,k=.42) if 'detail-acier-pellicule' in f else dict(noir=.085,blanc=.87,k=.30) if f.endswith('-acier-pellicule.png') else {})); o=o[:1134,86:993] if '/macro-' in f else o; ecrire(d,o,84); n+=1
NOM={'dos-seance':'dos','cuirs':'cuirs'}
for f in sorted(glob.glob(E+'*.png')):
    b=os.path.basename(f)[:-4]; d=D+('pieces/' if b.startswith(('couronne-','boucle-')) else '')+NOM.get(b,b)+'.webp'
    if neuf(f,d): ecrire(d,tirage(cv2.imread(f),**(MACRO if b in CLAIR else ACIER if b in POLI or '-' in b and b.split('-')[0] in ('couronne','boucle') else {})),86); n+=1
# les matières des bracelets, pour les pastilles
for t,s,(x,y,c) in (('acier','detail-acier-pellicule',(.60,.55,.34)),('noir','detail-noir-pellicule',(.60,.55,.34)),*[(k,'detail-acier-'+k,(.70,.80,.23)) for k in('cuir-noir','cuir-marron','cuir-blanc')]):
    f=D+'studio/'+s+'.webp'; d=D+'matiere/'+t+'.webp'
    if os.path.exists(f) and neuf(f,d):
        a=np.asarray(Image.open(f).convert('RGB'))[...,::-1]; h,w=a.shape[:2]; r=int(c*w/2); X,Y=int(x*w),int(y*h); ecrire(d,cv2.resize(a[Y-r:Y+r,X-r:X+r],(180,180),interpolation=cv2.INTER_AREA),86); n+=1
if glob.glob(W+'*.npy'):
    sys.path.insert(0,LAB+'porte-gris'); import compose2
    for f in sorted(glob.glob(W+'*.npy')):
        b=os.path.basename(f)[:-4]; b=b[:-3] if b.endswith('-39') else b; d=D+'porte/'+b+'.webp'
        if neuf(f,d):
            try: o=compose2.poser(b.split('-')[0],f,1240)
            except Exception as e: print('raté',b,e); continue
            ecrire(d,o,83); n+=1
    # la page des montres : la même photo, en large
    f=W+'homme-seance-noir-cuir-marron-39.npy'; d=D+'porte/panorama.webp'
    if os.path.exists(f) and neuf(f,d): o=compose2.poser('homme',f,1840); ecrire(d,o[318:1318],84); n+=1
print(n,'images', {k:len(glob.glob(D+k+'/*.webp')) for k in('studio','pieces','porte','matiere','m')})
