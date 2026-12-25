"""les photos nouvelles : la montre en l'air, le bracelet en acier ouvert sur sa boucle déployante. python3 vol.py essai nom... | tout"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; V_ARG=sys.argv[1:]; sys.argv=['x','rien']
from edito import *; import edito, scene
OUT_V=LAB+'montres/out/v/'; os.makedirs(OUT_V,exist_ok=True); VO={}
def vo(w,h,alpha=False,k=1.):
    def d(f): VO[f.__name__.replace('_','-')]=(f,w,h,alpha,k); return f
    return d
def courbe(P,n=60):
    p=catmull(P,n); L=[0]
    for i in range(len(p)-1): L.append(L[-1]+hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]))
    return p,L
def acier_libre(c12,c6,n12=10,n6=10):
    """le bracelet en acier, chaque côté sur sa propre courbe"""
    r=vide('bracelet'); at=attache(); at.parent=r; at.location=(0,0,-.35); e2=lien(bpy.data.objects.new('attache2',at.data),r); e2.rotation_euler.z=pi; e2.location=(0,0,-.35)
    m=maillon(); me=m.data; bpy.data.objects.remove(m); PP=2*PASP
    for s,(p,L),n in ((1,c12,n12),(-1,c6,n6)):
        for k in range(n):
            q,_=au(p,L,PP*(k+.5)+.06); t=(au(p,L,PP*(k+.95))[0]-au(p,L,PP*(k+.05))[0]).normalized(); w=1-.2*min(1,(k+.5)/10); nr=Vector((-t.y,t.x)); o=lien(bpy.data.objects.new('maillon',me),r)
            c_=1.03 if 0<k<6 else 1.; o.matrix_local=Matrix(((w*s,0,0,0),(0,s*t.x*c_,s*nr.x,s*(q.x+2.0*nr.x)),(0,t.y*c_,nr.y,q.y+2.0*nr.y),(0,0,0,1)))
    return r
def cuir_libre(ton,c12,c6,L=(64,94)):
    cuirs.matiere(ton); r=vide('bracelet')
    for s,(p,LL),lg,pt in ((1,c12,L[0],False),(-1,c6,L[1],True)):
        for o in cuirs.brin(p,LL,s,min(lg,LL[-1]-.5),pointe=pt): o.parent=r
    p,LL=c12; cuirs.boucle(p,LL,L[0]+1.5,r,1); cuirs.passant(p,LL,L[0]-9,r,3.2,1); cuirs.passant(p,LL,L[0]-17,r,3.4,1); return r
def lame(r,A,B,larg,ep,nom,fente=True,signe=False,mat_='bracelet_satin',arc=0.):
    """une lame de la boucle, de A à B dans le plan (y, z)"""
    A,B=Vector(A),Vector(B); d=B-A; lg=d.length; t=d/lg; nr=Vector((-t.y,t.x)); c=rr(larg,lg-1.0,min(2.2,larg*.16))
    if fente: c=c.difference(rr(larg*.46,lg*.56,min(2,larg*.2)))
    o=[plaque(nom,c,-ep/2,ep/2,mat_,None,.2,'bracelet_poli',3,pas=1.2,bombe=lambda x,y:arc*(1-(2*y/lg)**2))]
    if signe:
        sys.path.insert(0,LAB+'signe'); import signe as SG
        for pts in SG.contours(5,14): o.append(plaque('signe',Polygon([(x*3.4/50,-y*3.4/50) for x,y in pts]).buffer(0),ep/2+arc-.02,ep/2+arc+.05,'noir_mat',None,.01))
    j=joindre(nom,o); m=(A+B)/2; j.parent=r; j.matrix_local=Matrix(((1,0,0,0),(0,t.x,nr.x,m.x),(0,t.y,nr.y,m.y),(0,0,0,1))); return j
def axe(r,P,larg,ray=.95):
    x=tour('axe',[(0,-larg/2),(ray*.8,-larg/2),(ray,-larg/2+.2),(ray,larg/2-.2),(ray*.8,larg/2),(0,larg/2)],'bracelet_poli',seg=28,axe='x'); x.parent=r; x.location=(0,P[0],P[1]); return x
def boucle_deployee(r,E12,E6,base):
    """papillon ouvert : une lame de chaque côté, la platine au milieu. Points dans le plan (y, z)"""
    a,b=base; lame(r,E12,a,13.2,1.0,'lame1',arc=.5); lame(r,E6,b,13.2,1.0,'lame2',arc=.5); lame(r,b,a,16.2,1.2,'platine_boucle',False,False,arc=-.6)
    for P,l in ((E12,15.6),(E6,15.6),(a,16.2),(b,16.2)): axe(r,P,l)
def ouvert_(n,b):
    """la montre couchée sur le flanc, le bracelet grand ouvert"""
    o=scene.montre(n,b,None,h=10,m=9,s=33); C=[(YB-.3,-3.2),(26.8,-5.8),(31.8,-11.6),(35.0,-21),(36,-33),(34.2,-45),(30.4,-57),(26,-68)]; c=courbe(C); fin,t=au(*c,PP_*10+1.3); e=Vector((-t.y,t.x))*2.0*.9; E=(fin.x+e.x*.5,fin.y+e.y*.5)
    r=acier_libre(c,c); boucle_deployee(r,E,(-E[0],E[1]),((10.4,E[1]-13.6),(-10.4,E[1]-13.6))); o['bracelet']=r; return o
PP_=2*PASP
def flanc(o,th,loc,tilt=7.2):
    """couchée sur le flanc, la couronne en l'air ; th : vers où regarde le cadran"""
    n=Vector((sin(radians(th)),-cos(radians(th)),0)); X=Vector((0,0,1)); Y=n.cross(X); M=Matrix((X,Y,n)).transposed(); T=Matrix.Rotation(radians(tilt),3,Y); d=T@n
    if d.z<0: T=Matrix.Rotation(radians(-tilt),3,Y)
    g=groupe(o); g.rotation_euler=(T@M).to_euler(); g.location=loc; return g
@vo(1600,2000)
def acier_ouvert():
    o=ouvert_('seance','acier'); flanc(o,-38,(-2,-16,19.6)); studio(.40); lampe([(150,46,14,34,6,1.6),(116,40,10,30,5,1.4),(-24,28,9,46,8,1.5),(60,60,16,12,8,.05)],.08); W.sun((.5,-.42,-.74),2.2,1.0)
    cam((-30,-250,190),(16,16,11),98,.95,(-2,-12,24))
def _ouvert(n,b):
    o=ouvert_(n,b); flanc(o,-38,(-2,-16,19.6)); studio(.40); lampe([(150,46,14,34,6,1.6 if b=='acier' else 3.2),(116,40,10,30,5,1.4 if b=='acier' else 2.6),(-24,28,9,46,8,1.5 if b=='acier' else 3.0),(60,60,16,12,8,.05)],.08 if b=='acier' else .10); W.sun((.5,-.42,-.74),2.2,1.0)
    cam((-30,-250,190),(16,16,11),98,.95,(-2,-12,24))
for n_ in ('instant','noir','seance'):
    for b_ in ('acier','noir'): VO[f'ouvert-{n_}-{b_}']=((lambda n,b:(lambda:_ouvert(n,b)))(n_,b_),1200,1500,False,1.)
@vo(1600,2000)
def noir_ouvert_tel():
    o=ouvert_('noir','noir'); flanc(o,42,(6,-20,19.6)); studio(.36); lampe([(150,46,14,34,6,3.4),(116,40,10,30,5,2.8),(-24,28,9,46,8,3.0),(40,30,10,34,8,1.4)],.10); W.sun((-.5,-.42,-.70),2.6,1.0)
    cam((40,-262,150),(-14,18,8),84,1.0,(2,-20,24))
@vo(2000,1125)
def acier_ouvert_large():
    o=ouvert_('noir','noir'); flanc(o,42,(6,-20,19.6)); studio(.36); lampe([(150,46,14,34,6,3.4),(116,40,10,30,5,2.8),(-24,28,9,46,8,3.0),(40,30,10,34,8,1.4)],.10); W.sun((-.5,-.42,-.70),2.6,1.0)
    cam((40,-262,150),(-16,18,12),74,1.0,(2,-20,24))
C12=[(YB-.3,-3.2),(26,-4.4),(33,-9.5),(38.5,-18.5),(42.5,-30),(48,-42),(57,-51),(68,-56),(80,-57)]
C6=[(YB-.3,-3.2),(26.5,-4.2),(35,-8.5),(42.5,-17),(47.5,-29),(49.5,-43),(47.5,-57),(41,-70),(31,-79),(20,-84),(8,-86)]
def vol_(n,b,br,rot):
    o=scene.montre(n,b,None,h=10,m=9,s=33); o['bracelet']=acier_libre(courbe(C12),courbe(C6),12,13) if br=='pellicule' else cuir_libre(br[5:],courbe(C12),courbe(C6)); return groupe(o,(0,0,0),rot)
def ciel(lob,b=.035): lampe(lob,b)
LV=[(152,44,13,34,5,2.8),(124,40,8,30,4,2.3),(-28,26,7,50,6,2.6),(200,16,7,46,6,1.2),(-92,34,16,18,8,.02),(-60,-20,30,14,10,.55),(-130,-20,20,14,8,.03)]
@vo(1500,1900,True)
def vol_instant():
    vol_('instant','acier','cuir-marron',(78,-14,-30)); ciel(LV); W.sun((.45,.55,-.62),2.0,1.2); cam((0,-330,26),(6,14,-1),108,2.3,(0,-16,0))
@vo(1500,1900,True)
def vol_noir():
    vol_('noir','noir','pellicule',(76,14,30)); ciel([(158,40,16,34,7,3.4),(128,40,9,30,5,2.6),(-24,30,9,50,8,3.4),(200,16,8,46,8,2.0),(70,20,40,8,8,1.2),(-100,-30,60,20,16,.5)],.05); W.sun((-.45,.55,-.62),2.4,1.2); cam((0,-330,26),(-8,14,-3),112,2.3,(0,-16,0))
@vo(1500,1900,True)
def vol_seance():
    vol_('seance','acier','pellicule',(74,-10,-24)); ciel(LV); W.sun((.45,.55,-.62),2.0,1.2); cam((0,-330,24),(7,14,-6),107,2.3,(0,-16,0))
@vo(1500,1700,True)
def noir_faisceau():
    vol_('noir','noir','pellicule',(74,-12,-26)); ciel([(150,40,14,30,5,1.5),(118,30,8,28,4,1.2),(38,34,10,40,6,5.5),(62,48,12,20,6,4.2),(-20,20,7,46,6,1.4),(200,10,8,40,6,.9),(-90,-24,60,16,12,.25)],.03); W.sun((-.62,-.52,-.50),4.0,1.0); W.sun((.45,.60,-.55),1.0,3); cam((0,-330,17),(6,12,-7),104,2.3,(0,-16,0))
def tirer(n,essai):
    f=(OUT_V+'../ve-' if essai else OUT_V)+n+'.png'
    if not essai and os.path.exists(f): return
    fn,w,h,alpha,k_=VO[n]; k=(.26 if essai else .8)*k_
    geo.reset(); fn(); soleil(); W.SEUIL=.06; W.render(f,int(w*k),int(h*k),8 if essai else 16,transparent=alpha)
if __name__=='__main__':
    essai=bool(V_ARG) and V_ARG[0]=='essai'
    for n in ([x for x in V_ARG[1:]] or list(VO)):
        try: tirer(n,essai)
        except Exception: import traceback; traceback.print_exc()
