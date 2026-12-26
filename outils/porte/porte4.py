"""la montre portée. Le bracelet suit la section relevée du poignet, la boîte est à la vraie cote de chaque taille.
porte4.py essai poignet modele boite bracelet taille [spp ech] | tout poignet taille..."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,os; ARG4=sys.argv[1:]; sys.argv=['porte3']; sys.path[:0]=[LAB+'porte',LAB+'porte-lumiere',LAB+'porte-base',LAB+'montres']
import porte3 as T3; from porte3 import *
from math import asin,atan2,degrees
import sangle as SA, poignets as PO, cuirs, time
ICI=LAB+'porte/'
BLANC=(1.02,1.0,.99)
V={'chemise':dict(fen=(-36,50,42,-34),src='chemise',manche=None),
   'costume':dict(fen=(-46,36,38,-42),src='costume',manche=(-13.5,9.2,(.78,.78,.78))),
   'soie':dict(fen=(-34,38,32,-38),src='soie',manche=(-16.5,8.2,(.52,.36,.33)))}
for n,v in V.items():
    p=PO.PH[n]; b=P3[v['src']]; v.update(p=p,mm=p['mm'],c=p['c'],pose=Matrix([[float(p['R'][i][j]) for j in range(3)] for i in range(3)]).to_4x4(),env=b['env'],soleil=b['soleil'],peau=b['peau'],fstop=b['fstop'])
# la fenêtre qui se reflète doucement dans le verre, et une pièce un peu plus claire autour (l'acier reste clair partout)
AMB={'chemise':(.135,.130,.124),'costume':(.105,.102,.098),'soie':(.135,.126,.120)}; FEN_={'chemise':(9,8,8,13,6,1.5,FROID),'costume':(-10,7,8,13,6,1.7,BLANC),'soie':(-9,8,8,13,6,1.6,BLANC)}
for n_,v in V.items():
    a=np.array(v['p']['R'][:,2]); r=2*a[2]*a-np.array([0,0,1.]); az,el=degrees(atan2(r[1],r[0])),degrees(asin(r[2])); q=FEN_[n_]; f=1/max(.25,cos(radians(el))); v['env']=(list(v['env'][0])+[(az+q[0]*f,el+q[1],*q[2:])],AMB[n_])
import json
CAL=json.load(open(ICI+'cal.json')) if os.path.exists(ICI+'cal.json') else {}
def caler(p):
    """chaque matière garde la même couleur d'une photo à l'autre : la lumière change, la montre non"""
    for m in bpy.data.materials:
        f=CAL.get(p,{}).get(m.name if not m.name.startswith('cuir') else m.name+'|'+TON[0]); 
        if not m.use_nodes: continue
        nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if b is None: continue
        if m.name.startswith('cuir') and not m.get('mat'): m['mat']=1; n_=TON[0]=='noir'; b.inputs['Specular IOR Level'].default_value*=.36 if n_ else .55; b.inputs['Coat Weight'].default_value*=.30 if n_ else .45
        k=next((n for n in nt.nodes if n.name=='CALE'),None)
        if k is None:
            k=nt.nodes.new('ShaderNodeMix'); k.name='CALE'; k.data_type='RGBA'; k.blend_type='MULTIPLY'; k.clamp_result=False; k.inputs['Factor'].default_value=1; i=b.inputs['Base Color']
            if i.links: nt.links.new(i.links[0].from_socket,k.inputs['A'])
            else: k.inputs['A'].default_value=i.default_value[:]
            nt.links.new(k.outputs['Result'],i)
        k.inputs['B'].default_value=(*(f or (1,1,1)),1)
TON=['']
# ---------- cuir : même fabrication que partout ailleurs, mais chaque ligne dans la largeur a son propre chemin
def brin(F,s,lg,k,pas=.4):
    D=[-4.4+4.4*i/9 for i in range(9)]+list(np.arange(0,lg,pas))+[lg]; nx=40; nb=8; X,F_,MI,UV=[],[],[],[]; dr=PO_YB*(k-1); L=cuirs.largeur; E=cuirs.epaisseur; bord=lambda d:L(d,lg)/2
    for d in D:
        w=bord(max(0,d)); e=E(max(0,d)); eb=1.72 if d<40 else 1.6
        for i in range(nx+1):
            u=-1+2*i/nx; u=np.sign(u)*(1-(1-abs(u))**1.35); x=u*w; a=abs(u); dome=eb+(e-eb)*(1-a**2.3); r=w-abs(x); arr=.42; h=dome-(arr-sqrt(max(0,arr*arr-(arr-min(r,arr))**2))); h-=.30*np.exp(-((r-2.05)/.42)**2)*(1 if d>1 else 0); X.append((x,d,h)); UV.append((x,d))
        for i in range(nb+1): x=w-2*w*i/nb; X.append((x,d,0.)); UV.append((x,d+300))
    n=nx+nb+2
    for i in range(len(D)-1):
        for q in range(n): j=(q+1)%n; F_.append((i*n+q,i*n+j,(i+1)*n+j,(i+1)*n+q)); MI.append(1 if q in (nx,n-1) or q in (0,nx-1) else (2 if q>nx else 0))
    F_.append(tuple((len(D)-1)*n+q for q in range(n))); MI.append(1); F_.append(tuple(reversed(range(n)))); MI.append(1)
    def place(x,d,h):
        if d<0: y0=sqrt((19.46*k)**2-min(x*x,300))-.5; Y=PO_YB-.3+dr; yy=y0+(Y-y0)*(1+d/4.4); return (x*s,yy*s,-2.62+h-.034*max(0,yy-dr-16.6)**2)
        y,z,a=F(d,x); y0=PO_YB-.3+dr; q=min(1,d/1.2); a0=a*q; z0=-3.2 if d==0 else z; return (x*s,(y-sin(a0)*h)*s,z0+cos(a0)*h+(1-q)*(.58-.034*22))
    me=bpy.data.meshes.new('cuir'); me.from_pydata([place(*v) for v in X],[],F_)
    for m in ('cuir','cuir_tranche','cuir_doublure'): me.materials.append(mat(m))
    me.polygons.foreach_set('material_index',MI); l=me.uv_layers.new(name='mm'); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); l.data.foreach_set('uv',np.array(UV,np.float32)[vi].ravel())
    for q in me.polygons: q.use_smooth=True
    me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=radians(48)); out=[lien(bpy.data.objects.new('cuir',me))]
    v,f=[],[]; ns,nr_=12,8
    for i in range(ns+1):
        t=-1+2*i/ns; r=.33*(1-abs(t)**5)**.5+.02; z=.17*(1-t*t)-.02
        for q in range(nr_): a=2*pi*q/nr_; v.append((r*cos(a),t*1.02,z+r*.8*sin(a)))
    for i in range(ns):
        for q in range(nr_): j=(q+1)%nr_; f.append((i*nr_+q,i*nr_+j,(i+1)*nr_+j,(i+1)*nr_+q))
    q_=maille('point',v,f,'cuir_fil',None,180); pt=q_.data; bpy.data.objects.remove(q_); q_=tour('trou',[(0,0),(.24,0)],'cuir_trou',seg=12); tr=q_.data; bpy.data.objects.remove(q_); i=0
    while 1.2+PASP*(i+.5)<lg-3:
        d=1.2+PASP*(i+.5); i+=1; w=bord(d)
        for c in (1,-1):
            x=c*(w-2.05); u=abs(x)/w; e=E(d); h=1.72+(e-1.72)*(1-u**2.3)-.24; y,z,a=F(d,x); t=(cos(a),sin(a)); nr=(-sin(a),cos(a)); q=(y+nr[0]*h,z+nr[1]*h)
            M=Matrix(((s,0,0,x*s),(0,s*t[0],s*nr[0],s*q[0]),(0,t[1],nr[1],q[1]),(0,0,0,1)))@Matrix.Rotation(radians(9)*c*(-1),4,'Z'); o=lien(bpy.data.objects.new('point',pt)); o.matrix_world=M; out.append(o)
            for z_ in (1,-1): o=lien(bpy.data.objects.new('trou',tr)); o.matrix_world=M@Matrix.Translation((0,z_*1.12,-.005)); out.append(o)
    return out
PO_YB=SA.YB
def bracelet4(w,brac,k):
    dr=PO_YB*(k-1); r=vide('bracelet'); p=w['p']
    if brac!='pellicule':
        for m in [m for m in bpy.data.materials if m.name.startswith('cuir')]: geo.MAT.pop(m.name,None); bpy.data.materials.remove(m)      # chaque cuir repart de zéro
        cuirs.matiere(brac[5:])
        for s in (1,-1):
            for o in brin(SA.Pos(SA.cuir(p,s,dr,58)),s,56,k): o.parent=r
        return r
    at=attache(); me=at.data; R0,R1=19.46,19.46*k      # l'attache épouse le flanc de la boîte de cette taille
    for v in me.vertices: x=min(abs(v.co.x),12); f=max(0,min(1,(PO_YB-.5-v.co.y)/3.2)); v.co.y+=f*((sqrt(R1*R1-x*x)-R1)-(sqrt(R0*R0-x*x)-R0))
    at.parent=r; at.location=(0,dr,-.35); e2=lien(bpy.data.objects.new('attache2',me),r); e2.rotation_euler.z=pi; e2.location=(0,-dr,-.35); m=maillon(); mm=m.data; bpy.data.objects.remove(m)
    for s in (1,-1):
        A=SA.acier(p,s,dr,9)
        for i in range(len(A)-1):
            a,b=A[i],A[i+1]; c=(a+b).mean(0)/2; t=(b-a).mean(0); t/=np.linalg.norm(t); wd=1-.2*min(1,(i+.5)/10); X=np.array([16.,*((a+b)[1]-(a+b)[0])/2]); X/=np.linalg.norm(X); Y=np.array([0,*t]); Y-=X*(X@Y); Y/=np.linalg.norm(Y); Z=np.cross(X,Y); C=np.array([0,*c])+Z*1.0
            S=np.diag([s,s,1.]); X,Y,Z,C=S@X,S@Y,S@Z,S@C; o=lien(bpy.data.objects.new('maillon',mm),r); o.matrix_local=Matrix(((X[0]*wd,Y[0],Z[0],C[0]),(X[1]*wd,Y[1],Z[1],C[1]),(X[2]*wd,Y[2],Z[2],C[2]),(0,0,0,1)))
    return r
def tete4(nom,boite,taille):
    """à plat, tout suit la taille ; les hauteurs et la couronne ne bougent pas, comme sur les plans"""
    o=montre(nom,boite,None,h=10,m=9,s=33); k=taille/39; T_=vide('tete')
    for x in list(o.values()):
        if x.parent is None: x.parent=T_
    o['couronne'].scale=(1/k,1/k,1); T_.scale=(k,k,1); return T_
def peau4(w):
    p=w['p']; xs=np.linspace(-60,62,62); t=np.linspace(0,2*pi,220,endpoint=False); lim=np.clip(xs,-44,46); S=[PO.surface(p,float(l),t) for l in lim]; n=len(t); v=[]
    for x,q in zip(xs,S): q=q.copy(); q[:,0]=x; v+=[tuple(map(float,a)) for a in q]
    f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(xs)-1) for j in range(n)]; m,nt,b=matieres.base('peau',.3,0,.5); b.inputs['Base Color'].default_value=(*w['peau'],1); o=maille('poignet',v,f,'peau',None,180); o.is_shadow_catcher=True; return o
def manche4(w):
    x0,d,c=w['manche']; m,nt,b=matieres.base('tissu',.7,0,.8); b.inputs['Base Color'].default_value=(*c,1); xs=np.linspace(x0,-80,10); t=np.linspace(0,2*pi,200,endpoint=False); n=len(t); v=[]
    for x in xs: q=PO.surface(w['p'],float(max(x,-44)),t,d=d); q[:,0]=x; q[:,2]+=min(1.2,(x0-x)*.05); v+=[tuple(map(float,a)) for a in q]
    f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(xs)-1) for j in range(n)]; o=maille('tissu',v,f,'tissu',None,180); o.visible_camera=False; return o
def cliche4(p,nom,boite,brac,taille,spp,ech,sortie,T_=None,avant=None):
    w=V[p]; t0=time.time(); T_=T_ or tete4(nom,boite,taille); br=bracelet4(w,brac,taille/39); D=[peau4(w)]+([manche4(w)] if w['manche'] else []); g=vide('g')
    for x in (T_,br,*D): x.parent=g
    g.matrix_world=w['pose']
    if p=='chemise': ch=maille('chemise',[(-400,-400,-95),(400,-400,-95),(400,400,-95),(-400,400,-95)],[(0,1,2,3)],'chemise',None,None); m,nt,b=matieres.base('chemise',.62,0,.9); b.inputs['Base Color'].default_value=(.66,.63,.58,1); ch.visible_camera=False; D.append(ch)
    for l in [o for o in bpy.data.objects if o.type=='LIGHT']: bpy.data.objects.remove(l)
    envc(*w['env']); so=W.sun(*w['soleil']); 
    if so: D.append(so)
    TON[0]=brac[5:] if brac!='pellicule' else (boite); caler(p)
    if avant: avant(p)
    oc,W_,H_=appareil(w,ech,spp); bpy.context.scene.cycles.sample_clamp_direct=2.2; bpy.context.scene.cycles.sample_clamp_indirect=2.2; bpy.context.scene.camera.data.dof.aperture_fstop*=3.4/w['fstop']; prendre(sortie,W_,H_); print('RENDU',sortie,W_,H_,round(time.time()-t0,1),'s',flush=True)
    for o in arbre(br)+D+[oc]:
        try: bpy.data.objects.remove(o)
        except ReferenceError: pass
    T_.parent=None; bpy.data.objects.remove(g); return T_
if __name__=='__main__':
    A=ARG4
    if A[0]=='essai': cliche4(*A[1:5],int(A[5]),int(A[6]) if len(A)>6 else 24,float(A[7]) if len(A)>7 else .6,f'{ICI}essai/{"-".join(A[1:6])}')
    if A[0]=='tout':
        if A[1]=='costume2': A[1]='costume'; ORD=('seance','noir','instant')
        else: ORD=('instant','noir','seance')
        ECH={'chemise':.90,'costume':.82,'soie':1.0}[A[1]]; SP=14
        for t in [int(x) for x in A[2:]]:
            for n in ORD:
                for b in ('acier','noir'):
                    f=lambda br:f'{ICI}out/{A[1]}-{n}-{b}-{br}-{t}'
                    L=[br for br in ('pellicule','cuir-noir','cuir-marron','cuir-blanc') if not os.path.exists(f(br)+'.npy')]
                    if not L: continue
                    geo.reset(); T_=tete4(n,b,t)
                    for br in L: T_=cliche4(A[1],n,b,br,t,SP,ECH,f(br),T_)
