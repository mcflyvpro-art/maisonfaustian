"""contrôle : le dessus de chaque plaque est-il complet, et tourné vers le haut ? Compare l'aire des triangles à celle du dessin."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; ARG=sys.argv[1:]; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
import geo
BAD=[]
_p=geo.plaque
def plaque_(nom,poly,z0,z1,m,parent=None,biseau=.1,bord=None,res=1,pas=None,bombe=None):
    o=_p(nom,poly,z0,z1,m,parent,biseau,bord,res,pas,bombe)
    b=min(biseau,(z1-z0)/2*.96); 
    up=dn=0.
    for f in o.data.polygons:
        if f.normal.z>.9995 and f.material_index==0 and not bombe: up+=f.area
        if f.normal.z<-.9995 and f.material_index==0 and not bombe: dn+=f.area
    if not bombe:
        a=poly.simplify(.004).buffer(-b,join_style='mitre',mitre_limit=3.).area
        # faces du dessus vues par en dessous : orientées à l'envers
        zc=[(f.center.z,f.normal.z,f.area) for f in o.data.polygons if abs(f.normal.z)>.9995]; h=max((z for z,_,_ in zc),default=0); l=min((z for z,_,_ in zc),default=0)
        env=sum(s for z,n,s in zc if z>h-.002 and n<0)+sum(s for z,n,s in zc if z<l+.002 and n>0); T_=sum(s for z,n,s in zc if z>h-.002 and n>0); D_=sum(s for z,n,s in zc if z<l+.002 and n<0)
        if env>.01 or abs(T_-a)/max(a,.01)>.03 or abs(D_-a)/max(a,.01)>.03: BAD.append((FO['n'],nom,round(a,2),round(T_,2),round(D_,2),round(env,2)))
    return o
for mod in (geo,sys.modules['base3'],sys.modules['montres3']):
    if hasattr(mod,'plaque'): mod.plaque=plaque_
if __name__=='__main__':
    for n in ARG or list(MONTRES)+['dos','bracelet']:
        BAD.clear(); geo.reset()
        if n in MONTRES: MONTRES[n]()
        elif n=='dos': dos3(); fond3()
        else: maillon(); attache3(); fermoir()
        print('==',n,'à revoir :',len(BAD))
        for b in BAD: print('   %-12s %-14s dessin %.2f  dessus %.2f  dessous %.2f  à l envers %.2f'%b)
