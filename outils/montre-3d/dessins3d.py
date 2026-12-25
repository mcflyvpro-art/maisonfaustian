"""maquettes pour le crayon : fauteuils de cinema, croix de Malte, montre sur la planche. python3 dessins3d.py nom [echelle spp]"""
import sys; from math import *; from marque3d import *; import marque3d as M
OUT=os.path.dirname(os.path.abspath(__file__))+'/out/d/'; os.makedirs(OUT,exist_ok=True)
def PD(n,w,h,spp=24): render(OUT+n+'.png',int(w*M.K),int(h*M.K),M.S or spp)
def barre(a,b,l,h,mat,par,up=(0,0,1),bev=.012):
    a,b=Vector(a),Vector(b); d=(b-a); L=d.length; d.normalize(); u=Vector(up); u=(u-d*u.dot(d)); u=u.normalized() if u.length>1e-4 else Vector((0,1,0)); v=d.cross(u)
    V=[a+d*(L*i)+v*(sy*l/2)+u*(sz*h/2) for i in(0,1) for sy,sz in((-1,-1),(1,-1),(1,1),(-1,1))]
    o=mesh_obj('barre',[tuple(x) for x in V],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat,par,None)
    m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2; return o
def toile(pts,mat,par,ep=.02):
    """pts(u,v)->xyz"""
    n,m=30,24; v=[pts(i/n,j/m) for i in range(n+1) for j in range(m+1)]; f=[(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j) for i in range(n) for j in range(m)]
    o=mesh_obj('toile',v,f,mat,par,60); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=ep; s.offset=0; return o
def fauteuil(nom,x,y,rz,bois,tis,enc):
    r=link(bpy.data.objects.new(nom,None)); r.location=(x,y,0); r.rotation_euler.z=radians(rz); W=1.0; P_=.78
    for yy in(-P_/2,P_/2):           # les pieds en X, devant et derriere
        barre((-W/2-.02,yy-.03,.06),(W/2+.02,yy-.03,.86),.055,.085,bois,r); barre((W/2+.02,yy+.03,.06),(-W/2-.02,yy+.03,.86),.055,.085,bois,r)
    for s in(-1,1):
        X=s*(W/2+.03)
        barre((X,-P_/2-.12,.04),(X,P_/2+.12,.04),.085,.075,bois,r); barre((X,-P_/2-.05,.88),(X,P_/2+.05,.88),.07,.07,bois,r)
        for yy in(-P_/2+.04,P_/2-.04): barre((X,yy,.9),(X,yy,1.22),.055,.055,bois,r,up=(1,0,0))
        barre((X,-P_/2-.10,1.25),(X,P_/2+.06,1.25),.13,.045,bois,r); barre((X,P_/2-.02,1.24),(X*1.0,P_/2+.16,1.98),.055,.05,bois,r,up=(1,0,0))
    toile(lambda u,v:(-W/2+W*u,-P_/2+P_*v,.90-.10*(1-(2*u-1)**2)*(.8+.2*v)),tis,r)
    b=lambda u,v:(-(W/2+.05)+(W+.10)*u,P_/2+.075+.10*v+.030*(1-(2*u-1)**2),1.50+.42*v)
    toile(b,tis,r)
    f=bpy.data.fonts.load(ICI+'antic-didone.ttf',check_existing=True); c=bpy.data.curves.new('t','FONT'); c.body=nom; c.size=.225; c.font=f; c.align_x='CENTER'; c.align_y='CENTER'; c.space_character=1.04; c.offset=.0022; c.extrude=.001; c.materials.append(enc)
    t=link(bpy.data.objects.new('t',c),r); t.location=(0,P_/2+.075+.05+.030+.018,1.712); t.rotation_euler=(radians(90+13.4),0,radians(180))
def fauteuils():
    reset(); bois=bsdf('bois',.44,0,.6); tis=add_bump(bsdf('toile',.60,0,.9),60,.10,.004); enc=bsdf('enc',.01,0,.8)
    fauteuil('Charles',-.98,.05,-14,bois,tis,enc); fauteuil('Samuel',.95,.18,11,bois,tis,enc)
    ground(bsdf('sol',.86,0,.9),0); world(.9); sun((.62,-.55,-.56),3.2,4)
    camera((.35,8.4,2.35),(-.02,.2,.99),lens=80); PD('fauteuils',1800,1260)
def malte_geo(par,ac,ac2,ang=0.,z=0):
    """entraineur a un doigt et croix a quatre bras, trace exact : e entraxe, r = e/racine(2)"""
    e=2.0; r=e/sqrt(2); R=r; w=.115; fond=e-r-.10
    # croix : disque de rayon R, quatre rainures, quatre creux
    c=[]; cr=r*.80
    for k in range(4):
        a=90*k; q=[]
        # rainure
        for px,py in((R*.995,-w),(fond+.0,-w)): q.append((px,py))
        q+= [(fond-w*sin(radians(t)),-w*cos(radians(t))) for t in range(10,180,10)]; q+=[(fond,w),(R*.995,w)]
        # creux d'arret, vers la rainure suivante : cercle de rayon cr centre a distance e, a 45 degres
        cx,cy=e*cos(radians(45)),e*sin(radians(45)); s=[]
        for t in range(-60,61,3):
            x,y=cx-cr*cos(radians(45+t)),cy-cr*sin(radians(45+t)); 
            if hypot(x,y)<=R*.995: s.append((x,y))
        s.sort(key=lambda p:atan2(p[1],p[0])); q+=s
        c+=[(x*cos(radians(a))-y*sin(radians(a)),x*sin(radians(a))+y*cos(radians(a))) for x,y in q]
    return e,r,cr,c
def croix_malte():
    reset(); st=bsdf('st',.50,1,.30); st2=bsdf('st2',.16,1,.36); r=link(bpy.data.objects.new('m',None)); e,rr,cr,c=malte_geo(r,st,st)
    x=link(bpy.data.objects.new('croix',None),r); x.location=(e/2,0,0); x.rotation_euler.z=radians(180+45); plate('croix',[c,circ(0,0,.20)],.10,.20,st2,x,.018)
    lathe('axe',[(0,.52),(.17,.52),(.195,.49),(.195,-.4),(0,-.4)],st2,x,seg=80); lathe('moyeu',[(.20,.34),(.34,.34),(.36,.32),(.36,.28),(.20,.28)],st,x,seg=100)
    d=link(bpy.data.objects.new('ent',None),r); d.location=(-e/2,0,0); d.rotation_euler.z=radians(118)
    lathe('plateau',[(0,-.02),(1.72,-.02),(1.745,-.045),(1.745,-.20),(0,-.20)],st,d,seg=220)
    # disque d'arret, echancre du cote du doigt
    h=rr; k=[]; 
    for t in range(0,361,3):
        a=radians(t); X,Y=(cr-.02)*cos(a),(cr-.02)*sin(a)
        if hypot(X-e,Y)<rr+.05: continue
        k.append((t,X,Y))
    k=[p for p in k if 45<p[0]<315]; al=[(X,Y) for _,X,Y in k]; ech=[(e-(rr+.06)*cos(radians(t)),(rr+.06)*sin(radians(t))) for t in range(-44,45,2)]; ech=[p for p in ech if hypot(*p)<cr-.03]
    plate('arret',[al+ech,circ(0,0,.20)],.10,.24,st,d,.018)
    o=lathe('doigt',[(0,.44),(.075,.44),(.10,.41),(.10,-.02),(0,-.02)],st,d,seg=60); o.location=(sqrt(2)*1.0,0,0)
    lathe('axe2',[(0,.62),(.17,.62),(.195,.59),(.195,-.4),(0,-.4)],st2,d,seg=80)
    for q in range(6): o=lathe('trou',[(0,-.012),(.13,-.012),(.15,-.018),(0,-.018)],bsdf('n',.02,0,.6),d,seg=40); o.location=(1.56*cos(radians(30+60*q)),1.56*sin(radians(30+60*q)),.0)
    ground(bsdf('sol',.8,0,.9),-.42); env(STUDIO,base=.22); sun((.5,-.45,-.7),2.0,3); camera((-2.4,-8.2,9.6),(-.12,-.10,0),lens=66); PD('malte',1700,1300)
def croquis():
    reset(); build(dial='white',small_seconds=False,strap='black',hands=(10,8,36),strap_mode='flat' if False else 'worn'); ground(bsdf('sol',.85,0,.9),-1.9); env([(150,45,16,40,16,2.0),(-30,35,10,40,10,1.6)],base=.03); sun((.5,-.45,-.7),2.6,3); camera((-3.6,-7.6,8.2),(.1,-.35,.05),lens=62); PD('croquis',1500,1700)
if __name__=='__main__':
    a=sys.argv[1:]; 
    if len(a)>1: M.K=float(a[1]); M.S=int(a[2])
    dict(fauteuils=fauteuils,malte=croix_malte,croquis=croquis)[a[0]]()
