"""photo ou rendu -> dessin au crayon : contour, hachures qui suivent la forme, grain du papier, bords qui s'effacent"""
import cv2, numpy as np
from PIL import Image
def _g(a,s): return cv2.GaussianBlur(np.asarray(a,np.float32),(0,0),s)
def _lic(bruit,vx,vy,n,pas=1.0):
    h,w=bruit.shape; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); acc=bruit.copy(); poids=1.0
    for s in (1,-1):
        x,y=X.copy(),Y.copy()
        for k in range(n):
            a=cv2.remap(vx,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); b=cv2.remap(vy,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
            x+=s*pas*a; y+=s*pas*b; c=1-(k/n)**2; acc+=c*cv2.remap(bruit,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); poids+=c
    return acc/poids
def crayon(L,larg=1500,trait=1.0,ton=1.0,gamma=.9,angle=-52,marge=.09,lisse=1,seuil=.62,fond=None,graine=4,masque=None,clair=None,suit=1.0,egal=.35):
    """L : gris 0..1. renvoie l'opacite du graphite 0..1"""
    r=np.random.default_rng(graine); h0,w0=L.shape; k=larg/w0; H=int(round(h0*k)); L=cv2.resize(L.astype(np.float32),(larg,H),interpolation=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA)
    if clair is not None: L=np.maximum(L,cv2.resize(clair.astype(np.float32),(larg,H)))
    for _ in range(lisse): L=cv2.bilateralFilter(L,7,.10,5)
    s=larg/1500
    # tons : egalisation locale douce, pour garder du blanc partout
    lo,hi=np.percentile(L,[1,97]); T=np.clip((L-lo)/(hi-lo),0,1); m=_g(T,60*s); T=(np.clip(T+egal*(.60-m),0,1)**gamma).astype(np.float32)
    # direction de la forme
    b=_g(T,1.6*s); gx=cv2.Sobel(b,cv2.CV_32F,1,0); gy=cv2.Sobel(b,cv2.CV_32F,0,1); A,B,C=_g(gx*gx,5*s),_g(gy*gy,5*s),_g(gx*gy,5*s)
    th=.5*np.arctan2(2*C,A-B)+np.pi/2; coh=np.sqrt((A-B)**2+4*C*C)/(A+B+1e-5); force=np.clip(np.sqrt(A+B)*9,0,1)*coh**2*suit
    a0=np.deg2rad(angle); d2=np.cos(2*th)*force+np.cos(2*a0)*(1-force); e2=np.sin(2*th)*force+np.sin(2*a0)*(1-force); d2,e2=_g(d2,3*s),_g(e2,3*s); f=.5*np.arctan2(e2,d2)
    vx,vy=np.cos(f).astype(np.float32),np.sin(f).astype(np.float32)
    def hach(vx,vy,gros,n):
        z=r.normal(0,1,(int(H/gros)+2,int(larg/gros)+2)).astype(np.float32); z=cv2.resize(z,(larg,H),interpolation=cv2.INTER_CUBIC); z=_lic(z,vx,vy,n); z-=_g(z,14*s); z/=z.std(); return .5+.5*np.tanh(z*.9)
    h1=hach(vx,vy,1.5*s,int(26*s)); a1=a0+np.deg2rad(38); h2=hach(np.full_like(vx,np.cos(a1)),np.full_like(vy,np.sin(a1)),1.6*s,int(24*s)); h3=hach(np.full_like(vx,np.cos(a0)),np.full_like(vy,np.sin(a0)),1.3*s,int(30*s))
    st=lambda x,a,b: np.clip((x-a)/(b-a),0,1)
    D=1-T
    g=.62*st(D+.55*(h1-.5),.20,.95)+.42*st(D+.6*(h2-.5),.48,1.12)+.45*st(D+.5*(h3-.5),.66,1.2)
    # traits
    E=np.zeros_like(T)
    for sg,p,q in ((1.0,1.0,1),(1.9,.75,.8)):
        c=_g(L,sg*s*trait); d=c-.985*_g(L,sg*1.6*s*trait); d=d/(_g(np.abs(d),30*s)+.012); E=np.maximum(E,q*np.clip(-(d-.0)*p-.55,0,1.2))
    var=_g(r.normal(0,1,T.shape).astype(np.float32),22*s); var/=var.std(); E*=np.clip(.86+.16*var,.4,1.2); E=_lic(E.astype(np.float32),vx,vy,3)
    # la main ne pose pas la meme pression partout
    pr=_g(r.normal(0,1,T.shape).astype(np.float32),70*s); pr/=pr.std(); g*=1+.10*pr
    G=1-(1-np.clip(g*ton,0,1))*(1-np.clip(E*.9,0,1))
    # grain du papier
    z=r.normal(0,1,T.shape).astype(np.float32); z=_g(z,.75*s)+.8*_g(z,1.6*s); z/=z.std(); G=np.clip(G*(1+.26*z*(1-G*.55)),0,1)
    # bords qui s'effacent, en hachures
    X,Y=np.meshgrid(np.linspace(0,1,larg),np.linspace(0,1,H)); q=np.minimum(np.minimum(X,1-X)*larg/min(larg,H),np.minimum(Y,1-Y)*H/min(larg,H)).astype(np.float32); n=_g(r.normal(0,1,T.shape).astype(np.float32),40*s); n/=n.std()
    v=st(q+marge*.20*n+marge*.42*(h3-.5),marge*.30,marge*1.5); v=v*v*(3-2*v)*st(q,marge*.12,marge*.6)
    if masque is not None: M=cv2.resize(masque.astype(np.float32),(larg,H)); v=v*st(M+.25*(h3-.5)*(M<.98),.15,.8)
    return np.clip(G*v,0,.97).astype(np.float32)
def ecrire(G,chemin,q=82,teinte=22):
    a=(np.clip(G,0,1)*255).astype(np.uint8); im=np.dstack([np.full_like(a,teinte)]*3+[a]); Image.fromarray(im,'RGBA').save(chemin,quality=q,method=5,exact=False,alpha_quality=88)
def apercu(G,papier=239): return (papier*(1-G)+22*G).astype(np.uint8)
def lire(p): return np.asarray(Image.open(p).convert('L')).astype(np.float32)/255

def ciel(L,tol=.03,bas=.75):
    """le ciel : ce qui touche le haut de l'image sans changer de ton"""
    b=cv2.GaussianBlur(L.astype(np.float32),(0,0),2.0); h,w=L.shape; M=np.zeros((h+2,w+2),np.uint8)
    for x in range(4,w-4,max(1,w//40)):
        if not M[5,x+1]: cv2.floodFill(b.copy(),M,(x,4),1,tol,tol,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY)
    m=(M[1:-1,1:-1]>0).astype(np.float32); m[int(h*bas):]=0; return cv2.GaussianBlur(m,(0,0),2.5)
