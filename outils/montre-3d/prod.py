"""python3 prod.py nom... ; COUCHES = pieces superposables de la personnalisation, PHOTOS = prises de vue"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pieces import *; import film
from film import STUDIO
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', ''); os.makedirs(OUT+'c',exist_ok=True)
CAD={'blanc':dict(dial='white'),'noir':dict(dial='black'),'argent':dict(dial='silver',small_seconds=True)}
BOI={'acier':'steel','noir':'dlc'}
BRA={'cuir-noir':'black','cuir-gris':'grey','cuir-blanc':'white','riz-acier':'riz','riz-noir':'riz-noir'}
ROT=(0,-26,26)
def rot(a): return [(az+a,)+tuple(r) for az,*r in STUDIO]
def done(n): return os.path.exists(OUT+n+'.png')
def corps(b,c,l):
    n=f'c/corps-{b}-{c}-{l}'
    if done(n): return
    reset(); build(hands=None,with_text=True,crystal=False,strap=None,case=BOI[b],**CAD[c]); env(rot(ROT[l]),base=.04); sun((.55,-.45,-1),2.7 if c=='blanc' else 1.5,1.2)
    camera((0,0,40),(0,0,0),ortho=4.9); render(OUT+n+'.png',1360,1360,20,transparent=True)
def bracelet(k,l):
    n=f'c/bracelet-{k}-{l}'
    if done(n): return
    reset(); build(hands=None,with_text=False,crystal=False,strap=BRA[k],dial='white',case='steel'); env(rot(ROT[l]),base=.04); sun((.55,-.45,-1),2.2,1.2)
    for o in bpy.data.objects:
        if o.type in ('MESH','FONT') and not o.name.startswith(('strap','stitches','riz')): o.is_holdout=True
    camera((0,0,40),(0,0,0),ortho=8.8); render(OUT+n+'.png',1280,1600,20,transparent=True)
def fond(b,spp=32):
    n=f'c/fond-{b}'
    if done(n): return
    reset(); r=link(bpy.data.objects.new('r',None)); mv=link(bpy.data.objects.new('mv',None),r); mv.location.z=-.42; movement(mv); caseback(r,rim=BOI[b])
    env(rot(10),base=.05); sun((.5,-.4,-1),1.0,3); camera((0,0,40),(0,0,0),ortho=4.9); render(OUT+n+'.png',1360,1360,spp,transparent=True)
BGS=.9
def eclate(i,n=26,spp=16,nm=None):
    nm=nm or f'c/eclate_{i:02d}'
    if done(nm): return
    q=film.ease(i/(n-1)); reset(); w=build(dial='white',strap=None,hands=(10,8,36),crystal=True,open_case=True); G={}
    for name,z in (('verre',3.05),('aiguilles',2.05),('cadran',1.15)): G[name]=link(bpy.data.objects.new(name,None),w); G[name].location.z=z*q
    if q>.02: lathe('crystal_bord',[(1.622,.655),(1.655,.655),(1.655,.695),(1.630,.690)],bsdf('bord',.75,.85,.06),w,seg=200)
    for o in list(w.children):
        k=o.name.split('.')[0]
        if k.startswith('crystal'): o.parent=G['verre']
        elif k in ('hour','minute','sec','cap'): o.parent=G['aiguilles']
        elif k in ('dial','tick','idx','text','sub','st'): o.parent=G['cadran']
    mv=link(bpy.data.objects.new('mv',None),w); mv.rotation_euler=(pi,0,0); mv.location.z=.44-1.75*q; movement(mv,20)
    fb=link(bpy.data.objects.new('fb',None),w); fb.rotation_euler=(pi,0,0); fb.location.z=.0-3.0*q; caseback(fb)
    for o in list(fb.children):
        if o.name.split('.')[0] in ('carrure','corne'): bpy.data.objects.remove(o)
    env(rot(20),base=.05); sun((.5,.5,-1),2.4,1.5)
    el=radians(24); az=radians(-112); d=Vector((cos(el)*cos(az),cos(el)*sin(az),sin(el))); t=Vector((.1,0,.32))
    camera(tuple(t+d*30),tuple(t),lens=36*30/9.2)
    nt=bpy.context.scene.world.node_tree; o=nt.nodes['World Output']; bg=nt.nodes['Background']; w2=nt.nodes.new('ShaderNodeBackground'); w2.inputs[0].default_value=(1,1,1,1); w2.inputs[1].default_value=BGS
    lp=nt.nodes.new('ShaderNodeLightPath'); mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); nt.links.new(bg.outputs[0],mx.inputs[1]); nt.links.new(w2.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0])
    render(OUT+nm+'.png',760,1400,spp)
def slats(d,ph=.35,step=1.18,half=.30,ang=28):
    blk=bsdf('slat',.02,0,.9); q=d.to_track_quat('-Z','Y'); mat=Matrix.Translation(-d*22)@q.to_matrix().to_4x4()@Matrix.Rotation(radians(ang),4,'Z'); v=[];f=[]
    for i in range(-26,27):
        y=i*step+ph; b=len(v)
        for x,yy in ((-40,y-half),(40,y-half),(40,y+half),(-40,y+half)): v.append(tuple(mat@Vector((x,yy,0))))
        f.append((b,b+1,b+2,b+3))
    o=mesh_obj('slats',v,f,blk,None,None); o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False
def plaster(z=-.19): ground(add_bump(bsdf('plaster',.78,0,.85),1.1,.25,.05),z)
DARK=[(100,40,30,40,20,2.2),(-20,55,60,10,12,2.2),(200,20,14,50,14,1.8),(-60,8,50,5,6,1.2)]
def P(n,w,h,spp=32): render(OUT+n+'.png',w,h,spp)
def garoupe_riz():
    reset(); build(dial='white',strap='riz',strap_mode='flat'); plaster(-.17); env(rot(0),base=.16); d=Vector((.72,-.5,-.62)).normalized(); sun(tuple(d),6.0,.45); slats(d,.1)
    camera((2.6,-8.2,7.6),(.25,-1.5,0),lens=92,roll=-16,fstop=1.1,focus=(.4,-1.9,.2)); P('garoupe-riz',1120,1400)
def esterel_riz():
    reset(); build(dial='black',strap='riz-noir',strap_mode='flat',case='dlc'); env(DARK,base=.012); ground(bsdf('g',.006,0,.22),-.17)
    camera((-3.6,-8.2,4.4),(-.1,-1.7,.1),lens=100,fstop=.9,focus=(-.2,-2.1,.2)); P('esterel-riz',1120,1400)
def rade_riz(large=False):
    reset(); build(dial='silver',small_seconds=True,strap='riz',strap_mode='flat'); env([(95,42,34,40,22,1.8),(-25,50,50,10,12,1.8),(200,22,16,50,14,1.5)],base=.05); ground(bsdf('g',.10,0,.35),-.17); sun((.6,.3,-.7),1.2,2)
    camera((3.4,-7.6,5.2),(.1,-1.3,.1),lens=96,roll=8,fstop=.9,focus=(.3,-1.5,.3))
    if large: bpy.data.objects.remove(bpy.context.scene.camera); camera((4.6,-7.0,3.9),(-.35,-1.55,.1),lens=88,roll=6,fstop=.9,focus=(.3,-1.6,.3)); P('rade-riz-large',1870,1105)
    else: P('rade-riz',1120,1400)
def mvt(portrait=False):
    reset(); r=link(bpy.data.objects.new('r',None)); mv=link(bpy.data.objects.new('mv',None),r); mv.location.z=-.42; movement(mv); caseback(r)
    env([(100,44,30,30,18,2.6),(-20,52,40,8,10,2.2),(200,24,12,46,12,1.8)],base=.012); ground(bsdf('g',.004,0,.25),-1.4)
    if portrait: camera((-2.0,-5.4,4.4),(-.02,-.28,0),lens=108,fstop=1.0,focus=(-.1,-.45,.05)); P('mouvement-p',1000,1500)
    else: camera((-2.7,-5.0,3.6),(.12,-.12,0),lens=92,fstop=1.0,focus=(-.2,-.6,.05)); P('mouvement',1870,1105)
def cuir(large=False):
    reset(); build(dial='white',strap='black',strap_mode='flat'); env(rot(0),base=.10); ground(bsdf('g',.6,0,.7),-.17); sun((.7,-.2,-.6),3,1)
    camera((3.2,-9.2,3.0),(.35,-3.5,0),lens=120,fstop=.8,focus=(.45,-3.6,.1))
    if large: bpy.data.objects.remove(bpy.context.scene.camera); camera((4.2,-8.8,2.7),(-.2,-3.1,0),lens=96,fstop=.8,focus=(.5,-3.4,.1)); P('cuir-large',1870,1105)
    else: P('cuir',1120,1400)
def seul(k):
    n=f'bracelet-{k}'
    if done(n): return
    reset(); build(hands=None,with_text=False,crystal=False,strap=BRA[k],dial='white',strap_mode='flat')
    for o in list(bpy.data.objects):
        if o.type in ('MESH','FONT') and not o.name.startswith(('strap','stitches','riz')): bpy.data.objects.remove(o)
    for o in bpy.data.objects:
        if o.type=='MESH' and o.parent is not None:
            hi=(sum((o.matrix_world@v.co).y for v in o.data.vertices)/len(o.data.vertices))>0 if False else None
    ground(add_bump(bsdf('plaster',.20,0,.85),1.1,.25,.05),-.19) if k=='cuir-blanc' else plaster(-.19)
    env(rot(0),base=.16); d=Vector((.72,-.5,-.62)).normalized(); sun(tuple(d),5.2,.6)
    camera((0,-4.6,18),(0,-3.55,0),lens=88,roll=-24); render(OUT+n+'.png',960,1200,24)
JOBS={'corps':lambda:[corps(b,c,l) for l in range(3) for b in BOI for c in CAD],'bra':lambda:[bracelet(k,l) for l in range(3) for k in BRA if l==0 or 'riz' in k],
 'fond':lambda:[fond(b) for b in BOI],'eclate':lambda:[eclate(i) for i in range(26)],'en':lambda:[eclate(k/2,nm=f'c/eclatn_{k:02d}') for k in range(1,51,2)],'gr':garoupe_riz,'er':esterel_riz,'rr':rade_riz,'mv':mvt,'mvp':lambda:mvt(True),'cuir':cuir,'cuirl':lambda:cuir(True),'rrl':lambda:rade_riz(True),'seul':lambda:[seul(k) for k in BRA]}
if __name__=='__main__':
    for j in sys.argv[1:]: JOBS[j]()
