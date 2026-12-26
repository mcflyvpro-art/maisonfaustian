"""les images des pages, en lumière chaude : portraits, macros, cuirs, couronnes et boucles. python3 edito.py essai nom... | tout"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; A_ARG=sys.argv[1:]; sys.argv=['x','rien']
from galerie import *; import galerie
E={}
def ed(w,h):
    def d(f): E[f.__name__.replace('_','-')]=(f,w,h); return f
    return d
def nuit(z=-60,c=.03,r=.34): sol(c,r,z); teinte('nuit',c)
def pierre(c=.42,r=.5,z=0): studio(c,r); bpy.data.objects['sol'].location.z=z
def garde(suf):
    """les matières de ce bracelet gardent leur couleur quand on en fabrique un autre"""
    for k,v in list(MAT.items()):
        if k.startswith('cuir'): v.name=k+suf; MAT.pop(k)
@ed(1600,2000)
def seance_cuir():
    o=montre('seance',brac=None,h=10,m=9,s=33); o['bracelet']=brac('cuir-noir'); groupe(o,(0,0,ZD),(90,0,30)); studio(.38); lampe([(164,34,9,34,4,2.7),(142,36,8,34,4,2.2),(-122,24,8,46,8,2.0),(116,30,14,40,14,.7)],.12); W.sun((-.5,.55,-.62),2.0,1.5)
    cam((-30,-300,96),(-3.4,4,29.4),138,1.9,(4,-14,36))
@ed(1600,2000)
def instant_croix():
    o=montre('instant',h=10,m=9,s=33); groupe(o); nuit(); lampe([(150,42,18,44,16,2.6),(-30,34,8,50,10,2.3),(75,18,46,7,8,.8),(215,18,8,46,8,1.4)],.05); W.sun((.55,-.35,-.8),2.2,1.2)
    cam((-34,-62,46),(-1.2,-4.2,.4),92,1.5,(0,-7,.8))
@ed(1600,1200)
def instant_doigt():
    o=montre('instant',h=10,m=9,s=57.5); o['croix'].rotation_euler.z=radians(15); groupe(o); nuit(); lampe([(120,38,16,44,16,2.6),(-50,36,9,50,10,2.3),(75,18,46,7,8,.8)],.05); W.sun((.4,-.5,-.8),2.2,1.2)
    cam((-52,-24,30),(-4.4,-3.4,.6),118,1.4,(-3.6,-4.0,1.2))
@ed(1600,2000)
def noir_macro():
    o=montre('noir','noir',h=10,m=9,s=33); groupe(o); nuit(); lampe([(140,44,16,44,14,2.7),(-36,30,7,50,9,2.3),(60,16,46,6,8,.6)],.03); W.sun((.55,-.35,-.8),2.4,1.0)
    cam((-44,-58,44),(-3.6,-.6,1),88,1.5,(-3,-1,2))
@ed(1600,1200)
def noir_rouage():
    o=montre('noir','noir',h=2,m=40,s=8); groupe(o); nuit(); lampe([(140,44,16,44,14,2.7),(-36,30,7,50,9,2.3),(60,16,46,6,8,.6)],.03); W.sun((.55,-.35,-.8),2.4,1.0)
    cam((-40,-30,26),(-5.6,1.4,.6),118,1.3,(-6,1,1))
@ed(1600,2000)
def seance_macro():
    o=montre('seance',h=10,m=9,s=33); groupe(o); nuit(); lampe([(150,42,18,44,16,2.4),(-30,34,8,50,10,2.2),(75,18,46,7,8,.8),(215,18,8,46,8,1.2)],.05); W.sun((.55,-.35,-.8),2.2,1.2)
    cam((30,-62,46),(.8,-1.6,.8),88,1.5,(0,-5.5,1.6))
@ed(1600,1200)
def seance_ruban():
    o=montre('seance',h=7,m=20,s=2); groupe(o); nuit(); lampe([(60,38,16,44,16,2.4),(200,36,9,50,10,2.2),(120,18,46,7,8,.8)],.05); W.sun((-.5,-.4,-.8),2.2,1.2)
    cam((50,-20,28),(6.4,1.4,1),118,1.3,(8,.6,1.4))
@ed(1600,1600)
def masse():
    o=montre('instant',brac=None); o['bracelet']=cuirs.cuir('marron','plat'); groupe(o,(0,0,0),(180,0,180)); nuit(-6.2,.03,.62); o['rotor'].rotation_euler.z=radians(40); lampe([(140,46,20,40,16,2.4),(-30,34,8,50,10,2.3),(75,18,46,7,8,.8)],.05); W.sun((.55,-.35,-.8),2.0,1.2)
    cam((-35.6,-55,58),(-2.2,-.2,4),67,1.15,(0,3,4.4))
@ed(2000,1125)
def dos_seance():
    o=montre('seance',brac=None); o['bracelet']=cuirs.cuir('noir','plat'); groupe(o,(0,0,0),(180,0,180)); studio(.36); bpy.data.objects['sol'].location.z=-6.2; o['rotor'].rotation_euler.z=radians(200); lampe([(150,46,22,34,16,2.2),(-20,30,10,50,12,1.9)],.10); W.sun((.5,-.45,-.7),2.6,1.0)
    cam((33.4,-79,78),(4.4,0,2),70,1.2,(2,3,4.4))
@ed(2000,1500)
def cuirs_():
    matieres.regler('acier'); studio(.42)
    for i,t in enumerate(('noir','marron','blanc')):
        r=cuirs.cuir(t,'plat'); r.location=((i-1)*33,(1-i)*5,8.6); r.rotation_euler.z=radians(-3); garde(t)
    lampe([(150,46,14,34,6,2.3),(-20,30,10,46,10,1.6)],.11); W.sun((.55,-.4,-.72),2.2,1.0); cam((-34,-214,176),(1,-70,2),76,2.,(2,-74,10))
@ed(1600,1600)
def bracelets_croises():
    matieres.regler('acier'); studio(.42); a=bracelet('plat'); c=cuirs.cuir('marron','plat')
    for q in list(a.children):
        if q.name.startswith('attache') or q.location.y>0: q.hide_render=True
    for q in list(c.children):
        if q.matrix_local.translation.y>18 or (q.type=='MESH' and q.data.name.startswith('cuir') and q.data.vertices[len(q.data.vertices)//2].co.y>0): q.hide_render=True
    a.location=(-34,44,14.6); a.rotation_euler.z=radians(38); c.location=(34,56,8.6); c.rotation_euler.z=radians(-34)
    lampe([(150,46,14,34,6,.95),(-20,30,10,46,10,.9)],.11); W.sun((.55,-.4,-.72),2.1,1.0); cam((-24,-170,180),(2,-4,6),128,2.2,(0,0,14))
@ed(1600,1600)
def cuir_atelier():
    matieres.regler('acier'); c=cuirs.cuir('marron','plat'); c.location=(0,70,8.6); c.rotation_euler.z=radians(16); nuit(0,.05); lampe([(150,46,14,34,8,2.8),(-20,30,10,46,10,1.8)],.10); W.sun((.6,-.4,-.68),2.6,.9)
    cam((-6,-126,90),(21,-10,2),96,1.8,(23,-14,5))
@ed(1600,1600)
def couture():
    matieres.regler('acier'); c=cuirs.cuir('marron','plat'); c.location=(0,0,8.6); studio(.3); lampe([(150,40,12,34,6,3.0),(-24,28,8,46,8,1.8)],.10); W.sun((.62,-.42,-.62),2.6,.8)
    cam((-60,-96,60),(-5,-46,6),190,1.1,(-6,-49,7.6))
def _couronne(m):
    if m=='titane': matieres.base('couronne_ti',.30,1,.34)
    matieres.regler('noir' if m=='noir' else 'acier'); c=geo.couronne_remontoir()
    if m=='titane':
        for k,m_ in enumerate(c.data.materials):
            if m_.name.startswith('boite'): c.data.materials[k]=mat('couronne_ti')
    c.data.transform(Matrix.Rotation(radians(90),4,'X'))      # seule, on la tourne pour que le signe soit droit
    vs=[c.matrix_world@Vector(v.co) for v in c.data.vertices]; x=[v.x for v in vs]; cx=(min(x)+max(x))/2; zc=(min(v.z for v in vs)+max(v.z for v in vs))/2; R=max(v.y for v in vs)
    # deux exemplaires : l'un debout sur sa tranche, l'autre posé, le signe vers le haut
    r=vide('debout'); c.parent=r; c.location=(-max(x),0,-zc); r.location=(-3.2,1.2,R+.02); r.rotation_euler=(0,0,radians(-62))
    d=lien(bpy.data.objects.new('couchee',c.data)); r2=vide('couche'); d.parent=r2; d.location=(-min(x),0,-zc); r2.rotation_euler=(0,radians(-90),radians(-72)); r2.location=(5.4,-2.6,.02)
    studio(.38); lampe([(196,38,9,34,4,2.2),(222,36,7,34,4,1.8),(-50,28,8,46,7,1.7),(70,30,14,40,14,.6)],.09); W.sun((.5,.4,-.68),2.2,1.2)
    cam((-8,-74,40),(.9,.2,1.6),142,.7,(1,-3,3))
for m in ('acier','noir','titane'): E['couronne-'+m]=((lambda m:(lambda:_couronne(m)))(m),1500,1200)
def _boucle(m):
    matieres.regler(m); c=cuirs.cuir('noir' if m=='noir' else 'marron','plat'); c.location=(0,0,8.6); studio(.40); lampe([(150,42,8,30,4,2.2),(174,42,7,30,4,1.8),(-24,28,8,46,8,1.6),(60,60,14,12,8,.05)],.12); W.sun((.5,-.45,-.68),2.2,1.2)
    y=21.3+66-2
    cam((-46,y-96,82),(0,y+1,5),150,1.3,(0,y-3,10))
for m in ('acier','noir'): E['boucle-'+m]=((lambda m:(lambda:_boucle(m)))(m),1500,1200)
def _trio(L):
    for n,b,br,x,y,h,r in L:
        MAT.clear(); o=FACES[n](); o['boite']=geo.boite(); o['lunette']=lunette(); o['couronne']=couronne_remontoir(); o['verre']=geo.verre(); o['fond']=fond(); o['bracelet']=brac(br)
        o['heure'].rotation_euler.z=-2*pi*(10+9/60)/12; o['minute'].rotation_euler.z=-2*pi*9/60
        if 'seconde' in o: o['seconde'].rotation_euler.z=-2*pi*33/60
        if 'obturateur' in o: o['obturateur'].rotation_euler.z=-2*pi*33/60
        if 'doigt' in o: o['doigt'].rotation_euler.z=-(radians(135)+2*pi*33/60)
        matieres.regler(b); groupe(o,(x,y,ZD+h),(90,0,r))
        for k,v in list(MAT.items()): v.name=k+'·'+n
    MAT.clear()
@ed(2200,1100)
def trois_montres():
    _trio((('instant','acier','cuir-marron',0,0,0,0),('noir','noir','cuir-noir',-62,26,0,16),('seance','acier','pellicule',62,26,0,-16)))
    studio(.33); lampe([(200,36,10,34,5,1.9),(224,34,7,34,4,1.5),(-70,26,7,52,8,1.6),(20,26,10,46,12,.9)],.085); W.sun((.45,.6,-.62),1.9,1.6)
    cam((0,-520,84),(1,6,29),106,4.0,(0,-10,36))
@ed(1200,1500)
def trois_montres_tel():
    _trio((('instant','acier','cuir-marron',2,-34,0,4),('noir','noir','cuir-noir',-25,30,44,10),('seance','acier','pellicule',29,44,56,-10)))
    for x,y,h in ((-25,30,44),(29,44,56)):
        q=tour('socle',[(0,h),(27.0,h),(27.6,h-.25),(27.85,h-.85),(27.85,0)],'socle',seg=200,lisse=30); q.location=(x,y,0)
    m,nt,b=matieres.base('socle',.42,0,.5); b.inputs['Base Color'].default_value=(.41,.392,.366,1)
    studio(.33); lampe([(205,38,10,34,5,1.9),(-70,26,7,52,8,1.6),(20,26,10,46,12,.9)],.085); W.sun((.45,.6,-.62),1.9,1.6)
    cam((14,-466,172),(1.5,0,54.5),106,ouv=2.2,net=(0,-40,30))
@ed(1600,1200)
def couronne():
    o=montre('noir','noir',h=10,m=9,s=33); o['couronne'].data.transform(Matrix.Rotation(radians(90),4,'X')); groupe(o); nuit(-60,.04); lampe([(8,26,16,30,12,3.4),(110,46,24,30,16,3.0),(-50,34,12,50,10,3.2)],.08); W.sun((-.5,-.2,-.8),2.0,1.2)
    cam((74,-34,18),(19.4,-.4,-2.4),118,1.8,(23,0,-2.6))
@ed(1000,1000)
def finition_satin():
    o=montre('instant',h=10,m=9,s=33); groupe(o); nuit(-60); lampe([(168,30,10,40,8,2.6),(232,34,8,46,8,2.2),(200,16,40,10,8,.7)],.05); W.sun((.75,.25,-.6),2.2,1.0)
    cam((-96,-34,22),(-17.6,-6.6,-1.5),205,1.6,(-18.6,-6.4,-1.6))
# les pièces de cinéma, seules : le grand portrait de chaque fiche. Une version large, une version téléphone.
def seules(n,garde,b='acier'):
    matieres.regler(b); o=FACES[n](); g=vide('pieces')
    for k,v in o.items():
        if k in garde: v.parent=g
        else: v.hide_render=True
    return o,g
def p_instant(tel):
    o,g=seules('instant',('croix','croix_axe','doigt','doigt_axe')); o['doigt'].rotation_euler.z=o['doigt_axe'].rotation_euler.z=radians(16); g.rotation_euler.z=radians(-20); studio(.26,.42)
    lampe([(84,26,30,18,12,4.6),(150,34,12,40,10,2.4),(-36,30,8,50,10,2.0)],.06); W.sun((-.74,-.46,-.36),3.0,.9)
    if tel: cam((-13,-58,30),(-3.4,-3.9,.4),86,1.5,(-1,-9,.8))
    else: cam((-17,-54,25),(-6.9,-3.6,.2),72,1.5,(-1,-9,.8))
def p_noir(tel):
    o,g=seules('noir',('obturateur',),'noir'); g.rotation_euler=(radians(84),radians(-34),radians(-16)); g.location=(0,0,13.35); sol(.012,.20,0); teinte('nuit',.012)
    f=maille('fond_noir',[(-900,150,-20),(900,150,-20),(900,150,600),(-900,150,600)],[(0,1,2,3)],'noir_mat',None,None)
    def disque(r,y,z,x,v,c):
        bpy.ops.mesh.primitive_circle_add(vertices=160,radius=r,fill_type='NGON',location=(x,y,z),rotation=(radians(90),0,0)); l=bpy.context.object
        m=bpy.data.materials.new('lampe_'); m.use_nodes=True; e=m.node_tree.nodes['Principled BSDF']; e.inputs['Emission Color'].default_value=(*c,1); e.inputs['Emission Strength'].default_value=v; e.inputs['Base Color'].default_value=(0,0,0,1); l.data.materials.append(m)
    [disque(15.5*(1-k/9),62-k*.02,17,5,.55+1.15*(k/8)**1.2,(1,.76+.14*k/8,.48+.26*k/8)) for k in range(9)]
    lampe([(-120,7,26,7,16,.55),(-74,40,12,16,16,.5)],.006); W.sun((.4,.5,-.6),.5,1.4)
    if tel: cam((-10,-120,20),(0,0,13),96,1.9,(0,-2,14))
    else: cam((-10,-120,20),(7.4,0,13.4),94,1.9,(0,-2,14))
def p_seance(tel):
    o,g=seules('seance',('bobine1','bobine2','ruban1','ruban2','ruban','bobine1_axe','bobine2_axe','fenetre')); g.rotation_euler.z=radians(58); studio(.26,.42)
    lampe([(96,26,30,18,12,4.6),(30,34,12,40,10,2.4),(216,30,8,50,10,2.0)],.06); W.sun((.74,-.46,-.36),3.0,.9)
    if tel: cam((14,-76,40),(1.8,-.4,.6),80,1.6,(1,-7,1.6))
    else: cam((20,-66,31),(8.4,.6,.4),70,1.6,(1,-7,1.6))
for n_,f_ in (('instant',p_instant),('noir',p_noir),('seance',p_seance)):
    E['piece-'+n_]=((lambda f_:(lambda:f_(False)))(f_),2100,1700); E['piece-'+n_+'-tel']=((lambda f_:(lambda:f_(True)))(f_),1540,1925)
OUT_E=LAB+'montres/out/e/'; os.makedirs(OUT_E,exist_ok=True)
if __name__=='__main__':
    essai=bool(A_ARG) and A_ARG[0]=='essai'
    for n in (A_ARG[1:] or list(E)):
        f=(OUT_E+'../ee-' if essai else OUT_E)+n.strip('-')+'.png'
        if not essai and os.path.exists(f): continue
        fn,w,h=E[n]; k=.24 if essai else .78
        try: geo.reset(); fn(); soleil(); W.SEUIL=.06; W.render(f,int(w*k),int(h*k),8 if essai else 14)
        except Exception: import traceback; traceback.print_exc()
