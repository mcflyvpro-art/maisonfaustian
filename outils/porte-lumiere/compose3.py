"""pose le rendu sur la photo en couleurs. poser(p,npy,cadre,W) : le même rendu sert au plan large et au plan serré"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,sys
B=LAB+'porte-lumiere/base/'
lin=lambda v: np.where(v<=.04045,v/12.92,((np.maximum(v,0)+.055)/1.055)**2.4).astype(np.float32); srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055).astype(np.float32)
G={'chemise':dict(c=(1261,2131),mm=10.6,fen=(-38,60,52,-40),expo=1.0,teinte=(1.0,1.0,1.0),pivot=(.42,1.20),flou=.70,grain=.0062,poils=True),
   'costume':dict(c=(1210.03,595.63),mm=8.5748,fen=(-46,34,42,-42),expo=1.0,teinte=(1.0,1.0,1.0),pivot=(.40,1.16),flou=.45,grain=.004),
   'soie':dict(c=(836,926),mm=10.75,fen=(-32,44,36,-34),expo=1.0,teinte=(1.0,1.0,1.0),pivot=(.42,1.14),flou=.75,grain=.005)}
CADRES={'chemise':dict(large=(0,330,2156,2695),pres=(560,1180,1440,1800),pano=(0,860,2156,1950)),'costume':dict(large=(410,0,1702,2128),pres=(560,40,1200,1500),pano=(0,0,2660,2128)),'soie':dict(large=(0,0,1632,2040),pres=(240,90,1500,1875),pano=(0,150,2040,1750))}
_c={}
def fond(p):
    if p not in _c: n=cv2.imread(B+p+'-net.png'); d=cv2.imread(B+p+'-dessus.png',0); _c[p]=(n.astype(np.float32)/255,None if d is None else d.astype(np.float32)/255)
    return _c[p]
def ton(p,o):
    """le développement de la photo entière, montre comprise"""
    if p=='chemise':
        o=np.clip((o-.018)/(.90-.018),0,None); o=np.where(o>.84,.84+.16*(1-np.exp(-(o-.84)/.16)),o); o=o+.07*np.sin(2*np.pi*np.clip(o,0,1))*-1*.35; l=o@np.array([.114,.587,.299],np.float32); o=l[...,None]+(o-l[...,None])*1.06; o=o*np.array([.985,1.,1.012],np.float32)
    return np.clip(o,0,1)
def poser(p,f,cadre='large',W=1600,vue=None,k_=1.):
    """k_ : taille de la montre par rapport à la 39 mm"""
    g=G[p]; bg,des=fond(p); mm=g['mm']*k_; l,h,rr,b=g['fen']; w,hh=round((rr-l)*mm),round((h-b)*mm); x0,y0=round(g['c'][0]+l*mm),round(g['c'][1]-h*mm); H,W_=bg.shape[:2]
    r=np.load(f).astype(np.float32); a=np.clip(r[...,3],0,1); c=np.maximum(r[...,[2,1,0]],0)*g['expo']*np.array(g['teinte'],np.float32); lu=np.maximum(c@np.array([.07,.72,.21],np.float32),1e-5)[...,None]; c=np.maximum(lu+(c-lu)*(1.45 if 'cuir-marron' in f else 1.08),0); c=c*np.clip(lu/g['pivot'][0],.03,1.6)**(g['pivot'][1]-1)
    if (w,hh)!=a.shape[::-1]: a=cv2.resize(a,(w,hh),interpolation=cv2.INTER_AREA if a.shape[1]>w else cv2.INTER_CUBIC); c=cv2.resize(c,(w,hh),interpolation=cv2.INTER_AREA if c.shape[1]>w else cv2.INTER_CUBIC); a=np.clip(a,0,1); c=np.maximum(c,0)
    q=np.minimum(np.minimum.outer(np.arange(hh),np.full(w,1e9)),np.minimum.outer(np.full(hh,1e9),np.arange(w))); q=np.minimum(q,q[::-1,::-1]); q=np.clip(q/60,0,1).astype(np.float32); q=q*q*(3-2*q); a*=q; c*=q[...,None]
    if p=='soie':      # rien sur les plis de la soie, plus loin que la manchette
        yy,xx=np.mgrid[0:hh,0:w].astype(np.float32); dx,dy=xx/mm+l,yy/mm-h; z=1-np.clip((dx-19)/3,0,1)*np.clip((dy-15)/3,0,1); a=a*z; c=c*z[...,None]
    s=g['flou']; c=cv2.GaussianBlur(c,(0,0),s); a=cv2.GaussianBlur(a,(0,0),s); m=np.maximum(a,1e-4)[...,None]; v=c/m; v=np.where(v>.66,.66+.34*(1-np.exp(-(v-.66)/.34)),v); c=v*m
    X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x0+w,W_),min(y0+hh,H); t=(slice(Y0,Y1),slice(X0,X1)); u=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); A=a[u]; F=bg[t]; L=lin(F); O=c[u]+L*(1-A[...,None])
    if g.get('poils'):      # quelques poils passent par-dessus le bord du bracelet
        gr=F.mean(2)*255; hf=gr-cv2.GaussianBlur(gr,(0,0),8); poil=np.clip((-hf-6)/24,0,1); d=cv2.distanceTransform((A>.96).astype(np.uint8),cv2.DIST_L2,5); bord=np.clip(1-d/13,0,1)*(d>0); yy,xx=np.mgrid[Y0:Y1,X0:X1]; k=((xx-g['c'][0])*.72-(yy-g['c'][1])*.69)/mm; bord*=np.clip((k-24)/4,0,1)*np.clip((46-k)/4,0,1); O=O*(1-.72*(poil*bord)[...,None])
    if des is not None: D=des[t]; sh=cv2.GaussianBlur(des,(0,0),15)[t]*.62+cv2.GaussianBlur(des,(0,0),5)[t]*.30; O=O*(1-np.clip(sh,0,.85)*A)[...,None]; O=O*(1-D[...,None])+L*D[...,None]
    o=srgb(O); z=np.random.default_rng(3).normal(0,g['grain'],o.shape[:2]).astype(np.float32); o=o+(cv2.GaussianBlur(z,(0,0),.7)*1.6*A)[...,None]
    x,y,cw,ch=vue or CADRES[p][cadre]; I=bg.copy(); I[t]=o; I=I[y:y+ch,x:x+cw]; k=W/cw; I=cv2.resize(I,(W,round(ch*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LANCZOS4); return np.clip(ton(p,I)*255+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    A=poser(sys.argv[1],sys.argv[2],'large',880); B_=poser(sys.argv[1],sys.argv[2],'pres',880); cv2.imwrite('/tmp/v.jpg',np.hstack([A,B_]),[1,92])
