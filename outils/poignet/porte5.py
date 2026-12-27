"""les nouvelles montres au poignet. porte5.py essai poignet modele bracelet [spp ech] | tout poignet..."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; ARG5=sys.argv[1:]; sys.argv=['porte4']; sys.path[:0]=[LAB+'porte',LAB+'collection']
import porte4 as P4; from porte4 import *
import inspect, os
import base3 as B3, montres3 as M3; from base3 import YR,ZR
ICI=LAB+'poignet/'; DZ=-5.95+6.14        # le fond de la nouvelle boîte se pose sur la peau
# le cuir part de sa barrette, entre les cornes ; l'acier part de son maillon d'attache
_s=inspect.getsource(SA.cuir).replace("E=(YB-.3+dr,-3.2)","E=(YR_,ZR_-1.35)"); SA.__dict__.update(YR_=YR,ZR_=ZR+DZ); exec(_s,SA.__dict__)
_s=inspect.getsource(SA.acier).replace("E=(YB-.24+dr,-2.6)","E=(23.92,-4.06+DZ_)").replace("-18,-24","-27,-44"); SA.__dict__.update(DZ_=DZ); exec(_s,SA.__dict__)
_s=inspect.getsource(P4.brin); i=_s.index("        if d<0: y0=sqrt"); j=_s.index("    me=bpy.data.meshes.new('cuir')")
_s=_s[:i]+"""        if d<0: tt=-d/4.4*pi/2; return (x*s,(YR-1.35*sin(tt))*s,ZR+DZ+(h/2.7*2-1)*1.35*cos(tt))
        y,z,a=F(d,x); a0=a*min(1,d/2.5); return (x*s,(y-sin(a0)*h)*s,z+cos(a0)*h)
"""+_s[j:]; P4.__dict__.update(YR=YR,ZR=ZR,DZ=DZ); exec(_s,P4.__dict__); brin=P4.brin
def bracelet5(w,brac,k):
    r=vide('bracelet'); p=w['p']
    if brac!='pellicule':
        for m in [m for m in bpy.data.materials if m.name.startswith('cuir')]: geo.MAT.pop(m.name,None); bpy.data.materials.remove(m)
        cuirs.matiere(brac[5:])
        for s in (1,-1):
            for o in brin(SA.Pos(SA.cuir(p,s,0.,58)),s,56,1.): o.parent=r
        return r
    at=B3.attache3(); at.parent=r; at.location=(0,0,DZ); e2=lien(bpy.data.objects.new('attache2',at.data),r); e2.rotation_euler.z=pi; e2.location=(0,0,DZ); m=maillon(); mm=m.data; bpy.data.objects.remove(m)
    for s in (1,-1):
        A=SA.acier(p,s,0.,9)
        for i in range(len(A)-1):
            a,b=A[i],A[i+1]; c=(a+b).mean(0)/2; t=(b-a).mean(0); t/=np.linalg.norm(t); wd=1-.2*min(1,(i+.5)/10); X=np.array([16.,*((a+b)[1]-(a+b)[0])/2]); X/=np.linalg.norm(X); Y=np.array([0,*t]); Y-=X*(X@Y); Y/=np.linalg.norm(Y); Z=np.cross(X,Y); C=np.array([0,*c])+Z*1.0
            S=np.diag([s,s,1.]); X,Y,Z,C=S@X,S@Y,S@Z,S@C; o=lien(bpy.data.objects.new('maillon',mm),r); o.matrix_local=Matrix(((X[0]*wd,Y[0],Z[0],C[0]),(X[1]*wd,Y[1],Z[1],C[1]),(X[2]*wd,Y[2],Z[2],C[2]),(0,0,0,1)))
    return r
P4.bracelet4=bracelet5
def tete5(n):
    geo.reset(); T_=vide('tete'); M3.MONTRES[n](**M3.HEURES[n]); M3.boite3(n,True); M3.habiller(n); bpy.context.view_layer.update()
    for x in list(bpy.context.scene.objects):
        if x is not T_ and x.parent is None: x.parent=T_
    T_.location.z=DZ; return T_
# les matières nouvelles prennent la correction de leur famille : une même couleur sur les trois photos
FAM={'acier_poli':('miroir','roue','noir_anglage','rhodium','rhodium_poli','rhodium_noir','or_rose','or_rose_satin','laiton','laiton_fonce','noir_poli_aig','spiral_gris'),'pont_radial':('soleil','champagne','champagne_lisse','rotor_satin','rotor_poli'),'opalin':('opalin_chaud','ivoire','blanc','ivoire_encre'),'platine_claire':()}
for p,c in P4.CAL.items():
    for q,L in FAM.items():
        for m in L: c.setdefault(m,c.get(q,[1,1,1]))
    g=np.mean(c['acier_satin']); 
    for m,k in (('ruthenium_perle',1.),('pont_cotes3',1.),('platine_perle',1.),('pont_clair',1.),('gris_mat',1.),('carton',1.),('perf_fond',1.),('ombre',1.),('soleil_noir',.8),('noir_pont',.8)): c.setdefault(m,[float(x)*k for x in c['acier_satin']])
import json
if os.path.exists(ICI+'cal5.json'):
    for p,c in json.load(open(ICI+'cal5.json')).items(): P4.CAL.setdefault(p,{}).update(c)
BO=dict(instant='acier',noir='noir',seance='bronze'); SANGLES=dict(instant=('cuir-marron','cuir-noir','cuir-blanc','pellicule'),noir=('pellicule','cuir-noir','cuir-marron','cuir-blanc'),seance=('cuir-marron','cuir-noir','cuir-blanc','pellicule'))
if __name__=='__main__':
    A=ARG5
    if A[0]=='essai': cliche4(A[1],A[2],BO[A[2]],A[3],39,int(A[4]) if len(A)>4 else 10,float(A[5]) if len(A)>5 else .5,f'{ICI}essai/{"-".join(A[1:4])}',tete5(A[2]))
    if A[0]=='tout':
        for p in A[1:]:
            for n in ('instant','noir','seance'):
                f=lambda br:f'{ICI}out/{p}-{n}-{br}'; L=[br for br in SANGLES[n] if not os.path.exists(f(br)+'.npy')]
                if not L: continue
                T_=tete5(n)
                for br in L: T_=cliche4(p,n,BO[n],br,39,16,{'chemise':.90,'costume':.82,'soie':1.0}[p],f(br),T_)
