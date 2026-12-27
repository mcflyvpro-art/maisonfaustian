"""vrais engrenages : dents en développante, module commun, centres à la distance juste, phase calculée. Angles depuis midi, sens des aiguilles."""
from math import *
import numpy as np
from shapely.geometry import Polygon, Point, LineString
from shapely import affinity as af
def _pol(r,a): return r*sin(a),r*cos(a)
def denture(N,m,phase=0.,jeu=.02,tete=1.,pied=1.22,alpha=radians(20),n=7):
    """roue pleine : N dents de module m. `phase` : angle du milieu de la dent 0. `jeu` : ce que l'on retire à l'épaisseur de chaque dent"""
    R=m*N/2; Rb=R*cos(alpha); Ra=R+tete*m; Rf=R-pied*m; inv=lambda x:tan(x)-x
    d0=(pi*m/2-jeu)/2/R+inv(alpha)                       # demi-épaisseur ramenée au cercle de base
    r0=max(Rb,Rf); f=[]
    for i in range(n+1): r=r0+(Ra-r0)*i/n; f.append((r,max(.004,d0-inv(acos(min(1,Rb/r))))))
    if Rf<Rb: f=[(Rf,f[0][1])]+f
    P=[]
    for k in range(N):
        a=phase+2*pi*k/N; P+=[_pol(r,a-d) for r,d in f]+[_pol(r,a+d) for r,d in f[::-1]]
    g=Polygon(P); c=.16*m; return g.buffer(-c,quad_segs=3).buffer(2*c,quad_segs=3).buffer(-c,quad_segs=3) if m>.2 else g
def suivre(Ni,rho,ci,Nj,cj):
    """phase de la roue j pour que ses creux reçoivent les dents de la roue i"""
    t=atan2(cj[0]-ci[0],cj[1]-ci[1]); return (t+pi-Ni/Nj*(rho-t)-pi/Nj)%(2*pi/Nj)
def placer(ci,di,cj,dj,pres):
    """point à di de ci et à dj de cj, le plus proche de `pres`"""
    dx,dy=cj[0]-ci[0],cj[1]-ci[1]; D=hypot(dx,dy); a=(di*di-dj*dj+D*D)/2/D; h=sqrt(max(0,di*di-a*a)); q=[(ci[0]+(a*dx+s*h*dy)/D,ci[1]+(a*dy-s*h*dx)/D) for s in (1,-1)]
    return min(q,key=lambda p:hypot(p[0]-pres[0],p[1]-pres[1]))
def vers(c,q,d): l=hypot(q[0]-c[0],q[1]-c[1]); return (c[0]+(q[0]-c[0])*d/l,c[1]+(q[1]-c[1])*d/l)
def evider(g,moyeu,jante,bras,larg,rot=0.):
    """fenêtres entre les bras ; les bras tournent de `rot`, sans déplacer les dents"""
    v=Point(0,0).buffer(jante,quad_segs=48).difference(Point(0,0).buffer(moyeu,quad_segs=32))
    for k in range(bras): a=rot+2*pi*k/bras; v=v.difference(LineString([(0,0),_pol(jante*1.05,a)]).buffer(larg/2,cap_style='flat'))
    c=min(.25,larg*.5); return g.difference(v.buffer(-c,quad_segs=5).buffer(c,quad_segs=5))
# ---------- les trains, au millimètre
MOD=.1325; MN=.1265
def instant_train(C,u,W1,W2):
    """doigt (90) -> pignons (32) -> roue et barillet (66) ; renvois (57 et 57)"""
    F=(-u[0]*C,-u[1]*C); w2=placer(F,MOD*(90+32)/2,W1,MOD*(66+32)/2,W2); s=lambda q:(lambda d:(2*d*u[0]-q[0],2*d*u[1]-q[1]))(q[0]*u[0]+q[1]*u[1]); return F,W1,w2,s(W1),s(w2)
NOIR_N=(76,68,88,48,34,46); NOIR_P=((3,0),(0,1),(1,5),(3,2),(2,4))       # qui entraîne qui
def noir_train():
    c=[(-6.35,4.55),(1.9,8.35),(-4.75,-7.1),(0.,0.),(2.2,-10.4),(8.35,5.3)]
    for i,j in NOIR_P: c[j]=vers(c[i],c[j],MN*(NOIR_N[i]+NOIR_N[j])/2)
    return c
