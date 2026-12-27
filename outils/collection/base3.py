"""Maison Faustian, collection 2 : outils communs. z = 0 : dessus de la platine ; +y midi ; +x trois heures. Millimètres.
Chaque pièce est dessinée une fois et notée dans REG : l'image de synthèse, le fichier d'impression et le STEP partent des mêmes contours."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,LAB+'collection'); sys.path.insert(1,LAB+'rendu')
from geo import *; import geo, matieres, watch as W
from shapely.geometry import MultiPoint
B=(7.40,-4.70); RB=4.30        # balancier visible du Miyota 90S5, couronne à 3 h : centre et rayon de l'ouverture
REG=[]
# chaque forme porte un nom : c'est elle que l'on sort, que l'on tourne et que l'on nomme sur le site
FO=dict(n='platine')
def F_(n): FO['n']=n
_lien=geo.lien
def _l(o,parent=None): o['forme']=FO['n']; return _lien(o,parent)
geo.lien=lien=_l
IMP=dict(on=False)
import dents as DE
def ENG(N,m,moy,jante,bras,larg,phase=0.,rot=0.):
    """une roue : N dents de module m. À l'impression, deux fois moins de dents, deux fois plus grosses, même diamètre primitif"""
    if IMP['on']: assert N%2==0,N; g=DE.denture(N//2,2*m,phase,.13,.80,1.15); return DE.evider(g,moy,min(jante,m*N/2-2.3*m-.62),bras,max(larg,.8),rot) if min(jante,m*N/2-2.3*m-.62)-moy>1.0 else g
    return DE.evider(DE.denture(N,m,phase,.016),moy,jante,bras,larg,rot)
def NB(N): return N//2 if IMP['on'] else N
def LA(w): return max(w,.17) if IMP['on'] else w
def T(p,at=(0,0),rot=0): return af.translate(af.rotate(p,-degrees(rot),origin=(0,0)),*at)
def PL(nom,poly,z0,z1,m,bord='acier_poli',b=.1,res=2,pas=None,at=(0,0),rot=0,note=True,grp=None):
    q=T(poly,at,rot).buffer(0); o=plaque(nom,poly,z0,z1,m,None,b,bord,res,pas); o.location=(*at,0); o.rotation_euler.z=-rot
    if note: REG.append(dict(t='pl',nom=nom,p=q,z0=z0,z1=z1,b=b,m=m,bord=bord,g=grp))
    return o
def TR(nom,prof,m,at=(0,0),seg=64,note=True,lisse=35,grp=None):
    o=tour(nom,prof,m,seg=seg,lisse=lisse); o.location=(*at,0)
    if note: REG.append(dict(t='tr',nom=nom,prof=prof,at=at,m=m,g=grp))
    return o
def HU(nom,o,pts,m,grp=None): REG.append(dict(t='hu',nom=nom,pts=pts,m=m,g=grp)); return o
def VIS(x,y,z,r,m='acier_poli',fente=0.):
    REG.append(dict(t='vis',nom='vis',at=(x,y),z=z,r=r,m=m,f=fente)); return vis(x,y,z,r,m,fente)
def RUB(x,y,z,r,ch='rhodium_poli'):
    o=[tour('rubis',[(r*.22,z-.12),(r*.26,z),(r*.6,z+.07),(r*.92,z+.02),(r,z-.05)],'pierre',seg=56),tour('trou',[(0,z-.06),(r*.24,z-.06)],'noir_mat',seg=12)]
    if ch: o.append(tour('chaton',[(r,z-.05),(r*1.05,z+.06),(r*1.42,z+.06),(r*1.55,z-.02),(r*1.55,z-.12)],ch,seg=56))
    for q in o: q.location=(x,y,0)
    REG.append(dict(t='rub',nom='rubis',at=(x,y),z=z,r=r,ch=ch)); return o
def BAT(r0,r1,w,h,z,a,m,dec=0,c=(0,0)):
    o=baton(r0,r1,w,h,z,a,m,None,dec,c); HU('index',o,[tuple(v.co) for v in o.data.vertices],m); return o
def TXT(t,h,m,z,arc=None,at=(0,0),bas=False,ep=.03,esp=.14):
    o=lettres(t,h,m,z,None,esp,arc,ep,at,bas); return o
def feuille(L,W_,q,n=40,s=1.):
    """aiguille feuille : ventre au tiers, pointe fine"""
    p=[]
    for i in range(n+1): t=i/n; p.append((W_/2*sin(pi*t**.72)**.9*(1-.18*t)+.02,L*t))
    p=p+[(-x,y) for x,y in p[::-1]]; return Polygon(p).buffer(0).union(box(-.16*s,-q,.16*s,L*.2)).union(cercle(.34*s,0,-q))
def AIG(nom,poly,z,h,m,moyeu,ang,bord=None,evide=None,trou=.0):
    """aiguille à deux facettes, plus un moyeu. À l'impression : pleine, 0,7 mm au plus fin, le creux seulement teinté"""
    if IMP['on']:
        L_=poly.bounds[3]; P_=Polygon(poly.exterior).union(LineString([(0,poly.bounds[1]+.4),(0,L_-.35)]).buffer(.36,quad_segs=12)).buffer(.06)
        o=[PL(nom,P_,z,z+h+.10,m,bord or m,.12,2,rot=ang,grp='aig')]; z1=z+h+.10; REG[-1]['nerf']=T(LineString([(0,poly.bounds[1]+.9),(0,L_-2.3)]).buffer(.34,quad_segs=8),(0,0),ang)
        if evide is not None: o.append(PL('creux',evide.buffer(-.03),z1-.02,z1+.012,'noir_mat','noir_mat',.004,rot=ang,grp='aig'))
        h+=.10
    else:
        P_=poly.difference(evide) if evide is not None else poly; o=[PL(nom,P_,z,z+h,m,bord or m,min(.16,h*.45),2,rot=ang,grp='aig')]
    k=TR('moyeu',[(0,z+h+.07),(moyeu*.7,z+h+.06),(moyeu,z+h),(moyeu,z-.04),(0,z-.04)],m,seg=56,grp='aig'); return o+[k]
# ---------- la boîte ----------
ZC=-2.75; ZB=(-5.10,-.40); RC=19.5; ENT=20.1; YB_=21.6; YL=23.5
def lisse3(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def corne_sections(y0=9.4):
    """une corne : sections successives, du corps de boîte à la pointe. Dessus tendu, grand biseau poli qui s'ouvre vers la pointe"""
    S=[]; xo_=[(8.5,16.0),(9.4,15.9),(11.5,15.25),(13.0,14.92),(15.2,14.36),(17.4,13.70),(19.6,13.08),(21.5,12.66),(YL,12.42)]
    ys=[y0+(YL-.75-y0)*i/20 for i in range(21)]+[YL-.75+.75*sin(pi/2*i/8) for i in range(1,9)]
    for y in ys:
        xo=np.interp(y,[p[0] for p in xo_],[p[1] for p in xo_]); t=max(0,(y-13.6)/(YL-13.6)); zt=ZB[1]-.02-2.75*t**1.7; zb=ZB[0]+.02-1.07*t**1.5
        u=max(0,(y-(YL-.75))/.75); k=1-sqrt(max(0,1-u*u)); zt-=.62*k; zb+=.62*k; xi=max(ENT/2+.1*IMP['on'],sqrt(max(0,17.35**2-y*y))); e=.45*k; xo-=e; xi+=min(.12,e*.4)
        bv=.34+.42*lisse3((y-12.5)/8); bz=bv*.95; bz=min(bz,(zt-zb)*.4)
        S.append([(xi+.14,y,zt),(xi,y,zt-.14),(xi,y,zb+.14),(xi+.14,y,zb),(xo-.34,y,zb),(xo,y,zb+.34),(xo,y,zt-bz),(xo-bv,y,zt)])
    return S
def corne_mesh():
    S=corne_sections(); n=8; V=[p for q in S for p in q]; F=[]; M=[]
    for i in range(len(S)-1):
        for k in range(n): j=(k+1)%n; F.append((i*n+k,(i+1)*n+k,(i+1)*n+j,i*n+j)); M.append(1 if k in (0,2,4,6) else 0)
    F.append(tuple(range(n))); M.append(0); F.append(tuple(reversed([(len(S)-1)*n+k for k in range(n)]))); M.append(1); return V,F,M
PB=[(17.25,ZB[0]),(19.12,ZB[0]),(RC,ZB[0]+.38),(RC,ZB[1]-.38),(19.12,ZB[1]),(17.25,ZB[1])]          # anneau de carrure
def carrure(sat='boite_satin',pol='boite_poli'):
    o=[tour('carrure',PB+[PB[0]],[sat,pol],seg=360,lisse=20,mi=lambda s_,i:1 if i in (1,3) else 0)]; V,F,M=corne_mesh()
    for sx in (1,-1):
        for sy in (1,-1):
            f=F if sx*sy>0 else [tuple(reversed(q)) for q in F]; me=bpy.data.meshes.new('corne'); me.from_pydata([(x*sx,y*sy,z) for x,y,z in V],[],f); me.materials.append(mat('boite_brosse')); me.materials.append(mat(pol)); me.polygons.foreach_set('material_index',M)
            for q in me.polygons: q.use_smooth=True
            me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=radians(24)); o.append(lien(bpy.data.objects.new('corne',me)))
        b=tour('barrette',[(0,-10.3),(.55,-10.3),(.55,10.3),(0,10.3)],'acier_satin',seg=24,axe='x'); b.location=(0,sx*YR,ZR-.55); o.append(b)
    return joindre('carrure',o)
YR=20.95; ZR=-3.95      # la barrette du bracelet
def depuis(man,nom,m,ang=24):
    """un solide de manifold vers Blender"""
    g=man.to_mesh(); v=np.array(g.vert_properties)[:,:3]; f=np.array(g.tri_verts); me=bpy.data.meshes.new(nom); me.from_pydata(v.tolist(),[],f.tolist())
    for q in (m if isinstance(m,list) else [m]): me.materials.append(mat(q))
    for q in me.polygons: q.use_smooth=True
    me.update(); me.set_sharp_from_angle(angle=radians(ang)); return lien(bpy.data.objects.new(nom,me))
def cour3(sat='boite_satin',pol='boite_poli'):
    j=couronne_remontoir(); j.data.transform(Matrix.Diagonal((.98,.94,.94,1))); j.location=(RC+.12,0,ZC); return j
def lun_instant():
    p=[(18.95,-.42),(19.0,-.12),(19.24,-.04),(19.34,.08),(19.34,.92),(19.27,1.10),(19.10,1.17),(18.80,1.19),(18.72,1.25),(18.68,1.38)]+[(18.68-1.30*t,1.38+1.86*(t*.72+.28*sin(pi/2*t))) for t in [i/12 for i in range(1,13)]]+[(17.24,3.33),(17.05,3.36),(16.92,3.29),(16.88,3.05),(16.88,2.5)]
    return tour('lunette',p,'boite_poli',seg=300,lisse=24),p
def lun_noir(N=96):
    """bague de mise au point : moletage droit, puis un gradin"""
    p=[(18.9,-.42),(18.95,-.14),(19.2,-.04),(19.38,.12),(19.38,1.42),(19.2,1.6),(18.7,1.66),(18.62,1.74),(18.62,1.9),(18.4,2.08),(17.35,3.2),(17.12,3.34),(16.94,3.28),(16.88,3.05),(16.88,2.5)]
    def mod(r,z,a): return r-.26*(.5+.5*cos(N*a))**2.2 if .1<z<1.45 and r>19.3 else r
    o=tour('lunette',p,['boite_satin','boite_poli'],seg=N*10,mod=mod,lisse=30,mi=lambda s,i:0 if i in (3,9) else 1); return o,p
PROF=.30; NO=None; PF=(1.45,1.02,.28)
PS=[(16.88,-.42),(18.95,-.42),(19.0,-.12),(19.3,-.02),(19.36,.3),(19.24,.52),(17.62,3.02),(17.38,3.26),(17.1,3.36),(16.93,3.28),(16.88,3.05)]
def solide_seance(N=24,seg=720):
    import manifold3d as m3
    c=m3.CrossSection([[(r,z) for r,z in PS]]); L_=m3.Manifold.revolve(c,seg); T_=[]
    p=m3.CrossSection([list(rr(*PF,q=8).exterior.coords)[:-1][::-1]]); d=Vector((17.62-19.24,3.02-.52)).normalized(); no=Vector((d.y,-d.x))      # d : montée du cône ; no : vers l'extérieur
    mil=Vector((18.43,1.77))
    for k in range(N):
        an=2*pi*(k+.5)/N; er=Vector((sin(an),cos(an),0)); et=Vector((cos(an),-sin(an),0)); ez=Vector((0,0,1)); D=er*d.x+ez*d.y; NO=er*no.x+ez*no.y; O=er*mil.x+ez*mil.y-NO*PROF
        M=np.array([[et.x,D.x,NO.x,O.x],[et.y,D.y,NO.y,O.y],[et.z,D.z,NO.z,O.z]]); e=m3.Manifold.extrude(p,2.)
        if np.linalg.det(M[:,:3])<0: M[:,0]*=-1
        T_.append(e.transform(M))
    return L_-m3.Manifold.batch_boolean(T_,m3.OpType.Add)
def lun_seance():
    o=depuis(solide_seance(),'lunette',['boite_satin','perf_fond'])
    d=Vector((17.62-19.24,3.02-.52)).normalized(); no=Vector((d.y,-d.x))
    for q in o.data.polygons:
        c=q.center; r=hypot(c.x,c.y); h=(r-18.43)*no.x+(c.z-1.77)*no.y
        if abs(h+PROF)<.02 and abs((c.z-1.77))<.9 and r>17.4: q.material_index=1
    return joindre('lunette',[o]),PS
RV=16.88
ZV=4.35; EV=1.0; BV=.9                      # glace saphir bombée : bord, épaisseur, bombé
def verre_prof():
    ext=[(16.86,2.98),(16.86,ZV-.36),(16.72,ZV-.13),(16.4,ZV)]+[(16.4*(1-k/18),ZV+BV*(1-(1-k/18)**2)) for k in range(1,19)]
    inte=[(15.9*k/18,ZV-EV+BV*(1-(k/18)**2)) for k in range(19)]+[(15.9,2.98)]; return ext,inte
def verre3():
    ext,inte=verre_prof(); return joindre('verre',[tour('verre',ext+inte+[ext[0]],'verre',seg=140,lisse=40)])
def rehaut3(m='noir_satin',r0=16.88,r1=16.3,z1=1.95):
    F_('rehaut')
    q=[(r0,2.95),(r0-.1,2.93),(r1,z1),(r0,z1)]; o=tour('rehaut',q+[q[0]],m,seg=240,lisse=30); REG.append(dict(t='tr',nom='rehaut',prof=[(r0,2.95),(r0-.1,2.85),(r1,z1)],at=(0,0),m=m,g=None)); return o
def fond3():
    o=[tour('fond',[(18.6,-5.0),(18.35,-5.35),(18.05,-5.6),(17.2,-5.98)],'boite_poli',seg=220),tour('fond2',[(17.2,-5.98),(14.4,-6.12)],'boite_satin',seg=220),tour('fond3',[(14.4,-6.12),(14.15,-6.07),(14.0,-5.85),(14.0,-4.7),(17.6,-4.6)],'boite_poli',seg=220)]
    t=lettres('MAISON FAUSTIAN',1.35,'marque',0,arc=(15.8,0),espace=.18); t.rotation_euler=(0,pi,0); t.location.z=-6.09; o.append(t)
    for k in range(6):
        x,y=pol(15.8,radians((50,90,130,230,270,310)[k]))
        for q in vis(0,0,0,.62,'boite_poli',40*k): q.matrix_world=Matrix.Translation((x,y,-5.98))@Matrix.Rotation(pi,4,'Y'); o.append(q)
    j=joindre('fond',o); v=joindre('verre_fond',[tour('v',[(0,-5.98),(7,-5.97),(14.0,-5.92)],'verre',seg=80)]); v.parent=j
    if v.data.polygons[0].normal.z>0: v.data.flip_normals()
    return j
def coeur(z=-.55,serge='rhodium',rot=0.):
    """le balancier du calibre, vu par l'ouverture : 9 mm de cage, serge lisse, trois bras, spiral"""
    s=couronne(3.75,3.0).union(cercle(.7))
    for k in range(3): s=s.union(LineString([(0,0),pol(3.3,2*pi*k/3)]).buffer(.34 if IMP['on'] else .21,cap_style='flat'))
    F_('balancier'); o=[PL('serge',s,z-.42,z-.08,serge,serge,.07,at=B,rot=rot)]
    for k in range(6):
        a=rot+2*pi*(k+.5)/6; x,y=pol(3.4,a); o.append(TR('vis_serge',[(0,z+.02),(.2,z+.02),(.25,z-.04),(.25,z-.1)],'acier_poli',(B[0]+x,B[1]+y),seg=20))
    F_('spiral'); q=spirale(.62,2.5,*((5.5,z-.78,z-.56,.15) if IMP['on'] else (9.5,z-.78,z-.56,.045)),'spiral_gris',44); q.location=(*B,0); o.append(q)
    REG.append(dict(t='pl',nom='spiral',p=T(couronne(2.55,.6),B),z0=z-1.2,z1=z-.62,b=.01,m='spiral_gris',bord='spiral_gris',g=None))
    F_('platine'); o.append(PL('cage',cercle(4.9),-1.6,-1.45,'noir_mat','noir_mat',.01,at=B,note=False)); return o
def regler(boite='acier',chaud=False):
    matieres.regler('noir' if boite=='noir' else 'acier'); C=lambda n,c:matieres.mat(n).node_tree.nodes['Principled BSDF'].inputs.__getitem__('Base Color').__setattr__('default_value',(*c,1))
    M=matieres
    M.base('or_poli',.7,1,.09); C('or_poli',(.86,.60,.30)); M.brosse('or_satin',.7,.26,'rayon',.12,.7,2.); C('or_satin',(.78,.54,.27)); M.brosse('or_rond',.7,.26,'rond',.1,.7,2.); C('or_rond',(.80,.56,.29))
    M.base('spiral_gris',.36,1,.30); M.base('miroir',.66,1,.035); M.brosse('rhodium',.60,.24,'rond',.06,.6,2.); C('rhodium',(.60,.595,.58)); M.base('rhodium_poli',.70,1,.09); C('rhodium_poli',(.70,.69,.675))
    M.base('pierre',.5,0,.02,Coat_Weight=1.); C('pierre',(.16,.16,.165)); M.base('or_rose',.7,1,.09); C('or_rose',(.76,.50,.355)); M.brosse('or_rose_satin',.7,.23,'rayon',.06,.7,1.6); C('or_rose_satin',(.72,.475,.34))
    M.base('noir_poli_aig',.030,1,.10); M.base('perf_fond',.3,1,.42)
    rc={'acier':((.58,.575,.56),(.70,.69,.675)),'noir':((.030,.030,.031),(.09,.09,.092)),'bronze':((.53,.40,.27),(.60,.455,.31))}[boite]; M.brosse('rotor_satin',.5,.28,'rayon',.08,.7,1.6); C('rotor_satin',rc[0]); M.base('rotor_poli',.6,1,.10); C('rotor_poli',rc[1])
    M.base('ivoire',.8,0,.55); C('ivoire',(.80,.72,.55)); M.base('opalin_chaud',.86,0,.4,Coat_Weight=.3,Coat_Roughness=.12); C('opalin_chaud',(.78,.715,.60))
    M.brosse('soleil',.62,.24,'rayon',.14,.8,1.2); M.brosse('soleil_noir',.02,.34,'rond',.35,.8,6.); M.grene('ruthenium',.105,.40,34,.45); M.brosse('roue',.6,.25,'rond',.12,.7,2.)
    M.base('film',.012,.2,.32); M.base('blanc',.86,0,.5); M.base('noir_anglage',.30,1,.10); M.brosse('noir_pont',.03,.38,'y',.2,.75,2.4)
    if boite=='bronze':
        for n,c,r in (('boite_poli',(.53,.385,.255),.12),('boite_satin',(.425,.308,.20),.33)): matieres.base(n,.6,1,r) if n=='boite_poli' else matieres.brosse(n,.5,.31,'rond',.1,.78,2.); C(n,c)
    q=mat('boite_satin').node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]; matieres.brosse('boite_brosse',.5,.30 if boite!='noir' else .36,'y',.12,.7,2.); C('boite_brosse',q)
    for f in ('poli','satin'):                 # le bracelet en acier prend la couleur de la boîte
        c=mat('boite_'+f).node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]; r_=mat('boite_'+f).node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value
        M.base('bracelet_poli',.6,1,r_) if f=='poli' else M.brosse('bracelet_satin',.5,r_,'y',.10,.75,2.); C('bracelet_'+f,c)
    q=mat('boite_satin').node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]; C('perf_fond',[x*.38 for x in q])
    M.base('marque',.82 if boite=='noir' else .02,0,.5)
def relief(nom,img,force,dist,larg=44.):
    """un relief gravé, lu dans une image posée à plat sur la montre"""
    m=mat(nom); nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=nt.nodes['Principled BSDF']; g=N('ShaderNodeNewGeometry'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/larg,1/larg,1); mp.inputs['Location'].default_value=(.5,.5,0); L(g.outputs['Position'],mp.inputs[0])
    t=N('ShaderNodeTexImage'); t.image=bpy.data.images.load(img,check_existing=True); t.image.colorspace_settings.name='Non-Color'; t.interpolation='Cubic'; L(mp.outputs[0],t.inputs[0])
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=force; bp.inputs['Distance'].default_value=dist; L(t.outputs[0],bp.inputs['Height'])
    if b.inputs['Normal'].links: L(bp.outputs[0],b.inputs['Normal'].links[0].from_node.inputs['Normal'])
    else: L(bp.outputs[0],b.inputs['Normal'])

# ---------- le dos du calibre, vu à travers le fond. Repère du dos : x vers la droite quand on regarde le dos
ZD_=-3.75
def dos3():
    n0=len(REG); o=[]; Bd=(-B[0],B[1]); F_('mouvement')
    if not IMP['on']: o.append(TR('corps',[(0,-.45),(13.7,-.45),(13.72,-.55),(13.72,-.95),(13.2,-1.05),(13.2,-1.75),(13.62,-1.80),(13.62,-1.98),(0,-1.98)],'roue',seg=180,note=False))
    pl=cercle(13.7,q=96).difference(cercle(4.6,*Bd,q=48)); o.append(PL('pont_dos',pl,-.5,0,'pont_cotes3','acier_poli',.16,3))
    o.append(PL('cage_dos',cercle(4.9,*Bd),-1.0,-.49,'noir_mat','noir_mat',.02)); s=couronne(3.75,3.0).union(cercle(.7))
    for k in range(3): s=s.union(LineString([(0,0),pol(3.3,2*pi*k/3)]).buffer(.34 if IMP['on'] else .21,cap_style='flat'))
    o.append(PL('serge_dos',s,-.42,-.12,'rhodium','rhodium_poli',.07,at=Bd,rot=.3)); o.append(PL('coq_dos',LineString([(Bd[0]-3.4,Bd[1]-3.6),(Bd[0]*1.0,Bd[1]),(Bd[0]+1.2,Bd[1]+5.4)]).buffer(.95,quad_segs=12).intersection(cercle(13.4,q=96)),-.08,.12,'acier_satin','acier_poli',.09,3)); o+=RUB(*Bd,.13,.42)
    for x,y in ((-8.6,6.8),(8.9,-6.6),(2.2,-11.2),(10.4,4.6)): o+=VIS(x,y,0,.62,'acier_poli',50*x)
    for x,y in ((6.2,-7.9),(3.4,-9.9)): o+=RUB(x,y,.02,.5)
    F_('rotor')
    # bobine : couronne pleine en bas, jante fine en haut, cinq bras
    R_=13.2; ro=couronne(R_,R_-1.45,q=128).union(cercle(2.5)).union(cercle(R_,q=128).difference(cercle(R_-4.3,q=96)).intersection(box(-20,-20,20,-.8)))
    for k in range(5): ro=ro.union(T(box(-.62,0,.62,R_-.5),(0,0),2*pi*k/5))
    ro=ro.buffer(.55,quad_segs=10).buffer(-1.1,quad_segs=10).buffer(.55,quad_segs=10)
    for k in range(-4,5): ro=ro.difference(cercle(.95,*pol(R_-2.35,pi+k*radians(18)),q=24))
    o.append(PL('masse',ro,.42,.98,'rotor_satin','rotor_poli',.16,3)); F_('rotor_axe'); o.append(TR('roulement',[(0,1.12),(.9,1.12),(1.15,1.06),(1.6,1.06),(1.75,.98),(1.75,.4)],'acier_poli',seg=64)); o+=RUB(0,0,1.13,.5,None)
    for r in REG[n0:]: r['dos']=True
    M=Matrix.Translation((0,0,ZD_))@Matrix.Rotation(pi,4,'Y')
    for q in o: q.matrix_world=M@q.matrix_world
    if not IMP['on']:                      # sa face, côté cadran : on ne la voit que montre ouverte
        F_('mouvement'); f=[PL('face_mvt',cercle(13.3,q=96).difference(cercle(4.6,*B,q=48)).difference(cercle(1.1)),-1.86,-1.70,'ruthenium_perle','acier_poli',.07,2,note=False),TR('chaussee',[(0,-1.2),(.45,-1.2),(.6,-1.3),(.6,-1.6),(1.5,-1.62),(1.6,-1.7),(1.6,-1.85)],'rhodium_poli',note=False,seg=40),PL('creux_mvt',cercle(4.7,*B),-1.9,-1.8,'noir_mat','noir_mat',.01,note=False)]
        n1=len(REG)
        for x,y in ((-9.5,5.5),(3.2,10.6),(-4.4,-10.2)): f+=VIS(x,y,-1.70,.8,'acier_poli',40*x)
        for x,y in ((-5.2,-3.4),(-2.6,6.3),(4.9,4.4),(-8.4,-1.2)): f+=RUB(x,y,-1.62,.55)
        del REG[n1:]; o+=f
    return o
# ---------- un bracelet standard de 20 mm, sur barrettes
_src=open(LAB+'montres/cuirs.py').read(); i=_src.index("            y0=sqrt((19.46"); j=_src.index("\n",i)
_src=_src[:i]+"            tt=-d/4.4*pi/2; return (x*s,(YR-1.35*sin(tt))*s,ZR+(h/2.7*2-1)*1.35*cos(tt))"+_src[j:]
import scene as SC
def _chemin(mode,n=400):
    P=[(YR,ZR-1.35),(31.5,-9.2),(33.0,-47),(0,-47.4)] if mode=='porte' else ([(YR,ZR-1.35),(26.5,-7.6),(40,-9.6),(92,-9.6)] if mode=='plat' else [(YR,ZR-1.35),(28.5,-9.0),(37,-22),(37,-60)])
    p=[SC.bez(P,i/n) for i in range(n+1)]; L=[0]
    for i in range(n): L.append(L[-1]+hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]))
    return p,L
SC.chemin=_chemin
import types; cuirs3=types.ModuleType('cuirs3'); cuirs3.__dict__.update(YR=YR,ZR=ZR); exec(compile(_src,'cuirs3','exec'),cuirs3.__dict__)
def sangle(ton,mode='plat'): return cuirs3.cuir(ton,mode)
# ---------- le bracelet en acier, sur les mêmes cornes : un maillon d'attache ajusté au flanc, puis la pellicule
YA=23.55; ZA=-5.12                       # où commence la chaîne, dessous des maillons
def haut_corne(y): t=max(0,(abs(y)-13.6)/(YL-13.6)); return ZB[1]-2.75*t**1.7
def attache3():
    n=60; X=9.88; P_=[(-X+2*X*i/n,sqrt(19.74**2-(-X+2*X*i/n)**2)) for i in range(n+1)]
    c=Polygon(P_+[(X,YA),(-X,YA)]).buffer(-.22).buffer(.22,quad_segs=6); c=c.difference(perforations(YA-PASP/2-.06,1))
    b=lambda x,y:haut_corne(y)-.05-.0068*x*x+.10
    o=[plaque('attache',c,-3.3,0,'bracelet_satin',None,.18,'bracelet_poli',2,pas=.45,bombe=b)]
    im=box(-LI/2,0,LI/2,YA-.45).difference(cercle(20.25,q=80)).buffer(-.5).buffer(.5,quad_segs=6); o.append(plaque('image',im,-.35,.17,'bracelet_poli',None,.12,'bracelet_poli',2,pas=.45,bombe=b))
    return joindre('attache',o)
ACIER=dict(porte=[(YA-.05,ZA),(31.8,-9.3),(33.2,-47.2),(0,-47.6)],plat=[(YA-.05,ZA),(28.5,-7.6),(42,-9.6),(98,-9.6)],pose=[(YA-.05,ZA),(29.5,-8.4),(38,-22),(38,-62)])
def ligne(P,n=400):
    p=[SC.bez(P,i/n) for i in range(n+1)]; L=[0]
    for i in range(n): L.append(L[-1]+hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]))
    return p,L
def bracelet3(mode='plat',n=None):
    at=attache3(); e2=lien(bpy.data.objects.new('attache2',at.data)); e2.rotation_euler.z=pi; r=[at,e2]; m=maillon(); me=m.data; bpy.data.objects.remove(m); p,L=ligne(ACIER[mode] if isinstance(mode,str) else mode); n=n or (10 if mode=='porte' else 11); P=2*PASP
    for s in (1,-1):
        for k in range(n):
            q,t=SC.au(p,L,P*(k+.5)+.06); w=1-.2*min(1,(k+.5)/n); o=lien(bpy.data.objects.new('maillon',me)); nr=Vector((-t.y,t.x))
            if nr.y<0 and mode!='porte': nr=-nr
            o.matrix_world=Matrix(((w*s,0,0,0),(0,s*t.x,s*nr.x,s*(q.x+2*nr.x)),(0,t.y,nr.y,q.y+2*nr.y),(0,0,0,1))); r.append(o)
    if mode=='porte': f=fermoir(); q,t=SC.au(p,L,L[-1]); f.rotation_euler=(pi,0,0); f.location=(0,0,q.y-.1); r.append(f)
    return r
"""
"""
