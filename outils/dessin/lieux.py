"""quatre lieux modélisés simplement, éclairés au soleil, puis passés au crayon. lieux.py nom..."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,LAB+'rendu'); sys.path.insert(0,LAB+'dessin')
from watch import *; import watch as W, numpy as np, random
from mathutils import noise as NZ
OUT=LAB+'dessin/out/lieux/'; os.makedirs(OUT,exist_ok=True); R=random.Random(7)
def clay(n,c,b=0,e=1.): 
    m=bsdf(n,c,0,.95,Specular_IOR_Level=.05); 
    return add_bump(m,e,b,.5) if b else m
def box(x,y,z,l,w,h,m,rz=0,toit=None,mt=None):
    v=[(-l/2,-w/2,0),(l/2,-w/2,0),(l/2,w/2,0),(-l/2,w/2,0)]; v+=[(a,b,h) for a,b,_ in v]; f=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]
    o=mesh_obj('b',v,f,m,None,None); o.location=(x,y,z); o.rotation_euler.z=rz
    if toit:
        d=.12; t=[(-l/2-d,-w/2-d,h),(l/2+d,-w/2-d,h),(l/2+d,w/2+d,h),(-l/2-d,w/2+d,h),(-l/2-d,0,h+toit),(l/2+d,0,h+toit)]
        q=mesh_obj('t',t,[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)],mt,None,None); q.location=(x,y,z); q.rotation_euler.z=rz
    return o
def fenetres(x,y,z,l,w,h,m,rz):
    for k in range(R.randint(1,3)):
        a=(-l/2+l*(k+.7)/3.2); o=mesh_obj('f',[(-.13,0,-.22),(.13,0,-.22),(.13,0,.22),(-.13,0,.22)],[(0,1,2,3)],m,None,None); c,s=cos(rz),sin(rz); lx,ly=a,-w/2-.01; o.location=(x+c*lx-s*ly,y+s*lx+c*ly,z+h*R.choice((.45,.7))); o.rotation_euler.z=rz
def terrain(fn,m,x0,x1,y0,y1,n=160):
    v=[(x0+(x1-x0)*i/n,y0+(y1-y0)*j/n,0) for j in range(n+1) for i in range(n+1)]; v=[(x,y,fn(x,y)) for x,y,_ in v]; f=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]
    return mesh_obj('sol',v,f,m,None,60)
fb=lambda x,y,z=0,o=5: NZ.fractal(Vector((x,y,z)),1.,2.1,o)
def arbre(x,y,z,r,m,cypres=False):
    n=30; v,f=[],[]; H=5.2*r if cypres else 1.6*r
    for j in range(n+1):
        t=j/n; q=(sin(pi*min(1,t*1.0))**.7*(1-t*.55) if cypres else sin(pi*t)); 
        for i in range(n):
            a=2*pi*i/n; k=r*q*(1+.20*fb(cos(a)*1.6+x,sin(a)*1.6+y,t*3)+.16*fb(cos(a)*6+x,sin(a)*6+y,t*14)); v.append((k*cos(a),k*sin(a),H*t))
    for j in range(n):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    o=mesh_obj('a',v,f,m,None,70); o.location=(x,y,z-.1)
def rendu(n,cam,tgt,lens,ciel=.9,s=(.7,.5,-.55),f=3.6,w=1000,h=1250):
    W.world(ciel); W.sun(s,f,1.0); camera(cam,tgt,lens=lens); W.SEUIL=.05; render(OUT+n+'.png',w,h,24,view='Standard')
def luberon():
    reset(); pierre=clay('p',.62,.35,3); toit=clay('t',.36,.5,5); vert=clay('v',.13,.9,2.5); noir=clay('n',.03); roc=clay('r',.5,1,1.2)
    def h(x,y): d=hypot(x*.62,y*.9); return 7.6*np.exp(-(d/7.2)**2)+.5*fb(x*.35,y*.35)*(1+.6*(d<8))+ (.0 if y<0 else 0)
    terrain(h,clay('s',.34,.8,1.4),-34,34,-22,26,200)
    pts=[]
    for k in range(400):
        a=R.uniform(0,2*pi); d=R.uniform(.4,7.6)**.98; x,y=d*1.28*cos(a),d*.86*sin(a)
        if y>2.5 or any(hypot(x-p[0],y-p[1])<1.15 for p in pts) or h(x,y)<2.3: continue
        pts.append((x,y)); l,w,H=R.uniform(1.3,2.2),R.uniform(1.1,1.6),R.uniform(1.2,2.4); rz=R.uniform(-.35,.35)+(pi/2 if R.random()<.3 else 0); z=h(x,y)-.7
        box(x,y,z,l,w,H+.5,pierre,rz,R.uniform(.3,.5),toit); fenetres(x,y,z,l,w,H+.5,noir,rz)
    z=h(0,.4); box(.2,.6,z-.5,1.15,1.15,4.6,pierre,.1); box(.2,.6,z+4.1,1.35,1.35,.16,pierre,.1)
    for a in range(4): x,y=.42*cos(a*pi/2+.88),.42*sin(a*pi/2+.88); lathe('c',[(.035,0),(.035,.9)],noir,seg=8).location=(.2+x,.6+y,z+4.2)
    lathe('cl',[(0,.35),(.2,.3),(.26,.02),(.3,-.05)],noir,seg=20).location=(.2,.6,z+4.55); lathe('d',[(0,1.35),(.22,1.1),(.45,.9)],noir,seg=8).location=(.2,.6,z+4.2)
    box(-2.6,1.0,h(-2.6,1)-.8,3.0,1.7,3.6,pierre,.05,.55,toit)
    for k in range(95):
        x,y=R.uniform(-26,26),R.uniform(-17,6); 
        if hypot(x*.62,y*.9)<7.4 and h(x,y)>2.2: continue
        c=R.random()<.34; arbre(x,y,h(x,y),R.uniform(.34,.5) if c else R.uniform(.5,1.1),vert,c)
    terrain(lambda x,y: 5.2+2.4*fb(x*.05,3)+.9*fb(x*.2,y*.2)-abs(y-60)*.12,clay('m',.42,.6,.4),-80,80,40,80,120)
    rendu('luberon',(-5,-27,3.6),(.2,0,6.4),52)
def sorgue():
    reset(); bois=clay('b',.20,.9,6); mousse=clay('mo',.10,1,5); pierre=clay('p',.52,.6,2.2); noir=clay('n',.02)
    g=link(bpy.data.objects.new('roue',None)); 
    for y in (-.62,.62):
        for r in (3.05,2.45): lathe('j',[(r-.09,y-.06),(r+.09,y-.06),(r+.09,y+.06),(r-.09,y+.06),(r-.09,y-.06)],bois,g,seg=96)
        for k in range(8):
            o=box(0,0,0,.16,.10,2.95,bois); o.parent=g; o.rotation_euler=(0,2*pi*k/8,0); o.location=(0,y,0)
    for k in range(24):
        o=box(0,0,0,.10,1.5,.95,mousse); o.parent=g; a=2*pi*k/24; o.location=(2.35*sin(a),0,2.35*cos(a)); o.rotation_euler=(0,a,0)
        for q in range(3):
            v=[(R.uniform(-.1,.1),R.uniform(-.7,.7),R.uniform(2.3,3.3)) for _ in range(1)]
    for k in range(260):
        a=2*pi*R.random(); r=R.uniform(2.35,3.35); s=R.uniform(.05,.17); o=lathe('m',[(0,s*.6),(s*.8,s*.3),(s,0),(0,-s*.4)],mousse,g,seg=7); o.location=(r*sin(a),R.uniform(-.75,.75),r*cos(a))
    lathe('ax',[(0,-1.5),(.24,-1.5),(.24,1.6),(0,1.6)],bois,g,seg=24)
    g.rotation_euler=(radians(90),0,0); 
    for o in g.children: pass
    g.rotation_euler=(0,0,0); 
    for o in list(g.children):
        if o.name.startswith(('j','ax')): o.rotation_euler=(radians(90),0,0); o.location=(o.location.x,0,0) if o.name.startswith('ax') else o.location
    g.location=(0,0,2.1); g.rotation_euler.y=radians(5)
    for j in range(9):
        for i in range(-7,9):
            l=R.uniform(1.0,1.5); box(i*1.3+(j%2)*.6,2.6+R.uniform(-.06,.06),-1+j*.62,1.24,.8,.58,pierre)
    box(-4.6,2.3,-1,2.2,1.0,4.4,noir); 
    terrain(lambda x,y:-.05+.09*fb(x*1.6,y*3.4,1)+.05*np.sin(y*5+2*fb(x*.7,y)),clay('eau',.30),-12,12,-12,2.6,190)
    for k in range(46): x=R.uniform(-9,9); arbre(x,R.uniform(2.6,4.2),R.uniform(4.9,6.4),R.uniform(.5,1.0),mousse)
    box(5.4,-1.2,-1,1.4,9,1.5,pierre)
    rendu('sorgue',(-6.8,-9.2,3.6),(.2,0,2.4),44,s=(.75,.45,-.6),f=3.8)
def niolon():
    reset(); pierre=clay('p',.60,.4,3); roc=clay('r',.56,1,1.1); noir=clay('n',.05); blanc=clay('bl',.8)
    def h(x,y):
        g=max(0,abs(x)-5.2+.05*(y+2)**2*(y>-2)*0); fond_=max(0,y-11)*.42; c=(g**1.15)*.95+fond_; r=c*(1+.55*fb(x*.22,y*.22))+1.1*fb(x*.5,y*.5)*min(1,c*.5); return max(-1,r-1.0+min(1,c)*.6)
    terrain(h,roc,-30,30,-16,36,230); terrain(lambda x,y:.03*fb(x*1.2,y*3)+.02,clay('mer',.33),-30,30,-26,14,160)
    # viaduc : huit arches
    n=7; L=2.9; y0=8.2; H=8.6
    for i in range(n+1):
        x=(i-n/2)*L; box(x,y0,-1,.78,1.5,H-1.6+1,pierre)
    for i in range(n):
        x0=(i-n/2)*L+.39; x1=x0+L-.78; v,f=[],[]; k=16; r=(x1-x0)/2; cx=(x0+x1)/2
        for j in range(k+1):
            a=pi-pi*j/k; xx=cx+r*cos(a); zz=H-1.6+r*sin(a)*.98-.0
            for y in (y0-.75,y0+.75): v+=[(xx,y,zz),(xx,y,H+.5)]
        for j in range(k): a=4*j; f+=[(a,a+4,a+5,a+1),(a+2,a+3,a+7,a+6),(a,a+2,a+6,a+4)]
        mesh_obj('arc',v,f,pierre,None,None)
    box(0,y0,H+.45,n*L+14,1.7,.35,pierre); box(0,y0-.78,H+.8,n*L+14,.12,.35,pierre)
    for x,y,l,c in ((-4.6,3.4,1.7,.1),(-6.4,2.2,1.9,.25),(5.3,4.4,1.8,-.2),(7.2,1.5,2.1,-.1),(-7.8,.2,1.6,.3)): z=max(.1,h(x,y)); box(x,y,z-.5,l,1.3,1.7,blanc,c,.35,clay('to',.35)); fenetres(x,y,z-.4,l,1.3,1.6,noir,c)
    for x,y,a,s in ((-1.6,-.5,.5,1.),(1.9,1.8,-.7,.8),(.6,-4.2,1.0,1.15),(-3.3,2.6,.2,.7),(3.4,-2.2,-.3,.9)):
        v,f=[],[]; m=14
        for j in range(m+1):
            t=j/m*2-1; w=.42*(1-abs(t)**2.4); 
            for q,zz in ((-1,.38),(-.55,0),(.55,0),(1,.38)): v.append((t*1.15,q*w,zz+.10*t*t))
        for j in range(m):
            for q in range(3): f.append((4*j+q,4*j+4+q,4*j+5+q,4*j+1+q))
        o=mesh_obj('bq',v,f,blanc,None,40); o.location=(x,y,0); o.rotation_euler.z=a; o.scale=(s,)*3; lathe('mat',[(.03,0),(.02,2.3)],noir,seg=6).location=(x,y,.1)
    rendu('niolon',(-3.6,-17.5,4.6),(.3,4,4.8),42,s=(.34,.78,-.62),f=3.3)
def corse():
    reset(); pierre=clay('p',.55,.8,3.2); roc=clay('r',.42,1,1.3); noir=clay('n',.03); vert=clay('v',.14,.9,3)
    def h(x,y): d=hypot(x*.8-1,y); return max(-1,3.0*np.exp(-(d/5.4)**4)+1.3*fb(x*.42,y*.42)*(d<9)+.7*fb(x*1.1,y*1.1)*(d<7.5)-1.2+max(0,y-6)*.42*(x<6))
    terrain(h,roc,-22,22,-13,26,220)
    n=90
    def mod(r,z,a): return r*(1+.018*fb(cos(a)*7,sin(a)*7,z*2.4))-(.0)
    lathe('tour',[(2.05,-1.5),(1.9,1.0),(1.62,2.2),(1.52,5.4),(1.58,5.55),(1.52,5.65),(1.52,6.2),(1.86,6.75),(1.86,7.5),(1.62,7.5),(1.62,6.9),(0,6.9)],pierre,seg=n,smooth=30,mod=mod).location=(1.2,0,1.6)
    for k in range(16):
        a=2*pi*k/16; 
        o=box(1.2+1.74*cos(a),1.74*sin(a),9.05,.42,.34,.42 if k not in(3,4,9) else .05,pierre,a+pi/2); q=box(1.2+1.72*cos(a+.2),1.72*sin(a+.2),7.75,.16,.42,.7,pierre,a+.2)
    box(1.2-.55,-1.56,5.2,.5,.3,.85,noir,-.35); box(1.2+.7,-1.42,3.0,.26,.3,.5,noir,.45)
    terrain(lambda x,y:.10*fb(x*.8,y*2.4)+.06*np.sin(y*3+3*fb(x*.4,y*.5)),clay('mer',.34),-60,60,-26,60,220)
    terrain(lambda x,y: -1+max(0,9*np.exp(-((y-52)/14)**2)*(1+.6*fb(x*.05,y*.05,2))*(1/(1+np.exp((x-6)/9))+.12)),clay('m',.50,.5,.4),-70,70,34,66,140)
    for k in range(40): x,y=R.uniform(-9,9),R.uniform(-3,7); z=h(x,y); (z>.9 and hypot(x-1.2,y)>2.4) and arbre(x,y,z,R.uniform(.25,.55),vert)
    rendu('corse',(-6.4,-17,4.6),(1.0,0,4.9),46,s=(.72,.40,-.55))
if __name__=='__main__':
    for n in sys.argv[1:] or ('luberon','sorgue','niolon','corse'): globals()[n]()
