"""pose le rendu sur la photo, accorde le flou, le grain et le contraste"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,sys
CENTRE=(1261,2131); CADRE=(600,1230,1400,1750); MM=10.6; FEN=(-36,58,50,-36)
lin=lambda v: np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4); srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
def fond(W=1600):
    x,y,w,h=CADRE; k=W/w; g=cv2.imread(LAB+'porte/base/net.png',0).astype(np.float32)/255; g=g[y:y+h,x:x+w]
    return cv2.resize(g,(W,round(h*k)),interpolation=cv2.INTER_LANCZOS4 if k>1 else cv2.INTER_AREA),k
def poser(f,W=1600,expo=.94,grade=True,vue=None):
    bg,k=fond(W); r=np.load(f).astype(np.float32); a=np.clip(r[...,3],0,1); c=(r[...,2]*.0722+r[...,1]*.7152+r[...,0]*.2126)*expo
    l,h,rr_,b=FEN; w=round((rr_-l)*MM*k); hh=round((h-b)*MM*k)
    if (w,hh)!=c.shape[::-1]: a=cv2.resize(a,(w,hh),interpolation=cv2.INTER_LINEAR); c=cv2.resize(c,(w,hh),interpolation=cv2.INTER_LINEAR)
    n=round(60*k/1.143); q=np.minimum(np.minimum.outer(np.arange(hh),np.full(w,1e9)),np.minimum.outer(np.full(hh,1e9),np.arange(w))); q=np.minimum(q,q[::-1,::-1]); q=np.clip(q/n,0,1).astype(np.float32); q=q*q*(3-2*q); a*=q; c*=q     # l'ombre s'éteint avant le bord de la fenêtre
    s=.62*k/1.143; c=cv2.GaussianBlur(c,(0,0),s); a=cv2.GaussianBlur(a,(0,0),s)
    # quelques poils de la peau passent par-dessus le bord du bracelet
    c0=a.copy()
    # épaule douce : les reflets montent au blanc sans se casser
    m=np.maximum(a,1e-4); v=c/m; v=np.where(v>.7,.7+.3*(1-np.exp(-(v-.7)/.3)),v); c=v*m
    x0=round((CENTRE[0]-CADRE[0]+l*MM)*k); y0=round((CENTRE[1]-CADRE[1]-h*MM)*k); L=lin(bg); H,W_=L.shape
    X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x0+w,W_),min(y0+hh,H); t=(slice(Y0,Y1),slice(X0,X1)); u=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); A=np.zeros_like(L); A[t]=a[u]
    B=bg*255; hf=B-cv2.GaussianBlur(B,(0,0),9*k/1.143); poil=np.clip((-hf-7)/26,0,1); d=np.zeros_like(L); d[t]=cv2.distanceTransform((a[u]>.96).astype(np.uint8),cv2.DIST_L2,5)
    bord=np.clip(1-d/(15*k/1.143),0,1)*(d>0); yy,xx=np.mgrid[0:H,0:W_]; q=((xx-(CENTRE[0]-CADRE[0])*k)*.72-(yy-(CENTRE[1]-CADRE[1])*k)*.69)/(MM*k); bord*=np.clip((q-24)/4,0,1)*np.clip((46-q)/4,0,1)     # sur le bracelet seulement
    L[t]=c[u]+L[t]*(1-a[u]); L=L*(1-.72*poil*bord); o=srgb(L)
    g=np.random.default_rng(2).normal(0,.0065,o.shape).astype(np.float32); o=o+cv2.GaussianBlur(g,(0,0),.7)*1.6*A     # même grain que la photo
    if grade:
        o=np.clip((o-.052)/(.835-.052),0,None); o=np.where(o>.82,.82+.18*(1-np.exp(-(o-.82)/.18)),o); o=o+.06*(o-.5)*(1-np.abs(2*np.clip(o,0,1)-1))     # chemise claire, noirs tenus
    return np.clip(o*255,0,255).astype(np.uint8)
if __name__=='__main__':
    o=poser(sys.argv[1],int(sys.argv[3]) if len(sys.argv)>3 else 1000,float(sys.argv[4]) if len(sys.argv)>4 else .94); cv2.imwrite(sys.argv[2],o)
