"""la photo à la chemise rayée, en couleurs et sans son ancienne montre. La lumière vient de la retouche en gris (porte/fond.py), la couleur est prolongée zone par zone."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np
R=LAB+'porte-gris/base/'; I=cv2.imread(R+'base.png').astype(np.float32); N=cv2.imread(R+'net.png',0).astype(np.float32); G=cv2.imread(R+'gris.png',0).astype(np.float32); H,W=G.shape
g0=cv2.transform(I,np.array([[.02,.18,.80]]))
trou=np.abs(N-g0)>1.2; trou=cv2.morphologyEx(trou.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))); trou=cv2.dilate(trou,np.ones((9,9)))>0
from scipy.interpolate import CubicSpline
def courbe(P,n=60): P=np.array(P,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; return CubicSpline(t,P)(np.linspace(0,t[-1],n))
haut=courbe([(1340,1560),(1378,1625),(1423,1700),(1500,1783),(1578,1855),(1648,1915)]); bas=courbe([(877,2080),(985,2146),(1088,2266),(1240,2390),(1330,2490)])
p=np.zeros((H,W),np.uint8); cv2.fillPoly(p,[np.round(np.vstack([haut,[(1700,2300)],bas[::-1],[(870,1700)]])*8).astype(np.int32)],255,cv2.LINE_AA,3); peau=p>127
def remplir(v,ok,n=80):
    if min(v.shape[:2])>20:
        s=(v.shape[1]//2,v.shape[0]//2); w=ok.astype(np.float32); a=cv2.resize(v*w[...,None],s,interpolation=cv2.INTER_AREA); ww=cv2.resize(w,s,interpolation=cv2.INTER_AREA); r=remplir(a/np.maximum(ww,1e-3)[...,None],ww>.3,n); v=np.where(ok[...,None],v,cv2.resize(r,v.shape[1::-1],interpolation=cv2.INTER_LINEAR))
    for _ in range(n): v=np.where(ok[...,None],v,cv2.blur(v,(3,3)))
    return v
def zone(z):
    z2=cv2.erode(z.astype(np.uint8),np.ones((9,9)))>0; ok=z2&~trou; f=lambda a:cv2.GaussianBlur(a*ok[...,None] if a.ndim==3 else a*ok,(0,0),14); w=f(np.ones_like(G)); M=f(I)/np.maximum(w,1e-4)[...,None]; m=f(g0)/np.maximum(w,1e-4); s=ok&(w>.7)
    x=(g0/np.maximum(m,1)-1)[s]; B=[float((x*(I[...,c]/np.maximum(M[...,c],1)-1)[s]).sum()/(x*x).sum()) for c in range(3)]; print('pentes',[round(b,2) for b in B])
    q=M/np.maximum(m,1)[...,None]; b=(slice(1100,2620),slice(700,1900)); k=(w>.25)[b]; Q=q.copy(); Q[b]=remplir(q[b],k,60)
    n=cv2.GaussianBlur(N,(0,0),14); d=N/np.maximum(n,1)-1; return np.stack([Q[...,c]*n*(1+B[c]*d) for c in range(3)],-1)
S=zone(peau); T=zone(~peau); a=cv2.GaussianBlur(peau.astype(np.float32),(0,0),2.0)[...,None]; C=S*a+T*(1-a)
f=cv2.GaussianBlur(cv2.dilate(trou.astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),2.5)[...,None]; O=I*(1-f)+C*f
cv2.imwrite('base/chemise-net.png',np.clip(O,0,255).astype(np.uint8))
a=np.clip(O,0,255).astype(np.uint8); cv2.imwrite('/tmp/v.jpg',np.hstack([cv2.resize(a,(733,1100),interpolation=cv2.INTER_AREA),cv2.resize(a[1400:2600,760:1960],(1100,1100),interpolation=cv2.INTER_AREA)]),[1,92])
