"""la montre portée, sur quatre poignets. python3 porte2.py essai poignet modele boite bracelet [spp ech taille] | tout"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys, os; ARG=sys.argv[1:]; sys.argv=['photos','1','32']; sys.path.insert(0,LAB+'montres')
from photos import *; import cuirs, numpy as np, time
from scipy.ndimage import gaussian_filter1d as gf
ICI=LAB+'porte-base/'; DIST=900
def pose(h3,h12,z):
    """axes de la montre vus de l'appareil : 3 h, 12 h (dans l'image, y vers le bas) et l'inclinaison du verre"""
    z=np.array([*z,1.]); z/=np.linalg.norm(z); b=np.array([h12[0],-h12[1],0.]); b-=b@z*z; b/=np.linalg.norm(b); a=np.cross(b,z)
    assert a@np.array([h3[0],-h3[1],0])>.7,(a,h3); return Matrix([[a[i],b[i],z[i]] for i in range(3)]).to_4x4()
P_={ # centre et échelle dans la photo ; fenêtre calculée en mm (gauche, haut, droite, bas) ; ellipse du poignet (demi-largeur, demi-épaisseur, inclinaison, décalage vers 12 h)
 'homme':dict(c=(893,851),mm=12.25,pose=pose((-.55,-.83),(-.84,.54),(.10,.12)),fen=(-46,34,42,-42),poi=(30.6,22,-4,5.6),peau=(.42,.24,.16),cadre=(130,60,1840,2300),
   env=([(-6,32,5,26,2.4,5.2),(9,33,5,27,2.4,5.6),(24,34,5,26,2.4,4.6),(52,40,5,20,3,2.6),(-34,22,9,20,5,1.5),(100,36,9,24,6,.8),(150,30,5,26,4,.55),(178,20,20,34,10,.03),(-128,18,40,24,10,.75),(66,74,11,9,5,.03),(-150,64,18,12,7,.02),(-60,58,12,10,6,.02),(203,44,4,17,2.5,2.3),(226,50,5,14,3,1.5)],.055),soleil=((-.72,-.42,-.62),1.5,9),manche=True),
 'femme':dict(c=(836,926),mm=10.75,pose=pose((-.928,-.373),(-.373,.928),(.02,.17)),fen=(-32,44,36,-34),poi=(26.0,18,4,-5.0),peau=(.50,.30,.20),cadre=(240,90,1500,1875),
   env=([(112,46,12,20,4,3.0),(82,46,11,20,4,3.1),(52,30,6,26,3,3.0),(165,24,8,30,5,1.8),(-10,14,30,22,12,.80),(-90,20,46,20,14,.34),(-60,66,20,14,8,.03),(130,74,11,8,5,.05),(25,60,8,12,4,.05)],.16),soleil=((.05,-.62,-.78),.8,26),manche=True),
 'nuit':dict(c=(764,948),mm=13.4,pose=pose((-.80,-.60),(-.60,.80),(-.10,.03)),fen=(-46,46,38,-44),poi=(31,22.5,0,.4),peau=(.20,.085,.045),cadre=(44,48,1440,1800),
   env=([(166,30,5,28,2.4,4.2),(150,32,5,28,2.4,4.0),(122,46,9,14,4,1.4),(18,20,5,30,3,1.5),(-20,34,4,24,3,.7),(-60,24,20,16,10,.16),(60,60,16,14,8,.02),(-120,40,30,20,12,.03)],.030),soleil=((.70,-.36,-.62),1.1,10),manche=False),
 'studio':dict(c=(746,915),mm=11.05,pose=pose((0,1),(1,0),(-.03,.05)),fen=(-42,30,34,-32),poi=(25.4,18.5,4,-6.2),peau=(.30,.30,.30),cadre=(28,48,1440,1800),
   env=([(4,26,4.5,34,2.4,5.0),(20,27,4.5,33,2.4,4.4),(50,44,9,16,4,1.2),(186,48,4,15,3,.85),(-28,20,12,20,8,.6),(175,16,8,30,4,.26),(110,60,20,16,8,.02)],.020),soleil=((-.86,-.20,-.46),1.9,7),manche=False)}
def ellipse(w,d=0,n=720):
    A,B,psi,yc=w['poi']; psi=radians(psi); zc=-(B+5.55); m=np.array([cos(psi),sin(psi)]); k=np.array([-sin(psi),cos(psi)]); t=np.linspace(0,2*pi,n,endpoint=False)
    return np.array([yc,zc])+np.outer((A+d)*np.cos(t),m)+np.outer((B+d)*np.sin(t),k)
def cote(w,s,dr=0.):
    """le dessous du bracelet, de la boîte jusque sous le poignet, serré sur la peau"""
    e=ellipse(w,.30); e[:,0]*=s; E=np.array([YB-.3+dr,-3.2]); c=e.mean(0); a=np.arctan2(e[:,0]-c[0],e[:,1]-c[1]); e=e[np.argsort(a)]; a=np.sort(a); k=a>.15; e=e[k]
    E2=E+np.array([2.1,-.75]); v=e-E2; ang=np.arctan2(v[:,1],v[:,0]); ok=(e[:,1]<E2[1]-.6)&(e[:,0]>c[0]); large=e[:,0].max()>E2[0]+1.2
    if large:
        i=np.where(ok)[0][np.argmax(ang[ok])]; P=np.vstack([E,E+np.array([1.0,-.30]),E2,e[i:]]); sg,rac=12,8
    else:                        # poignet plus étroit que la montre : le bracelet plonge tout de suite
        i=int(np.argmax(e[:,0]))+18; P=np.array(catmull([tuple(E),(E[0]+.95,-3.75),(E[0]+1.25,-5.1),(E[0]+.55,-8.2),tuple(e[i-10]+np.array([.5,0])),*[tuple(q) for q in e[i::14]]],14)); sg,rac=5,3
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; u=np.arange(0,min(L[-1],104),.25); Q=np.c_[np.interp(u,L,P[:,0]),np.interp(u,L,P[:,1])]
    R_=np.c_[gf(Q[:,0],sg,mode='nearest'),gf(Q[:,1],sg,mode='nearest')]; q=np.clip(u/rac,0,1)[:,None]; Q=Q*(1-q)+R_*q; L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; return [tuple(q) for q in Q],list(L)
def acier(w,dr):
    racine=vide('bracelet'); at=attache(); at.parent=racine; at.location=(0,dr,-.35); e2=lien(bpy.data.objects.new('attache2',at.data),racine); e2.rotation_euler.z=pi; e2.location=(0,-dr,-.35)
    m=maillon(); me=m.data; bpy.data.objects.remove(m); PP=2*PASP
    for s in (1,-1):
        p,L=cote(w,s,dr); t0=au(p,L,.4)[1]
        for k in range(13):
            q,t=au(p,L,PP*(k+.5)+.06); t=(au(p,L,PP*(k+.92))[0]-au(p,L,max(0,PP*(k+.08)))[0]).normalized(); wd=1-.2*min(1,(k+.5)/10); o=lien(bpy.data.objects.new('maillon',me),racine); nr=Vector((-t.y,t.x))
            o.matrix_local=Matrix(((wd*s,0,0,0),(0,s*t.x,s*nr.x,s*q.x),(0,t.y,nr.y,q.y+2.0*nr.y),(0,0,0,1))); o.location.y+=s*nr.x*2.0
    return racine
def tete(nom,boite,taille):
    o=montre(nom,boite,None,h=10,m=9,s=33); k=taille/39; T_=vide('tete')
    for x in list(o.values()):
        if x.parent is None: x.parent=T_
    T_.scale=(k,k,k); return T_
def bracelet_(w,brac,taille):
    dr=19.5*(taille/39-1); return acier(w,dr) if brac=='pellicule' else cuirs.cuir(brac[5:],dr=dr,chemins=(cote(w,1,dr),cote(w,-1,dr)))
def arbre(o): return [o]+[y for x in o.children for y in arbre(x)]
def decor(w):
    """poignet (reçoit l'ombre), chemise et corps (reflets), lumière, appareil"""
    D=[]; e=ellipse(w,0,240); n=len(e); xs=np.linspace(-75,75,40); v=[(x,y,z) for x in xs for y,z in e]; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(xs)-1) for j in range(n)]
    m,nt,b=matieres.base('peau',.3,0,.5); b.inputs['Base Color'].default_value=(*w['peau'],1); po=maille('poignet',v,f,'peau',None,180); po.is_shadow_catcher=True; po.matrix_world=w['pose']; D.append(po)
    if w['manche']:              # la manche, au-dessus du poignet du côté du coude (9 h) : elle se reflète dans l'acier et porte son ombre, l'image du tissu vient de la photo
        t=w.get('tissu',(.78,.78,.78) if w is P_['homme'] else (.52,.36,.33)); m,nt,b=matieres.base('tissu',.7,0,.8); b.inputs['Base Color'].default_value=(*t,1)
        x0=-14.2 if w is P_['homme'] else -17.4; e=ellipse(w,9.2 if w is P_['homme'] else 8.2,200); n=len(e); xs=np.linspace(x0,-80,10); v=[(x,y,z+min(1.2,(x0-x)*.05)) for x in xs for y,z in e]; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(xs)-1) for j in range(n)]
        c=maille('tissu',v,f,'tissu',None,180); c.visible_camera=False; c.matrix_world=w['pose']; D.append(c)
    s=bpy.context.scene
    for l in [o for o in bpy.data.objects if o.type=='LIGHT']: bpy.data.objects.remove(l)
    W.env(w['env'][0],base=w['env'][1]); D.append(W.sun(*w['soleil'])); return D
def appareil(w,ech,spp):
    s=bpy.context.scene; l,h,r,b=w['fen']; mm=w['mm']; W_,H_=round((r-l)*mm*ech),round((h-b)*mm*ech); c=bpy.data.cameras.new('c'); oc=lien(bpy.data.objects.new('c',c)); oc.location=(0,0,DIST)
    c.sensor_width=360; c.sensor_fit='HORIZONTAL'; c.lens=360*DIST/(r-l); c.shift_x=(l+r)/2/(r-l); c.shift_y=(h+b)/2/(r-l); c.clip_start=10; c.clip_end=5000; s.camera=oc
    c.dof.use_dof=True; c.dof.focus_distance=DIST-2; c.dof.aperture_fstop=c.lens*1e-3/(2*3.4)
    s.render.engine='CYCLES'; y=s.cycles; y.samples=spp; y.use_adaptive_sampling=True; y.adaptive_threshold=.055; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.max_bounces=8; y.glossy_bounces=6; y.transparent_max_bounces=12; y.caustics_reflective=False; y.caustics_refractive=False; y.sample_clamp_indirect=6
    s.render.resolution_x=W_; s.render.resolution_y=H_; s.render.resolution_percentage=100; s.render.film_transparent=True; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; s.view_settings.view_transform='Raw'; return oc,W_,H_
def prendre(f,W_,H_):
    s=bpy.context.scene; os.makedirs(os.path.dirname(f),exist_ok=True); s.render.filepath=f+'.exr'; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(f+'.exr'); a=np.empty(W_*H_*4,np.float32); im.pixels.foreach_get(a); np.save(f+'.npy',a.reshape(H_,W_,4)[::-1].astype(np.float16)); bpy.data.images.remove(im); os.remove(f+'.exr')
def cliche(p,nom,boite,brac,taille,spp,ech,sortie,T_=None):
    w=P_[p]; t0=time.time(); neuf=T_ is None
    if neuf: T_=tete(nom,boite,taille)
    br=bracelet_(w,brac,taille); D=decor(w); g=vide('g')
    T_.parent=g; br.parent=g; g.matrix_world=w['pose']; oc,W_,H_=appareil(w,ech,spp); prendre(sortie,W_,H_); print('RENDU',sortie,W_,H_,round(time.time()-t0,1),'s',flush=True)
    for o in arbre(br)+D+[oc]:
        try: bpy.data.objects.remove(o)
        except ReferenceError: pass
    T_.parent=None; bpy.data.objects.remove(g); return T_
if __name__=='__main__':
    if ARG[0]=='essai': cliche(*ARG[1:5],int(ARG[7]) if len(ARG)>7 else 39,int(ARG[5]) if len(ARG)>5 else 24,float(ARG[6]) if len(ARG)>6 else .5,f'{ICI}essai/{"-".join(ARG[1:5])}')
    if ARG[0]=='tout':
        n0=len(sys.argv); mod={'homme':.80,'femme':.93,'nuit':.97,'studio':.97}
        for t in [int(x) for x in ARG[1:]] or (39,41,37):
            for n in ('instant','noir','seance'):
                for b in ('acier','noir'):
                    L=[(p,br) for br in ('pellicule','cuir-noir','cuir-marron','cuir-blanc') for p in ('homme','femme','nuit','studio') if (t==39 or p=='homme') and not os.path.exists(f'{ICI}out/{p}-{n}-{b}-{br}-{t}.npy')]
                    if not L: continue
                    geo.reset(); T_=tete(n,b,t)
                    for p,br in L: T_=cliche(p,n,b,br,t,18,mod[p],f'{ICI}out/{p}-{n}-{b}-{br}-{t}',T_)
