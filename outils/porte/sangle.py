"""le bracelet serré sur la section relevée : une lanière tendue, qui part de la boîte, plonge, touche la peau et la suit.
Tout est calculé dans le plan (y, z), pour plusieurs x : le bracelet prend donc aussi la pente et l'amincissement du poignet."""
import numpy as np
from math import *
from poignets import *
YB=21.6; NX=np.array([-11.,-7.,-3.5,0.,3.5,7.,11.])
def bord(p,x,s,d,n=1440):
    """la section grossie de d, vue depuis le côté s (y vers l'extérieur)"""
    t=np.linspace(0,2*pi,n,endpoint=False); S=surface(p,float(x),t,d=d)[:,1:].copy(); S[:,0]*=s; return S
def tangente(S,q,th):
    """l'angle le plus plongeant qui ne traverse pas la section, en partant de q"""
    v=S-q; r=np.hypot(v[:,0],v[:,1]); a=np.arctan2(v[:,1],v[:,0]); a=np.where(a>pi/2,a-2*pi,a); a=np.where(a>th+.6,a-2*pi,a); k=r>.05; return a[k].max() if k.any() else th
def tendre(p,x,s,E,th0,pas,tour,n,d):
    """suite de points : chaque pas tourne d'au plus `tour`, sans jamais entrer dans la peau"""
    S=bord(p,x,s,d); c=S.mean(0); q=np.array(E,float); th=th0; P=[q.copy()]; T=[th]
    for k in range(n):
        # tangente extérieure depuis q : tous les points de la section restent du même côté
        v=S-q; a=np.arctan2(v[:,1],v[:,0]); ref=atan2(c[1]-q[1],c[0]-q[0]); da=(a-ref+pi)%(2*pi)-pi; r=np.hypot(v[:,0],v[:,1]); ok=r>max(.35,pas*.5)
        ta=ref+da[ok].max()                      # la tangente du côté extérieur
        while ta>th+pi: ta-=2*pi
        while ta<th-pi: ta+=2*pi
        th=max(th-(tour(k) if callable(tour) else tour),min(ta,th+radians(12))); q=q+pas*np.array([cos(th),sin(th)]); 
        # si le pas l'a fait entrer d'un cheveu, on ressort suivant la normale
        P.append(q.copy()); T.append(th)
    return np.array(P),np.array(T)
def depart(p,x,s,E,doux_,raide):
    """plus le poignet est loin sous l'attache, plus le bracelet part déjà penché"""
    S=bord(p,x,s,.2); v=S-np.array(E); a=np.arctan2(v[:,1],v[:,0]); a=np.where(a>pi/2,a-2*pi,a); k=np.clip((-degrees(a[(S[:,0]>E[0]-14)|(S[:,1]<-12)].max())-35)/45,0,1); return radians(doux_+(raide-doux_)*k)
def cuir(p,s,dr,lg=62.,pas=.25,eps=.12):
    """dessous du cuir : tableau [x][d] -> (y, z) et l'angle"""
    n=int(lg/pas); L=[]
    for x in NX:
        E=(YB-.3+dr,-3.2); P,T=tendre(p,x*s,s,E,depart(p,x*s,s,E,-12,-34),pas,lambda k:pas/1.6 if k*pas<8 else pas/6.,n,eps); L.append(np.c_[P,T])
    A=np.array(L); g=np.array([1,4,6,4,1])/16.
    for _ in range(3): B=A.copy(); B[:,2:-2]=sum(g[i]*A[:,i:A.shape[1]-4+i] for i in range(5)); A=B
    return A
class Pos:
    def __init__(s,A,pas=.25): s.A=A; s.pas=pas
    def __call__(s,d,x=0.):
        d=max(d,0); i=min(d/s.pas,s.A.shape[1]-1.001); i0=int(i); f=i-i0; j=np.clip(np.interp(x,NX,np.arange(len(NX))),0,len(NX)-1.001); j0=int(j); g=j-j0
        v=lambda j,i:s.A[j,i]; q=(v(j0,i0)*(1-f)+v(j0,i0+1)*f)*(1-g)+(v(j0+1,i0)*(1-f)+v(j0+1,i0+1)*f)*g; return q
EP=2.0; PM=4.75*20/35*2     # demi-épaisseur et pas des maillons
def acier(p,s,dr,n=9,eps=.12):
    """axes des maillons à x = -8 et x = +8 (repère du bracelet) : (n+1, 2, 2)"""
    L=[]
    for x in (-8.,8.):
        E=(YB-.24+dr,-2.6); P,T=tendre(p,x*s,s,E,depart(p,x*s,s,E,-18,-24),PM,radians(42),n,EP/2+.15+eps); L.append(P)
    return np.stack(L,1)
