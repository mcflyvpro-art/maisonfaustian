"""la montre portée, en couleurs. python3 porte3.py essai poignet modele boite bracelet [spp ech taille] | tout [tailles]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,os; ARG3=sys.argv[1:]; sys.argv=['porte2']; sys.path.insert(0,LAB+'porte-base'); sys.path.insert(0,LAB+'montres')
import porte2 as Q; from porte2 import *
ICI=LAB+'porte-lumiere/'
def envc(lobes,base=(.2,.2,.2),w=1024,h=512):
    """le décor qui se reflète : (azimut, élévation, demi-largeur, demi-hauteur, douceur, force, couleur)"""
    az=(np.arange(w)+.5)/w*360-180; el=(np.arange(h)+.5)/h*180-90; A,E_=np.meshgrid(az,el); a,e=np.radians(A),np.radians(E_); D=np.stack([np.cos(e)*np.cos(a),np.cos(e)*np.sin(a),np.sin(e)],-1)
    im_=np.ones((h,w,3),np.float32)*np.array(base,np.float32); ss=lambda x:1/(1+np.exp(-np.clip(x,-40,40)))
    for la,le,hw,hh,soft,I,*c in lobes:
        ra,re=radians(la),radians(le); n=np.array([cos(re)*cos(ra),cos(re)*sin(ra),sin(re)]); up=np.array([-sin(re)*cos(ra),-sin(re)*sin(ra),cos(re)]); rt=np.array([-sin(ra),cos(ra),0]); z=D@n; x=np.degrees(np.arctan2(D@rt,z)); y=np.degrees(np.arctan2(D@up,z))
        m=(ss((hw-np.abs(x))/soft*4)*ss((hh-np.abs(y))/soft*4)*(z>0))[...,None]; im_=im_*(1-m)+m*I*np.array(c[0] if c else (1,1,1),np.float32)
    im=bpy.data.images.new('env',w,h,float_buffer=True); px=np.ones((h,w,4),np.float32); px[...,:3]=im_; u=(np.arange(w)+.5)/w; azb=-((u-.5)*360)-90; idx=np.clip((((azb+180)%360)/360*w).astype(int),0,w-1); im.pixels.foreach_set(px[:,idx].ravel()); im.update()
    f=f'/tmp/envc-{os.getpid()}.exr'; im.filepath_raw=f; im.file_format='OPEN_EXR'; im.save(); bpy.data.images.remove(im); im=bpy.data.images.load(f,check_existing=False)
    wd=bpy.data.worlds.new('w'); bpy.context.scene.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=[x for x in nt.nodes if x.type=='BACKGROUND'][0]; t=nt.nodes.new('ShaderNodeTexEnvironment'); t.image=im; nt.links.new(t.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
FROID,CHAUD,PEAU,TISSU=(.93,.99,1.08),(1.08,1.,.90),(.95,.62,.45),(1.,.965,.92)
# ---------- la photo à la chemise rayée : même vue que la première version, plus de matière dans la lumière
Dm=np.array([[-.706,.618,.348],[-.709,-.614,-.348]]); Dm[0]/=np.linalg.norm(Dm[0]); Dm[1]-=Dm[1]@Dm[0]*Dm[0]; Dm[1]/=np.linalg.norm(Dm[1]); Dm=np.vstack([Dm,np.cross(Dm[0],Dm[1])])
def ell(w,d=0,n=720):
    A,B,psi,yc,zc=w['ell']; psi=radians(psi); m=np.array([-cos(psi),-sin(psi)]); k=np.array([-sin(psi),cos(psi)]); t=np.linspace(0,2*pi,n,endpoint=False); return np.array([yc,zc])+np.outer((A+d)*np.cos(t),m)+np.outer((B+d)*np.sin(t),k)
def cote_chemise(w,s,dr=0.):
    E=np.array([YB-.3+dr,-3.2])
    if s>0:
        p=catmull([(E[0],E[1]),(E[0]+.75,-3.65),(E[0]+1.0,-5.0),(E[0]+.2,-7.6),(E[0]-2.6,-13),(E[0]-7.5,-21),(E[0]-15,-30),(0,-46),(-24,-46),(-34,-30)],40); L=[0]
        for i in range(len(p)-1): L.append(L[-1]+hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]))
        return [tuple(q) for q in p],L
    e=ell(w,.35); e[:,0]*=s; c=e.mean(0); a=np.arctan2(e[:,0]-c[0],e[:,1]-c[1]); e=e[np.argsort(a)]; a=np.sort(a); e=e[a>-.6]
    E2=E+np.array([2.6,-.92]); v=e-E2; ang=np.arctan2(v[:,1],v[:,0]); ok=(e[:,1]<E2[1]-1)&(e[:,0]>c[0]); i=np.where(ok)[0][np.argmax(ang[ok])]
    P=np.vstack([E,E+np.array([1.3,-.43]),E2,e[i:]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; u=np.arange(0,min(L[-1],112),.25); q=np.c_[np.interp(u,L,P[:,0]),np.interp(u,L,P[:,1])]
    R_=np.c_[gf(q[:,0],14,mode='nearest'),gf(q[:,1],14,mode='nearest')]; k=np.clip(u/9,0,1)[:,None]; q=q*(1-k)+R_*k; L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; return [tuple(x) for x in q],list(L)
def acier_chemise(w,dr):
    racine=vide('bracelet'); at=attache(); at.parent=racine; at.location=(0,dr,-.35); e2=lien(bpy.data.objects.new('attache2',at.data),racine); e2.rotation_euler.z=pi; e2.location=(0,-dr,-.35)
    m=maillon(); me=m.data; bpy.data.objects.remove(m); PP=2*PASP; p,L=cote_chemise(w,-1,dr); s=-1
    for k in range(14):
        q,t=au(p,L,PP*(k+.5)+.06); t=Vector((cos(radians(-33)),sin(radians(-33)))) if k==0 else t; wd=1-.2*min(1,(k+.5)/10); o=lien(bpy.data.objects.new('maillon',me),racine); nr=Vector((-t.y,t.x))
        o.matrix_local=Matrix(((wd*s,0,0,0),(0,s*t.x,s*nr.x,s*q.x),(0,t.y,nr.y,q.y+2.0*nr.y),(0,0,0,1))); o.location.y+=s*nr.x*2.0
    return racine
P3={
 'chemise':dict(c=(1261,2131),mm=10.6,pose=Matrix([[Dm[j][i] for j in range(3)] for i in range(3)]).to_4x4(),fen=(-38,60,52,-40),ell=(30.,21.6,12,-3.8,-26.7),peau=(.40,.215,.135),tourne=-3.,fstop=3.0,
   env=([(136,34,34,30,22,.42,FROID),(117,38,9,26,3,3.7,FROID),(141,38,10,26,3,3.8,FROID),(172,16,9,34,7,.80,FROID),(-12,10,28,18,14,.30,TISSU),(-78,30,18,14,9,.42,TISSU),(70,34,14,15,9,.62,TISSU),(14,42,18,17,10,.030,CHAUD),(-60,66,22,15,10,.030,CHAUD),(-125,14,26,18,12,.10,PEAU),(90,-32,60,30,18,.30,TISSU),(180,-32,60,30,18,.36,TISSU),(-90,-32,60,30,18,.16,PEAU)],(.060,.056,.052)),soleil=((.60,-.60,-.62),2.1,9)),
}
BLEU=(.45,.62,1.0); BLANC=(1.02,1.0,.99)
P3['costume']={**P_['homme'],'peau':(.42,.21,.12),'src':'homme','fstop':3.4,
   'env':([(62,34,22,30,12,1.0,BLANC),(48,38,9,28,3,5.2,BLANC),(74,36,8,28,3,4.6,BLANC),(24,30,6,26,4,1.5,FROID),(112,30,8,30,6,.75,CHAUD),(-42,16,30,20,10,.95,BLANC),(-5,8,16,14,8,.14,BLEU),(150,22,22,34,14,.10,PEAU),(178,20,20,34,10,.02,CHAUD),(-110,24,26,30,14,.05,CHAUD),(92,70,16,9,6,.55,BLANC),(50,74,30,15,9,.62,BLANC),(-90,-30,70,30,16,.30,BLANC),(120,-24,40,24,14,.12,PEAU)],(.030,.028,.026)),'soleil':((-.46,-.50,-.70),2.4,6)}
P3['soie']={**P_['femme'],'peau':(.50,.27,.17),'src':'femme','fstop':3.4,
   'env':([(118,40,34,28,20,.55,BLANC),(112,46,11,20,4,3.6,BLANC),(84,46,10,20,4,3.4,BLANC),(52,30,6,26,4,2.4,BLANC),(165,24,8,30,6,1.1,CHAUD),(-10,14,28,20,12,.55,(1,.84,.80)),(-90,20,46,20,14,.22,(1,.84,.80)),(-60,66,22,16,9,.02,CHAUD),(20,58,12,14,6,.03,CHAUD),(-150,-26,60,28,16,.20,PEAU),(20,-26,60,28,16,.32,(1,.84,.80))],(.075,.066,.060)),'soleil':((.10,-.62,-.72),1.7,14)}
def cliche_manche(p,nom,boite,brac,taille,spp,ech,sortie,T_=None):
    w=P3[p]; ref=P_[w['src']]; t0=time.time(); T_=T_ or tete(nom,boite,taille); br=bracelet_(w,brac,taille); vieux=W.env; W.env=lambda *a,**k:None; keep=dict(ref); ref['peau']=w['peau']; ref['soleil']=w['soleil']; D=decor(ref); W.env=vieux; ref.update(keep); envc(*w['env'])
    g=vide('g'); T_.parent=g; br.parent=g; g.matrix_world=w['pose']; oc,W_,H_=appareil(w,ech,spp); prendre(sortie,W_,H_); print('RENDU',sortie,W_,H_,round(time.time()-t0,1),'s',flush=True)
    for o in arbre(br)+D+[oc]:
        try: bpy.data.objects.remove(o)
        except ReferenceError: pass
    T_.parent=None; bpy.data.objects.remove(g); return T_
def poignet3(w):
    e=ell(w,0,240); n=len(e); xs=np.linspace(-75,75,40); v=[(x,y,z) for x in xs for y,z in e]; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(xs)-1) for j in range(n)]
    m,nt,b=matieres.base('peau',.3,0,.5); b.inputs['Base Color'].default_value=(*w['peau'],1); o=maille('poignet',v,f,'peau',None,180); o.is_shadow_catcher=True; o.rotation_euler.z=radians(w['tourne']); return o
def cliche3(p,nom,boite,brac,taille,spp,ech,sortie,T_=None):
    if 'src' in P3[p]: return cliche_manche(p,nom,boite,brac,taille,spp,ech,sortie,T_)
    w=P3[p]; t0=time.time(); T_=T_ or tete(nom,boite,taille); dr=19.5*(taille/39-1)
    br=acier_chemise(w,dr) if brac=='pellicule' else cuirs.cuir(brac[5:],dr=dr,chemins=(cote_chemise(w,1,dr),cote_chemise(w,-1,dr))); po=poignet3(w); g=vide('g')
    for x in (T_,br,po): x.parent=g
    g.matrix_world=w['pose']; ch=maille('chemise',[(-400,-400,-95),(400,-400,-95),(400,400,-95),(-400,400,-95)],[(0,1,2,3)],'chemise',None,None); m,nt,b=matieres.base('chemise',.62,0,.9); b.inputs['Base Color'].default_value=(.66,.63,.58,1); ch.visible_camera=False
    for l in [o for o in bpy.data.objects if o.type=='LIGHT']: bpy.data.objects.remove(l)
    envc(*w['env']); so=W.sun(*w['soleil']); oc,W_,H_=appareil(w,ech,spp); bpy.context.scene.camera.data.dof.aperture_fstop*=3.4/w['fstop']; prendre(sortie,W_,H_); print('RENDU',sortie,W_,H_,round(time.time()-t0,1),'s',flush=True)
    for o in arbre(br)+[po,ch,oc]+([so] if so else []):
        try: bpy.data.objects.remove(o)
        except ReferenceError: pass
    T_.parent=None; bpy.data.objects.remove(g); return T_
if __name__=='__main__':
    A=ARG3
    if A[0]=='essai': cliche3(*A[1:5],int(A[7]) if len(A)>7 else 39,int(A[5]) if len(A)>5 else 24,float(A[6]) if len(A)>6 else .5,f'{ICI}essai/{"-".join(A[1:5])}')
    if A[0]=='tout':
        for t in [int(x) for x in A[2:]] or (39,41,37):
            for n in ('instant','noir','seance'):
                for b in ('acier','noir'):
                    L=[br for br in ('pellicule','cuir-noir','cuir-marron','cuir-blanc') if not os.path.exists(f'{ICI}out/{A[1]}-{n}-{b}-{br}-{t}.npy')]
                    if not L: continue
                    geo.reset(); T_=tete(n,b,t)
                    for br in L: T_=cliche3(A[1],n,b,br,t,14,{'chemise':.86,'costume':.72,'soie':.86}[A[1]],f'{ICI}out/{A[1]}-{n}-{b}-{br}-{t}',T_)
