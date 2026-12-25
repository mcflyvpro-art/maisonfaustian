"""la photo de poignet, sans la montre ni la marque brodée. Sortie : base/net.png (gris 8 bits)"""
import cv2,numpy as np
I=cv2.imread('base/base.png'); G=cv2.transform(I,np.array([[.02,.18,.80]])).astype(np.float32); H,W=G.shape
O=np.array([900,1640])
def poly(*p,o=O):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round((np.array(p)+o)*8).astype(np.int32)],255,cv2.LINE_AA,3); return m>127
def dil(m,n): return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,)*2))>0
def membrane(img,m,it=None):
    """valeurs du bord prolongées sans pli (équation de Laplace, du grossier au fin)"""
    ys,xs=np.where(m); y0,y1,x0,x1=max(ys.min()-3,0),min(ys.max()+4,H),max(xs.min()-3,0),min(xs.max()+4,W)
    a=img[y0:y1,x0:x1].copy(); k=m[y0:y1,x0:x1]
    def res(a,k,n):
        if min(a.shape)>24:
            s=(max(a.shape[1]//2,2),max(a.shape[0]//2,2)); w=(~k).astype(np.float32); aw=cv2.resize(a*w,s,interpolation=cv2.INTER_AREA); ww=cv2.resize(w,s,interpolation=cv2.INTER_AREA); kk=ww<.02
            r=res(np.where(kk,0,aw/np.maximum(ww,1e-3)),kk,n); a=np.where(k,cv2.resize(r,a.shape[::-1],interpolation=cv2.INTER_LINEAR),a)
        for _ in range(n): a=np.where(k,cv2.blur(a,(3,3),borderType=cv2.BORDER_REPLICATE),a)
        return a
    out=img.copy(); out[y0:y1,x0:x1]=res(a,k,60); return out
def cloner(img,m,interdit,dys,dxs,ring=14):
    """recopie le tissu le plus proche, en suivant les rayures, puis raccorde les valeurs au bord"""
    bord=dil(m,ring)&~dil(m,2)&~interdit; ys,xs=np.where(bord); ym,xm=np.where(m); best=(1e9,)
    if len(ys)<20: print('bord vide',len(ys)); return img
    flou=cv2.GaussianBlur(img,(0,0),18); hf=img-flou
    for dy in dys:
        for dx in dxs:
            yy,xx=ym+dy,xm+dx
            if yy.min()<0 or yy.max()>=H or xx.min()<0 or xx.max()>=W or interdit[yy[::7],xx[::7]].any(): continue
            y2,x2=ys+dy,xs+dx
            if y2.min()<0 or y2.max()>=H or x2.min()<0 or x2.max()>=W: continue
            e=np.abs(hf[y2[::3],x2[::3]]-hf[ys[::3],xs[::3]]).mean()
            if e<best[0]: best=(e,dy,dx)
    e,dy,dx=best; print('recopie',best)
    S=np.roll(img,(-dy,-dx),(0,1)); d=membrane(np.where(m,0,img-S).astype(np.float32),m)
    f=cv2.GaussianBlur(dil(m,2).astype(np.float32),(0,0),1.6); return img*(1-f)+(S+d)*f
R=range
# 1. la marque brodée : le haut vient du tissu juste au-dessus, le bas de celui d'en dessous
marque=poly((1530,1330),(1610,1312),(1628,1330),(1622,1420),(1642,1480),(1630,1625),(1500,1625),(1490,1430),(1482,1400),(1495,1370),o=0); marque=dil(marque,8); rien=np.zeros_like(marque)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def aligner(dy,d0):
    """décalage mesuré tout autour du trou, puis prolongé dedans : les rayures se raccordent des quatre côtés"""
    from scipy.interpolate import RBFInterpolator
    hf=G-cv2.GaussianBlur(G,(0,0),16); hf=cv2.GaussianBlur(hf,(0,0),1.6); libre=~dil(marque,2); P,D=[],[]
    for cy in R(1270,1691,30):
        for cx in R(1440,1691,24):
            t=(slice(cy-26,cy+27),slice(cx-26,cx+27)); k=libre[t]
            if k.mean()<.45 or not dil(marque,34)[cy,cx]: continue
            ref=hf[t]; e=[(np.abs(hf[cy+dy-26:cy+dy+27,cx+d-26:cx+d+27]-ref)*k).sum()/k.sum() for d in R(d0-20,d0+21)]
            i=int(np.argmin(e)); P.append((cx,cy)); D.append(d0-20+i)
    P=np.array(P,float); D=np.array(D,float); med=np.median(D); ok=np.abs(D-med)<14; print('marque',len(D),ok.sum(),med,D.min(),D.max())
    f=RBFInterpolator(P[ok]/100,D[ok],smoothing=.35,kernel='thin_plate_spline'); gx,gy=np.meshgrid(np.arange(1440,1701,10),np.arange(1260,1701,10)); z=f(np.c_[gx.ravel(),gy.ravel()]/100).reshape(gx.shape).astype(np.float32)
    dx=np.full_like(G,float(med)); dx[1260:1701,1440:1701]=cv2.resize(z,(261,441),interpolation=cv2.INTER_CUBIC)
    return cv2.remap(G,xx+dx,yy+dy,cv2.INTER_CUBIC)
S1=aligner(-20,214); m=marque
f=cv2.GaussianBlur(dil(marque,5).astype(np.float32),(0,0),6); G=G*(1-f)+(S1+membrane(np.where(m,0,cv2.GaussianBlur(G-S1,(0,0),9)).astype(np.float32),dil(m,14)))*f
# 2. l'ancienne montre et son bracelet
montre=poly((352,252),(400,268),(520,58),(548,60),(684,205),(682,232),(590,440),(600,490),(560,540),(330,752),(270,752),(60,590),(52,515),(165,435),(160,385),(200,368),(240,395))
montre=dil(montre,9)
def courbe(P,n=60):
    P=np.array(P,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; from scipy.interpolate import PchipInterpolator as C, CubicSpline as Q
    u=np.linspace(0,t[-1],n); q=Q(t,P); return q(u)
haut=courbe([(1340,1560),(1378,1625),(1423,1700),(1500,1783),(1578,1855),(1648,1915)]); bas=courbe([(877,2080),(985,2146),(1088,2266),(1240,2390),(1330,2490)])
poignet=poly(*haut.tolist(),(1650,2300),*bas[::-1].tolist(),(870,1700),o=0)
bordure=cv2.GaussianBlur(poignet.astype(np.float32),(0,0),2.2)
# tissu derrière, de chaque côté du poignet
main=poly((0,900),(820,1000),(1180,1250),(1340,1560),(1500,1900),(1700,2700),(1240,2420),(985,2160),(0,2000),o=0)
interdit=dil(montre,3)|main|dil(poignet,7)
tissu=montre&dil(~poignet,8)
n,lab=cv2.connectedComponents(tissu.astype(np.uint8)); T=G.copy()
for k in R(1,n):
    c=lab==k
    if c.sum()<60: continue
    y,x=np.where(c); print('tissu',k,c.sum(),x.min(),x.max(),y.min(),y.max(),flush=True)
    T=cloner(T,c,interdit,R(-420,430,5),R(-90,91,3),12)
# peau : lumière prolongée, grain et poils repris du dos de la main
P=G.copy(); mp=montre|(dil(montre,40)&~poignet); mp=montre.copy()
L=membrane(np.where(poignet|~montre,G,0),montre); 
# le tissu ne doit pas éclairer la peau : on isole d'abord le poignet
Gp=G.copy(); hors=~cv2.erode(poignet.astype(np.uint8),np.ones((13,13))).astype(bool)
doux=cv2.GaussianBlur(np.where(montre|hors,0,G),(0,0),7)/np.maximum(cv2.GaussianBlur((~(montre|hors)).astype(np.float32),(0,0),7),.05); L=membrane(np.where(montre|hors,G,doux),montre|hors&dil(montre,120)); L=cv2.GaussianBlur(L,(0,0),6)*montre+L*~montre
hf=G-cv2.GaussianBlur(G,(0,0),26)
def tex(dx,dy): return np.roll(hf,(-dy,-dx),(0,1))
# peau reprise par touches : dos de la main à gauche, avant-bras à droite
g=np.random.default_rng(4); bon=~(dil(montre,8)|hors); clair=cv2.GaussianBlur(G,(0,0),26)
def touches(rr_,pas,lieu,tri):
    yb,xb=np.mgrid[-rr_:rr_+1,-rr_:rr_+1]; f=np.clip((rr_-np.hypot(yb,xb))/(rr_*.36),0,1).astype(np.float32); f=f*f*(3-2*f)
    ok=np.argwhere((cv2.erode(bon.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*rr_+1,)*2))>0)&lieu); print('prises',rr_,len(ok))
    A=np.zeros_like(G); N=np.zeros_like(G); B=np.zeros_like(G)+1e-6
    for cy in R(1600,2500,pas):
        for cx in R(860,1720,pas):
            if not zone[cy,cx]: continue
            y,x=ok[g.integers(len(ok))]; t=(slice(cy-rr_,cy+rr_+1),slice(cx-rr_,cx+rr_+1)); p=hf[y-rr_:y+rr_+1,x-rr_:x+rr_+1]/clair[y,x]
            A[t]+=p*f; N[t]+=f; B[t]+=f**2
    return A/np.sqrt(B)*np.clip(N,0,1)
zone=dil(montre,30)
Ag=touches(95,62,poly((1000,1500),(1400,1640),(1420,1760),(1220,2010),(1000,2010),o=0),0)
Ad=touches(52,34,poly((1440,1980),(1670,1890),(1670,2620),(1380,2400),o=0),1)
w=1/(1+np.exp(-((xx-1400)*.72+(yy-2130)*.69)/40)); A=(Ag*(1-w)+Ad*w)*L
P=L+A*.95
fm=np.clip(cv2.GaussianBlur(dil(montre,9).astype(np.float32),(0,0),6)*1.25-.12,0,1)
peau=G*(1-fm)+P*fm
fT=cv2.GaussianBlur(dil(montre,3).astype(np.float32),(0,0),2.5); zoneN=dil(montre,26); dehors=T*fT+G*(1-fT)
net=np.where(zoneN,peau*bordure+dehors*(1-bordure),G)
cv2.imwrite('base/net.png',np.clip(net,0,255).astype(np.uint8)); cv2.imwrite('base/gris.png',np.clip(G,0,255).astype(np.uint8))
c=np.clip(net,0,255).astype(np.uint8)[1200:2600,700:1900]; cv2.imwrite('/tmp/v.jpg',c)
