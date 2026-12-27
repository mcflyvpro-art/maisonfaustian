"""la croix de Malte pas à pas, et les jeux en hauteur de tout ce qui tourne"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; from math import copysign; I_='imp' in sys.argv; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
IMP['on']=I_; geo.reset(); instant(**HEURES['instant']); F=DE.instant_train(7.6,Vector(B).normalized(),(5.9,6.9),(-.12,9.14))[0]
g=lambda n:[r for r in REG if r['nom']==n][0]; cx=g('croix')['p']; cr=g('croissant')['p']; gp=g('goupille'); pin=Point(gp['at']).buffer(.44); ax=atan2(F[0],F[1]); a=C=7.6; A=7.6/sqrt(2)
def cadran(p): return atan2(p[0],p[1])
base=cadran((gp['at'][0]-F[0],gp['at'][1]-F[1])); m=[9,9,9,9]; pire={}
# al : angle du doigt depuis la ligne des centres, côté croix ; la croix répond par sa loi
for k in range(-1800,1801):
    al=radians(k/10); th=ax+pi+al; d=th-base; be=atan2(A*sin(al),C-A*cos(al)) if abs(al)<=pi/4+1e-9 else copysign(pi/4,al)
    p=af.rotate(pin,-degrees(d),origin=F); c=af.rotate(cr,-degrees(d),origin=F); x=af.rotate(cx,degrees(be)+45,origin=(0,0))       # au repos (dessin) la croix est à 45° de la fente alignée
    for i,(u,v) in enumerate(((p,x),(c,x))):
        e=u.distance(v) if not u.intersects(v) else -u.intersection(v).area
        if e<m[i]: m[i]=e; pire[i]=round(degrees(al),1)
print('goupille / croix, jeu min',round(m[0],4),'à',pire[0],'° | disque de blocage / croix',round(m[1],4),'à',pire[1],'°')
for n in MONTRES:
    geo.reset(); MONTRES[n](**HEURES[n]); print('==',n); T_=[r for r in REG if r['t']=='pl']; bouge={'instant':('roue','pignon','barillet','renvoi','roue_doigt','croissant','croix','heure','minute'),'noir':('roue','obturateur','heure','minute'),'seance':('flasque_b','flasque_h','heure','minute')}[n]
    vu={}
    for r in T_:
        if r['nom'] not in bouge: continue
        c=r.get('c'); q=r['p'] if r['nom'] not in('heure','minute','obturateur','croissant') else Point(0,0).buffer(r['p'].hausdorff_distance(Point(0,0))) if r['nom']!='croissant' else r['p']
        for s in T_:
            if s is r or s['b']<.03 and s['z1']-s['z0']<.06: continue
            for lo,hi in ((r,s),(s,r)):
                e=hi['z0']-lo['z1']
                if -.001<=e<.13 and (q if lo is r else lo['p']).intersection(hi['p'] if lo is r else q).area>.02: k=(lo['nom'],'sous',hi['nom']); vu[k]=min(vu.get(k,9),round(e,3))
    for k,v in vu.items(): print('  ',*k,v)
