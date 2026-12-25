"""photos de studio des trois montres. python3 photos.py echelle spp nom..."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,LAB+'montres'); from scene import *; import time, os
K=float(sys.argv[1]); SPP=int(sys.argv[2]); Q=sys.argv[3:]; FIN=K>=.8; W.SEUIL=.035 if FIN else .06; OUT=LAB+'montres/out/'+('p/' if FIN else 'pp/'); os.makedirs(OUT,exist_ok=True)
def cam(loc,cible,lens,ouv=None,net=None,roll=0):
    """ouv : rayon du diaphragme en mm ; capteur agrandi dix fois pour rester dans les bornes de Blender"""
    c=W.camera(loc,cible,lens=lens*10,roll=roll); d=c.data; d.sensor_width=360; d.clip_start=1; d.clip_end=20000
    if ouv: d.dof.use_dof=True; d.dof.aperture_fstop=lens*10e-3/(2*ouv); d.dof.focus_distance=(Vector(net)-Vector(loc)).dot((Vector(cible)-Vector(loc)).normalized())
    return c
ZD=29.85
def P(n,w,h,spp=None,**kw): W.render(OUT+n+'.png',int(w*K),int(h*K),spp or SPP,**kw)
def groupe(o,loc=(0,0,0),rot=(0,0,0)):
    r=vide('montre'); 
    for x in list(o.values()):
        if x.parent is None: x.parent=r
    r.location=loc; r.rotation_euler=[radians(a) for a in rot]; return r
def sol(c,r,z,met=0,bosse=0,ech=.12,**kw):
    m,nt,b=(matieres.grene('sol',c,r,ech,bosse,met) if bosse else matieres.base('sol',c,met,r,**kw)); s=4000
    if bosse: [n for n in nt.nodes if n.type=='BUMP'][0].inputs['Distance'].default_value=1.2
    return maille('sol',[(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[(0,1,2,3)],'sol',None,None)
def emission(nom,v):
    m=mat(nom); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=v; nt.links.new(e.outputs[0],o.inputs[0]); return m
def cuir(ton,L=(62,92),mode='porte'):
    """bracelet perforé : plaque découpée puis pliée le long du même chemin que les maillons"""
    c={'noir':.012,'gris':.13,'blanc':.60}[ton]; m,nt,b=matieres.grene('cuir',c,.5 if ton=='noir' else .62,2.2,.35,0); b.inputs['Specular IOR Level'].default_value=.35; matieres.base('fil',min(.8,c*2.2+.02),0,.7); p,LL=chemin(mode); r=vide('bracelet'); fin=LL[-1]
    def pos(d):
        if d<=fin: q,t=au(p,LL,max(d,0)); return q,t
        if mode!='porte': q,t=au(p,LL,fin); return Vector((q.x+t.x*(d-fin),q.y+t.y*(d-fin))),t
        q,t=au(p,LL,2*fin-d); return Vector((-q.x,q.y)),Vector((t.x,-t.y))
    for s,lg in ((1,L[0]),(-1,L[1])):
        f=box(-HB,-4.6,HB,lg-9).union(rr(LB,30,9 if s<0 else 1.2,0,lg-15)); f=f.difference(perforations(PASP/2+.2,int((lg-6)/PASP))) 
        o=plaque('cuir',f,-2.3,0,'cuir',None,.45,'cuir',2,pas=1.1); im=[]
        for k in range(int((lg-6)/(2*PASP))): im.append(plaque('creux',rr(LI+.35,2*PASP-.6,.85,0,2*PASP*(k+.5)+.2).difference(rr(LI-.05,2*PASP-1.0,.68,0,2*PASP*(k+.5)+.2)),-.02,.006,'fil',None,.001,pas=1.2))
        for q in [o]+im:
            for v in q.data.vertices:
                x,y,z=v.co; w=1-.19*min(1,max(0,y)/50); z2=z-.0068*x*x*(1 if z>-1.2 else .8)
                if y<0: y0=sqrt(19.46**2-min(x*x,300))-.5; yy=y0+(YB-.3-y0)*(1+y/4.6); v.co=(x*s,yy*s,-.35+z2-.034*max(0,yy-16.6)**2)
                else:
                    a,t=pos(y); n=Vector((-t.y,t.x)); up=2.0+z2*(1-.35*min(1,y/26))
                    if s<0 and mode=='porte': up+=2.5*min(1,max(0,(y-38)/18))
                    v.co=(x*w*s,(a.x+n.x*up)*s,a.y+n.y*up)
            q.data.update(); q.parent=r
    a,t=pos(58.5 if mode=='porte' else L[0]-1); n=Vector((-t.y,t.x)); b=plaque('boucle',rr(20.4,10.8,2.4).difference(rr(16.2,6.6,.9)),-.6,.9,'acier_poli',r,.35,'acier_poli',3); b.matrix_world=Matrix(((1,0,0,0),(0,t.x,n.x,a.x+n.x*1.6),(0,t.y,n.y,a.y+n.y*1.6),(0,0,0,1))); return r
def lampe(l,base=.05): W.env(l,base=base)
S={}
def scene_(f): S[f.__name__]=f; return f
def contre_jour():  # plaque percée comme un film, entre le soleil et la table
    e=7.; pr=unary_union([rr(PERF[0]*e*1.15,PERF[1]*e*1.15,2.2,x,k*PASP*e) for x in (-62,62) for k in range(-9,10)]+[rr(88,2*PASP*e-9,5,0,2*PASP*e*(k+.5)) for k in range(-5,5)])
    o=plaque('film',box(-900,-900,900,900).difference(pr),0,1,'noir_mat',None,.1); o.visible_camera=False; o.visible_glossy=False; return o
@scene_
def instant_fenetre():
    o=montre('instant',brac='plat',h=10,m=9,s=33); groupe(o,(0,0,8.4),(0,0,-24)); sol(.42,.75,0,0,.35,.35); lampe([(150,46,26,30,20,1.3),(-20,30,16,40,16,.8)],.10)
    g=contre_jour(); d=Vector((.62,-.34,-.70)).normalized(); g.location=Vector((8,2,5))-d*420; g.rotation_euler=((-d).to_track_quat('Z','Y') @ Matrix.Rotation(radians(28),3,'Z').to_quaternion()).to_euler(); W.sun(d,5.2,.35)
    cam((-70,-175,150),(-4,2,4),62,2.0,(0,-12,10)); P('instant-fenetre',2200,1050)
@scene_
def instant_croix():
    o=montre('instant',h=10,m=9,s=33); groupe(o); sol(.01,.3,-60); lampe([(150,42,18,44,16,2.6),(-30,34,8,50,10,2.3),(75,18,46,7,8,.8),(215,18,8,46,8,1.4)],.05); W.sun((.55,-.35,-.8),2.2,1.2)
    cam((-34,-62,46),(-1.2,-4.2,.4),92,1.5,(0,-7,.8)); P('instant-croix',1600,2000)
@scene_
def instant_doigt():
    o=montre('instant',h=10,m=9,s=57.5); o['croix'].rotation_euler.z=radians(15); groupe(o); sol(.01,.3,-60); lampe([(120,38,16,44,16,2.6),(-50,36,9,50,10,2.3),(75,18,46,7,8,.8)],.05); W.sun((.4,-.5,-.8),2.2,1.2)
    cam((-52,-24,30),(-4.4,-3.4,.6),118,1.4,(-3.6,-4.0,1.2)); P('instant-doigt',1600,1200)
@scene_
def instant_debout():
    o=montre('instant',h=10,m=9,s=33); groupe(o,(0,0,ZD),(90,0,28)); sol(.30,.5,0,0,.15,.3); lampe([(200,34,22,40,16,2.4),(-60,24,9,52,10,2.2),(60,30,14,40,14,.8)],.12); W.sun((.5,.55,-.62),2.6,1.4)
    cam((-20,-262,70),(-4,8,32),100,2.6,(4,-14,36)); P('instant-debout',1600,2000)
@scene_
def noir_ecran():
    o=montre('noir','noir',h=10,m=9,s=38); groupe(o,(-28,0,ZD),(90,0,20)); sol(.02,.16,0); lampe([(-70,30,7,50,8,1.9),(150,40,8,40,10,1.1)],.012)
    emission('ecran',.95); e=plaque('ecran',rr(300,300/1.37,16),0,1,'ecran',None,.1); e.rotation_euler=(pi/2,0,0); e.location=(46,330,112)
    cam((-60,-360,64),(6,0,44),70,4.5,(-24,-14,36)); P('noir-ecran',2200,1050)
@scene_
def instant_fenetre_tel():
    o=montre('instant',brac='plat',h=10,m=9,s=33); groupe(o,(0,0,8.4),(0,0,-24)); sol(.42,.75,0,0,.35,.35); lampe([(150,46,26,30,20,1.3),(-20,30,16,40,16,.8)],.10)
    g=contre_jour(); d=Vector((.62,-.34,-.70)).normalized(); g.location=Vector((8,2,5))-d*420; g.rotation_euler=((-d).to_track_quat('Z','Y') @ Matrix.Rotation(radians(28),3,'Z').to_quaternion()).to_euler(); W.sun(d,5.2,.35)
    cam((-52,-150,186),(0,1,4),58,2.0,(0,-10,10)); P('instant-fenetre-tel',1200,1700)
@scene_
def noir_ecran_tel():
    o=montre('noir','noir',h=10,m=9,s=38); groupe(o,(-4,0,ZD),(90,0,16)); sol(.02,.16,0); lampe([(-70,30,7,50,8,1.9),(150,40,8,40,10,1.1)],.012)
    emission('ecran',.95); e=plaque('ecran',rr(188,188/1.37,11),0,1,'ecran',None,.1); e.rotation_euler=(pi/2,0,0); e.location=(38,330,126)
    cam((-40,-330,66),(-2,0,55),76,4.0,(0,-14,36)); P('noir-ecran-tel',1200,1700)
@scene_
def noir_macro():
    o=montre('noir','noir',h=10,m=9,s=33); groupe(o); sol(.01,.3,-60); lampe([(140,44,16,44,14,2.7),(-36,30,7,50,9,2.3),(60,16,46,6,8,.6)],.03); W.sun((.55,-.35,-.8),2.4,1.0)
    cam((-44,-58,44),(-3.6,-.6,1),88,1.5,(-3,-1,2)); P('noir-macro',1600,2000)
@scene_
def noir_rouage():
    o=montre('noir','noir',h=2,m=40,s=8); groupe(o); sol(.01,.3,-60); lampe([(140,44,16,44,14,2.7),(-36,30,7,50,9,2.3),(60,16,46,6,8,.6)],.03); W.sun((.55,-.35,-.8),2.4,1.0)
    cam((-40,-30,26),(-5.6,1.4,.6),118,1.3,(-6,1,1)); P('noir-rouage',1600,1200)
@scene_
def seance_macro():
    o=montre('seance',h=10,m=9,s=33); groupe(o); sol(.01,.3,-60); lampe([(150,42,18,44,16,2.4),(-30,34,8,50,10,2.2),(75,18,46,7,8,.8),(215,18,8,46,8,1.2)],.05); W.sun((.55,-.35,-.8),2.2,1.2)
    cam((30,-62,46),(.8,-1.6,.8),88,1.5,(0,-5.5,1.6)); P('seance-macro',1600,2000)
@scene_
def seance_ruban():
    o=montre('seance',h=7,m=20,s=2); groupe(o); sol(.01,.3,-60); lampe([(60,38,16,44,16,2.4),(200,36,9,50,10,2.2),(120,18,46,7,8,.8)],.05); W.sun((-.5,-.4,-.8),2.2,1.2)
    cam((50,-20,28),(6.4,1.4,1),118,1.3,(8,.6,1.4)); P('seance-ruban',1600,1200)
@scene_
def seance_cuir():
    o=montre('seance',brac=None,h=10,m=9,s=33); o['bracelet']=cuir('noir'); groupe(o,(0,0,ZD),(90,0,-24)); sol(.36,.55,0,0,.2,.3); lampe([(200,34,22,40,16,2.2),(-60,24,9,52,10,2.0),(60,30,14,40,14,.8)],.14); W.sun((.5,.55,-.62),2.6,1.4)
    cam((24,-262,74),(3,8,31),100,2.6,(-4,-14,36)); P('seance-cuir',1600,2000)
@scene_
def trio():
    geo.reset(); tout=[]
    for n,b,x,r,br in (('instant','acier',0,0,'p'),('noir','noir',-62,16,'p'),('seance','acier',62,-16,'p')):
        for m in list(MAT.values()): m.name=m.name+'_'+n if '_' not in m.name[-8:] else m.name
        MAT.clear(); o=FACES[n](); o['boite']=geo.boite(); o['lunette']=lunette(); o['couronne']=couronne_remontoir(); o['verre']=geo.verre(); o['fond']=fond(); o['bracelet']=bracelet('porte')
        o['heure'].rotation_euler.z=-2*pi*(10+9/60)/12; o['minute'].rotation_euler.z=-2*pi*9/60
        if 'seconde' in o: o['seconde'].rotation_euler.z=-2*pi*33/60
        if 'obturateur' in o: o['obturateur'].rotation_euler.z=-2*pi*33/60
        if 'doigt' in o: o['doigt'].rotation_euler.z=-(radians(135)+2*pi*33/60)
        matieres.regler(b); groupe(o,(x,0 if n=='instant' else 26,ZD),(90,0,r)); MAT.update({k:v for k,v in MAT.items()})
        for k,v in list(MAT.items()): v.name=k+'·'+n
        MAT.clear()
    sol(.16,.32,0); lampe([(200,36,24,34,16,2.3),(-70,26,8,52,10,2.0),(20,26,10,46,12,1.6)],.10); W.sun((.45,.6,-.62),1.8,1.6)
    cam((0,-520,84),(1,6,29),106,4.0,(0,-10,36)); P('trio',2200,1100)
@scene_
def trio_tel():
    geo.reset(); tout=[]
    for n,b,x,y,h,r in (('instant','acier',2,-34,0,4),('noir','noir',-25,30,44,10),('seance','acier',29,44,56,-10)):
        for m in list(MAT.values()): m.name=m.name+'_'+n if '_' not in m.name[-8:] else m.name
        MAT.clear(); o=FACES[n](); o['boite']=geo.boite(); o['lunette']=lunette(); o['couronne']=couronne_remontoir(); o['verre']=geo.verre(); o['fond']=fond(); o['bracelet']=bracelet('porte')
        o['heure'].rotation_euler.z=-2*pi*(10+9/60)/12; o['minute'].rotation_euler.z=-2*pi*9/60
        if 'seconde' in o: o['seconde'].rotation_euler.z=-2*pi*33/60
        if 'obturateur' in o: o['obturateur'].rotation_euler.z=-2*pi*33/60
        if 'doigt' in o: o['doigt'].rotation_euler.z=-(radians(135)+2*pi*33/60)
        matieres.regler(b); groupe(o,(x,y,ZD+h),(90,0,r)); MAT.update({k:v for k,v in MAT.items()})
        for k,v in list(MAT.items()): v.name=k+'·'+n
        MAT.clear()
    for x,y,h in ((-25,30,44),(29,44,56)):
        q=tour('socle',[(0,h),(27.0,h),(27.6,h-.25),(27.85,h-.85),(27.85,0)],'socle',seg=200,lisse=30); q.location=(x,y,0)
    matieres.base('socle',.20,0,.42)
    sol(.16,.32,0); lampe([(205,38,24,34,16,2.4),(-70,26,8,52,10,2.0),(20,26,10,46,12,1.6)],.11); W.sun((.45,.6,-.62),1.8,1.6)
    cam((14,-466,172),(1.5,0,54.5),106,ouv=2.2,net=(0,-40,30)); P('trio-tel',1200,1500)
@scene_
def masse():
    o=montre('instant',brac=None); r=groupe(o,(0,0,0),(180,0,0)); sol(.01,.3,-60); o['rotor'].rotation_euler.z=radians(40); lampe([(140,46,20,40,16,2.4),(-30,34,8,50,10,2.3),(75,18,46,7,8,.8)],.05); W.sun((.55,-.35,-.8),2.0,1.2)
    cam((-34,-56,58),(-.6,-1.2,4),74,1.6,(0,-4,4.4)); P('masse',1600,1600)
@scene_
def pellicule():
    o=montre('instant',brac='plat'); groupe(o,(0,0,8.4),(0,0,0)); sol(.02,.2,0); lampe([(150,42,18,44,16,2.5),(-30,30,8,50,10,2.2),(75,18,46,7,8,.9),(215,18,8,46,8,1.4)],.05); W.sun((.55,-.35,-.8),2.2,1.2)
    cam((-40,-112,46),(-1,-52,0),92,1.5,(0,-58,3)); P('pellicule',1600,2000)
@scene_
def couronne_():
    o=montre('noir','noir',h=10,m=9,s=33); groupe(o); sol(.01,.3,-60); lampe([(8,26,16,30,12,3.4),(110,46,24,30,16,3.0),(-50,34,12,50,10,3.2)],.08); W.sun((-.5,-.2,-.8),2.0,1.2)
    cam((74,-34,18),(19.4,-.4,-.2),118,1.8,(23,0,-.6)); P('couronne',1600,1200)
@scene_
def cuirs():
    geo.reset(); matieres.regler('acier'); sol(.55,.7,0,0,.2,.3)
    for i,t in enumerate(('noir','gris','blanc')):
        r=cuir(t,(66,96),'plat'); r.location=((i-1)*36,0,8.6)
        for k,v in list(MAT.items()):
            if k in('cuir','fil'): v.name=k+t; MAT.pop(k)
    lampe([(150,46,26,30,20,1.8),(-20,30,16,40,16,1.2)],.2); W.sun((.55,-.4,-.72),2.8,1.0); cam((-40,-226,150),(8,-84,2),86,2.,(4,-84,8)); P('cuirs',2000,1400)

@scene_
def dos():
    o=montre('seance',brac=None); groupe(o,(0,0,0),(180,0,0)); sol(.30,.5,-6.2,0,.2,.3); o['rotor'].rotation_euler.z=radians(200); lampe([(150,46,22,34,16,2.2),(-20,30,10,50,12,1.9)],.10); W.sun((.5,-.45,-.7),2.8,1.0)
    cam((36,-78,78),(7,1,2),70,1.7,(2,-6,4.4)); P('dos',2000,1125)
@scene_
def ecran():
    o=montre('instant',h=10,m=9,s=33); groupe(o); sol(.01,.3,-60); lampe([(150,42,20,44,18,2.4),(-30,34,10,50,10,2.0),(75,18,46,7,8,.8)],.08); W.sun((.55,-.35,-.8),2.0,1.2)
    cam((14,-34,52),(1.6,7.2,2),74,1.0,(0,8.6,2.6)); P('ecran',2000,1125)
@scene_
def pellicule_roulee():
    geo.reset(); m=maillon(); me=m.data; bpy.data.objects.remove(m); matieres.regler('acier'); th=0.; r0=9.; pas=2.75; n=0
    while True:
        r=r0+pas*th/(2*pi)
        if n>=118: break
        x,z=r*cos(th),r*sin(th); q=lien(bpy.data.objects.new('maillon',me)); n_=Vector((0,cos(th),sin(th))); t=Vector((0,-sin(th),cos(th)))
        q.matrix_world=Matrix(((1,t.x,n_.x,0),(0,t.y,n_.y,x),(0,t.z,n_.z,z),(0,0,0,1))); th+=2*PASP/r; n+=1
    R=r; sol(.02,.2,-R-.2); lampe([(150,42,18,44,16,2.5),(-30,30,8,50,10,2.2),(75,18,46,7,8,.9),(215,18,8,46,8,1.2)],.05); W.sun((-.6,-.35,-.72),2.2,1.2)
    cam((150,-110,46),(-6,8,-3),82,2.2,(10,-6,4)); P('pellicule-roulee',2000,1125)
@scene_
def bracelets_croises():
    geo.reset(); matieres.regler('acier'); sol(.40,.7,0,0,.25,.3); a=bracelet('plat'); c=cuir('noir',(66,96),'plat')
    for q in list(a.children):
        if q.name.startswith('attache') or q.location.y>0: q.hide_render=True
    for q in list(c.children):
        if q.matrix_local.translation.y>30 or (q.type=='MESH' and q.data.vertices[0].co.y>0): q.hide_render=True
    a.location=(-34,44,13.4); a.rotation_euler.z=radians(38); c.location=(34,56,8.6); c.rotation_euler.z=radians(-34)
    lampe([(150,46,26,30,20,1.7),(-20,30,16,40,16,1.1)],.15); W.sun((.55,-.4,-.72),2.8,1.0); cam((-24,-170,180),(2,-4,6),128,2.4,(0,0,14)); P('bracelets-croises',1600,1600)
@scene_
def cuir_atelier():
    geo.reset(); matieres.regler('acier'); c=cuir('gris',(66,96),'plat'); c.location=(0,70,8.6); c.rotation_euler.z=radians(16); sol(.09,.55,0,0,.3,.25); lampe([(150,46,22,34,18,1.9),(-20,30,14,44,14,1.3)],.12); W.sun((.6,-.4,-.68),3.0,.9)
    cam((-6,-126,90),(21,-8,2),92,2.0,(23,-12,4)); P('cuir-atelier',1600,1600)
@scene_
def ecrin():
    o=montre('instant',h=10,m=9,s=33); groupe(o,(0,0,50),(0,0,-14)); mt,nt,b=matieres.grene('tole',.10,.30,.9,.10,1); vel,nt,b=matieres.grene('velours',.015,.95,3,.4,0); b.inputs['Sheen Weight'].default_value=.6
    tour('boite',[(0,0),(57.5,0),(58,.5),(58,43),(58.6,43.6),(58,44.2),(57,44),(56.8,43),(56.8,1.5)],'tole',seg=240); tour('fond',[(56.8,6),(50,5.2),(0,5)],'velours',seg=96); tour('coussin',[(27.5,5),(28.2,12),(28.4,30),(26,38),(20,41),(0,41.6)],'velours',seg=96)
    c=vide('couvercle'); w=tour('dessus',[(0,2.2),(20,2.2),(46,2.2),(50,3.4),(55,3.4),(58.4,2.6),(59.4,1.2),(59.6,0),(59.6,-14),(58.9,-14),(58.9,.4),(0,1.2)],'tole',seg=240); w.parent=c
    import signe as SG
    for pts in SG.contours(3.4,12): q=plaque('signe',Polygon([(x*19/50,-y*19/50) for x,y in pts]).buffer(0),2.1,2.7,'acier_poli',c,.2)
    c.location=(76,34,57.4); c.rotation_euler=(radians(74),0,radians(-32)); sol(.05,.35,0,0,.12,.2); matieres.regler('acier')
    lampe([(150,42,24,40,18,2.2),(-30,30,10,50,12,2.0),(75,18,46,7,8,.8)],.07); W.sun((.5,-.35,-.8),2.2,1.6); cam((-120,-330,230),(18,2,34),82,3.4,(0,-8,52)); P('ecrin',2000,1400)
def montre_cm(nom,**k):
    o=montre(nom,**k); r=groupe(o); r.scale=(.1,.1,.1); return r
def bobine_(portrait):
    from PIL import Image, ImageDraw
    import glob, types; p=LAB+'montres/out/pellicule.png'; n,q=26,16
    if not os.path.exists(p):
        W_,H_=int(19*q*n),35*q; c=Image.new('L',(W_,H_),26); a=Image.new('L',(W_,H_),255); d=ImageDraw.Draw(a); F=sorted(glob.glob(LAB+'montres/out/images/*.png'))
        for i in range(n):
            x=int(19*q*i); im=Image.open(F[i%len(F)]).convert('L').resize((22*q,16*q),Image.LANCZOS).rotate(90,expand=True); c.paste(im,(x+int(1.5*q),int(6.5*q)))
            for j in range(4):
                for y in (2.0,35-2.0-2.8): d.rounded_rectangle((x+(4.75*j+1.4)*q,y*q,x+(4.75*j+1.4+1.98)*q,(y+2.8)*q),radius=.5*q,fill=0)
        Image.merge('RGBA',(c,c,c,a)).save(p)
    sys.argv=['x','bobine',str(K)]; import marque3d as M3
    r=montre_cm('instant',brac=[(YB-.3,-3.2),(26,-4.9),(34,-6.1),(46,-6.4),(55,-6.6),(61.5,-9),(65.5,-16),(67.5,-27),(68.5,-40),(69,-70)]); M3.pellicule_tex=lambda *a,**k:p; from watch import mesh_obj,bsdf,add_bump
    g=M3.bobine_obj(); fm=M3.film_mat(); H=3.74; c=[(4.62*cos(radians(a)),4.62*sin(radians(a))) for a in range(60,-92,-3)]; x,y=c[-1]
    B=[(x,y),(-3.4,-4.75),(-7.0,-5.4),(-10.6,-4.6),(-12.4,-1.8),(-10.6,.6),(-8.6,-.8),(-9.4,-2.9),(-12.2,-3.8),(-17,-3.2),(-24,-1.0)]; c+=M3.catmull([(a,b) for a,b in B],26)[1:]; M3.ruban(c,fm,g)
    r.location=(.35,.2,H+.95); r.rotation_euler.z=radians(24)
    M3.ground(add_bump(bsdf('table',.022,0,.42),1.2,.2,.03),-.02); W.env([(150,38,18,46,16,2.6),(-25,30,8,50,10,2.4),(80,16,50,8,8,.7),(215,20,10,46,10,1.4)],base=.03); W.sun((.55,-.35,-.62),1.7,1.4)
    if portrait: W.camera((-9.5,-22,17),(-1.6,-1.0,2.6),lens=62,fstop=1.6,focus=(.3,-.6,5.0)); P('bobine-mobile',1200,1500)
    else: W.camera((-8.2,-28,16.2),(-3.0,-.1,2.9),lens=57,fstop=1.6,focus=(.3,-.6,5.0)); P('bobine',2200,920)
from math import atan as math_atan
@scene_
def bobine(): bobine_(False)
@scene_
def bobine_mobile(): bobine_(True)
@scene_
def affiche_instant():
    o=montre('instant',brac=None,h=10,m=9,s=57.2,avec_verre=False); o['croix'].rotation_euler.z=radians(14)
    for k in list(o):
        if k not in('croix','doigt','renvoi','croix_axe','doigt_axe'): bpy.data.objects.remove(o.pop(k))
    groupe(o); lampe([(120,34,12,46,12,3.0),(-40,30,8,52,8,2.6),(70,12,50,6,6,1.0),(250,30,6,40,8,1.2)],.004); W.world; W.sun((.5,-.5,-.7),1.2,1.0); emission('noirfond',0.0); maille('f',[(-900,-900,-90),(900,-900,-90),(900,900,-90),(-900,900,-90)],[(0,1,2,3)],'noirfond',None,None)
    cam((-7,-46,86),(-.6,-9.6,0),158); P('affiche-instant',1200,1800)
@scene_
def affiche_noir():
    o=montre('noir','noir',brac='plat',h=12,m=0,s=0); groupe(o); sol(.10,.6,-9,0,.12,.2); lampe([(20,38,18,44,16,2.6),(-30,30,8,50,10,2.0)],.03); W.sun((-.72,-.1,-.6),3.4,.8)
    c=cam((0,0,420),(0,.001,0),226); c.rotation_euler=(0,0,0); c.location=(0,5,420); P('affiche-noir',1200,1800)
@scene_
def affiche_seance():
    o=montre('seance',brac=None,avec_verre=False)
    for k in list(o):
        if k not in('bobine1','bobine2','bobine1_axe','bobine2_axe','ruban','ruban1','ruban2','fenetre'): bpy.data.objects.remove(o.pop(k))
    groupe(o); sol(.80,.8,-.4); lampe([(150,46,26,34,18,1.6),(-30,34,12,50,12,1.4)],.45); W.sun((.6,-.35,-.62),3.0,1.0)
    c=cam((1.2,3,300),(1.2,3.001,0),312); c.rotation_euler=(0,0,0); c.location=(1.2,-3.0,300); P('affiche-seance',1200,1800)
if __name__=='__main__':
    for n in Q or S: 
        if FIN and os.path.exists(OUT+n.strip('_').replace('_','-')+'.png'): continue
        try: S[n]()
        except Exception as e: import traceback; traceback.print_exc()
