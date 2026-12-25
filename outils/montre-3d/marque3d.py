"""la marque sur les pieces : couronne, boucle, fond, ecrin, bobine. python3 marque3d.py nom [echelle spp]"""
import sys,os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); 
from pieces import *; from film import STUDIO; import signe as SG
OUT=os.path.dirname(os.path.abspath(__file__))+'/out/m/'; os.makedirs(OUT,exist_ok=True); K=1.0; S=None
def P(n,w,h,spp=28,**kw):
    if K==1 and os.path.exists(OUT+n+'.png'): return
    render(OUT+n+'.png',int(w*K),int(h*K),S or spp,**kw)
def rot(a): return [(az+a,)+tuple(r) for az,*r in STUDIO]
NUIT=[(100,40,30,40,20,2.2),(-20,55,60,10,12,2.2),(200,20,14,50,14,1.8),(-60,8,50,5,6,1.2)]
def signe(t,mat,parent,loc=(0,0,0),rotz=0,relief=.01,f=2.6,h=10.5,bevel=.0):
    """le signe en relief, en volume plein ; t = demi-hauteur, loc = milieu de l'epaisseur"""
    from mathutils.geometry import tessellate_polygon
    e=link(bpy.data.objects.new('signe',None),parent); e.location=loc; e.rotation_euler.z=radians(rotz)
    for pts in SG.contours(f,h):
        P2=[Vector((x*t/50,-y*t/50,0)) for x,y in pts]; n=len(P2); v=[(p.x,p.y,relief/2) for p in P2]+[(p.x,p.y,-relief/2) for p in P2]
        fa=[tuple(a) for a in tessellate_polygon([P2])]+[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)]
        o=mesh_obj('signe',v,fa,mat,e,None)
    return e
def couronne():
    reset(); w=build(dial='white',strap='black',strap_mode='worn'); e=link(bpy.data.objects.new('axe',None),w); e.location=(2.226,0,.305); e.rotation_euler=(radians(90),0,radians(90))
    pol=bsdf('sg',.9,1,.05); sab=add_bump(bsdf('sable',.42,1,.42),900,.25,.002)
    lathe('pastille',[(0,.004),(.196,-.004),(.205,-.012),(.207,-.03)],sab,e,seg=160); signe(.128,pol,e,(-.018,0,.004),0,.014,f=5.2,h=15,bevel=.0012)
    env(NUIT+[(18,8,16,24,14,1.5)],base=.06); ground(bsdf('g',.004,0,.25),-3.2)
    camera((9.2,-3.1,1.55),(2.1,.0,.29),lens=300,fstop=2.6,focus=(2.23,0,.3)); P('couronne',1600,1600)
def boucle():
    reset(); st=bsdf('st',.82,1,.07); cu=leather('strap',.012,.46); fil=bsdf('fil',.035,0,.7); noir=bsdf('inc',.012,0,.7,Specular_IOR_Level=.1); r=link(bpy.data.objects.new('b',None))
    def rr(w,h,q,n=12):
        o=[]
        for cx,cy,a0 in ((w-q,h-q,0),(-w+q,h-q,90),(-w+q,-h+q,180),(w-q,-h+q,270)): o+=[(cx+q*cos(radians(a0+90*i/n)),cy+q*sin(radians(a0+90*i/n))) for i in range(n+1)]
        return o
    plate('cadre',[[(x,y-.10) for x,y in rr(1.26,1.08,.36)],[(x,y+.26) for x,y in rr(.97,.44,.10)]],.10,.17,st,r,.045)
    signe(.235,noir,r,(-.0,-.70,.2725),0,.008,f=3.4,h=12)
    plate('ardillon',[[(-.07,1.0),(.07,1.0),(.055,-.24),(.03,-.31),(-.03,-.31),(-.055,-.24)]],.20,.075,st,r,.02)
    lathe('axe',[(0,-1.0),(.06,-1.0),(.06,1.0),(0,1.0)],st,r,seg=40,axis='x').location=(0,.86,.15)
    def cuir(y0,y1,z,w0,w1,pt=False):
        v,f=[],[]; n=60;m=24
        for i in range(n+1):
            t=i/n; y=y0+(y1-y0)*t; w=w0+(w1-w0)*t
            if pt and t>.90: w*=sqrt(max(0,1-((t-.9)/.1)**2.4))
            for j in range(m+1): u=-1+2*j/m; v.append((u*w,y,z+.075*(1-abs(u)**5)))
            for j in range(m+1): u=1-2*j/m; v.append((u*w,y,z-.03))
        N=2*(m+1)
        for i in range(n):
            for j in range(N): f.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
        f.append(tuple(range(N))[::-1]); f.append(tuple(n*N+j for j in range(N))); mesh_obj('strap',v,f,cu,r,50)
        vs,fs=[],[]; y=y0+.12
        while y<y1-(.5 if pt else .05):
            for sx in(-1,1):
                w=w0+(w1-w0)*(y-y0)/(y1-y0)-.10; b=len(vs)
                for a,bx in((-.055,-.012),(.055,-.012),(.055,.012),(-.055,.012)): vs.append((sx*w+bx,y+a,z+.079))
                fs.append((b,b+1,b+2,b+3))
            y+=.16
        mesh_obj('stitches',vs,fs,fil,r,None)
    cuir(.80,6,.02,.93,1.0); cuir(-5.2,.62,-.06,.90,.92)
    ground(add_bump(bsdf('sol',.30,0,.7),1.1,.18,.04),-.16); env([(150,40,16,46,16,2.0),(-30,40,10,46,10,1.8),(205,18,10,46,10,1.0)],base=.07); sun((.62,-.45,-.62),1.7,1.1)
    camera((-1.9,-5.6,6.6),(.02,-.05,.1),lens=104,roll=-8,fstop=1.8,focus=(0,-.6,.27)); P('boucle',1700,1360)
def pellicule_tex(n=26,q=16):
    """bande de 35 mm : perforations percees, une image de la montre par photogramme"""
    import numpy as np, glob; from PIL import Image, ImageDraw
    p=os.path.dirname(os.path.abspath(__file__))+'/out/m/pellicule.png'
    if os.path.exists(p): return p
    W,H=int(19*q*n),35*q; c=Image.new('L',(W,H),26); a=Image.new('L',(W,H),255); d=ImageDraw.Draw(a); dc=ImageDraw.Draw(c)
    F=sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../../public/images/film/l-*.webp'))
    for i in range(n):
        x=int(19*q*i); im=Image.open(F[int(i*(len(F)-1)/(n-1))]).convert('RGBA'); bg=Image.new('RGBA',im.size,(196,197,198,255)); bg.alpha_composite(im); im=bg.convert('L'); w,h=im.size; k=int(h*22/16); im=im.crop(((w-k)//2,0,(w+k)//2,h)).resize((22*q,16*q)).rotate(90,expand=True)
        c.paste(im,(x+int(1.5*q),int(6.5*q)))
        for j in range(4):
            for y in (2.0,35-2.0-2.8): d.rounded_rectangle((x+(4.75*j+1.4)*q,y*q,x+(4.75*j+1.4+1.98)*q,(y+2.8)*q),radius=.5*q,fill=0)
    Image.merge('RGBA',(c,c,c,a)).save(p); return p
def ruban(chemin,mat,parent,L0=0.,z0=.12,larg=3.5,tours=26*1.9):
    """film debout sur la tranche, le long d'un chemin plan"""
    v,f,uv=[],[],[]; l=L0
    for i,(x,y) in enumerate(chemin):
        if i: l+=hypot(x-chemin[i-1][0],y-chemin[i-1][1])
        v+=[(x,y,z0),(x,y,z0+larg)]; uv+=[(l/tours,0),(l/tours,1)]
    for i in range(len(chemin)-1): f.append((2*i,2*i+2,2*i+3,2*i+1))
    me=bpy.data.meshes.new('ruban'); me.from_pydata(v,[],f); ul=me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth=True
        for li in p.loop_indices: ul.data[li].uv=uv[me.loops[li].vertex_index]
    me.materials.append(mat); return link(bpy.data.objects.new('ruban',me),parent)
def film_mat():
    m=bpy.data.materials.new('film'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(pellicule_tex()); t.extension='REPEAT'
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.16; b.inputs['Specular IOR Level'].default_value=.6; return m
def bobine_obj(R=6.2,pack=4.6,H=3.74):
    g=link(bpy.data.objects.new('bobine',None)); al=bsdf('alu',.55,1,.24); al2=bsdf('alu2',.7,1,.12); n=5
    loops=[circ(0,0,R,220),circ(0,0,.42,48)]+[[(3.35*cos(2*pi*k/n+.3)+x,3.35*sin(2*pi*k/n+.3)+y) for x,y in circ(0,0,1.42,72)] for k in range(n)]
    for z in (0,H): plate('flasque',loops,z,.10,al,g,.022)
    for z in (0,H): lathe('jonc',[(R-.04,z+.0),(R+.05,z+.02),(R+.05,z+.08),(R-.04,z+.10)],al2,g,seg=240)
    lathe('moyeu',[(.42,0),(.42,H+.1)],al2,g,seg=60); lathe('moyeu',[(1.2,.1),(1.2,H)],bsdf('noy',.03,0,.4),g)
    lathe('galette',[(1.2,.20),(pack,.20)],add_bump(bsdf('tr',.05,0,.35),40,.2,.02),g); lathe('galette',[(1.2,H-.12),(pack,H-.12)],bsdf('tr2',.045,0,.32),g); lathe('galette',[(pack,.20),(pack,H-.12)],bsdf('ft',.03,0,.12),g,seg=300)
    return g
def bobine(portrait=False):
    reset(); g=bobine_obj(); fm=film_mat(); H=3.74
    # le film quitte la galette par la tangente, traverse la table et s'enroule
    c=[(4.62*cos(radians(a)),4.62*sin(radians(a))) for a in range(60,-92,-3)]; x,y=c[-1]
    B=[(x,y),(-3.4,-4.75),(-7.0,-5.4),(-10.6,-4.6),(-12.4,-1.8),(-10.6,.6),(-8.6,-.8),(-9.4,-2.9),(-12.2,-3.8),(-17,-3.2),(-24,-1.0)]
    c+=[(p[0],p[1]) for p in catmull([(a,b,0) for a,b in B],26)][1:] if False else catmull([(a,b) for a,b in B],26)[1:]
    ruban(c,fm,g)
    w=build(dial='white',strap='black',hands=(10,8,36),strap_mode='flat'); w.location=(.5,.35,H+.29); w.rotation_euler.z=radians(24)
    for o in w.children:
        if o.name.startswith(('strap','stitches')):
            for v in o.data.vertices:
                e=max(0,abs(v.co.y)-5.4); v.co.z-=.0+ (e**1.75)*.42
    ground(add_bump(bsdf('table',.022,0,.42),1.2,.2,.03),-.02); env([(150,38,18,46,16,2.6),(-25,30,8,50,10,2.4),(80,16,50,8,8,.7),(215,20,10,46,10,1.4)],base=.03); sun((.55,-.35,-.62),1.7,1.4)
    if portrait: camera((-9.5,-22,17),(-1.6,-1.0,2.2),lens=62,fstop=1.6,focus=(.3,-.6,4.4)); P('bobine-p',1200,1500)
    else: camera((-8.2,-28,16.2),(-3.0,-.1,2.55),lens=57,fstop=1.6,focus=(.3,-.6,4.4)); P('bobine',2200,920)
def film_scene(w,h,k,spp):
    s=bpy.context.scene; c=s.cycles; s.render.engine='CYCLES'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.glossy_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.use_persistent_data=True; s.view_settings.view_transform='AgX'; s.render.resolution_x=int(w*k); s.render.resolution_y=int(h*k); s.render.resolution_percentage=100; s.render.film_transparent=False
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'; s.render.image_settings.color_depth='16'; s.render.image_settings.compression=20
def clip_bobine(frames=range(0,72)):
    """la bobine tourne, le film defile ; 72 images qui bouclent : un cinquieme de tour, trois photogrammes"""
    reset(); g=bobine_obj(); fm=film_mat(); H=3.74
    c=[(4.62*cos(radians(a)),4.62*sin(radians(a))) for a in range(60,-92,-3)]; x,y=c[-1]
    c+=catmull([(x,y),(-3.4,-4.75),(-8,-5.5),(-14,-6.2),(-24,-7.4)],40)[1:]
    ruban(c,fm,None)
    nt=fm.node_tree; t=[n for n in nt.nodes if n.type=='TEX_IMAGE'][0]; uv=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); nt.links.new(uv.outputs['UV'],mp.inputs[0]); nt.links.new(mp.outputs[0],t.inputs[0])
    # pour boucler, la bande ne porte qu'une image repetee
    from PIL import Image; q=16; p=os.path.dirname(os.path.abspath(__file__))+'/out/m/pellicule1.png'
    if not os.path.exists(p): im=Image.open(pellicule_tex()); im.crop((19*q*13,0,19*q*14,35*q)).save(p)
    t.image=bpy.data.images.load(p); mp.inputs['Scale'].default_value=(26,1,1)
    ground(add_bump(bsdf('table',.02,0,.36),1.2,.2,.03),-.02); env([(150,38,18,46,16,2.6),(-25,30,8,50,10,2.4),(80,16,50,8,8,.7),(215,20,10,46,10,1.4)],base=.025); sun((.55,-.35,-.62),1.5,1.4)
    camera((-9.5,-20,7.4),(-3.1,-2.2,2.1),lens=62,fstop=1.1,focus=(-1.2,-4.9,2.2)); film_scene(1280,536,K,S or 10); s=bpy.context.scene
    for i in frames:
        p=OUT+f'cb_{i:03d}.png'
        if os.path.exists(p) and K==1: continue
        g.rotation_euler.z=-radians(72*i/72); mp.inputs['Location'].default_value=(-3*i/72,0,0); s.render.filepath=p; import time; T=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',p,round(time.time()-T,1),flush=True)
def clip_cadran(frames=range(0,61)):
    """travelling lent au ras du cadran noir ; rejoue a l'envers, il boucle"""
    reset(); build(dial='silver',small_seconds=True,strap='grey',hands=(10,8,36),strap_mode='worn'); ground(bsdf('g',.004,0,.25),-3)
    env([(100,40,24,40,18,2.6),(-20,40,30,14,12,2.2),(200,20,14,50,14,1.6)],base=.02); w=bpy.context.scene.world.node_tree; tx=[n for n in w.nodes if n.type=='TEX_ENVIRONMENT'][0]
    tc=w.nodes.new('ShaderNodeTexCoord'); mp=w.nodes.new('ShaderNodeMapping'); w.links.new(tc.outputs['Generated'],mp.inputs[0]); w.links.new(mp.outputs[0],tx.inputs[0])
    film_scene(1280,536,K,S or 10); s=bpy.context.scene; import time
    for i in frames:
        p=OUT+f'cc_{i:03d}.png'
        if os.path.exists(p) and K==1: continue
        t=i/60; e=t*t*(3-2*t); 
        if s.camera: bpy.data.objects.remove(s.camera)
        x=-1.9+3.6*e; camera((x-1.6,-4.6,2.0),(x*.62,.15-.35*e,.42),lens=74,fstop=.8,focus=(x*.66,-.1-.35*e,.5)); mp.inputs['Rotation'].default_value=(0,0,radians(-34+68*e))
        s.render.filepath=p; T=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',p,round(time.time()-T,1),flush=True)
JOBS=dict(cb=clip_bobine,cc=clip_cadran,couronne=couronne,boucle=boucle,bobine=bobine,bobinep=lambda:bobine(True))
if __name__=='__main__':
    a=sys.argv[1:]
    if len(a)>1: K=float(a[1]); S=int(a[2])
    JOBS[a[0]]([int(x) for x in a[3].split(',')]) if len(a)>3 else JOBS[a[0]]()
