"""les rendus -> images du site : même tirage pour tous, puis webp. versweb.py [filtre]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,os,sys,glob
from PIL import Image
S=LAB+'collection/out/s/'; D=LAB+'../public/images/5/'; F=sys.argv[1:]
BO=dict(instant='acier',noir='noir',seance='bronze')
STUDIO=('trois-quarts','couche','dos-','macro','detail','ouvert-')
def tirage(a,noir=.03,blanc=.90,gam=1.0,k=.24,vig=.10,chaud=.0,sat=1.0):
    x=a.astype(np.float32)/65535; y=np.clip((x-noir)/(blanc-noir),0,1)**gam; y=y+k*(y*y*(3-2*y)-y); h,w=y.shape[:2]; yy,xx=np.ogrid[0:h,0:w]
    y=y*(1-vig*np.clip(((xx/w-.5)**2+(yy/h-.5)**2)*2-.25,0,1)).astype(np.float32)[...,None]; l=(y@np.array([.299,.587,.114],np.float32))[...,None]; y=l+(y-l)*sat
    y=y*np.array([1+chaud,1.,1-1.35*chaud],np.float32); y+=np.random.default_rng(3).normal(0,.0035,(h,w,1)).astype(np.float32); return np.clip(y,0,1)
NUIT=dict(noir=.030,blanc=.86,k=.28,vig=.14,chaud=.004); PIERRE=dict(noir=.03,blanc=.86,k=.22,vig=.06,chaud=.018)
def reglage(n):
    if n.startswith('noir-nuit'): return dict(noir=.012,blanc=.86,k=.12,vig=.1)
    if n=='lunette-noir': return dict(noir=.012,blanc=.50,k=.18,vig=.05,chaud=.004)
    if n.startswith(('piece-noir','affiche-instant')): return dict(noir=.012,blanc=.90,k=.15,vig=0)
    if n.startswith('affiche-seance'): return dict(noir=.03,blanc=.92,k=.2,vig=0,chaud=.01)
    if n.startswith('bobine'): return dict(noir=.02,blanc=.80,k=.25,vig=.12,chaud=.02)
    if n.startswith(('macro','instant-croix','instant-doigt','noir-macro','noir-rouage','noir-heure','seance-bobines','seance-objectif','seance-lunette','seance-balancier','pellicule','masse','couronne','croix-angle','cornes','lunette','trois-pieces','finition','ecrin','affiche-noir')) and not n.startswith(('couronne-',)): return NUIT
    return PIERRE
def ecrire(im,f,q): os.makedirs(os.path.dirname(f),exist_ok=True); im.save(f,quality=q,method=5)
for f in sorted(glob.glob(S+'*.png')):
    n=os.path.basename(f)[:-4]
    if F and not any(x in n for x in F): continue
    p=n.split('-')
    if n.startswith(STUDIO): out='studio/'+(f'detail-{BO[p[1]]}-'+'-'.join(p[2:]) if p[0]=='detail' else n)
    elif n.startswith(('boucle-','couronne-')): out='pieces/'+n
    elif n.startswith('affiche-'): out='affiche/'+p[1]
    else: out=n
    d=D+out+'.webp'
    if os.path.exists(d) and os.path.getmtime(d)>max(os.path.getmtime(f),os.path.getmtime(__file__)): continue
    a=cv2.imread(f,-1); a=a[:600,120:720] if n=='finition-satin' else a; a=a if a.dtype==np.uint16 else a.astype(np.uint16)*257
    if a.shape[2]==4:
        al=a[...,3:].astype(np.float32)/65535; c=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2RGB); y=tirage(c,noir=.02,blanc=.88,k=.2,vig=0); y=np.concatenate([y,al],-1); ecrire(Image.fromarray((y*255+.5).astype(np.uint8),'RGBA'),d,84)
    else: y=tirage(cv2.cvtColor(a,cv2.COLOR_BGR2RGB),**reglage(n)); ecrire(Image.fromarray((y*255+.5).astype(np.uint8)),d,84)
    print(out,a.shape[1::-1],os.path.getsize(d)//1024,'Ko')
f=S+'trio-nuit.png'; d=D+'partage.jpg'
if os.path.exists(f) and (not os.path.exists(d) or os.path.getmtime(d)<os.path.getmtime(f)):
    y=tirage(cv2.cvtColor(cv2.imread(f,-1),cv2.COLOR_BGR2RGB),**NUIT); h,w=y.shape[:2]; k=round(w*630/1200); t=(h-k)//2; Image.fromarray((y[t:t+k]*255+.5).astype(np.uint8)).resize((1200,630),Image.LANCZOS).save(d,quality=88)
