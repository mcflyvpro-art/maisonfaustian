"""contrôle : vu d'en haut et de quatre côtés, tombe-t-on toujours sur la bonne face d'une pièce ? (sinon elle paraît percée sur le site)"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; ARG=sys.argv[1:]; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
from mathutils.bvhtree import BVHTree
from collections import Counter
def test(dos=False,R=17.4,ferme=('verre','spirale','ruban')):
    bpy.context.view_layer.update(); V,F,N=[],[],[]
    for o in bpy.data.objects:
        if o.type!='MESH' or any(o.name.startswith(k) for k in ferme): continue
        k=len(V); M=o.matrix_world; V+=[M@v.co for v in o.data.vertices]; inv=M.determinant()<0
        for p in o.data.polygons: q=[k+i for i in p.vertices]; F.append(q[::-1] if inv else q); N.append(o.get('forme','?')+'/'+o.name.split('.')[0]+'/'+o.data.materials[p.material_index].name)
    T_=BVHTree.FromPolygons(V,F); c=Counter(); tot=0; s=-1 if dos else 1; lieu={}
    for d in ((0,0),(.6,0),(-.6,0),(0,.6),(0,-.6)):
        dr=Vector((d[0],d[1],-s)).normalized()
        for i in range(-116,117):
            for j in range(-116,117):
                x,y=i*.15,j*.15
                if hypot(x,y)>R: continue
                h=T_.ray_cast(Vector((x,y,0))-dr*30,dr)
                if h[0] is None: continue
                tot+=1
                if h[1].dot(dr)>0: c[N[h[2]]]+=1; lieu[N[h[2]]]=tuple(round(q,1) for q in h[0])
    return tot,c,lieu
if __name__=='__main__':
    for n in ARG or list(MONTRES)+['dos']:
        geo.reset()
        if n in MONTRES: MONTRES[n]();  F_('lunette'); dict(instant=lun_instant,noir=lun_noir,seance=lun_seance)[n]()
        else: F_('fond'); fond3(); dos3()
        t,c,l=test(n=='dos'); print('==',n,t,'rayons, à l envers :',sum(c.values()))
        for k,v in c.most_common(14): print('   ',k,v,l[k])
