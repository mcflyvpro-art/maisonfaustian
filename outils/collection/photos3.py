"""toutes les photos de studio du site. python3 photos3.py essai nom... | tout [filtre...]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,os,time; P_=sys.argv[1:]; sys.argv=['x','t']
exec(open(LAB+'collection/rendu.py').read().split("if __name__")[0])
import cuirs as C0; from base3 import cuirs3,attache3,YA,ZA,YR,ZR; import scene as SC, base3 as B3
D=LAB+'collection/out/s/'; os.makedirs(D,exist_ok=True); E={}
def ph(w,h,k=1.,alpha=False):
    def d(f): E[f.__name__.strip('_').replace('_','-')]=(f,w,h,k,alpha); return f
    return d
BO=dict(instant='acier',noir='noir',seance='bronze'); SA=dict(instant=('pellicule','cuir-noir','cuir-marron','cuir-blanc'),noir=('pellicule','cuir-noir','cuir-marron','cuir-blanc'),seance=('pellicule','cuir-noir','cuir-marron','cuir-blanc')); DEP=dict(instant='cuir-noir',noir='pellicule',seance='cuir-marron')
TEINTES={'pierre':(1.045,1.0,.935),'nuit':(1.9,1.15,.72)}
def fond_(c,r,z,t='pierre'): s=sol(c,r,z,[min(1,c*x) for x in TEINTES[t]]); m=mat('sol'); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.12 if t=='pierre' else 0; m.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.25; return s
def studio(c=.42,r=.5,z=0): return fond_(c,r,z)
def nuit(z=-60,c=.03,r=.34): return fond_(c,r,z,'nuit')
def lampe(l,b=.05): W.env(l,b)
def soleil(d,f,a): W.sun(d,f,a)
def groupe(o,loc=(0,0,0),rot=(0,0,0)):
    e=vide('montre')
    for q in o:
        if q is None: continue
        r=q
        while r.parent: r=r.parent
        if r is not e: r.parent=e
    e.location=loc; e.rotation_euler=[radians(a) for a in rot]; return e
def mater():
    """le cuir noir : un grain, pas des éclats"""
    for m in bpy.data.materials:
        if m.name.split('@')[0]=='cuir' and m.use_nodes and not m.get('mat') and m.node_tree.nodes.get('Principled BSDF'):
            b=m.node_tree.nodes['Principled BSDF']; m['mat']=1; k=.30 if TONC[0]=='noir' else .7; b.inputs['Coat Weight'].default_value*=k; b.inputs['Specular IOR Level'].default_value*=.55 if TONC[0]=='noir' else .85
TONC=['']
def objets(): return [q for q in bpy.context.scene.objects if q.type in('MESH','EMPTY') and q.name!='sol']
def marquer(b):
    for q in b:
        if q is None: continue
        n=q.name; q['forme']='couronne' if n.startswith('couronne') else 'verre' if n.startswith('verre') and 'fond' not in n else 'boite' if n.startswith('carrure') else q.get('forme') if n.startswith(('rotor','corps')) or q.get('forme') in('rotor','rotor_axe','mouvement') else 'bracelet' if n.startswith(('maillon','attache','bracelet','fermoir')) else 'autre'
    return b
def montre(n,br=None,mode='porte',arriere=True,garder=None,**kw):
    """la montre entière, dans un groupe"""
    geo.reset(); kw={**HEURES[n],**kw}; MONTRES[n](**kw); marquer(boite3(n,arriere,cuir=None if br is None or callable(br) else ('acier' if br=='pellicule' else br[5:]),mode=mode))
    if callable(br): br()
    TONC[0]=br[5:] if isinstance(br,str) else ''; mater(); habiller(n); bpy.context.view_layer.update()
    if garder:
        for q in objets():
            if q.type=='MESH' and q.get('forme') not in garder: q.hide_render=True
    return groupe(objets())
def bas(g,z=0.):
    """pose le groupe sur la table"""
    bpy.context.view_layer.update(); m=1e9
    for q in objets():
        if q.type!='MESH' or q.hide_render or len(q.data.vertices)<60: continue
        v=np.empty(len(q.data.vertices)*3,np.float32); q.data.vertices.foreach_get('co',v); M=np.array(q.matrix_world); m=min(m,float((v.reshape(-1,3)@M[2,:3]+M[2,3]).min()))
    g.location.z+=z-m; bpy.context.view_layer.update(); return g
def debout(g,rz,x=0,y=0): g.rotation_euler=(radians(90),0,radians(rz)); g.location=(x,y,0); return bas(g)
def signe_droit():
    R=Matrix.Translation((0,0,B3.ZC))@Matrix.Rotation(radians(90),4,'X')@Matrix.Translation((0,0,-B3.ZC))
    for q in objets():
        if q.type=='MESH' and q.get('forme')=='couronne': q.data.transform(q.matrix_world.inverted()@R@q.matrix_world)
# ---------- la galerie de chaque montre
LK=lambda n:1.35 if n=='noir' else .86 if n=='seance' else .92
def G(a,n,br):
    k=LK(n); mode='porte'
    if a=='trois-quarts': debout(montre(n,br),-27); studio(.40); lampe([(196,34,9,34,4,3.0*k),(218,36,8,34,4,2.7*k),(-58,24,8,46,8,2.2*k),(64,30,14,40,14,.8),(20,64,16,12,8,.03)],.13); soleil((.5,.55,-.62),2.0,1.6); cam((26,-300,84),(6.5,4,28.6),122,1.7,(-3,-14,33))
    if a=='couche': debout(montre(n,br),-68); studio(.34); lampe([(196,30,9,34,4,3.0*k),(222,34,8,34,4,2.6*k),(-30,22,8,46,8,2.0*k),(70,26,12,40,12,.9),(20,66,16,12,8,.03)],.12); soleil((.62,.5,-.6),2.0,1.4); cam((-36,-300,112),(13,4,27.8),110,1.7,(2,-14,30))
    if a=='dos': debout(montre(n,br),152); studio(.40); lampe([(196,34,9,34,4,3.0*k),(218,36,8,34,4,2.7*k),(-58,24,8,46,8,2.2*k),(64,30,14,40,14,.8)],.14); soleil((.5,.55,-.62),1.8,1.6); cam((22,-300,88),(-7.5,4,28.8),116,1.7,(2,-6,31))
    if a=='macro': montre(n,'cuir-noir',arriere=False); [setattr(q,'hide_render',True) for q in objets() if q.name.startswith('verre')]; nuit(); lampe([(196,40,9,34,4,3.0*k),(218,40,8,34,4,2.7*k),(-30,30,8,50,10,1.9*k),(75,18,46,7,8,.8)],.06); soleil((.30,-.55,-.8),2.0,1.2); cam((-24,-72,66),(0,-1.2,1),84,1.8,(0,-4,2))
    if a=='detail':
        geo.reset(); al=br=='pellicule'
        if al: B3.bracelet3('plat')
        else: B3.sangle(br[5:],'plat'); TONC[0]=br[5:]; mater()
        B3.regler(BO[n]); g=groupe(objets()); g.location=(0,0,9.8); studio(.38); q=dict(instant=.30,noir=.95,seance=.52)[n] if al else 1; lampe([(128,42,9,22,4,3.4*q),(150,42,9,22,4,3.1*q),(-24,26,8,46,8,1.8*q),(60,62,14,12,8,.03)],.10); soleil((.45,-.5,-.66),2.2*(.8 if al else 1),1.6); y=62 if al else 60; cam((-46,y-112,76),(-1.5,y+(0 if al else 2),5),106,1.3,(0,y-4,8.6))
    if a=='ouvert': _ouvert(n)
for n in BO:
    E['macro-'+n]=((lambda n:lambda:G('macro',n,None))(n),1200,1500,.9,False)
    for br in SA[n]:
        for a in ('trois-quarts','couche','dos','detail'): E[f'{a}-{n}-{br}']=((lambda a,n,br:lambda:G(a,n,br))(a,n,br),1200,1500,.9,False)
# ---------- bracelets libres : en l'air, ou ouverts sur la boucle
def courbe(P,n=60):
    p=catmull(P,n); L=[0]
    for i in range(len(p)-1): L.append(L[-1]+hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]))
    return p,L
PP=2*PASP
def acier_libre(c12,c6,n12=10,n6=10):
    at=attache3(); e2=lien(bpy.data.objects.new('attache2',at.data)); e2.rotation_euler.z=pi; m=maillon(); me=m.data; bpy.data.objects.remove(m)
    for s,(p,L),n in ((1,c12,n12),(-1,c6,n6)):
        for k in range(n):
            q,_=SC.au(p,L,PP*(k+.5)+.06); t=(SC.au(p,L,PP*(k+.95))[0]-SC.au(p,L,PP*(k+.05))[0]).normalized(); w=1-.2*min(1,(k+.5)/10); nr=Vector((-t.y,t.x)); o=lien(bpy.data.objects.new('maillon',me)); c_=1.03 if 0<k<6 else 1.
            o.matrix_world=Matrix(((w*s,0,0,0),(0,s*t.x*c_,s*nr.x,s*(q.x+2.0*nr.x)),(0,t.y*c_,nr.y,q.y+2.0*nr.y),(0,0,0,1)))
def cuir_libre(ton,c12,c6,L=(64,94)):
    cuirs3.matiere(ton); r=vide('bracelet')
    for s,(p,LL),lg,pt in ((1,c12,L[0],False),(-1,c6,L[1],True)):
        for o in cuirs3.brin(p,LL,s,min(lg,LL[-1]-.5),pointe=pt): o.parent=r
    p,LL=c12; cuirs3.boucle(p,LL,L[0]+1.5,r,1); cuirs3.passant(p,LL,L[0]-9,r,3.2,1); cuirs3.passant(p,LL,L[0]-17,r,3.4,1)
def lame(A,B,larg,ep,nom,fente=True,arc=0.):
    A,B=Vector(A),Vector(B); d=B-A; lg=d.length; t=d/lg; nr=Vector((-t.y,t.x)); c=rr(larg,lg-1.0,min(2.2,larg*.16))
    if fente: c=c.difference(rr(larg*.46,lg*.56,min(2,larg*.2)))
    j=plaque(nom,c,-ep/2,ep/2,'bracelet_satin',None,.2,'bracelet_poli',3,pas=1.2,bombe=lambda x,y:arc*(1-(2*y/lg)**2)); m=(A+B)/2; j.matrix_world=Matrix(((1,0,0,0),(0,t.x,nr.x,m.x),(0,t.y,nr.y,m.y),(0,0,0,1)))
def axe(P,larg,ray=.95): x=tour('axe',[(0,-larg/2),(ray*.8,-larg/2),(ray,-larg/2+.2),(ray,larg/2-.2),(ray*.8,larg/2),(0,larg/2)],'bracelet_poli',seg=28,axe='x'); x.location=(0,P[0],P[1])
def ouvert_(n):
    C=[(YA-.05,ZA),(26.8,-6.9),(31.8,-12.6),(35.0,-22),(36,-34),(34.2,-46),(30.4,-58),(26,-69)]; c=courbe(C); fin,t=SC.au(*c,PP*10+1.3); e=Vector((-t.y,t.x))*2.0*.9; A=(fin.x+e.x*.5,fin.y+e.y*.5)
    def br():
        acier_libre(c,c); a,b=(10.4,A[1]-13.6),(-10.4,A[1]-13.6); E6=(-A[0],A[1]); lame(A,a,13.2,1.0,'lame1',arc=.5); lame(E6,b,13.2,1.0,'lame2',arc=.5); lame(b,a,16.2,1.2,'platine_boucle',False,arc=-.6)
        for P,l in ((A,15.6),(E6,15.6),(a,16.2),(b,16.2)): axe(P,l)
    return montre(n,br)
def flanc(g,th,loc,tilt=7.2):
    """couchée sur le flanc, la couronne en l'air ; th : vers où regarde le cadran"""
    n=Vector((sin(radians(th)),-cos(radians(th)),0)); X=Vector((0,0,1)); Y=n.cross(X); M=Matrix((X,Y,n)).transposed(); T=Matrix.Rotation(radians(tilt),3,Y); d=T@n
    if d.z<0: T=Matrix.Rotation(radians(-tilt),3,Y)
    g.rotation_euler=(T@M).to_euler(); g.location=loc; return bas(g)
def _ouvert(n):
    flanc(ouvert_(n),-38,(-2,-16,0)); studio(.40); u=dict(instant=.5,noir=1.,seance=.62)[n]; lampe([(150,46,14,34,6,3.2*u),(116,40,10,30,5,2.7*u),(-24,28,9,46,8,3.0*u),(60,60,16,12,8,.05)],.10 if n=='noir' else .08); soleil((.5,-.42,-.74),2.2,1.0); cam((-30,-250,190),(16,16,11),98,.95,(-2,-12,24))
for n in ('instant','noir','seance'): E['ouvert-'+n]=((lambda n:lambda:_ouvert(n))(n),1200,1500,.9,False)
def _nuit_ouvert(cible,lens,loc=(40,-262,150)):
    flanc(ouvert_('noir'),42,(6,-20,0)); studio(.36); lampe([(150,46,14,34,6,3.4),(116,40,10,30,5,2.8),(-24,28,9,46,8,3.0),(40,30,10,34,8,1.4)],.10); soleil((-.5,-.42,-.70),2.6,1.0); cam(loc,cible,lens,1.0,(2,-20,24))
@ph(1600,2000,.78)
def noir_ouvert_tel(): _nuit_ouvert((-14,18,8),84)
@ph(2100,1000,.9)
def noir_ouvert(): _nuit_ouvert((-16,18,13),72)
S12=[(YR,ZR-1.35),(27,-6.4),(33.5,-11.5),(38.7,-20),(42.5,-31),(48,-43),(57,-52),(68,-57),(80,-58)]
S6=[(YR,ZR-1.35),(27,-6.2),(35.2,-10.4),(42.6,-19),(47.5,-30),(49.5,-44),(47.5,-58),(41,-71),(31,-80),(20,-85),(8,-87)]
A12=[(YA-.05,ZA),(28,-6.6),(33.8,-11.5),(38.7,-20),(42.5,-31),(48,-43),(57,-52),(68,-57),(80,-58)]; A6=[(YA-.05,ZA),(28,-6.4),(35.4,-10.4),(42.6,-19),(47.5,-30),(49.5,-44),(47.5,-58),(41,-71),(31,-80),(20,-85),(8,-87)]
def vol(n,br,rot):
    g=montre(n,(lambda:acier_libre(courbe(A12),courbe(A6),12,13)) if br=='pellicule' else (lambda:cuir_libre(br[5:],courbe(S12),courbe(S6)))); g.rotation_euler=[radians(a) for a in rot]; return g
LV=[(152,44,13,34,5,2.8),(124,40,8,30,4,2.3),(-28,26,7,50,6,2.6),(200,16,7,46,6,1.2),(-92,34,16,18,8,.02),(-60,-20,30,14,10,.55),(-130,-20,20,14,8,.03)]
@ph(1500,1900,.8,True)
def envol_instant(): vol('instant','cuir-noir',(78,-14,-30)); lampe(LV,.045); soleil((.45,.55,-.62),2.0,1.2); cam((0,-330,26),(6,14,-2),106,2.3,(0,-16,0))
@ph(1500,1900,.8,True)
def envol_seance(): vol('seance','cuir-marron',(76,12,26)); lampe(LV,.05); soleil((.45,.55,-.62),2.0,1.2); cam((0,-330,24),(-6,14,-3),106,2.3,(0,-16,0))
@ph(1500,1900,.8,True)
def envol_noir_clair(): vol('noir','pellicule',(76,14,30)); lampe([(158,40,16,34,7,3.4),(128,40,9,30,5,2.6),(-24,30,9,50,8,3.4),(200,16,8,46,8,2.0),(70,20,40,8,8,1.2),(-100,-30,60,20,16,.5)],.05); soleil((-.45,.55,-.62),2.4,1.2); cam((0,-330,26),(-8,14,-4),110,2.3,(0,-16,0))
@ph(1500,1700,.8,True)
def envol_noir(): vol('noir','pellicule',(74,-12,-26)); lampe([(150,40,14,30,5,1.5),(118,30,8,28,4,1.2),(38,34,10,40,6,5.5),(62,48,12,20,6,4.2),(-20,20,7,46,6,1.4),(200,10,8,40,6,.9),(-90,-24,60,16,12,.25)],.03); soleil((-.62,-.52,-.50),4.0,1.0); soleil((.45,.60,-.55),1.0,3); cam((0,-330,17),(6,12,-8),102,2.3,(0,-16,0))
# ---------- les pièces de cinéma, seules
def p_instant(tel):
    g=montre('instant',arriere=False,garder=('croix','doigt','croix_axe','doigt_axe'),s=57); a=tour('arbre',[(0,-3),(.42,-3),(.42,2.0),(0,2.0)],'acier_poli',seg=48,lisse=30); a.parent=g; g.rotation_euler.z=radians(-34); a.hide_render=True; bas(g); a.hide_render=False; studio(.26,.42); lampe([(84,26,30,18,12,4.6),(150,34,12,40,10,2.4),(-36,30,8,50,10,2.0)],.06); soleil((-.74,-.46,-.36),3.0,.9)
    if tel: cam((-11,-56,36),(-1.2,1.4,.6),104,1.2,(-2,-3,1))
    else: cam((-13,-54,33),(-4.6,1.9,.6),92,1.2,(-2,-3,1))
def p_noir(tel):
    g=montre('noir',arriere=False,garder=('obturateur','obturateur_axe'),s=0); g.rotation_euler=(radians(84),radians(-34),radians(-16)); g.location=(0,0,13.35); nuit(0,.012,.20); maille('fond_noir',[(-900,150,-20),(900,150,-20),(900,150,600),(-900,150,600)],[(0,1,2,3)],'noir_mat',None,None)
    def disque(r,y,z,x,v,c):
        bpy.ops.mesh.primitive_circle_add(vertices=160,radius=r,fill_type='NGON',location=(x,y,z),rotation=(radians(90),0,0)); l=bpy.context.object
        m=bpy.data.materials.new('lampe_'); m.use_nodes=True; e=m.node_tree.nodes['Principled BSDF']; e.inputs['Emission Color'].default_value=(*c,1); e.inputs['Emission Strength'].default_value=v; e.inputs['Base Color'].default_value=(0,0,0,1); l.data.materials.append(m)
    [disque(15.5*(1-k/9),62-k*.02,17,5,.55+1.15*(k/8)**1.2,(1,.76+.14*k/8,.48+.26*k/8)) for k in range(9)]
    lampe([(-120,7,26,7,16,.55),(-74,40,12,16,16,.5)],.006); soleil((.4,.5,-.6),.5,1.4)
    if tel: cam((-10,-120,20),(0,0,13),104,1.9,(0,-2,14))
    else: cam((-10,-120,20),(7.4,0,13.4),100,1.9,(0,-2,14))
def p_seance(tel):
    g=montre('seance',arriere=False,garder=('bobine1','bobine2','ruban','galets','objectif','bobine1_axe','bobine2_axe')); g.rotation_euler.z=radians(20); bas(g); studio(.26,.42); lampe([(96,26,30,18,12,4.6),(30,34,12,40,10,2.4),(216,30,8,50,10,2.0)],.06); soleil((.74,-.46,-.36),3.0,.9)
    if tel: cam((14,-72,44),(-3.6,2.2,.8),84,1.5,(-3,-3,2))
    else: cam((16,-64,38),(.4,2.6,.6),74,1.5,(-3,-3,2))
for n_,f_ in (('instant',p_instant),('noir',p_noir),('seance',p_seance)): E['piece-'+n_]=((lambda f_:lambda:f_(False))(f_),2100,1700,.78,False); E[f'piece-{n_}-tel']=((lambda f_:lambda:f_(True))(f_),1540,1925,.78,False)
# ---------- les images des pages
SN=[(150,44,16,30,10,3.0),(-34,28,8,52,8,2.6),(205,24,12,44,8,1.7),(66,30,10,30,8,1.4),(20,72,20,10,10,.5)]
def proche(n,br,loc,cible,lens,ouv,net,lum=SN,b=.06,sd=(.5,-.35,-.7),f=2.0,a=1.6,roll=0,z=-9.6,glace=False,**kw):
    montre(n,br,'plat',False,**kw)
    for q in objets():
        if q.name.startswith('verre'): q.hide_render=not glace
    nuit(z); lampe(lum,b); soleil(sd,f,a); cam(loc,cible,lens,ouv,net,roll)
@ph(1600,2000,.78)
def instant_croix(): proche('instant','cuir-noir',(-20,-50,52),(-1.4,1.2,1.4),104,.6,(-1.8,1.2,2))
@ph(1600,1200,.78)
def instant_doigt(): proche('instant','cuir-noir',(-46,-22,30),(-5.6,2.6,1.6),146,.6,(-4.6,2.2,1.9),s=48.)
@ph(1600,1200,.78)
def instant_saut(): proche('instant','cuir-noir',(20,-38,50),(1.0,2.6,2.2),118,.6,(1,3,2.6),s=57.)
@ph(1600,2000,.78)
def noir_macro(): proche('noir','pellicule',(-26,-58,58),(-.6,-1.6,1),80,1.0,(0,-3,2))
@ph(1600,1200,.78)
def noir_rouage(): proche('noir','pellicule',(30,-34,38),(3.8,-1.8,1.2),116,.6,(2,-2,1.8),s=30.)
@ph(1600,2000,.78)
def seance_portrait(): debout(montre('seance','cuir-marron'),30); studio(.38); lampe([(164,34,9,34,4,2.7),(142,36,8,34,4,2.2),(-122,24,8,46,8,2.0),(116,30,14,40,14,.7)],.12); soleil((-.5,.55,-.62),2.0,1.5); cam((-30,-300,96),(-3.4,4,29.8),134,1.9,(4,-14,36))
@ph(2100,1000,.9)
def seance_bobines(): proche('seance','cuir-marron',(-10,-60,40),(-1.4,2.0,1),84,.8,(-3,-1,2))
@ph(1200,1500,.78)
def seance_bobines_tel(): proche('seance','cuir-marron',(-10,-60,44),(-2.2,1.2,1),86,.8,(-3,-1,2))
@ph(1600,1200,.78)
def seance_objectif(): proche('seance','cuir-marron',(-40,-24,27),(-8.6,3.6,1.4),170,.5,(-8.8,3.6,1.8))
@ph(1600,2000,.78)
def seance_lunette(): proche('seance','cuir-marron',(-52,-66,38),(-9.4,-13.4,.6),124,.8,(-11.5,-14.5,1.6))
@ph(1600,1200,.78)
def seance_balancier(): proche('seance','cuir-marron',(44,-30,36),(7.4,-2.4,.8),142,.5,(7.4,-4.6,1))
def contre_jour():
    e=7.; pr=unary_union([rr(PERF[0]*e*1.15,PERF[1]*e*1.15,2.2,x,k*PASP*e) for x in (-62,62) for k in range(-9,10)]+[rr(88,2*PASP*e-9,5,0,2*PASP*e*(k+.5)) for k in range(-5,5)])
    o=plaque('film',box(-900,-900,900,900).difference(pr),0,1,'noir_mat',None,.1); o.visible_camera=False; o.visible_glossy=False; return o
def _fenetre():
    g=montre('instant','pellicule','plat'); g.rotation_euler.z=radians(-24); bas(g); s=fond_(.42,.75,0); lampe([(150,46,26,30,20,1.3),(-20,30,16,40,16,.8)],.10)
    q=contre_jour(); d=Vector((.62,-.34,-.70)).normalized(); q.location=Vector((8,2,5))-d*420; q.rotation_euler=((-d).to_track_quat('Z','Y') @ Matrix.Rotation(radians(28),3,'Z').to_quaternion()).to_euler(); soleil(d,5.2,.35)
@ph(2200,1050,.9)
def instant_fenetre(): _fenetre(); cam((-70,-175,150),(-4,2,5),62,2.0,(0,-12,10))
@ph(1200,1700,.9)
def instant_fenetre_tel(): _fenetre(); cam((-52,-150,186),(0,1,5),58,2.0,(0,-10,10))
@ph(1600,2000,.78)
def pellicule(): g=montre('instant','pellicule','plat'); bas(g); nuit(0,.02,.2); lampe([(150,42,18,44,16,2.5),(-30,30,8,50,10,2.2),(75,18,46,7,8,.9),(215,18,8,46,8,1.4)],.05); soleil((.55,-.35,-.8),2.2,1.2); cam((-40,-112,48),(-1,-50,2),88,1.5,(0,-54,5))
def _dos(n,br,rot=40):
    g=montre(n,br,'plat'); 
    for q in objets():
        if q.get('forme') in('rotor',): q.rotation_euler.z+=radians(rot)
    g.rotation_euler=(0,radians(180),0); return bas(g)
@ph(1600,1600,.78)
def masse(): _dos('instant','cuir-marron'); nuit(0,.03,.62); lampe([(140,46,20,40,16,2.4),(-30,34,8,50,10,2.3),(75,18,46,7,8,.8)],.05); soleil((.55,-.35,-.8),2.0,1.2); cam((-35.6,-55,68),(-2.2,-.2,10),65,1.15,(0,3,14))
@ph(2000,1125,.78)
def dos(): _dos('seance','cuir-noir',200); studio(.36); lampe([(150,46,22,34,16,2.2),(-20,30,10,50,12,1.9)],.10); soleil((.5,-.45,-.7),2.6,1.0); cam((33.4,-79,88),(4.4,0,8),68,1.2,(2,3,14))
@ph(2000,1125,.78)
def tour_heures(): proche('instant','cuir-marron',(12,-40,56),(.6,5.6,1.6),84,.8,(0,7,2.4))
@ph(1600,1200,.78)
def couronne():
    montre('noir','pellicule','porte'); signe_droit()
    nuit(-60,.04); lampe([(8,26,16,30,12,3.4),(110,46,24,30,16,3.0),(-50,34,12,50,10,3.2)],.08); soleil((-.5,-.2,-.8),2.0,1.2); cam((74,-34,16),(19.6,-.4,-2.75),118,1.6,(23,0,-2.6))
def garde(suf):
    for k,v in list(MAT.items()):
        if k.startswith('cuir'): v.name=k+suf; MAT.pop(k)
@ph(2000,1500,.78)
def cuirs_trois():
    geo.reset(); B3.regler('acier')
    for i,t in enumerate(('noir','marron','blanc')):
        a={q.name for q in bpy.data.objects}; B3.sangle(t,'plat'); r=groupe([q for q in bpy.data.objects if q.name not in a]); r.location=((i-1)*33,(1-i)*5,9.8); r.rotation_euler.z=radians(-3); garde(t)
    studio(.42); lampe([(150,46,14,34,6,2.3),(-20,30,10,46,10,1.6)],.11); soleil((.55,-.4,-.72),2.2,1.0); cam((-34,-214,176),(1,-66,2),74,2.,(2,-70,10))
def deux(ga,gb):
    """garde un seul brin de chaque bracelet"""
@ph(1600,1600,.78)
def bracelets_croises():
    geo.reset(); B3.regler('acier'); B3.bracelet3('plat'); bpy.context.view_layer.update()
    for q in objets():
        if q.name.startswith('attache') or q.matrix_world.translation.y>0: q.hide_render=True
    a=groupe(objets()); nm={q.name for q in objets()}; B3.sangle('marron','plat'); bpy.context.view_layer.update(); N=[q for q in objets() if q.name not in nm]
    for q in N:
        if q.type!='MESH': continue
        y=(q.matrix_world@q.data.vertices[len(q.data.vertices)//2].co).y
        if y>0: q.hide_render=True
    c=groupe([q for q in N]); studio(.42); a.location=(-34,44,15.8); a.rotation_euler.z=radians(38); c.location=(34,56,9.8); c.rotation_euler.z=radians(-34); lampe([(150,46,14,34,6,.95),(-20,30,10,46,10,.9)],.11); soleil((.55,-.4,-.72),2.1,1.0); cam((-24,-170,180),(2,-4,6),128,2.2,(0,0,14))
@ph(1500,1200,.78)
def _boucle(): pass
E.pop('boucle')
def boucle_(m):
    geo.reset(); B3.regler(m); B3.sangle({'noir':'noir','acier':'marron','bronze':'noir'}[m],'plat'); B3.regler(m); g=groupe(objets()); g.location=(0,0,9.8); studio(.40); lampe([(150,42,8,30,4,2.2),(174,42,7,30,4,1.8),(-24,28,8,46,8,1.6),(60,60,14,12,8,.05)],.12); soleil((.5,-.45,-.68),2.2,1.2); y=21+66-2; cam((-46,y-96,82),(0,y+1,5),150,1.3,(0,y-3,10))
def couronne_(m):
    geo.reset(); marquer([B3.cour3()]); B3.regler(m); bpy.context.view_layer.update(); signe_droit(); c=[q for q in objets() if q.type=='MESH']; V=np.vstack([np.array([q.matrix_world@v.co for v in q.data.vertices]) for q in c]); x0,x1=V[:,0].min(),V[:,0].max(); zc=(V[:,2].min()+V[:,2].max())/2; R=(V[:,1].max()-V[:,1].min())/2
    def copie(): 
        r=vide('c')
        for q in c: d=lien(bpy.data.objects.new('cc',q.data)); d.parent=r; d.matrix_local=Matrix.Translation((0,0,-zc))@q.matrix_world
        return r
    a,b=copie(),copie()
    for q in c: q.hide_render=True
    xt=x1; e1=vide('d'); a.parent=e1; a.location=(-xt,0,0); e1.location=(-3.2,1.2,R+.02); e1.rotation_euler=(0,0,radians(-62))
    e2=vide('k'); b.parent=e2; b.location=(-21.0,0,0); e2.rotation_euler=(0,radians(-90),radians(-72)); e2.location=(5.4,-2.6,.02)
    studio(.38); lampe([(196,38,9,34,4,2.2),(222,36,7,34,4,1.8),(-50,28,8,46,7,1.7),(70,30,14,40,14,.6)],.09); soleil((.5,.4,-.68),2.2,1.2); cam((-8,-74,40),(.9,.2,1.6),142,.7,(1,-3,3))
for m in ('acier','noir','bronze'): E['boucle-'+m]=((lambda m:lambda:boucle_(m))(m),1500,1200,.78,False); E['couronne-'+m]=((lambda m:lambda:couronne_(m))(m),1500,1200,.78,False)
def figer(suf,avant):
    for q in list(bpy.data.objects):
        if q.name in avant or q.type!='MESH': continue
        for sl in q.material_slots:
            if sl.material and '@' not in sl.material.name:
                n=sl.material.name+suf; sl.material=bpy.data.materials.get(n) or [setattr(c:=sl.material.copy(),'name',n),c][1]
def _trio(L):
    geo.reset()
    for i,(n,br,x,y,h,r) in enumerate(L):
        av={q.name for q in bpy.data.objects}; MONTRES[n](**HEURES[n]); boite3(n,True,cuir='acier' if br=='pellicule' else br[5:],mode='porte'); habiller(n); bpy.context.view_layer.update(); figer(f'@{i}',av); N=[q for q in bpy.data.objects if q.name not in av]; g=groupe(N); g.rotation_euler=(radians(90),0,radians(r)); g.location=(x,y,0); bpy.context.view_layer.update()
        m=min(float((np.array([v.co for v in q.data.vertices])@np.array(q.matrix_world)[2,:3]+q.matrix_world[2][3]).min()) for q in N if q.type=='MESH' and len(q.data.vertices)>60); g.location.z=h-m
@ph(2200,1100,.9)
def trois_montres():
    _trio((('instant','cuir-noir',0,0,0,0),('noir','pellicule',-64,26,0,16),('seance','cuir-marron',64,26,0,-16))); studio(.33); lampe([(200,36,10,34,5,2.0),(224,34,7,34,4,1.6),(-70,26,7,52,8,1.8),(20,26,10,46,12,.9)],.09); soleil((.45,.6,-.62),1.9,1.6); cam((0,-520,84),(1,6,29.5),107,4.0,(0,-10,36))
@ph(1200,1500,.9)
def trois_montres_tel():
    _trio((('instant','cuir-noir',2,-34,0,4),('noir','pellicule',-26,30,44,10),('seance','cuir-marron',30,44,56,-10)))
    for x,y,h in ((-26,30,44),(30,44,56)): q=tour('socle',[(0,h),(27.0,h),(27.6,h-.25),(27.85,h-.85),(27.85,0)],'socle',seg=200,lisse=30); q.location=(x,y,0)
    m,nt,b=matieres.base('socle',.42,0,.5); b.inputs['Base Color'].default_value=(.41,.392,.366,1)
    studio(.33); lampe([(205,38,10,34,5,2.0),(-70,26,7,52,8,1.7),(20,26,10,46,12,.9)],.09); soleil((.45,.6,-.62),1.9,1.6); cam((14,-466,172),(1.5,0,55),102,2.2,(0,-40,30))
@ph(2160,1296,.9)
def trio_nuit():
    geo.reset(); K_=[('instant','noir'),('noir','noir'),('seance','marron')]
    for i,(n,cu) in enumerate(K_):
        av={q.name for q in bpy.data.objects}; MONTRES[n](**HEURES[n]); boite3(n,cuir=cu,mode='plat'); habiller(n); bpy.context.view_layer.update(); figer(f'@{i}',av); groupe([q for q in bpy.data.objects if q.name not in av],((i-1)*47.5,-4*(i==1),0))
    nuit(-9.6,.02,.36); lampe(SN,.06); soleil((.5,-.35,-.7),1.9,2); cam((0,-150,232),(0,-2.5,0),62)
@ph(2000,1400,.8)
def ecrin_ouvert():
    g=montre('instant','cuir-noir','porte'); g.location=(0,0,51); g.rotation_euler.z=radians(-14); mt,nt,b=matieres.grene('tole',.10,.30,.9,.10,1); vel,nt,b=matieres.grene('velours',.015,.95,3,.4,0); b.inputs['Sheen Weight'].default_value=.6
    tour('boite',[(0,0),(57.5,0),(58,.5),(58,43),(58.6,43.6),(58,44.2),(57,44),(56.8,43),(56.8,1.5)],'tole',seg=240); tour('fond',[(56.8,6),(50,5.2),(0,5)],'velours',seg=96); tour('coussin',[(27.5,5),(28.2,12),(28.4,30),(26,38),(20,41),(0,41.6)],'velours',seg=96)
    c=vide('couvercle'); w=tour('dessus',[(0,2.2),(20,2.2),(46,2.2),(50,3.4),(55,3.4),(58.4,2.6),(59.4,1.2),(59.6,0),(59.6,-14),(58.9,-14),(58.9,.4),(0,1.2)],'tole',seg=240); w.parent=c
    sys.path.insert(0,LAB+'signe'); import signe as SG
    for pts in SG.contours(3.4,12): plaque('signe',Polygon([(x*19/50,-y*19/50) for x,y in pts]).buffer(0),2.1,2.7,'acier_poli',c,.2)
    c.location=(76,34,57.4); c.rotation_euler=(radians(74),0,radians(-32)); nuit(0,.05,.35); lampe([(150,42,24,40,18,2.4),(-30,30,10,50,12,2.2),(75,18,46,7,8,.8)],.07); soleil((.5,-.35,-.8),2.2,1.6); cam((-120,-330,230),(18,2,34),82,3.4,(0,-8,52))
# ---------- affiches
@ph(1200,1800,.85)
def affiche_instant(): montre('instant',arriere=False,garder=('croix','doigt','croix_axe','doigt_axe'),s=57.); lampe([(120,34,12,46,12,3.0),(-40,30,8,52,8,2.6),(70,12,50,6,6,1.0),(250,30,6,40,8,1.2)],.004); soleil((.5,-.5,-.7),1.2,1.0); m=mat('nf'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=0; nt.links.new(e.outputs[0],o.inputs[0]); maille('f',[(-900,-900,-90),(900,-900,-90),(900,900,-90),(-900,900,-90)],[(0,1,2,3)],'nf',None,None); cam((-7,-46,86),(-2.4,-3.6,1),118,None,None,34)
@ph(1200,1800,.85)
def affiche_noir(): g=montre('noir','cuir-noir','plat',False,s=0); nuit(-9.8,.10,.6); lampe([(20,38,18,44,16,2.6),(-30,30,8,50,10,2.0)],.03); soleil((-.72,-.1,-.6),3.4,.8); c=cam((0,0,420),(0,.001,0),226); c.rotation_euler=(0,0,0); c.location=(0,5,420)
@ph(1200,1800,.85)
def affiche_seance(): g=montre('seance',arriere=False,garder=('bobine1','bobine2','ruban','galets','bobine1_axe','bobine2_axe')); bas(g); fond_(.80,.8,0); lampe([(150,46,26,34,18,1.6),(-30,34,12,50,12,1.4)],.45); soleil((.6,-.35,-.62),3.0,1.0); c=cam((0,0,300),(0,.001,0),300); c.rotation_euler=(0,0,0); c.location=(-3.6,-3.2,300)
# ---------- chapitres et finitions
@ph(1400,1400,.8)
def croix_angle(): proche('instant','cuir-noir',(-14,-30,34),(3.0,-3.2,1.4),200,.3,(2.6,-3.0,1.8),z=-60)
@ph(1400,1400,.8)
def boite_vide():
    geo.reset(); MONTRES['instant'](**HEURES['instant']); b=marquer(boite3('instant')); habiller('instant'); b=[b[0],b[2]]
    for q in objets():
        if q.type=='MESH' and q not in b: q.hide_render=True
    g=groupe(objets()); g.rotation_euler=(radians(8),0,radians(24)); bas(g); studio(.36,.45); lampe([(150,42,12,34,6,2.0),(-34,28,8,50,8,1.8),(70,30,14,34,12,.8)],.10); soleil((.5,-.42,-.7),2.2,1.4); cam((-40,-120,86),(1,1,3),92,1.2,(0,-14,5))
@ph(1400,1400,.8)
def cornes(): proche('instant','cuir-marron',(-64,-74,34),(-9.6,-15.4,-2),128,1.0,(-10.6,-19.5,-1.6),z=-9.6)
@ph(1400,1400,.8)
def lunette_noir(): proche('noir','cuir-noir',(-44,-66,30),(-7.4,-13.8,.6),150,.7,(-9.6,-16.2,1.6),z=-9.6)
@ph(1400,1400,.8)
def trois_pieces():
    geo.reset(); K_=[('instant',('croix','croix_axe'),(-12.2,6.6),-10),('noir',('obturateur','obturateur_axe'),(8.6,8.6),0),('seance',('bobine1','bobine1_axe'),(2.4,-11.6),0)]
    for i,(n,f,at,r) in enumerate(K_):
        av={q.name for q in bpy.data.objects}; MONTRES[n](**{**HEURES[n],**(dict(s=40.) if n=='noir' else {})}); habiller(n); bpy.context.view_layer.update(); N=[q for q in bpy.data.objects if q.name not in av]
        for q in N:
            if q.type=='MESH' and q.get('forme') not in f: q.hide_render=True
        figer(f'@{i}',av); V=[q for q in N if q.type=='MESH' and not q.hide_render]; P=np.vstack([np.array([q.matrix_world@Vector(b) for b in q.bound_box]) for q in V]); g=groupe(N); cx,cy=(P[:,0].min()+P[:,0].max())/2,(P[:,1].min()+P[:,1].max())/2; g.location=(at[0]-cx,at[1]-cy,-P[:,2].min())
    nuit(0,.05,.30); lampe([(150,44,14,34,8,2.8),(-34,28,8,52,8,2.4),(60,26,12,34,10,1.4)],.06); soleil((.5,-.4,-.7),2.2,1.2); cam((-10,-70,72),(-.4,-.4,.5),90,1.0,(0,-4,1))
F=lambda f:(lambda g:(E.__setitem__('finition-'+f.__name__[2:],(f,1000,1000,.8,False)),f)[1])(f)
def f_dos(cible,loc,lens,sans=()):
    g=montre('instant',None)
    for q in objets():
        if q.type=='MESH' and (q.get('forme') in sans or q.name.startswith('verre')): q.hide_render=True
    g.rotation_euler=(0,radians(180),0); nuit(); lampe(SN,.06); soleil((.5,-.35,-.7),2.0,1.6); cam(loc,cible,lens,.25,cible)
@F
def f_cotes(): f_dos((3.0,6.2,3.6),(-8,-26,44),185,('rotor','rotor_axe'))
@F
def f_soleillage(): f_dos((-1,-9.6,4.4),(-14,-40,44),215)
@F
def f_perlage(): montre('instant',None,arriere=False,garder=('platine','balancier','boite','tour')); nuit(); lampe(SN,.06); soleil((.5,-.35,-.7),2.0,1.6); cam((-14,-26,34),(1.5,3.5,0),190,.25,(1.5,3.5,0))
@F
def f_anglage(): proche('instant','cuir-noir',(-8,-20,30),(-4.4,-8.6,.6),300,.25,(-4.4,-8.6,.6),z=-60)
@F
def f_poli(): proche('instant','cuir-noir',(-16,-18,36),(-6.6,4.9,2),215,.25,(-6.6,4.4,2),z=-60)
@F
def f_satin(): proche('instant','cuir-noir',(-96,-34,20),(-17.6,-6.6,-2.6),205,.25,(-17.6,-6.6,-2.6),z=-60)
# ---------- plans : la montre de face et de profil, sans perspective
def droite(n,vue):
    g=montre(n,DEP[n],'plat'); signe_droit(); lampe([(140,50,30,34,16,2.6),(-36,34,20,50,16,1.9),(60,62,20,16,12,1.1)] if vue=='face' else [(100,60,60,16,12,2.6),(180,22,26,30,16,1.6),(0,24,26,30,16,1.6),(-90,30,60,20,16,.8)],.16 if vue=='face' else .30); soleil((.45,-.45,-.8),2.2,3)
    d=bpy.data.cameras.new('c'); d.type='ORTHO'; d.ortho_scale=56 if vue=='face' else 64; d.clip_end=2000; c=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(c); c.location=(0,0,300) if vue=='face' else (300,0,-1); c.rotation_euler=(0,0,0) if vue=='face' else (radians(90),0,radians(90)); bpy.context.scene.camera=c
for n in BO: E['profil-'+n]=((lambda n:lambda:droite(n,'profil'))(n),1600,700,1.,True)
@ph(2000,1125,.78)
def noir_heure(): proche('noir','cuir-noir',(6,-46,104),(.4,1.6,1),84,.8,(0,1.6,1))
@ph(1600,2000,.78)
def noir_nuit():
    proche('noir','cuir-noir',(-30,-104,96),(.9,-1.6,0),88,.8,(0,-7,3),[(150,40,14,26,10,.10),(-34,24,8,50,8,.12)],.003,(.5,-.35,-.7),0,1,-7); [bpy.data.objects.remove(l) for l in list(bpy.data.objects) if l.type=='LIGHT']
    b=mat('ivoire').node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(.74,.92,.88,1); b.inputs['Emission Strength'].default_value=2.6
def bobine_(tel):
    from PIL import Image, ImageDraw
    import glob; p=LAB+'collection/out/pellicule.png'; n,q=26,16
    W_,H_=int(19*q*n),35*q; c=Image.new('L',(W_,H_),26); a=Image.new('L',(W_,H_),255); d=ImageDraw.Draw(a); F_i=sorted(glob.glob(LAB+'montres/out/images/*.png'))
    for i in range(n):
        x=int(19*q*i); im=Image.open(F_i[i%len(F_i)]).convert('L').resize((22*q,16*q),Image.LANCZOS).rotate(90,expand=True); c.paste(im,(x+int(1.5*q),int(6.5*q)))
        for j in range(4):
            for y in (2.0,35-2.0-2.8): d.rounded_rectangle((x+(4.75*j+1.4)*q,y*q,x+(4.75*j+1.4+1.98)*q,(y+2.8)*q),radius=.5*q,fill=0)
    Image.merge('RGBA',(c,c,c,a)).save(p)
    sys.argv=['x','bobine','1']; import marque3d as MQ
    P=courbe([(YA-.05,ZA),(28.4,-6.5),(35,-7.3),(46,-7.5),(55,-7.7),(61.5,-10),(65.5,-17),(67.5,-28),(68.5,-41),(69,-71)]); r=montre('instant',lambda:acier_libre(P,P,11,11)); r.scale=(.1,.1,.1); MQ.pellicule_tex=lambda *a,**k:p; from watch import bsdf,add_bump
    g=MQ.bobine_obj(); fm=MQ.film_mat(); H=3.74; c=[(4.62*cos(radians(a)),4.62*sin(radians(a))) for a in range(60,-92,-3)]; x,y=c[-1]
    B_=[(x,y),(-3.4,-4.75),(-7.0,-5.4),(-10.6,-4.6),(-12.4,-1.8),(-10.6,.6),(-8.6,-.8),(-9.4,-2.9),(-12.2,-3.8),(-17,-3.2),(-24,-1.0)]; c+=MQ.catmull([(a,b) for a,b in B_],26)[1:]; MQ.ruban(c,fm,g)
    r.location=(.35,.2,H+1.0); r.rotation_euler.z=radians(24); MQ.ground(add_bump(bsdf('table',.022,0,.42),1.2,.2,.03),-.02); lampe([(150,38,18,46,16,2.6),(-25,30,8,50,10,2.4),(80,16,50,8,8,.7),(215,20,10,46,10,1.4)],.03); soleil((.55,-.35,-.62),1.7,1.4)
    if tel: W.camera((-9.5,-22,17),(-1.6,-1.0,2.6),lens=62,fstop=1.6,focus=(.3,-.6,5.0))
    else: W.camera((-8.2,-28,16.2),(-3.0,-.1,2.9),lens=57,fstop=1.6,focus=(.3,-.6,5.0))
E['bobine-instant']=(lambda:bobine_(False),2200,920,.9,False); E['bobine-instant-tel']=(lambda:bobine_(True),1200,1500,.9,False)
for x in ('cuirs-trois','instant-saut','tour-heures'): E.pop(x)      # essais gardés dans le script, pas utilisés sur le site
def tirer(n,essai=False):
    f,w,h,k,alpha=E[n]; out=(LAB+'collection/out/e-' if essai else D)+n+'.png'
    if not essai and os.path.exists(out): return
    t=time.time(); f()
    for l in bpy.data.lights:
        if l.type=='SUN': l.color=(1,.925,.82)
    W.SEUIL=.07; k=(.30 if essai else k); W.render(out,int(w*k),int(h*k),8 if essai else (10 if h==1500 and w==1200 and n.split('-')[0] in('trois','couche','dos','detail','macro','ouvert') else 14),**(dict(transparent=True) if alpha else {})); print('FAIT',n,round(time.time()-t),flush=True)
if __name__=='__main__':
    L=[n for n in E if any(n==x or (x.endswith('*') and n.startswith(x[:-1])) for x in P_[1:])] if len(P_)>1 else list(E)
    if len(P_)>12: L.sort(key=lambda n:P_.index(n) if n in P_ else -1)
    if P_[0]=='liste': print(len(E),*E)
    else:
        for n in L:
            try: tirer(n,P_[0]=='essai')
            except Exception:
                import traceback; traceback.print_exc()
