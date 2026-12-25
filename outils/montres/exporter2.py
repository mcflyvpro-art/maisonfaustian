"""les photos de cette série : poignets, montres en l'air, bracelets ouverts. Ne refait que ce qui a changé."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,os,glob,cv2,numpy as np; from PIL import Image
sys.path.insert(0,LAB+'porte-large'); import compose3 as C
exec(open(LAB+'montres/exporter.py').read().split("n=0\nfor f in")[0])
V=LAB+'montres/out/v/'; P=LAB+'porte-large/out/'; n=0; REFAIRE='-f' in sys.argv
def a_faire(s,d): return REFAIRE or neuf(s,d)
def garde(d,bgr,q=84): global n; ecrire(d,bgr,q); n+=1
for f in sorted(glob.glob(P+'*.npy')):
    p,reste=os.path.basename(f)[:-4].split('-',1); c,t=reste.rsplit('-',1); b=D+'porte/'
    if p=='chemise' and a_faire(f,b+f'chemise-pres-{c}-{t}.webp'): garde(b+f'chemise-pres-{c}-{t}.webp',C.poser(p,f,'pres',1200),84)
    if t=='39' and p=='chemise':
        for x in (37,41):
            if a_faire(f,b+f'chemise-pres-{c}-{x}.webp'): garde(b+f'chemise-pres-{c}-{x}.webp',C.poser(p,f,'pres',1200,k_=x/39),84)
    if t=='39':
        if a_faire(f,b+f'{p}-large-{c}.webp'): garde(b+f'{p}-large-{c}.webp',C.poser(p,f,'large',1280),84)
        m={'chemise':'instant','costume':'noir','soie':'seance'}[p]
        if (c.startswith(m) or (p,c)==('costume','instant-acier-pellicule')) and a_faire(f,b+f'{p}-plan-{c}.webp'): garde(b+f'{p}-plan-{c}.webp',C.poser(p,f,'pano',{'chemise':1900,'costume':2300,'soie':1900}[p]),84)
def lire16(f): a=cv2.imread(f,-1); return a.astype(np.float32)/65535 if a.dtype==np.uint16 else a.astype(np.float32)/255
def courbe_(y,noir,blanc,gam,k): y=np.clip((y-noir)/(blanc-noir),0,1)**gam; return y+k*(y*y*(3-2*y)-y)
for n_,dst in (('vol-instant','envol-instant'),('noir-faisceau','envol-noir'),('vol-seance','envol-seance'),('vol-noir','envol-noir-clair')):
    f=V+n_+'.png'; d=D+dst+'.webp'
    if os.path.exists(f) and a_faire(f,d):
        x=lire16(f); a=x[...,3:]; y=x[...,:3]/np.maximum(a,1e-3) if False else x[...,:3]; y=courbe_(y,.045,.86 if 'instant' in n_ else .90,.95,.30); l=(y@np.array([.114,.587,.299],np.float32))[...,None]; y=l+(y-l)*.95
        o=np.dstack([np.clip(y,0,1),np.clip(a,0,1)]); Image.fromarray((o[...,[2,1,0,3]]*255+.5).astype(np.uint8),'RGBA').save(d,quality=88,method=5,alpha_quality=95); n+=1
for f in sorted(glob.glob(V+'*ouvert*.png')):
    b=os.path.basename(f)[:-4]; d=D+{'acier-ouvert':'acier-ouvert','acier-ouvert-large':'noir-ouvert','noir-ouvert-tel':'noir-ouvert-tel'}.get(b,'studio/'+b)+'.webp'
    if a_faire(f,d): garde(d,tirage(cv2.imread(f),**(dict(noir=.06,blanc=.97,gam=.94,k=.26) if 'acier' in b and 'large' not in b else dict(noir=.05,blanc=.84))),85)
print('images écrites',n)
