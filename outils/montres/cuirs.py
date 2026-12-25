"""Le bracelet en cuir : veau pleine fleur bombé, couture sellier, tranche peinte. Un point de couture par perforation du film."""
from geo import *; import matieres, scene
TONS={'noir':((.0125,.0115,.0110),(.075,.071,.067),(.006,.0055,.005)),
      'marron':((.150,.052,.0165),(.55,.38,.23),(.026,.0105,.0050)),
      'blanc':((.80,.765,.70),(.86,.83,.77),(.46,.43,.385))}     # cuir, fil, tranche
def matiere(ton):
    c,f,t=TONS[ton]; m=mat('cuir'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new
    o=N('ShaderNodeOutputMaterial'); b=N('ShaderNodeBsdfPrincipled'); L(b.outputs[0],o.inputs[0])
    uv=N('ShaderNodeUVMap'); uv.uv_map='mm'
    def bruit(ech,det,typ='NOISE',dist=0.):
        n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=ech; n.inputs['Detail'].default_value=det; n.inputs['Distortion'].default_value=dist; L(uv.outputs[0],n.inputs['Vector']); return n
    # le grain : des cellules irrégulières, séparées par des sillons
    warp=bruit(.9,3); mix=N('ShaderNodeVectorMath'); mix.operation='MULTIPLY_ADD'; mix.inputs[1].default_value=(.55,.55,0); L(warp.outputs['Color'],mix.inputs[0]); L(uv.outputs[0],mix.inputs[2])
    def cellule(ech):
        v=N('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=ech; v.inputs['Randomness'].default_value=1; L(mix.outputs[0],v.inputs['Vector']); r=N('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Max'].default_value=.30; L(v.outputs[0],r.inputs[0]); return r
    g1,g2=cellule(2.05),cellule(5.2); fin=bruit(14,4); onde=bruit(.16,3)
    def bosse(h,d,amont=None,s=1.):
        p=N('ShaderNodeBump'); p.inputs['Strength'].default_value=s; p.inputs['Distance'].default_value=d; L(h,p.inputs['Height']); 
        if amont: L(amont.outputs[0],p.inputs['Normal'])
        return p
    n=bosse(onde.outputs[0],.55); n=bosse(g1.outputs[0],.075 if ton!='blanc' else .034,n); n=bosse(g2.outputs[0],.026 if ton!='blanc' else .012,n); n=bosse(fin.outputs[0],.012,n); L(n.outputs[0],b.inputs['Normal'])
    # patine : plus sombre dans les creux et vers les bords, un peu plus claire au milieu
    se=N('ShaderNodeSeparateXYZ'); L(uv.outputs[0],se.inputs[0]); ab=N('ShaderNodeMath'); ab.operation='ABSOLUTE'; L(se.outputs[0],ab.inputs[0]); mr=N('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=4; mr.inputs['From Max'].default_value=10.2; L(ab.outputs[0],mr.inputs[0])
    base=N('ShaderNodeMix'); base.data_type='RGBA'; base.inputs['A'].default_value=(*[x*(1.12 if ton!='blanc' else 1.) for x in c],1); base.inputs['B'].default_value=(*[x*(.52 if ton=='marron' else .80) for x in c],1); L(mr.outputs[0],base.inputs['Factor'])
    creux=N('ShaderNodeMix'); creux.data_type='RGBA'; creux.blend_type='MULTIPLY'; creux.inputs['Factor'].default_value=.38 if ton!='blanc' else .05; L(base.outputs['Result'],creux.inputs['A']); L(g1.outputs[0],creux.inputs['B'])
    tac=N('ShaderNodeMix'); tac.data_type='RGBA'; tac.blend_type='OVERLAY'; tac.inputs['Factor'].default_value=.45 if ton=='marron' else .12; L(creux.outputs['Result'],tac.inputs['A']); L(onde.outputs[0],tac.inputs['B']); L(tac.outputs['Result'],b.inputs['Base Color'])
    ro=N('ShaderNodeMapRange'); ro.inputs['To Min'].default_value=.60; ro.inputs['To Max'].default_value=.33 if ton!='blanc' else .42; L(g1.outputs[0],ro.inputs[0]); L(ro.outputs[0],b.inputs['Roughness'])
    b.inputs['Specular IOR Level'].default_value=.45; b.inputs['Coat Weight'].default_value=.22; b.inputs['Coat Roughness'].default_value=.30; b.inputs['Sheen Weight'].default_value=.05
    def uni(nom,c,r): m,nt,b=matieres.base(nom,.5,0,r); b.inputs['Base Color'].default_value=(*c,1); return b
    # les passants : le même cuir, plus fin, le grain pris sur la pièce elle-même
    q=uni('cuir_passant',[x*(.86 if ton!='blanc' else .96) for x in c],.52); q.inputs['Coat Weight'].default_value=.12; n2=mat('cuir_passant').node_tree; tc=n2.nodes.new('ShaderNodeTexCoord'); vo=n2.nodes.new('ShaderNodeTexVoronoi'); vo.feature='DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value=2.6; n2.links.new(tc.outputs['Object'],vo.inputs['Vector']); mr2=n2.nodes.new('ShaderNodeMapRange'); mr2.inputs['From Max'].default_value=.3; n2.links.new(vo.outputs[0],mr2.inputs[0]); bu=n2.nodes.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=.05 if ton!='blanc' else .025; n2.links.new(mr2.outputs[0],bu.inputs['Height']); n2.links.new(bu.outputs[0],q.inputs['Normal'])
    uni('cuir_tranche',t,.38).inputs['Coat Weight'].default_value=.3; uni('cuir_fil',f,.62); uni('cuir_trou',[x*.25 for x in t],.8)
    doublure(ton)
DOUBLURES={'marron':(.285,.158,.082),'noir':(.088,.064,.050),'blanc':(.560,.440,.320)}      # l'intérieur : un veau naturel, plus clair que le dessus
def doublure(ton):
    """l'intérieur du bracelet : pores, grain fin, plis en travers, teinte qui varie comme une vraie peau"""
    c=np.array(DOUBLURES[ton]); m=mat('cuir_doublure'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new
    o=N('ShaderNodeOutputMaterial'); b=N('ShaderNodeBsdfPrincipled'); L(b.outputs[0],o.inputs[0]); uv=N('ShaderNodeUVMap'); uv.uv_map='mm'
    def etire(x,y): p=N('ShaderNodeMapping'); p.inputs['Scale'].default_value=(x,y,1); L(uv.outputs[0],p.inputs[0]); return p
    def bruit(src,ech,det,rug=.55,dist=0.): n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=ech; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=rug; n.inputs['Distortion'].default_value=dist; L(src.outputs[0],n.inputs['Vector']); return n
    def borne(h,a,z,x=0.,y=1.): r=N('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Min'].default_value=a; r.inputs['From Max'].default_value=z; r.inputs['To Min'].default_value=x; r.inputs['To Max'].default_value=y; L(h,r.inputs[0]); return r
    e=etire(1,1); nuage=bruit(e,.11,5,.6,.8); tache=bruit(e,.55,4,.6); fin=bruit(e,9,5,.7); plis=bruit(etire(.42,1.0),.42,3,.5,.5)
    v=N('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=1.75; L(e.outputs[0],v.inputs['Vector']); grain=borne(v.outputs[0],0,.22)
    p=N('ShaderNodeTexVoronoi'); p.inputs['Scale'].default_value=1.25; L(e.outputs[0],p.inputs['Vector']); pores=borne(p.outputs['Distance'],.05,.17)
    pli=borne(plis.outputs[0],.36,.50)
    def bosse(h,d,am=None): q=N('ShaderNodeBump'); q.inputs['Distance'].default_value=d; L(h,q.inputs['Height']); (L(am.outputs[0],q.inputs['Normal']) if am else None); return q
    n=bosse(plis.outputs[0],.34); n=bosse(pli.outputs[0],.012,n); n=bosse(grain.outputs[0],.060,n); n=bosse(pores.outputs[0],.060,n); n=bosse(fin.outputs[0],.030,n); L(n.outputs[0],b.inputs['Normal'])
    def mel(t,a,z,f): q=N('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type=t; [ (setattr(q.inputs[k],'default_value',(*w,1)) if isinstance(w,(tuple,list,np.ndarray)) else L(w,q.inputs[k])) for k,w in (('A',a),('B',z))]; (L(f,q.inputs['Factor']) if hasattr(f,'node') else setattr(q.inputs['Factor'],'default_value',f)); return q.outputs['Result']
    w_=.45 if ton=='blanc' else 1.; k=mel('MIX',c*(1-w_*np.array([.40,.46,.52])),c*(1+w_*np.array([.30,.26,.20])),borne(nuage.outputs[0],.30,.70).outputs[0]); k=mel('OVERLAY',k,tache.outputs[0],.30); k=mel('MULTIPLY',k,pli.outputs[0],.05); k=mel('MULTIPLY',k,grain.outputs[0],.26*w_); k=mel('MULTIPLY',k,pores.outputs[0],.22*w_)
    # le bord, plus sombre et lustré par la tranche
    s_=N('ShaderNodeSeparateXYZ'); L(uv.outputs[0],s_.inputs[0]); ab=N('ShaderNodeMath'); ab.operation='ABSOLUTE'; L(s_.outputs[0],ab.inputs[0]); k=mel('MIX',k,c*.42,borne(ab.outputs[0],6.2,10.4,0,.75).outputs[0]); L(k,b.inputs['Base Color'])
    ro=borne(nuage.outputs[0],.3,.7,.46,.68); L(ro.outputs[0],b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.42; b.inputs['Coat Weight'].default_value=.06; b.inputs['Coat Roughness'].default_value=.35
def largeur(d,lg): return 20.-(4.0*min(1,max(0,d)/62))
def epaisseur(d): e=lambda a,b,t:a+(b-a)*(3*t*t-2*t**3); return e(2.7,3.75,min(1,max(0,d)/9)) if d<9 else e(3.75,2.35,min(1,(d-9)/44))
def brin(p,LL,s,lg,dr=0,pointe=False,pas=.45,leve=None,fil=True,pos=None):
    """un brin, du boîtier vers la boucle. (p, LL) : dessous du bracelet, vu de côté"""
    D=[-4.4+4.4*k/9 for k in range(9)]+list(np.arange(0,lg,pas))+[lg]; nx=40; nb=8; V,F,MI,UV=[],[],[],[]
    ptf=pos or (lambda d: scene.au(p,LL,d))
    def bord(d):
        w=largeur(d,lg)/2
        if pointe and d>lg-9: w*=sqrt(max(0.0008,1-((d-lg+9)/9)**2.4))
        return w
    for d in D:
        w=bord(max(0,d)); e=epaisseur(max(0,d)); eb=1.72 if d<40 else 1.6
        for k in range(nx+1):
            u=-1+2*k/nx; u=np.sign(u)*(1-(1-abs(u))**1.35) ; x=u*w; a=abs(u); dome=eb+(e-eb)*(1-a**2.3)
            r=w-abs(x); arr=.42; h=dome-(arr-sqrt(max(0,arr*arr-(arr-min(r,arr))**2)))
            h-=.30*np.exp(-((r-2.05)/.42)**2)*(1 if d>1 else 0)        # sillon de la couture
            V.append((x,d,h)); UV.append((x,d))
        for k in range(nb+1): x=w-2*w*k/nb; V.append((x,d,0.)); UV.append((x,d+300))
    n=nx+nb+2
    for i in range(len(D)-1):
        for k in range(n):
            j=(k+1)%n; F.append((i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k)); MI.append(1 if k in (nx,n-1) or k in (0,nx-1) else (2 if k>nx else 0))
    F.append(tuple((len(D)-1)*n+k for k in range(n))); MI.append(1); F.append(tuple(reversed(range(n)))); MI.append(1)
    def place(x,d,h):
        if d<0:
            y0=sqrt((19.46+dr)**2-min(x*x,300))-.5; Y=YB-.3+dr; yy=y0+(Y-y0)*(1+d/4.4); return (x*s,yy*s,-2.62+h-.034*max(0,yy-dr-16.6)**2+0)
        a,t=ptf(d); nr=Vector((-t.y,t.x)); up=h+(leve(d) if leve else 0); return (x*s,(a.x+nr.x*up)*s,a.y+nr.y*up)
    me=bpy.data.meshes.new('cuir'); me.from_pydata([place(*v) for v in V],[],F); 
    for m in ('cuir','cuir_tranche','cuir_doublure'): me.materials.append(mat(m))
    me.polygons.foreach_set('material_index',MI); l=me.uv_layers.new(name='mm'); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); l.data.foreach_set('uv',np.array(UV,np.float32)[vi].ravel())
    for q in me.polygons: q.use_smooth=True
    me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=radians(48))
    out=[lien(bpy.data.objects.new('cuir',me))]
    if fil:
        # un point : une petite capsule un peu couchée, qui sort d'un trou et rentre dans l'autre
        v,f=[],[]; ns,nr_=12,8
        for i in range(ns+1):
            t=-1+2*i/ns; r=.33*(1-abs(t)**5)**.5+.02; z=.17*(1-t*t)-.02
            for k in range(nr_): a=2*pi*k/nr_; v.append((r*cos(a),t*1.02,z+r*.8*sin(a)))
        for i in range(ns):
            for k in range(nr_): j=(k+1)%nr_; f.append((i*nr_+k,i*nr_+j,(i+1)*nr_+j,(i+1)*nr_+k))
        q_=maille('point',v,f,'cuir_fil',None,180); pt=q_.data; bpy.data.objects.remove(q_)
        q_=tour('trou',[(0,0),(.24,0)],'cuir_trou',seg=12); tr=q_.data; bpy.data.objects.remove(q_)
        k=0
        while 1.2+PASP*(k+.5)<lg-(11 if pointe else 3):
            d=1.2+PASP*(k+.5); k+=1; a,t=ptf(d); nr=Vector((-t.y,t.x)); w=bord(d)
            for c in (1,-1):
                x=c*(w-2.05); u=abs(x)/w; e=epaisseur(d); h=1.72+(e-1.72)*(1-u**2.3)-.24+(leve(d) if leve else 0); q=(a.x+nr.x*h,a.y+nr.y*h)
                M=Matrix(((s,0,0,x*s),(0,s*t.x,s*nr.x,s*q[0]),(0,t.y,nr.y,q[1]),(0,0,0,1)))@Matrix.Rotation(radians(9)*c*(-1),4,'Z')
                o=lien(bpy.data.objects.new('point',pt)); o.matrix_world=M; out.append(o)
                q0=(a.x-nr.x*.02,a.y-nr.y*.02); M2=Matrix(((s,0,0,x*s),(0,s*t.x,s*nr.x,s*q0[0]),(0,t.y,nr.y,q0[1]),(0,0,0,1)))@Matrix.Rotation(pi,4,'Y')@Matrix.Rotation(radians(9)*c,4,'Z')
                if not leve or leve(d)<.01: o=lien(bpy.data.objects.new('point',pt)); o.matrix_world=M2; out.append(o)
                for z in (1,-1): o=lien(bpy.data.objects.new('trou',tr)); o.matrix_world=M@Matrix.Translation((0,z*1.12,-.005)); out.append(o)
    return out
def boucle(p,LL,d,parent,s=1,pos=None):
    """boucle ardillon : arceau rond, ardillon, axe"""
    a,t=(pos or (lambda d: scene.au(p,LL,d)))(d); n=Vector((-t.y,t.x)); o=[]
    P=[(8.6*cos(a_)*(1 if abs(cos(a_))<.72 else 1),0) for a_ in (0,)]
    c=rr(20.6,13.6,4.6,0,3.0,q=12).difference(rr(16.5,9.6,2.8,0,3.0,q=12)); o.append(plaque('boucle',c,.55,2.45,'boite_poli',None,.62,'boite_poli',5))
    o.append(plaque('ardillon',Polygon([(-.75,-2),(-.62,9.2),(.62,9.2),(.75,-2)]).buffer(.18,quad_segs=5),2.5,3.35,'boite_poli',None,.36,'boite_poli',4))
    x=tour('axe',[(.0,-10.4),(.8,-10.4),(.8,10.4),(0,10.4)],'boite_poli',seg=24,axe='x'); x.location=(0,-2.0,1.3); o.append(x)
    j=joindre('boucle',o,parent=parent); j.matrix_world=Matrix(((s,0,0,0),(0,s*t.x,s*n.x,s*a.x),(0,t.y,n.y,a.y),(0,0,0,1))); return j
def passant(p,LL,d,parent,h,s=1,larg=4.6,pos=None):
    """anneau de cuir qui tient la pointe"""
    a,t=(pos or (lambda d: scene.au(p,LL,d)))(d); n=Vector((-t.y,t.x)); w=largeur(d,99)/2+.35; ou=rr(2*w+2.0,h+2.0,1.4,0,h/2,q=8); inn=rr(2*w+.1,h+.1,.7,0,h/2,q=8)
    q=plaque('passant',ou.difference(inn),-larg/2,larg/2,'cuir_passant',None,.35,'cuir_passant',3); q.parent=parent
    q.matrix_world=Matrix(((s,0,0,0),(0,0,s*t.x,s*a.x),(0,0,t.y,a.y),(0,0,0,1)))@Matrix(((1,0,0,0),(0,1,0,0),(0,0,1,0),(0,0,0,1))) if False else Matrix(((s,0,0,0),(0,s*n.x,s*t.x,s*a.x),(0,n.y,t.y,a.y),(0,0,0,1))); return q
def cuir(ton,mode='porte',L=(66,96),dr=0,chemins=None,ferme=True):
    """le bracelet entier. chemins : (midi, six heures) ; sinon le chemin commun des photos de studio"""
    matiere(ton); r=vide('bracelet')
    if chemins:
        for s,(p,LL) in zip((1,-1),chemins):
            for o in brin(p,LL,s,min(LL[-1]-1,70),dr): o.parent=r
        return r
    p,LL=scene.chemin(mode); fin=LL[-1]
    def pos(d):
        if d<=fin: return scene.au(p,LL,max(d,0))
        if mode!='porte': q,t=scene.au(p,LL,fin); return Vector((q.x+t.x*(d-fin),q.y+t.y*(d-fin))),t
        q,t=scene.au(p,LL,2*fin-d); return Vector((-q.x,q.y)),Vector((t.x,-t.y))
    if mode=='porte':
        for o in brin(p,LL,1,L[0]-4,dr,pos=pos): o.parent=r
        for o in brin(p,LL,-1,L[1],dr,pointe=True,pos=pos,leve=lambda d: 2.7*(lambda t:3*t*t-2*t**3)(min(1,max(0,(d-(2*fin-L[0]-10))/12)))): o.parent=r
        boucle(p,LL,L[0]-2,r,1,pos); passant(p,LL,L[0]-13,r,5.0,1,pos=pos); passant(p,LL,L[0]-24,r,5.4,1,pos=pos)
    else:
        for o in brin(p,LL,1,L[0],dr,pos=pos): o.parent=r
        for o in brin(p,LL,-1,L[1],dr,pointe=True,pos=pos): o.parent=r
        boucle(p,LL,L[0]+1.5,r,1,pos); passant(p,LL,L[0]-9,r,3.2,1,pos=pos); passant(p,LL,L[0]-17,r,3.4,1,pos=pos)
    return r
