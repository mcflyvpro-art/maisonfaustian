"""pose le rendu sur la photo, en couleur douce ; la manchette repasse devant"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,sys
B=LAB+'porte-gris/base/'
lin=lambda v: np.where(v<=.04045,v/12.92,((np.maximum(v,0)+.055)/1.055)**2.4).astype(np.float32); srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055).astype(np.float32)
G={'homme':dict(c=(893,851),mm=12.25,fen=(-46,34,42,-42),cadre=(130,60,1840,2300),expo=1.0,flou=.55,grain=.004),
   'femme':dict(c=(836,926),mm=10.75,fen=(-32,44,36,-34),cadre=(240,90,1500,1875),expo=.92,flou=.75,grain=.005),
   'nuit':dict(c=(764,948),mm=13.4,fen=(-46,46,38,-44),cadre=(44,48,1440,1800),expo=.62,flou=.62,grain=.005),
   'studio':dict(c=(746,915),mm=11.05,fen=(-42,30,34,-32),cadre=(28,48,1440,1800),expo=.80,flou=.7,grain=.004)}
_c={}
def fond(p,W):
    if (p,W) in _c: return _c[p,W]
    g=G[p]; x,y,w,h=g['cadre']; k=W/w; f=lambda i: cv2.resize(i[y:y+h,x:x+w].astype(np.float32),(W,round(h*k)),interpolation=cv2.INTER_LANCZOS4 if k>1 else cv2.INTER_AREA)
    a=nuancer(p,np.clip(f(cv2.imread(B+p+'-net.png'))/255,0,1)); d=None
    if p in('homme','femme'): d=np.clip(f(cv2.imread(B+p+'-dessus.png',0))/255,0,1)
    _c[p,W]=(a,d,k); return _c[p,W]
def nuancer(p,o):
    """les couleurs baissent d'un ton ; le costume bleu et la soie rose s'effacent, la peau et le cuir restent"""
    L=cv2.cvtColor(np.clip(o,0,1).astype(np.float32),cv2.COLOR_BGR2Lab); l,a,b=cv2.split(L); fa,fb=cv2.GaussianBlur(a,(0,0),9),cv2.GaussianBlur(b,(0,0),9); h=np.degrees(np.arctan2(fb,fa)); s=lambda x,u,v: np.clip((x-u)/(v-u),0,1)
    if p=='homme': m=np.where(b<0,.10,.66); m=np.where(b>=0,m*s(np.hypot(a,b),3,12)**.5,m)
    elif p=='femme': m=.16+.52*s(h,36,47)*(fb>4)
    elif p=='nuit': m=np.where(b<-1,.12,.66)
    else: m=np.ones_like(a)
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2); a,b=a*m,b*m
    if p=='studio':        # photo prise en noir et blanc : un soupçon de chaleur sur la peau
        q=cv2.GaussianBlur((np.hypot(L[...,1],L[...,2])<3).astype(np.float32),(0,0),3)*np.sin(np.pi*np.clip(l/100,0,1)); a+=7.5*q*_p[0]; b+=11*q*_p[0]
    if p=='nuit': l=np.clip(l*1.16+1.2,0,100)
    if p=='femme': l=l*.98
    return np.clip(cv2.cvtColor(cv2.merge([l.astype(np.float32),a.astype(np.float32),b.astype(np.float32)]),cv2.COLOR_Lab2BGR),0,1)
_p=[1.]
VIE={'homme':(1.34,(.925,.975,1.055),1.30,.40),'femme':(1.30,(.955,.98,1.035),1.22,.42),'nuit':(1.36,(.875,.965,1.10),1.30,.34),'studio':(1.05,(.95,.985,1.03),1.15,.40)}
def vie(c,p):
    """la montre prend la lumière de la photo : même chaleur, noirs plus profonds, reflets plus francs, cuir plus franc"""
    s,t,g,piv=VIE[p]; l=np.maximum(c@np.array([.07,.72,.21],np.float32),1e-5)[...,None]; c=np.maximum(l+(c-l)*s,0)*np.array(t,np.float32); return c*np.clip((l/piv),.02,3.2)**(g-1)
def poser(p,f,W=1600,grade=True):
    g=G[p]; bg,des,k=fond(p,W); H,W_=bg.shape[:2]; r=np.load(f).astype(np.float32); a=np.clip(r[...,3],0,1); c=vie(r[...,[2,1,0]],p)*g['expo']; l,h,rr,b=g['fen']; w=round((rr-l)*g['mm']*k); hh=round((h-b)*g['mm']*k)
    if (w,hh)!=a.shape[::-1]: a=cv2.resize(a,(w,hh),interpolation=cv2.INTER_LINEAR); c=cv2.resize(c,(w,hh),interpolation=cv2.INTER_LINEAR)
    n=round(70*k); q=np.minimum(np.minimum.outer(np.arange(hh),np.full(w,1e9)),np.minimum.outer(np.full(hh,1e9),np.arange(w))); q=np.minimum(q,q[::-1,::-1]); q=np.clip(q/n,0,1).astype(np.float32); q=q*q*(3-2*q); lum=c.max(2); dur=np.clip(lum*40,0,1); q=np.maximum(q,dur*np.clip(a,0,1)*0); a=a*q; c=c*q[...,None]
    s=g['flou']*k; c=cv2.GaussianBlur(c,(0,0),s); a=cv2.GaussianBlur(a,(0,0),s)
    m=np.maximum(a,1e-4)[...,None]; v=c/m; v=np.where(v>.72,.72+.28*(1-np.exp(-(v-.72)/.28)),v); c=v*m
    x0=round((g['c'][0]-g['cadre'][0]+l*g['mm'])*k); y0=round((g['c'][1]-g['cadre'][1]-h*g['mm'])*k); X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x0+w,W_),min(y0+hh,H); t=(slice(Y0,Y1),slice(X0,X1)); u=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0))
    A=np.zeros((H,W_),np.float32); A[t]=a[u]; C=np.zeros((H,W_,3),np.float32); C[t]=c[u]; L=lin(bg); O=C+L*(1-A[...,None])
    if des is not None:       # l'ombre douce de la manchette sur la montre, puis le tissu
        sh=cv2.GaussianBlur(des,(0,0),15*k)*.62+cv2.GaussianBlur(des,(0,0),5*k)*.30; dur=np.clip(A*1.02,0,1)*(np.abs(O-L).max(2)>.004); O=O*(1-np.clip(sh,0,.85)*np.clip(A,0,1))[...,None]; O=O*(1-des[...,None])+L*des[...,None]
    o=srgb(O); z=np.random.default_rng(3).normal(0,g['grain'],o.shape[:2]).astype(np.float32); o=o+(cv2.GaussianBlur(z,(0,0),.7)*1.8*np.clip(A,0,1))[...,None]
    return np.clip(o*255+.5,0,255).astype(np.uint8)
if __name__=='__main__': cv2.imwrite(sys.argv[3],poser(sys.argv[1],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 1000))
