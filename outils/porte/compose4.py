"""pose le rendu sur la photo. La montre n'est jamais agrandie ni réduite : le rendu de chaque taille est déjà à sa cote, dans la même échelle que la photo."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np,sys; import poignets as PO
B=LAB+'porte/base/'
lin=lambda v: np.where(v<=.04045,v/12.92,((np.maximum(v,0)+.055)/1.055)**2.4).astype(np.float32); srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055).astype(np.float32)
FEN={'chemise':(-36,50,42,-34),'costume':(-46,36,38,-42),'soie':(-34,38,32,-38)}
D=np.load(B+'costume-grand.npy')[:,2]; C={n:np.array(PO.PH[n]['c'],float)+(D if n=='costume' else 0) for n in FEN}; MM={n:PO.PH[n]['mm'] for n in FEN}
F_={'chemise':'chemise-net.png','costume':'costume-grand.png','soie':'soie-net.png'}
R={'chemise':dict(flou=1.0,grain=.0055,poils=.55),'costume':dict(flou=.75,grain=.005,poils=.6),'soie':dict(flou=.95,grain=.005,poils=0)}
CADRES={'chemise':dict(large=(0,330,2156,2695),pano=(0,860,2156,1950)),'costume':dict(large=(586,0,2432,3040),pano=(0,0,3800,3040)),'soie':dict(large=(0,0,1632,2040),pano=(0,150,2040,1750))}
OMBRE={'soie':(.52,1.9,.6,1.5),'chemise':(.26,2.4,.8,1.8)}
_c={}
def ton(p,o):
    if p=='chemise':
        o=np.clip((o-.018)/(.90-.018),0,None); o=np.where(o>.84,.84+.16*(1-np.exp(-(o-.84)/.16)),o); o=o+.07*np.sin(2*np.pi*np.clip(o,0,1))*-1*.35; l=o@np.array([.114,.587,.299],np.float32); o=l[...,None]+(o-l[...,None])*1.06; o=o*np.array([.985,1.,1.012],np.float32)
    return np.clip(o,0,1).astype(np.float32)
def fond(p):
    if p not in _c:
        n=ton(p,cv2.imread(B+F_[p]).astype(np.float32)/255); d=m=None
        if p!='chemise': k='costume-grand' if p=='costume' else 'soie'; d=cv2.imread(B+k+'-dessus.png',0).astype(np.float32)/255; m=cv2.imread(B+k+'-manche.png').astype(np.float32)/255
        _c[p]=(n,d,m)
    return _c[p]
def poser(p,f):
    """la photo entière, montre posée (0..1, BGR)"""
    bg,des,man=fond(p); mm=MM[p]; l,h,rr,b=FEN[p]; w,hh=round((rr-l)*mm),round((h-b)*mm); fx,fy=C[p][0]+l*mm,C[p][1]-h*mm; x0,y0=int(np.floor(fx)),int(np.floor(fy)); H,W=bg.shape[:2]; g=R[p]
    r=np.load(f).astype(np.float32); a=np.clip(r[...,3],0,1); c=np.maximum(r[...,[2,1,0]],0); lu=c@np.array([.07,.72,.21],np.float32)
    q=c.max(2); k=np.where(q>.80,(.80+.20*(1-np.exp(-(q-.80)/.42)))/np.maximum(q,1e-4),1)[...,None]; c=c*k      # les éclats roulent jusqu'au blanc, sans tache ni saturation
    M=np.float32([[w/a.shape[1],0,fx-x0+.5*(w/a.shape[1]-1)],[0,hh/a.shape[0],fy-y0+.5*(hh/a.shape[0]-1)]]); s=g['flou']; ss=(max(s*s-.35,.05))**.5*a.shape[1]/w; w2=lambda z:cv2.warpAffine(cv2.GaussianBlur(z,(0,0),ss),M,(w+1,hh+1),flags=cv2.INTER_CUBIC if w>=a.shape[1] else cv2.INTER_AREA); a=np.clip(w2(a),0,1); c=np.maximum(w2(c),0)
    e=np.minimum(np.minimum.outer(np.arange(hh+1),np.full(w+1,1e9)),np.minimum.outer(np.full(hh+1,1e9),np.arange(w+1))); e=np.minimum(e,e[::-1,::-1]); e=np.clip(e/50,0,1).astype(np.float32); e=e*e*(3-2*e); a=a*e; c=c*e[...,None]
    X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x0+w+1,W),min(y0+hh+1,H); t=(slice(Y0,Y1),slice(X0,X1)); u=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); A,Cc=a[u],c[u]; F=bg[t]; L=lin(F); O=Cc+L*(1-A[...,None])
    plein=np.clip((A-.5)*2,0,1)
    if p in OMBRE:      # sous le poignet, le tissu qui est derrière reçoit l'ombre du bracelet
        k,sg,dx,dy=OMBRE[p]; e=PO.contour(PO.PH[p],1,np.linspace(-40,44,80))[0]; e=e[np.argsort(e[:,0])]; yy,xx=np.mgrid[Y0:Y1,X0:X1].astype(np.float32); sous=np.clip((yy-np.interp(xx,e[:,0],e[:,1]))/7,0,1); so=cv2.GaussianBlur(cv2.warpAffine(plein,np.float32([[1,0,dx*mm],[0,1,dy*mm]]),plein.shape[::-1]),(0,0),sg*mm); fo=1-k*np.clip(so*1.7,0,1)*sous; O=Cc+L*(1-A[...,None])*fo[...,None]
    if g['poils']:      # les poils qui étaient là passent sur le bord du bracelet, et s'arrêtent vite
        gr=F.mean(2)*255; hf=gr-cv2.GaussianBlur(gr,(0,0),7); poil=np.clip((-hf-7)/26,0,1); di=cv2.distanceTransform((A>.97).astype(np.uint8),cv2.DIST_L2,5); bord=np.clip(1-di/(1.15*mm),0,1)*(di>0); yy,xx=np.mgrid[Y0:Y1,X0:X1]; ray=np.hypot(xx-C[p][0],yy-C[p][1])/mm; bord=bord*np.clip((ray-23.5)/2,0,1); O=O*(1-g['poils']*(poil*bord)[...,None])
    z=np.random.default_rng(3).normal(0,1,(*A.shape,1)).astype(np.float32); z=cv2.GaussianBlur(z,(0,0),.75)[...,None]*1.9; o=srgb(O)+z*g['grain']*plein[...,None]
    if des is not None:
        d=des[t]; m=man[t]; om=.50*cv2.GaussianBlur(des,(0,0),mm*.95)[t]+.36*cv2.GaussianBlur(des,(0,0),mm*.30)[t]; dehors=np.clip(1-d,0,1); o=srgb(lin(np.clip(o,0,1))*(1-np.clip(om,0,.8)*plein*dehors)[...,None]); o=o*(1-d[...,None])+m*d[...,None]
    I=bg.copy(); I[t]=np.clip(o,0,1); return I
def cadre(I,p,q,W=1600):
    x,y,w,h=CADRES[p][q] if isinstance(q,str) else q; J=I[y:y+h,x:x+w]; k=W/w; return np.clip(cv2.resize(J,(W,round(h*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LANCZOS4)*255+.5,0,255).astype(np.uint8)
def zoom(I,p,mmx=(-30,34),mmy=(40,-32),W=1100):
    c,mm=C[p],MM[p]; x0,x1=int(c[0]+mmx[0]*mm),int(c[0]+mmx[1]*mm); y0,y1=int(c[1]-mmy[0]*mm),int(c[1]-mmy[1]*mm); return cadre(I,p,(max(x0,0),max(y0,0),x1-max(x0,0),y1-max(y0,0)),W)
if __name__=='__main__':
    p,f,out=sys.argv[1:4]; I=poser(p,f); cv2.imwrite(out,zoom(I,p) if len(sys.argv)<5 else cadre(I,p,sys.argv[4]),[1,93])
