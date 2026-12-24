"""png 16 bits -> webp du site. python3 export2.py [couches] [film] [photos]"""
import sys, os, glob, numpy as np, cv2
from PIL import Image
from tone import tone
D=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'images', ''); O='out/'
for d in ('c','film'): os.makedirs(D+d,exist_ok=True)
S=(.045,.82,1.05,.35)
def rgba(o,al,p,q): Image.merge('RGBA',[Image.fromarray(o)]*3+[Image.fromarray((al*255+.5).astype(np.uint8))]).save(p,quality=q,alpha_quality=92,method=5)
def neuf(src,dst): return not os.path.exists(dst) or os.path.getmtime(dst)<os.path.getmtime(src)
def couches():
    for p in sorted(glob.glob(O+'c/corps-*.png')+glob.glob(O+'c/bracelet-*.png')+glob.glob(O+'c/fond-*.png')):
        n=os.path.basename(p)[:-4]; dst=D+'c/'+n+'.webp'
        if neuf(p,dst): o,al=tone(p,*S); rgba(o,al,dst,88)
    a=cv2.imread(O+'c/corps-acier-blanc-0.png',-1)[...,3]/65535.; b=cv2.imread(O+'c/bracelet-cuir-noir-0.png',-1)[...,3]/65535.
    H,W=880,704; m=np.zeros((H,W),np.float32); m=np.maximum(m,cv2.resize(b.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)); c=int(W*.69602); cc=cv2.resize(a.astype(np.float32),(c,c),interpolation=cv2.INTER_AREA); y=(H-c)//2; x=(W-c)//2; m[y:y+c,x:x+c]=np.maximum(m[y:y+c,x:x+c],cc)
    P=np.zeros((H+240,W+200),np.float32); P[60:60+H,60:60+W]=m
    s=lambda dx,dy,k,f: f*cv2.GaussianBlur(np.roll(P,(dy,dx),(0,1)),(0,0),k)
    sh=1-(1-s(10,12,9,.34))*(1-s(34,44,26,.34))*(1-s(56,80,54,.26)); rgba(np.zeros(P.shape,np.uint8),np.clip(sh,0,1),D+'c/ombre.webp',80); print('ombre',P.shape)
    # pastilles
    def pas(img,n): Image.fromarray(cv2.resize(img,(192,192),interpolation=cv2.INTER_AREA)).convert('RGB').save(D+f'c/pastille-{n}.webp',quality=88)
    for k in ('blanc','noir','argent'):
        p=O+f'c/corps-acier-{k}-0.png'
        if os.path.exists(p): o,al=tone(p,*S); pas(o[430:790,720:1080] if k!='argent' else o[300:660,700:1060],'cadran-'+k)
    for k in ('acier','noir'):
        p=O+f'c/corps-{k}-blanc-0.png'
        if os.path.exists(p): o,al=tone(p,*S); o=(o*al+(1-al)*o[1120:1160,680:700].mean()).astype(np.uint8); pas(o[1138:1198,650:710],'boite-'+k)
    for k in ('cuir-noir','cuir-gris','cuir-blanc','riz-acier','riz-noir'):
        p=O+f'c/bracelet-{k}-0.png'
        if os.path.exists(p): o,al=tone(p,*S); o=(o*al+(1-al)*18).astype(np.uint8); pas(o[1180:1360,550:730] if 'riz' in k else o[1190:1330,655:795],k)
def film():
    for p in sorted(glob.glob(O+'c/eclate_*.png')):
        dst=D+f'film/e-{p[-6:-4]}.webp'
        if neuf(p,dst): o,_=tone(p,.045,.82,1.1,.4); Image.fromarray(o).convert('RGB').save(dst,quality=80,method=5)
PH={'garoupe-riz':(.05,.84,1.1,.4),'esterel-riz':(.035,.80,1.15,.4),'rade-riz':(.05,.84,1.15,.4),'rade-riz-large':(.05,.84,1.15,.4),'mouvement':(.05,.84,1.2,.4),'mouvement-p':(.05,.84,1.2,.4),'cuir':(.05,.84,1.1,.4),'cuir-large':(.05,.84,1.1,.4),**{f'bracelet-{k}':(.05,.93,1.25,.35) for k in ('cuir-noir','cuir-gris','cuir-blanc','riz-acier','riz-noir')}}
def photos():
    for n,t in PH.items():
        p=O+n+'.png'
        if not os.path.exists(p): continue
        o,_=tone(p,*t); g=np.random.default_rng(3).normal(0,1.1,o.shape); Image.fromarray(np.clip(o+g,0,255).astype(np.uint8)).convert('RGB').save(D+n.replace('mouvement-p','mouvement-mobile')+'.webp',quality=89,method=5); print(n,o.shape)
if __name__=='__main__':
    for a in sys.argv[1:] or ('couches','film','photos'): globals()[a]()
