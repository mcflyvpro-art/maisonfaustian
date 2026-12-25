"""gros plans : une image differente par usage. python3 macros.py nom [echelle spp]"""
import os
import sys; from math import *; from marque3d import *; import marque3d as M
OUT=os.path.dirname(os.path.abspath(__file__))+'/out/k/'; os.makedirs(OUT,exist_ok=True)
def PK(n,w,h,spp=20):
    p=OUT+n+'.png'
    if M.K==1 and os.path.exists(p): return
    M.film_scene(w,h,M.K,M.S or 14); s=bpy.context.scene; s.render.filepath=p; import time; T=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',p,round(time.time()-T,1),flush=True)
CLAIR=[(150,45,16,46,16,2.0),(-30,35,10,46,10,1.5),(210,18,10,46,10,.9)]
SOIR=[(100,40,24,40,18,2.6),(-20,40,30,14,12,2.2),(200,20,14,50,14,1.6)]
D={ # montre, lumiere, fond, camera, cible, focale, ouverture, point, taille
'main':(dict(dial='silver',small_seconds=True,strap='grey'),SOIR,.05,.02,(-1.5,-3.0,2.1),(.10,.30,.40),100,.9,(.15,.25,.5),(1300,1300)),
'heures':(dict(dial='white',strap='black'),CLAIR,.2,.5,(2.5,-5.4,3.2),(.72,-.62,.36),108,1.7,(.8,-.6,.42),(1300,1300)),
'carrure':(dict(dial='white',strap='black'),SOIR,.03,.02,(-7.4,-5.2,1.5),(-1.0,-1.05,.02),98,2.0,(-1.3,-1.4,.1),(1300,1300)),
'attache':(dict(dial='white',strap='black'),CLAIR,.12,.3,(3.3,-7.6,3.0),(.55,-2.55,-.05),105,2.0,(.6,-2.5,.05),(1300,1300)),
'soleil':(dict(dial='black',strap='black',case='black'),[(60,38,20,46,16,2.8),(-120,30,16,46,12,2.0)],.01,.01,(-1.0,-4.6,3.6),(-.35,.25,.35),88,1.4,(-.4,.2,.45),(1300,1300)),
'compteur':(dict(dial='silver',small_seconds=True,strap='grey'),CLAIR,.1,.3,(1.6,-3.5,2.4),(.12,-.72,.38),120,1.1,(.05,-.8,.42),(1300,1300)),
'maille':(dict(dial='silver',small_seconds=True,strap='riz'),SOIR,.05,.03,(-3.4,-7.4,3.4),(-.2,-2.7,-.05),96,1.8,(-.2,-2.7,.05),(1300,1300)),
'lunette':(dict(dial='black',strap='black'),SOIR,.05,.03,(4.4,3.0,2.7),(1.05,.62,.36),104,1.5,(1.2,.7,.45),(1300,1300)),
'dix':(dict(dial='white',strap='black'),CLAIR,.35,.6,(-.9,-4.4,5.2),(.05,.42,.40),86,1.6,(.05,.5,.45),(1900,1069)),
}
def faire(n):
    kw,lum,base,sol,cam,cib,foc,ouv,pt,(w,h)=D[n]; reset(); build(hands=(10,8,36),strap_mode='worn',**kw); ground(bsdf('g',sol,0,.5),-2.4); env(lum,base=base)
    camera(cam,cib,lens=foc,fstop=ouv,focus=pt); PK(n,w,h)
def affiche(n):
    """trois affiches de film, 2 par 3"""
    reset()
    if n=='a-rade':      # le cadran se leve sur la rade, comme un soleil
        w=build(dial='silver',strap=None,small_seconds=False,hands=(10,8,36)); w.rotation_euler=(radians(90),0,0); w.location=(0,0,.12)
        ground(add_bump(bsdf('mer',.006,0,.055,Specular_IOR_Level=.9),.75,.10,.05),0); env([(90,14,60,16,24,.9),(90,3,90,3,8,1.6),(-90,48,40,20,18,2.4),(-60,20,20,30,14,1.0)],base=.12)
        camera((0,-13.5,1.15),(0,0,.62),lens=74,fstop=5.6,focus=(0,-.3,.6)); PK('a-rade',1100,1650,16)
    if n=='a-garoupe':   # midi, plein soleil, ombre longue
        w=build(dial='white',strap='black',strap_mode='flat',hands=(10,8,36)); w.rotation_euler.z=radians(0); ground(add_bump(bsdf('sable',.80,0,.95),2.2,.16,.05),-.2); env([(140,60,40,30,30,1.2)],base=.5); sun((.80,-.42,-.42),4.2,.5)
        camera((0,-.2,40),(0,-.2,0),lens=36*40/11.4); PK('a-garoupe',1100,1650,16)
    if n=='a-esterel':   # la nuit, une crete
        w=build(dial='black',strap=None,case='black',hands=(10,8,36)); w.rotation_euler=(radians(62),radians(0),radians(0)); w.location=(0,0,-.55); ground(bsdf('n',.002,0,.2),-1.35); env([(90,24,80,5,8,3.2),(68,52,18,14,8,2.6)],base=.002); bpy.context.scene.world.cycles_visibility.camera=False
        camera((0,-12.5,2.0),(0,0,.55),lens=80,fstop=2.0,focus=(0,-.6,.6)); PK('a-esterel',1100,1650,16)
A=['a-rade','a-garoupe','a-esterel']; ORDRE=['a-rade','a-garoupe','a-esterel','heures','carrure','attache','soleil','compteur','maille','dix','lunette','main']
if __name__=='__main__':
    a=sys.argv[1:]
    if len(a)>1: M.K=float(a[1]); M.S=int(a[2])
    for n in a[0].split(',') if a[0]!='tout' else ORDRE: (affiche if n in A else faire)(n)
