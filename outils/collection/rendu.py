import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; A=sys.argv[1:]; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
import types

def cam(loc,cible,lens,ouv=None,net=None,roll=0):
    c=W.camera(loc,cible,lens=lens*10,roll=roll); d=c.data; d.sensor_width=360; d.clip_start=1; d.clip_end=20000
    if ouv: d.dof.use_dof=True; d.dof.aperture_fstop=lens*10e-3/(2*ouv); d.dof.focus_distance=(Vector(net)-Vector(loc)).dot((Vector(cible)-Vector(loc)).normalized())
    return c
def sol(c,r,z,col=None):
    m,nt,b=matieres.base('sol',c,0,r); 
    if col: b.inputs['Base Color'].default_value=(*col,1)
    s=4000; return maille('sol',[(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[(0,1,2,3)],'sol',None,None)
CUIR=dict(instant='noir',noir='noir',seance='marron')
def scene(n,mode='plat',cuir=None,arriere=False,**kw):
    geo.reset(); o=MONTRES[n](**kw); b=boite3(n,arriere,cuir=cuir or CUIR[n],mode=mode); habiller(n); return o,b
if __name__=='__main__':
    for n in A[1:]:
        o,b=scene(n,arriere=A[0]=='dos'); W.SEUIL=.06
        if A[0]=='face':
            for q in b:
                if q.name.startswith('verre'): q.hide_render=True
            W.env([(140,50,30,34,16,2.6),(-36,34,20,50,16,1.9),(60,62,20,16,12,1.1)],.16); W.sun((.45,-.45,-.8),2.2,3)
            d=bpy.data.cameras.new('c'); d.type='ORTHO'; d.ortho_scale=50; c=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(c); c.location=(0,0,200); bpy.context.scene.camera=c; W.render(f'/tmp/f-{n}.png',900,900,10)
        elif A[0]=='dos':
            W.env([(140,-50,30,34,16,2.6),(-36,-34,20,50,16,1.9),(60,-62,20,16,12,1.1)],.22); W.sun((.45,-.45,.8),2.2,3); d=bpy.data.cameras.new('c'); d.type='ORTHO'; d.ortho_scale=50; c=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(c); c.location=(0,0,-200); c.rotation_euler=(0,pi,0); bpy.context.scene.camera=c; W.render(f'/tmp/d-{n}.png',900,900,10)
        else:
            sol(.30,.45,-9.6,(.27,.26,.25)); W.env([(140,46,20,30,14,3.2),(-30,26,8,50,8,2.4),(205,22,10,40,8,1.6),(75,30,30,14,10,1.5)],.10); W.sun((.5,-.35,-.7),2.0,2); cam((-34,-92,88),(0,-.5,0),88,.9,(0,-6,2)); W.render(f'/tmp/t-{n}.png',900,900,10)
