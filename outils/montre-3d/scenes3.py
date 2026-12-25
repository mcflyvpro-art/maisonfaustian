"""python3 scenes3.py nom [echelle spp] ; nouvelles prises de vue (dec. 2026)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pieces import *
from film import STUDIO
OUT=os.path.dirname(os.path.abspath(__file__))+'/out/n/'
K=1.0; S=None
def P(n,w,h,spp=28,**kw):
    if K==1 and os.path.exists(OUT+n+'.png'): return
    render(OUT+n+'.png',int(w*K),int(h*K),S or spp,**kw)
def rot(a): return [(az+a,)+tuple(r) for az,*r in STUDIO]
M={'garoupe':dict(dial='white',strap='black'),'esterel':dict(dial='black',strap='black',case='dlc'),'rade':dict(dial='silver',strap='grey',small_seconds=True)}
NUIT=[(100,40,30,40,20,2.2),(-20,55,60,10,12,2.2),(200,20,14,50,14,1.8),(-60,8,50,5,6,1.2)]
def grp(names,x,y,z=0,r=0,tilt=None):
    """sort du modele les pieces dont le nom commence par ... et les pose ailleurs"""
    e=link(bpy.data.objects.new('g',None)); e.location=(x,y,z); e.rotation_euler=(radians(tilt[0]) if tilt else 0,radians(tilt[1]) if tilt else 0,radians(r))
    for o in list(bpy.data.objects):
        if o.type in('MESH','FONT','CURVE') and o.parent and o.parent.name.startswith('watch') and o.name.split('.')[0] in names: o.parent=e
    return e
def trio():
    reset()
    for m,x,y,r in (('garoupe',-4.9,.0,-9),('esterel',.1,.0,-9),('rade',5.1,.0,-9)):
        w=build(strap_mode='flat',**M[m]); w.location=(x,y,0); w.rotation_euler.z=radians(r)
    ground(add_bump(bsdf('sol',.16,0,.62),1.4,.22,.05),-.18)
    env([(150,42,40,40,26,1.5),(-25,46,40,10,14,1.6),(205,20,14,46,14,1.2)],base=.10); sun((.72,-.42,-.55),3.2,.9)
    camera((-3.4,-21,19.5),(.0,-.35,0),lens=66,fstop=1.6,focus=(0,-.6,.4)); P('trio',2200,1130)
def pieces(portrait=False):
    reset(); w=build(dial='white',strap='black',hands=(12,0,0),crystal=True,open_case=True,strap_mode='flat')
    G=(lambda x,y:(x,y)) if not portrait else (lambda x,y:(x,y))
    L=dict(strapA=(-7.4,0),strapB=(7.4,0)) 
    pos={'boite':(-4.0,2.3),'cadran':(.1,2.3),'mvt':(3.9,2.3),'verre':(-4.0,-2.3),'fond':(.1,-2.3),'main':(3.35,-2.3),'cour':(4.75,-2.3)}
    if portrait: pos={'boite':(-2.05,4.7),'cadran':(2.05,4.7),'mvt':(2.05,.55),'verre':(-2.05,.55),'fond':(-2.05,-3.6),'main':(1.5,-3.6),'cour':(3.0,-3.6)}
    grp(('mid','bezel','rehaut','lug','bar'),*pos['boite'],z=0)
    c=grp(('dial','tick','idx','text'),*pos['cadran'],z=-.36)
    grp(('crystal',),*pos['verre'],z=-.52)
    v=grp((),*pos['verre'],z=0)
    vm=bsdf('verre_bord',.55,0,.12,Transmission_Weight=.0,Alpha=.38); lathe('verre_bord',[(1.60,.0),(1.655,.0),(1.66,.02),(1.66,.10),(1.65,.115),(1.60,.12)],vm,v)
    gm=bsdf('verre_voile',.9,0,.03,Alpha=.10); lathe('verre_voile',[(1.6*k/40,.13+.085*(1-(k/40)**2.6)) for k in range(41)],gm,v,seg=200)
    x,y=pos['main']
    h=grp(('hour',),x-.62,y,z=-.40); h.location.y=y-.35
    h=grp(('minute',),x,y,z=-.44); h.location.y=y-.55
    h=grp(('sec','cap'),x+.52,y,z=-.48); h.location.y=y-.55
    c=grp(('crown',),pos['cour'][0],pos['cour'][1],z=1.95,tilt=(0,90)); c.location=(pos['cour'][0]-.305,pos['cour'][1],2.23)
    # bracelet : les deux brins, de part et d'autre
    for o in [o for o in bpy.data.objects if o.name.split('.')[0] in ('strap','stitches')]:
        up=max((v.co.y for v in o.data.vertices))>1; e=link(bpy.data.objects.new('g',None)); o.parent=e
        if portrait: e.rotation_euler.z=radians(0); e.location=(-40,0,0)
        else: e.rotation_euler.z=radians(0); e.location=((-7.05 if up else 7.05),(-6.1 if up else 6.1),0)
    r=link(bpy.data.objects.new('r',None)); r.location=(*pos['mvt'],.0); movement(r,-40)
    f=link(bpy.data.objects.new('f',None)); f.location=(*pos['fond'],.0); caseback(f)
    for o in list(bpy.data.objects):
        if o.parent==f and o.name.startswith(('corne','carrure','creux')): bpy.data.objects.remove(o)
    ground(add_bump(bsdf('sol',.17,0,.7),1.1,.18,.04),-.02)
    env([(140,46,44,44,28,1.7),(-30,40,20,50,12,1.7),(205,18,10,46,10,1.2)],base=.16); sun((.62,-.5,-.62),2.7,1.1)
    if portrait: camera((0,.55,60),(0,.55,0),lens=36*60/13.6); P('pieces-p',1200,1800)
    else: camera((0,0,60),(0,0,0),lens=36*60/16.8); P('pieces',2200,1375)
def aiguilles():
    reset(); build(hands=(10,8,36),**M['esterel']); env(NUIT+[(40,70,30,16,14,1.1)],base=.02)
    camera((2.0,-3.6,4.3),(-.02,.16,.5),lens=112,fstop=.9,focus=(-.1,.2,.55)); P('aiguilles',1500,1500)
def index_blanc():
    reset(); build(**M['garoupe']); env(rot(0),base=.10); sun((.55,-.45,-1),2.4,1.2)
    camera((-1.6,-2.2,4.8),(-.06,.86,.48),lens=118,fstop=1.0,focus=(0,.8,.5)); P('index',1500,1500)
def mvscene(z=-.42):
    reset(); r=link(bpy.data.objects.new('r',None)); mv=link(bpy.data.objects.new('mv',None),r); return r,mv
def finitions(which=None):
    MV=[(100,44,30,30,18,2.6),(-20,52,40,8,10,2.2),(200,24,12,46,12,1.8)]
    def f(n,loc,tgt,lens,foc,ra=-58,e=MV,fs=1.2):
        r,mv=mvscene(); movement(mv,ra); env(e,base=.03); camera(loc,tgt,lens=lens,fstop=fs,focus=foc); P(n,1100,1100)
    J=dict(
     cotes=lambda:f('fin-cotes',(-1.0,-2.4,5.2),(.62,-.02,.25),150,(.62,0,.28),ra=130),
     perlage=lambda:f('fin-perlage',(-1.2,-3.2,5.2),(-.86,-.36,.1),300,(-.86,-.34,.11),ra=-20,fs=2),
     anglage=lambda:f('fin-anglage',(-1.6,-2.2,4.6),(-.70,.0,.2),200,(-.70,.04,.26),ra=-20,fs=2),
    )
    def sol():
        reset(); build(hands=None,with_text=False,crystal=False,strap=None,dial='black',case='steel'); env([(130,40,16,30,16,5.0),(-50,34,7,34,12,1.6)],base=.015)
        camera((.35,.2,40),(.35,.2,.3),lens=36*40/2.1); P('fin-soleillage',1100,1100)
    def azu():
        reset(); build(hands=None,with_text=False,crystal=False,strap=None,**{k:v for k,v in M['rade'].items() if k!='strap'}); env(rot(10),base=.05); sun((.5,-.4,-1),1.0,1)
        camera((-.7,-3.0,4.6),(.06,-.72,.47),lens=215,fstop=1.4,focus=(0,-.74,.47)); P('fin-azurage',1100,1100)
    def sat():
        reset(); build(dial='white',strap='riz',strap_mode='flat'); env([(95,42,34,40,22,1.8),(-25,50,50,10,12,1.8),(200,22,16,50,14,1.5)],base=.05); ground(bsdf('g',.10,0,.35),-.17)
        camera((2.6,-7.4,4.0),(.42,-3.0,.05),lens=190,fstop=1.0,focus=(.45,-3.1,.05)); P('fin-satin',1100,1100)
    J.update(soleillage=sol,azurage=azu,satin=sat)
    for k in ([which] if which else J): J[k]()
def lumiere(frames=range(0,25)):
    """le cadran noir soleille, la lampe tourne de -120 a 120 degres"""
    reset(); build(hands=(10,8,36),crystal=False,strap=None,dial='black',case='steel')
    env([(90,40,16,30,16,4.2),(-90,34,7,34,12,.9)],base=.012)
    w=bpy.context.scene.world.node_tree; tx=[n for n in w.nodes if n.type=='TEX_ENVIRONMENT'][0]
    tc=w.nodes.new('ShaderNodeTexCoord'); mp=w.nodes.new('ShaderNodeMapping'); w.links.new(tc.outputs['Generated'],mp.inputs[0]); w.links.new(mp.outputs[0],tx.inputs[0])
    camera((0,-1.2,40),(0,0,.3),lens=36*40/5.2); bpy.context.scene.render.use_persistent_data=True
    for i in frames:
        if os.path.exists(OUT+f'lum_{i:02d}.png') and K==1: continue
        mp.inputs['Rotation'].default_value=(0,0,radians(-120+10*i)); P(f'lum_{i:02d}',1000,1000,16,transparent=True)
def lumiere_noire(frames=range(0,21)):
    """l'Esterel : la lampe tourne de -100 a 100 degres"""
    reset(); build(hands=(10,8,36),crystal=False,**{**M['esterel'],'strap':None})
    env([(90,40,16,30,16,7.0),(-90,34,7,34,12,2.2)],base=.02)
    w=bpy.context.scene.world.node_tree; tx=[n for n in w.nodes if n.type=='TEX_ENVIRONMENT'][0]
    tc=w.nodes.new('ShaderNodeTexCoord'); mp=w.nodes.new('ShaderNodeMapping'); w.links.new(tc.outputs['Generated'],mp.inputs[0]); w.links.new(mp.outputs[0],tx.inputs[0])
    camera((0,0,40),(0,0,.3),lens=36*40/5.0); bpy.context.scene.render.use_persistent_data=True
    for i in frames:
        mp.inputs['Rotation'].default_value=(0,0,radians(-100+10*i)); P(f'nuit_{i:02d}',1000,1000,16,transparent=True)
def balancier(frames=range(0,25)):
    """une demi-oscillation, de -A a +A ; rejouee a l'envers elle boucle"""
    r,mv=mvscene(); movement(mv,-24); env([(100,44,30,30,18,2.6),(-20,52,40,8,10,2.2),(200,24,12,46,12,1.8)],base=.02)
    bx,by=-.40,-.66; e=link(bpy.data.objects.new('bal',None),mv); e.location=(bx,by,0)
    for o in list(bpy.data.objects):
        if o.parent==mv and (o.name.startswith(('serge','bras','masselotte'))):
            o.parent=e; o.location.x-=bx; o.location.y-=by
    sp=[o for o in bpy.data.objects if o.name.startswith('spiral')][0]; pts=sp.data.splines[0].points; n=len(pts)
    camera((-1.9,-3.7,3.6),(-.36,-.55,.2),lens=128,fstop=1.3,focus=(-.40,-.72,.22)); s=bpy.context.scene; s.render.use_persistent_data=False
    A=radians(105)
    for i in frames:
        if isinstance(i,int) and os.path.exists(OUT+f'bal_{i:02d}.png') and K==1: continue
        th=-A*cos(pi*i/24); e.rotation_euler.z=th
        for k in range(n):
            t=k/(n-1); r_=.05+.20*t; a=2*pi*11*t+th*(1-t); c=1+.10*(th/A)*sin(pi*t); pts[k].co=(bx+r_*c*cos(a),by+r_*c*sin(a),.245,1)
        P(f'bal_{i:02d}' if isinstance(i,int) else f'bah_{int(i):02d}',880,880,12)
def profil():
    """les plans cotes : face et profil, un jeu par montre"""
    for m,c in (('',M['garoupe']),('-esterel',M['esterel']),('-rade',M['rade'])):
        c={**c,'strap':None}
        reset(); build(crystal=False,hands=(10,8,36),**c); env(rot(0),base=.04); sun((.55,-.45,-1),2.4 if not m else 1.5,1.2)
        camera((0,0,40),(0,0,0),lens=36*40/5.4); P('plan'+m,1600,1600,transparent=True)
        if m=='-rade': continue
        reset(); build(crystal=True,hands=(10,8,36),**c); r=bpy.data.objects['watch']
        lathe('fond',[(1.56,.02),(1.545,-.03),(1.50,-.075),(1.40,-.105),(1.36,-.108),(1.2,-.122),(0,-.13)],bsdf('f',.7 if not m else .085,1,.10),r)
        env([(70,40,30,30,16,2.6),(-70,40,30,30,16,2.6),(0,70,60,12,12,1.6),(0,6,60,8,8,.5)],base=.10)
        camera((40,0,.24),(0,0,.24),lens=36*40/5.4); P('profil'+m,2000,560,transparent=True)
def ecrin():
    reset(); w=build(strap_mode='worn',**M['garoupe']); w.location=(0,0,.62); 
    cuir=leather('ecrin',.012,.5); vel=add_bump(bsdf('velours',.30,0,.95,Sheen_Weight=.6,Sheen_Roughness=.4),60,.3,.01); st=bsdf('jonc',.8,1,.1)
    R=6.0; H=2.6; z=-3.9
    # base ronde, bord en cuir, jonc d'acier, coussin
    lathe('base',[(0,z),(R-.2,z),(R,z+.2),(R,z+H-.12),(R-.1,z+H),(R-.34,z+H),(R-.42,z+H-.1),(R-.42,z+1.2)],cuir,None)
    lathe('jonc',[(R-.02,z+H-.34),(R+.05,z+H-.30),(R+.05,z+H-.20),(R-.02,z+H-.16)],st,None)
    lathe('fondv',[(R-.4,z+1.1),(5.0,z+1.45),(4.4,z+1.5),(0,z+1.5)],vel,None)
    c=lathe('coussin',catmull([(0,-1.55),(3.2,-1.55),(3.86,-1.2),(4.02,-.4),(4.02,.4),(3.86,1.2),(3.2,1.55),(0,1.55)],10),vel,None,axis='x',seg=200); c.location=(0,0,-3.42); c.scale=(.92,1.02,1.0)
    # couvercle, pose derriere
    l=lathe('couvercle',[(0,1.7),(R-.25,1.7),(R,1.45),(R,0),(R-.12,-.06),(R-.36,-.06),(R-.42,0),(R-.42,1.2),(0,1.25)],cuir,None); l.location=(5.2,6.6,z+R*.93); l.rotation_euler=(radians(74),0,radians(-26))
    j=lathe('jonc2',[(R-.02,.10),(R+.05,.14),(R+.05,.24),(R-.02,.28)],st,None); j.parent=l
    text('MAISON FAUSTIAN',.62,-.1,1.72,bsdf('estampe',.42,1,.35),l) if True else None
    ground(bsdf('sol',.42,0,.75),z); env([(140,46,44,44,28,1.5),(-30,40,26,40,16,1.4),(205,20,12,46,12,1.2)],base=.14); sun((.6,-.35,-.72),2.6,1.4)
    camera((-7.5,-24,17),(1.0,.5,-1.7),lens=62,fstop=2,focus=(0,-1.2,.6)); P('ecrin',2000,1400)
JOBS=dict(baldemi=lambda:balancier([k+.5 for k in range(24)]),nuit=lumiere_noire,trio=trio,pieces=pieces,piecesp=lambda:pieces(True),aiguilles=aiguilles,index=index_blanc,fin=finitions,lum=lumiere,bal=balancier,profil=profil,ecrin=ecrin)
if __name__=='__main__':
    a=sys.argv[1:]; n=a[0]
    if len(a)>1: K=float(a[1]); S=int(a[2])
    if len(a)>3: JOBS[n]([int(x) for x in a[3].split(',')])
    else: JOBS[n]()
