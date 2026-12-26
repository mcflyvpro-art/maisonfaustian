"""les trois poignets, relevés sur les photos. Repère de la montre : x vers 3 h, y vers 12 h, z vers le verre (mm). La section est une ellipse
qui change le long du bras ; elle est réglée pour que son contour, vu de l'appareil, tombe sur le bord de la peau dans la photo."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import numpy as np, json, os
from math import *
from scipy.optimize import least_squares
from scipy.interpolate import CubicSpline
ICI=LAB+'porte/'; DIST=900; NS=3.0;          # NS : le dessus du poignet est plus plat qu'une ellipse
ZF=-5.95         # ZF : le fond de la boîte, posé sur la peau
def base(axe,tilt):
    """axe : angle de l'axe 3 h dans l'image (degrés, y vers le haut) ; tilt : direction du regard dans l'image du verre (x, y)"""
    z=np.array([*tilt,1.]); z/=np.linalg.norm(z); a=np.array([cos(radians(axe)),sin(radians(axe)),0.]); a[2]=-(a@z)/z[2]; a/=np.linalg.norm(a); return np.stack([a,np.cross(z,a),z],1)
PH={
 'chemise':dict(f=LAB+'porte-gris/base/base.png',c=(1269,2134),mm=11.2,axe=138.5,tilt=(-.001,-.565),rho=.74,psi=0.,
   haut=[(1303,1500),(1320,1540),(1345,1590),(1370,1640),(1393,1675),(1412,1703),(1576,1873),(1600,1881),(1625,1898),(1645,1915)],bas=[(850,2071),(880,2081),(905,2091),(935,2105),(960,2119),(985,2133),(1040,2181),(1100,2237),(1160,2291),(1215,2341),(1262,2385),(1285,2412),(1300,2435),(1325,2460)],coins=[(1416,1700),(1575,1866)]),
 'costume':dict(f=LAB+'porte-base/base/homme.png',c=(906,889),mm=11.7,axe=121.9,tilt=(.10,.12),rho=.74,psi=0.,
   haut=[(1000,435),(1035,490),(1060,535),(1085,580),(1106,625),(1130,672),(1152,718),(1174,766)],bas=[(427,890),(450,935),(475,975),(498,1006),(527,1062),(555,1117),(581,1170),(604,1215),(612,1262)],coins=[(1137,620),(1218,745)],coins2=[(468,1040),(565,1215)]),
 'soie':dict(f=LAB+'porte-base/base/femme.png',c=(857,869),mm=10.2,axe=158.9,tilt=(.02,.17),rho=.72,psi=0.,
   haut=[(522,513),(596,532),(670,544),(744,565),(780,575),(818,588),(848,607),(900,626),(960,649),(1010,671)],bas=[(448,1021),(522,1025),(560,1033),(596,1043),(663,1057),(740,1073),(820,1092),(905,1114)],coins=[(858,598),(1028,652)],coins2=[(672,1092),(862,1155)]),
}
for p in PH.values(): p['R']=base(p['axe'],p['tilt'])
def proj(p,P):
    Q=np.asarray(P,float)@p['R'].T; k=DIST/(DIST-Q[...,2]); return np.stack([p['c'][0]+p['mm']*k*Q[...,0],p['c'][1]-p['mm']*k*Q[...,1]],-1)
def section(p,x,w=None):
    """A, B, yc, zc, psi à la position x"""
    w=p['w'] if w is None else w; x=np.asarray(x,float); u=x/20; A=w[0]+w[1]*u+w[2]*u*u; yc=w[3]+w[4]*u+w[5]*u*u+w[7]*u**3+w[9]*u**4; B=A*p['rho']; ps=radians(p['psi']); h=np.sqrt((A*sin(ps))**2+(B*cos(ps))**2); return A,B,yc,ZF+p.get('pente',0)*x-h,ps
def surface(p,x,t,w=None,d=0.):
    A,B,yc,zc,ps=section(p,x,w); c_,s_=np.cos(t),np.sin(t); e=2/np.where(s_>0,NS,2.15); y=(A+d)*np.sign(c_)*np.abs(c_)**e; z=(B+d)*np.sign(s_)*np.abs(s_)**e; return np.stack([np.broadcast_to(x,np.broadcast(x,t).shape),yc+y*cos(ps)-z*sin(ps),zc+y*sin(ps)+z*cos(ps)],-1)
def contour(p,cote,xs,w=None,d=0.):
    """le bord vu de l'appareil. cote : +1 côté 12 h, -1 côté 6 h"""
    t=np.linspace(-pi/2,pi/2,721)+(0 if cote>0 else pi); S=surface(p,xs[:,None],t[None],w,d); I=proj(p,S); ax=proj(p,(1.,0,-15))-proj(p,(-1.,0,-15)); ax/=np.linalg.norm(ax); n=np.array([-ax[1],ax[0]]); s=proj(p,(0,1.,0))-proj(p,(0,0,0)); n*=np.sign(n@s)*cote; j=np.argmax(I@n,1); i=np.arange(len(xs)); return I[i,j],S[i,j]
def ecart(p,pts,cote,w):
    C,_=contour(p,cote,np.linspace(-42,45,88),w); out=[]
    for q in np.asarray(pts,float):
        a,b=C[:-1],C[1:]; ab=b-a; u=np.clip(((q-a)*ab).sum(1)/(ab**2).sum(1),0,1); e=a+u[:,None]*ab-q; k=np.argmin((e**2).sum(1)); out.append((ab[k][0]*e[k][1]-ab[k][1]*e[k][0])/np.linalg.norm(ab[k])*cote)
    return np.array(out)
def regler(p,w0=(28,0,0,0,0,0,0,0,0,0)):
    f=lambda w: np.r_[ecart(p,p['haut'],-1,w),ecart(p,p['bas'],1,w),np.array(w[2:])*(.6,0,.2,.6,.8,.8,1.5,1.5)]
    r=least_squares(f,w0,loss='soft_l1',f_scale=4); p['w']=r.x; return ecart(p,p['haut'],-1,r.x),ecart(p,p['bas'],1,r.x)
for p in PH.values(): p['res']=regler(p)
if __name__=='__main__':
    for n,p in PH.items(): print(n,'w',p['w'].round(2),'haut',p['res'][0].round(1),'bas',p['res'][1].round(1),'section x=0',[round(float(v),2) for v in section(p,0.)])
