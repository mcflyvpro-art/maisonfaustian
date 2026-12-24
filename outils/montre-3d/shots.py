import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from watch import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', '')
M={'garoupe':dict(dial='white',strap='black'),'esterel':dict(dial='black',strap='black',case='dlc'),'rade':dict(dial='silver',strap='grey',small_seconds=True)}
FACE_ENV=dict(garoupe=[(150,40,16,46,18,1.9),(-20,34,9,46,14,1.35),(90,74,34,9,14,.7),(-95,34,46,13,14,.03),(62,30,24,12,12,.03)],
 esterel=[(150,40,18,50,16,3.4),(-15,28,12,50,12,2.4),(90,70,40,10,14,1.2)],
 rade=[(150,40,16,46,18,1.9),(-20,34,9,46,14,1.35),(90,74,34,9,14,.6),(-95,34,46,13,14,.03),(62,30,24,12,12,.03)])
def R(name,w,h,k,spp,**kw):
    render(OUT+name+'.png',int(w*k),int(h*k),spp,**kw)
def face(m,k,spp,hi=False):
    reset(); build(hands=None,with_text=False,crystal=False,**M[m])
    env(FACE_ENV[m],base=.20 if m!='esterel' else .05); sun((.55,-.45,-1),{'garoupe':1.15,'esterel':.8,'rade':.7}[m],1.2)
    camera((0,0,40),(0,0,0),ortho=4.4 if hi else 8.8)
    R(f'{m}-face'+('-hi' if hi else ''),*((2400,2400) if hi else (1600,2000)),k,spp,transparent=True)
DARK=[(100,40,30,40,20,2.2),(-20,55,60,10,12,2.2),(200,20,14,50,14,1.8),(-60,8,50,5,6,1.2)]
def macro_esterel(k,spp,portrait=False):
    reset(); build(**M['esterel']); env(DARK,base=.012); ground(bsdf('g',.004,0,.25),-1.4)
    if portrait: camera((3.2,-6.6,4.6),(.35,-.55,.4),lens=92,fstop=.7,focus=(.3,-1.1,.5)); R('esterel-macro-p',1200,1800,k,spp)
    else: camera((4.2,-6.4,3.1),(-.35,-.15,.35),lens=88,fstop=.8,focus=(.2,-1.1,.5)); R('esterel-macro',2200,1300,k,spp)
def crown_esterel(k,spp):
    reset(); build(**M['esterel']); env(DARK+[(-14,14,10,22,14,.8)],base=.012); ground(bsdf('g',.004,0,.25),-1.4)
    camera((5.0,-5.4,2.7),(1.72,.0,.30),lens=150,fstop=.9,focus=(2.02,-.2,.42)); R('esterel-crown',1600,1600,k,spp)
PH=.35
def shutters(k,spp,portrait=False):
    reset(); w=build(strap_mode='flat',**M['garoupe'])
    ground(add_bump(bsdf('plaster',.8,0,.85),1.1,.25,.05),-.19)
    env([(150,42,40,40,30,.9),(20,40,40,40,30,.5)],base=.22); d=Vector((.72,-.5,-.62)).normalized(); sun(tuple(d),6.5,.45)
    blk=bsdf('slat',.02,0,.9); import mathutils
    # shutter slats, perpendicular to the sun, far enough to give clean soft-edged stripes
    c=-d*22; q=d.to_track_quat('-Z','Y'); mat=Matrix.Translation(c)@q.to_matrix().to_4x4()@Matrix.Rotation(radians(28),4,'Z')
    v=[];f=[]
    for i in range(-26,27):
        y=i*1.18+PH; b=len(v)
        for x,yy in ((-40,y-.30),(40,y-.30),(40,y+.30),(-40,y+.30)): v.append(tuple(mat@Vector((x,yy,0))))
        f.append((b,b+1,b+2,b+3))
    o=mesh_obj('slats',v,f,blk,None,None); o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False
    if portrait: camera((-.3,-7.5,15),(.1,-.1,0),lens=62,roll=24); R('shutters-p',1200,1800,k,spp)
    else: camera((-1.5,-7.5,15),(-1.55,.1,0),lens=64,roll=62,shift=(0,-.112)); R('shutters',2400,1350,k,spp)
def sub_rade(k,spp):
    reset(); build(**M['rade']); env([(95,38,34,40,22,1.9),(-25,50,50,10,12,1.9),(200,22,16,50,14,1.5)],base=.06); ground(bsdf('g',.02,0,.3),-1.4)
    camera((-2.6,-6.2,4.6),(.05,-.72,.45),lens=150,fstop=.9,focus=(0,-.8,.47)); R('rade-seconds',1600,1600,k,spp)
def macro_rade(k,spp,portrait=False):
    reset(); build(**M['rade']); env([(95,38,34,40,22,1.9),(-25,50,50,10,12,1.9),(200,22,16,50,14,1.5),(-90,10,60,6,8,1.0)],base=.10); ground(bsdf('g',.2,0,.4),-1.4)
    if portrait: camera((-3.0,-6.6,5.0),(.05,-.55,.4),lens=88,fstop=.8,focus=(0,-.9,.5)); R('rade-macro-p',1200,1800,k,spp)
    else: camera((-4.6,-6.0,3.4),(.25,-.1,.3),lens=88,fstop=.9,focus=(-.3,-1.0,.5)); R('rade-macro',2200,1300,k,spp)
def macro_garoupe(k,spp):
    reset(); build(**M['garoupe']); env([(95,42,40,45,26,1.3),(-20,50,50,14,14,1.6),(200,22,16,50,14,1.4),(-70,6,60,8,8,.02)],base=.35); ground(bsdf('g',.75,0,.6),-1.4); sun((.6,.35,-.7),2.2,1.5)
    camera((-3.6,-6.2,4.2),(-.1,-.25,.35),lens=100,fstop=.9,focus=(-.2,-.9,.5)); R('garoupe-macro',2200,1300,k,spp)
def lug_garoupe(k,spp):
    reset(); build(**M['garoupe']); env([(95,42,40,45,26,1.3),(-20,50,50,14,14,1.6),(200,22,16,50,14,1.4),(-70,6,60,8,8,.02)],base=.3); ground(bsdf('g',.75,0,.6),-1.4); sun((.6,.35,-.7),2.0,1.5)
    camera((-5.6,-5.4,2.9),(-1.0,-1.75,.2),lens=150,fstop=.9,focus=(-1.2,-1.75,.35)); R('garoupe-lug',1600,1600,k,spp)
def eclipse(k,spp,portrait=False):
    reset(); build(hands=None,with_text=False,crystal=True,strap_mode='worn',dial='black',strap='black',case='dlc')
    env([(128,14,34,16,12,16.0),(128,40,10,8,14,1.6)],base=0.0)
    if portrait: camera((0,0,40),(0,-.0,0),ortho=6.6); R('eclipse-p',1200,1800,k,spp)
    else: camera((0,0,40),(0,.0,0),ortho=6.2); R('eclipse',2200,1300,k,spp)
def profile(k,spp):
    reset(); build(**M['garoupe']); env([(90,58,60,14,14,2.6),(180,20,10,40,10,1.4),(0,20,10,40,10,1.2),(-90,30,50,5,6,1.6)],base=.0)
    camera((0,-14,.95),(0,0,.28),lens=100,fstop=1.6,focus=(0,-1.9,.3)); R('profile',2200,1300,k,spp)
ALL=dict(gf=lambda k,s:face('garoupe',k,s),ef=lambda k,s:face('esterel',k,s),rf=lambda k,s:face('rade',k,s),gh=lambda k,s:face('garoupe',k,s,True),
 em=macro_esterel,emp=lambda k,s:macro_esterel(k,s,True),ec=crown_esterel,sh=shutters,shp=lambda k,s:shutters(k,s,True),rs=sub_rade,rm=macro_rade,rmp=lambda k,s:macro_rade(k,s,True),gm=macro_garoupe,gl=lug_garoupe,cl=eclipse,clp=lambda k,s:eclipse(k,s,True),pr=profile)
if __name__=='__main__':
    k=float(sys.argv[1]); spp=int(sys.argv[2])
    for n in sys.argv[3:]: ALL[n](k,spp)
