"""images de la marque et du journal : rendus -> webp du site. relance sans risque : ne refait que ce qui a change"""
import os, glob, subprocess, sys, numpy as np, cv2
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dessin'))
from PIL import Image
from tone import tone
D=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'images', ''); R=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', ''); V=os.path.dirname(os.path.abspath(__file__))+'/../../public/video/'
def neuf(a,b): return os.path.exists(a) and (not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a))
def grain(o,s=1.4,k=3): return np.clip(o+np.random.default_rng(k).normal(0,s,o.shape),0,255).astype(np.uint8)
N=(.03,.80,1.12,.45); C=(.08,.86,1.06,.45)
P={'m/bobine':('bobine',N),'m/bobine-p':('bobine-mobile',N),'m/couronne':('couronne-signe',(.04,.86,1.05,.45)),'m/boucle':('boucle',(.03,.80,1.06,.42)),
 'k/a-rade':('affiche/rade',(.06,.80,1.05,.5)),'k/a-garoupe':('affiche/garoupe',(.05,.965,1.18,.35)),'k/a-esterel':('affiche/esterel',(.0,.50,.92,.35)),
 'k/heures':('garoupe-heures',C),'k/carrure':('garoupe-carrure',(.04,.82,1.1,.42)),'k/attache':('cuir-attache',(.04,.82,1.06,.42)),'k/soleil':('esterel-soleil',(.0,.62,.95,.35)),'k/compteur':('rade-compteur',(.07,.84,1.1,.45)),'k/maille':('rade-maille',(.04,.82,1.1,.42)),'k/lunette':('esterel-lunette',(.03,.80,1.05,.42)),'k/dix':('dix-heures-huit',(.08,.82,1.02,.4)),'k/main':('rade-main',(.05,.82,1.12,.42))}
def nuit_noire(o):
    """la nuit descend jusque derriere la montre : on efface la ligne du sol"""
    h=o.shape[0]; y=np.arange(h)/h; k=np.clip((y-.29)/.34,0,1); k=k*k*(3-2*k); return (o*k[:,None]).astype(np.uint8)
def papier(G,dst,q=62):
    """le dessin sur le papier du site (#efefef) : bien plus leger qu'une image transparente"""
    Image.fromarray(np.clip(239*(1-G)+20*G,0,255).astype(np.uint8)).convert('RGB').save(dst,quality=q,method=6)
def photos():
    os.makedirs(D+'affiche',exist_ok=True)
    for a,(b,t) in P.items():
        if neuf(R+a+'.png',D+b+'.webp'): o,_=tone(R+a+'.png',*t); o=nuit_noire(o) if 'esterel' in b and 'affiche' in b else o; Image.fromarray(grain(o)).convert('RGB').save(D+b+'.webp',quality=86,method=5); print(b,o.shape,os.path.getsize(D+b+'.webp')//1024,'Ko')
def balancier():
    os.makedirs(D+'balancier',exist_ok=True)
    for p in sorted(glob.glob(R+'n/bal_*.png')):
        dst=D+'balancier/'+p[-6:-4]+'.webp'
        if neuf(p,dst): o,_=tone(p,.05,.86,1.2,.42); Image.fromarray(cv2.resize(o,(760,760),interpolation=cv2.INTER_AREA)).convert('RGB').save(dst,quality=80,method=5)
def film(motif,nom,t,aller_retour,affiche):
    F=sorted(glob.glob(R+f'm/{motif}_*.png')); 
    if not F: return
    ims=[tone(p,*t)[0] for p in F]; seq=ims+(ims[-2:0:-1] if aller_retour else []); h,w=ims[0].shape; r=np.random.default_rng(5); G=[cv2.GaussianBlur(r.normal(0,1,(h,w)).astype(np.float32),(0,0),.7) for _ in range(24)]; G=[g/g.std() for g in G]
    dst=V+nom+'.mp4'; os.makedirs(V,exist_ok=True)
    # niveaux 16..235 et etiquettes bt709 : sans elles, Chrome sur Mac devine, et se trompe
    pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','gray','-s',f'{w}x{h}','-r','24','-color_range','pc','-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709','-c:v','libx264','-profile:v','high','-crf','24','-preset','slow','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-an',dst],stdin=subprocess.PIPE)
    for i,o in enumerate(seq): pr.stdin.write(np.clip(o+G[i%24]*2.2*(.35+.65*np.sin(np.pi*o/255.)),0,255).astype(np.uint8).tobytes())
    pr.stdin.close(); pr.wait(); print(nom,len(seq),'images',w,h,os.path.getsize(dst)//1024,'Ko')
    im=ims[affiche]; Image.fromarray(grain(cv2.resize(im,(1920,int(h*1920/w)),interpolation=cv2.INTER_LANCZOS4),1.6)).convert('RGB').save(D+nom+'.webp',quality=84,method=5)
def dessins():
    from crayon import crayon
    os.makedirs(D+'dessin',exist_ok=True); O=os.path.dirname(os.path.abspath(__file__))+'/../dessin/out/'
    for n,l in (('avignon',1200),('marseille',1200),('aix',1200),('cote',1200),('fauteuils',1700),('malte',1600),('croquis',1300)):
        a=O+n+'.npy'; dst=D+f'dessin/{n}.webp'
        if neuf(a,dst):
            G=np.load(a).astype(np.float32); h,w=G.shape
            if n in('avignon','marseille','aix','cote'):  # meme format pour les quatre villes
                H=int(w*1.25); y=(h-H)//2 if h>H else 0; G=G[y:y+H]
                if G.shape[0]<H: G=np.pad(G,((0,H-G.shape[0]),(0,0)))
            G=cv2.resize(G,(l,int(G.shape[0]*l/G.shape[1])),interpolation=cv2.INTER_AREA); papier(G,dst); print(n,G.shape,os.path.getsize(dst)//1024,'Ko')
    # le story-board, au format large du cinema
    for n,src,t,(x,y,w),kw in (('cadre','k/dix',(.05,.82,1,.3),(.18,.02,.82),dict(gamma=1.0,egal=.15)),('lumiere','k/main',(.05,.82,1.05,.4),(.0,.22,1.0),dict(gamma=1.0,egal=.2)),('duree','k/carrure',(.04,.82,1.05,.4),(.0,.14,1.0),dict(gamma=1.0,egal=.2))):
        a=R+src+'.png'; dst=D+f'dessin/{n}.webp'
        if neuf(a,dst):
            o,_=tone(a,*t); H,W=o.shape; cw=int(w*W); ch=int(cw/2.39); o=o[int(y*H):int(y*H)+ch,int(x*W):int(x*W)+cw]; G=crayon(o.astype(np.float32)/255,1500,marge=.002,suit=.8,**kw); papier(G,dst); print(n,G.shape,os.path.getsize(dst)//1024,'Ko')
if __name__=='__main__':
    photos(); balancier(); dessins()
    if 'films' in sys.argv: film('cb','bobine-tourne',N,False,0); film('cc','cadran',(.05,.82,1.12,.42),True,30)
