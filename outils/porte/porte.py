"""la montre posée sur le poignet de la photo. python3 porte.py essai|tout nom..."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys, os; ARG=sys.argv[1:]; sys.argv=['photos','1','32']; sys.path.insert(0,LAB+'montres')
import photos as F; from photos import *; import numpy as np, time
ICI=LAB+'porte/'
# ---------- la vue, relevée sur l'ancienne montre (axes de la montre : x vers 3 h, y vers 12 h, z vers le verre)
D_=np.array([[-.706,.618,.348],[-.709,-.614,-.348]]); D_[0]/=np.linalg.norm(D_[0]); D_[1]-=D_[1]@D_[0]*D_[0]; D_[1]/=np.linalg.norm(D_[1]); D_=np.vstack([D_,np.cross(D_[0],D_[1])])
POSE=Matrix([[D_[j][i] for j in range(3)] for i in range(3)]).to_4x4()      # repère de la montre vers celui de l'appareil
MM=10.6                       # points par millimètre dans la photo
CENTRE=(1261,2131)            # centre du cadran dans la photo
CADRE=(600,1230,1400,1750)    # x, y, largeur, hauteur gardés
ECH=1600/1400                 # agrandissement final
FEN=(-36,58,50,-36)           # fenêtre calculée autour du centre, en mm : gauche, haut, droite, bas
DIST=900
# ---------- le poignet : une ellipse sous la montre
A,B,PSI,YC,ZC=30.,21.6,radians(12),-3.8,-26.7
def ellipse(d=0,n=720):
    m=np.array([-cos(PSI),-sin(PSI)]); k=np.array([-sin(PSI),cos(PSI)]); t=np.linspace(0,2*pi,n,endpoint=False)
    return np.array([YC,ZC])+np.outer((A+d)*np.cos(t),m)+np.outer((B+d)*np.sin(t),k)
def chemin_cote(s,dr=0.):
    """côté midi (s=1) ou six heures (s=-1, retourné) : le dessous du bracelet, de la boîte jusque sous le poignet"""
    E=np.array([YB-.3+dr,-3.2])
    if s>0:      # côté midi, il plonge tout de suite derrière le poignet
        p=catmull([(E[0],E[1]),(E[0]+.75,-3.65),(E[0]+1.0,-5.0),(E[0]+.2,-7.6),(E[0]-2.6,-13),(E[0]-7.5,-21),(E[0]-15,-30),(0,-46),(-24,-46),(-34,-30)],40); L=[0]
        for i in range(len(p)-1): L.append(L[-1]+hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]))
        return [tuple(q) for q in p],L
    e=ellipse(.35); e[:,0]*=s
    # le poignet dans le sens des aiguilles d'une montre vu de côté : on part du haut et on descend
    c=e.mean(0); a=np.arctan2(e[:,0]-c[0],e[:,1]-c[1]); e=e[np.argsort(a)]; a=np.sort(a); k=(a>-.6); e=e[k]
    E2=E+(np.array([2.6,-.92]) if s<0 else np.array([1.0,-.55])); v=e-E2; ang=np.arctan2(v[:,1],v[:,0]); ok=(e[:,1]<E2[1]-1)&(e[:,0]>c[0]); i=np.where(ok)[0][np.argmax(ang[ok])]
    P=np.vstack([E,E+np.array([1.3,-.43]) if s<0 else E+np.array([.5,-.18]),E2,e[i:]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; u=np.arange(0,min(L[-1],112),.25); Q=np.c_[np.interp(u,L,P[:,0]),np.interp(u,L,P[:,1])]
    from scipy.ndimage import gaussian_filter1d as gf
    g_=14 if s<0 else 9; R_=np.c_[gf(Q[:,0],g_,mode='nearest'),gf(Q[:,1],g_,mode='nearest')]; w=np.clip(u/(9 if s<0 else 4),0,1)[:,None]; Q=Q*(1-w)+R_*w
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; return [tuple(q) for q in Q],list(L)
def acier(dr):
    racine=vide('bracelet'); at=attache(); at.parent=racine; at.location=(0,dr,-.35); e2=lien(bpy.data.objects.new('attache2',at.data),racine); e2.rotation_euler.z=pi; e2.location=(0,-dr,-.35)
    m=maillon(); me=m.data; bpy.data.objects.remove(m); P_=2*PASP
    for s in (1,-1):
        p,L=chemin_cote(s,dr)
        for k in range(14 if s<0 else 0):
            q,t=au(p,L,P_*(k+.5)+.06); t=Vector((cos(radians(-33)),sin(radians(-33)))) if (s<0 and k==0) else t     # le premier maillon adoucit l'angle, à toutes les tailles
            w=1-.2*min(1,(k+.5)/10); o=lien(bpy.data.objects.new('maillon',me),racine); nr=Vector((-t.y,t.x))
            o.matrix_local=Matrix(((w*s,0,0,0),(0,s*t.x,s*nr.x,s*q.x),(0,t.y,nr.y,q.y+2.0*nr.y),(0,0,0,1))); o.location.y+=s*nr.x*2.0
    return racine
def peau_retournee(ton,dr):
    """le cuir perforé, plié sur le même poignet"""
    c={'noir':.012,'gris':.13,'blanc':.80}[ton]; m,nt,b=matieres.grene('cuir',c,.40 if ton=='noir' else .55,2.6,1.,0); [n for n in nt.nodes if n.type=='BUMP'][0].inputs['Distance'].default_value=.075; b.inputs['Specular IOR Level'].default_value=.5; matieres.base('fil',.50 if ton=='blanc' else min(.8,c*2.2+.02),0,.7); r=vide('bracelet')
    for s,lg in ((1,3.4),(-1,92)):
        p,LL=chemin_cote(s,dr)
        f=box(-HB,-4.6,HB,lg) if s>0 else box(-HB,-4.6,HB,lg-9).union(rr(LB,30,9,0,lg-15)).difference(perforations(PASP/2+.2,int((lg-6)/PASP)))
        o=plaque('cuir',f,-2.3,0,'cuir',None,.45,'cuir',2,pas=.55); im=[]
        for k in range(int((lg-6)/(2*PASP))): im.append(plaque('creux',rr(LI+.35,2*PASP-.6,.85,0,2*PASP*(k+.5)+.2).difference(rr(LI-.05,2*PASP-1.0,.68,0,2*PASP*(k+.5)+.2)),-.03,.035,'fil',None,.004,pas=.5))
        for q in [o]+im:
            for v in q.data.vertices:
                x,y,z=v.co; w=1-.14*min(1,max(0,y)/55); z2=z-.0068*x*x*(1 if z>-1.2 else .8)
                if y<0: y0=sqrt(19.46**2-min(x*x,300))-.5; yy=y0+(YB-.3-y0)*(1+y/4.6); v.co=(x*s,(yy+dr)*s,-.35+z2-.034*max(0,yy-16.6)**2)
                else:
                    a,t=au(p,LL,y); n=Vector((-t.y,t.x)); up=2.0+z2*(1-.35*min(1,y/26)); v.co=(x*w*s,(a.x+n.x*up)*s,a.y+n.y*up)
            q.data.update(); q.parent=r
    return r
def poignet():
    e=ellipse(0,240); n=len(e); xs=np.linspace(-75,75,40); v=[(x,y,z) for x in xs for y,z in e]; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(xs)-1) for j in range(n)]
    matieres.base('peau',.30,0,.55); o=maille('poignet',v,f,'peau',None,180); o.is_shadow_catcher=True; return o
def lumiere():
    """le jour d'une fenêtre, en haut à gauche ; la chemise claire tout autour ; le photographe et la pièce, sombres, en face"""
    W.env([(117,38,10,24,3,3.7),(143,38,10,24,3,3.7),(176,14,10,34,8,.75),(-12,12,26,16,12,.40),(-78,34,17,12,7,.62),(72,34,16,14,9,.75),(14,40,16,16,10,.05),(52,40,16,18,10,.42),(-60,66,20,14,10,.03),(-125,18,24,16,10,.04),(90,-32,60,30,18,.34),(180,-32,60,30,18,.40),(-90,-32,60,30,18,.14)],base=.09)
def rendre(nom,boite,brac,taille=39,spp=96,sortie=None,ech=ECH):
    t0=time.time(); o=montre(nom,boite,None,h=10,m=9,s=33); k=taille/39; dr=19.5*(k-1)
    tete=vide('tete'); 
    for x in list(o.values()):
        if x.parent is None: x.parent=tete
    tete.scale=(k,k,k); br=acier(dr) if brac=='pellicule' else peau_retournee(brac[5:],dr); po=poignet(); g=vide('montre')
    for x in (tete,br,po): x.parent=g
    po.rotation_euler.z=radians(-3.0); g.matrix_world=POSE
    ch=maille('chemise',[(-400,-400,-95),(400,-400,-95),(400,400,-95),(-400,400,-95)],[(0,1,2,3)],'chemise',None,None); matieres.base('chemise',.62,0,.9); ch.visible_camera=False
    lumiere(); W.sun((.60,-.60,-.66),1.25,14)
    s=bpy.context.scene; l,h,r,b=FEN; w,hh=round((r-l)*MM*ech),round((h-b)*MM*ech); c=bpy.data.cameras.new('c'); oc=lien(bpy.data.objects.new('c',c)); cx,cy=(l+r)/2,(h+b)/2; oc.location=(0,0,DIST)
    c.sensor_width=360; c.sensor_fit='HORIZONTAL'; c.lens=360*DIST/(r-l); c.shift_x=cx/(r-l); c.shift_y=cy/(r-l); c.clip_start=10; c.clip_end=5000; s.camera=oc
    c.dof.use_dof=True; c.dof.focus_distance=DIST-2; c.dof.aperture_fstop=c.lens*1e-3/(2*3.0)
    s.render.engine='CYCLES'; y=s.cycles; y.samples=spp; y.use_adaptive_sampling=True; y.adaptive_threshold=.05; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.max_bounces=8; y.glossy_bounces=6; y.transparent_max_bounces=12; y.caustics_reflective=False; y.caustics_refractive=False; y.sample_clamp_indirect=6
    s.render.resolution_x=w; s.render.resolution_y=hh; s.render.resolution_percentage=100; s.render.film_transparent=True; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; s.view_settings.view_transform='Raw'
    f=sortie or f'{ICI}out/{nom}-{boite}-{brac}-{taille}.exr'; os.makedirs(os.path.dirname(f),exist_ok=True); s.render.filepath=f; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(f); a=np.empty(w*hh*4,np.float32); im.pixels.foreach_get(a); np.save(f[:-4]+'.npy',a.reshape(hh,w,4)[::-1].astype(np.float16)); os.remove(f); print('RENDU',f,w,hh,round(time.time()-t0,1),'s',flush=True)
if __name__=='__main__':
    if ARG[0]=='essai': rendre(*ARG[1:4],spp=int(ARG[4]) if len(ARG)>4 else 24,sortie=f'{ICI}essai/{"-".join(ARG[1:4]+ARG[6:7])}.exr',ech=float(ARG[5]) if len(ARG)>5 else .6,taille=int(ARG[6]) if len(ARG)>6 else 39)
    if ARG[0]=='tout':
        BR=('pellicule','cuir-noir','cuir-gris','cuir-blanc')
        for t in (39,41,37):
            for n in ('instant','noir','seance'):
                for b in ('acier','noir'):
                    for br in BR:
                        if not os.path.exists(f'{ICI}out/{n}-{b}-{br}-{t}.npy'): rendre(n,b,br,t,spp=32)
