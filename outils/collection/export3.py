"""pièces -> glb pour le site, avec l'ombre de contact cuite dans la couleur des sommets. python3 export3.py instant noir seance commun"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; A_=sys.argv[1:]; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
import re,time
src=open(LAB+'montres/export_glb.py').read(); a=src.index('def cuire'); b=src.index('if __name__')
import os,subprocess; S=LAB+'collection/out/glb/'; os.makedirs(S,exist_ok=True)
GP=LAB+'montres/node_modules/gltfpack/cli.js'
if not os.path.exists(GP): GP=subprocess.run('find / -path "*gltfpack/cli.js" -not -path "/proc/*" 2>/dev/null | head -1',shell=True,capture_output=True,text=True).stdout.strip()
exec(src[a:b].replace("LAB+'montres/node_modules/gltfpack/cli.js'","GP"))
C_=7.6; u_=Vector(B).normalized(); F_xy=(-u_.x*C_,-u_.y*C_)
def refl(q): d=q[0]*u_.x+q[1]*u_.y; return (2*d*u_.x-q[0],2*d*u_.y-q[1])
W1=(5.9,6.9); W2=(-.12,9.14)
PIV={'instant':{'doigt':F_xy,'roue1':W1,'roue2':W2,'roue3':refl(W2),'ressort':refl(W1),'balancier':B},
 'noir':{'roue0':(-6.35,4.55),'roue1':(1.9,8.35),'roue2':(-4.75,-7.1),'roue4':(2.2,-10.4),'roue5':(8.35,5.3),'balancier':B},
 'seance':{'bobine1':P1,'bobine2':P2,'balancier':B}}
def ranger(piv,sauf=()):
    G={}
    for o in [x for x in bpy.context.scene.objects if x.type=='MESH']: G.setdefault(o.get('forme','?'),[]).append(o)
    r={}
    for k,L in G.items():
        if k in sauf:
            for x in L: bpy.data.objects.remove(x)
            continue
        c=piv.get(k,(0,0)); j=joindre(k,L,(c[0],c[1],0)) ; j.location=(c[0],c[1],0); r[k]=j
    return r
def verre_glb():
    ext,inte=verre_prof(); k=next(i for i,q in enumerate(ext) if q[1]==ZV)
    return joindre('verre',[tour('v',ext[k:],'verre',seg=120,lisse=60),tour('vi',inte[:-1],'verre',seg=120,lisse=60),tour('vb',[inte[-2],inte[-1],ext[0]]+ext[1:k+1],'verre_bord',seg=120,lisse=40)])
def nommer(r):
    for k,x in r.items(): x.name=k; x.data.name=k
def compte(r): return {k:(x.data.calc_loop_triangles(),len(x.data.loop_triangles))[1] for k,x in r.items()}
if __name__=='__main__':
    for n in A_:
        t=time.time(); geo.reset()
        for m in list(bpy.data.materials): m.use_nodes=True
        if n in MONTRES:
            MONTRES[n](**(dict(h=0,m=0,s=0))); F_('lunette'); dict(instant=lun_instant,noir=lun_noir,seance=lun_seance)[n]()
            r=ranger(PIV[n],('ruban','film_bobine1','film_bobine2')); print(n,sum(compte(r).values()),compte(r))
            hauts=[r[k] for k in ('heure','minute') if k in r]; ob=[r['obturateur']] if 'obturateur' in r else []
            for x in hauts+ob: x.hide_render=True
            
            for i,q in enumerate(r['lunette'].data.materials):
                if q.name.startswith('boite_'): r['lunette'].data.materials[i]=mat(q.name.replace('boite_','lunette_'))
            cuire([x for x in r.values() if x not in hauts+ob])
            for x in hauts+ob: x.hide_render=False
            cuire(hauts+ob,dist=1.2); nommer(r); ecrire(n,list(r.values()))
        else:
            F_('boite'); carrure(); F_('couronne'); cour3(); F_('fond'); fond3(); dos3()
            for v in [x for x in bpy.data.objects if x.name.startswith('verre_fond')]: v.parent=None; v['forme']='verre_fond'
            r=ranger({}); cuire([x for k,x in r.items() if k!='verre_fond']); F_('verre'); r['verre']=verre_glb()
            for x in r.values(): x.hide_render=True
            a={'maillon':maillon(),'attache':attache3(),'fermoir':fermoir()}
            for k,x in a.items():
                for y in a.values(): y.hide_render=y is not x
                cuire([x],dist=2.)
            r.update(a); nommer(r); print(compte(r)); ecrire('commun',[r[k] for k in ('boite','couronne','verre','maillon','attache','fermoir')]); ecrire('dos',[r[k] for k in ('fond','verre_fond','mouvement','rotor','rotor_axe')])
        print(n,round(time.time()-t),'s',os.path.getsize(S+n+'.glb')//1024 if os.path.exists(S+n+'.glb') else '')
