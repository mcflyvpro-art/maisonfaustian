"""Vues éclatées du dossier : axe couché, la glace à gauche. python3 eclate.py instant|noir|seance largeur spp"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys, json; ARG=sys.argv[1:]; sys.argv=['photos','1','24']; sys.path.insert(0,LAB+'montres'); sys.path.insert(0,LAB+'dossier')
from photos import *
OUT_=LAB+'dossier/images/'; os.makedirs(OUT_,exist_ok=True)
ORD={'instant':[('verre','MF-H-03',0),('lunette','MF-H-02',15),('rehaut','MF-H-05I',28),('minute','MF-I-11',42),('heure','MF-I-10',49),('ecran','MF-I-08',58),('coq','MF-I-06',72),('doigt','MF-I-04',72),('balancier','MF-I-07',82),('croix','MF-I-02',82),('renvoi','MF-I-12',91),('platine','MF-I-01',101),('cercle','MF-H-14',117),('mouvement','MF-H-17',131),('rotor','MF-H-15',146),('boite','MF-H-01',163),('fond','MF-H-06',182),('verre_fond','MF-H-07',193)],
     'noir':[('verre','MF-H-03',0),('lunette','MF-H-02',14),('rehaut','MF-H-05N',26),('minute','MF-N-07',39),('heure','MF-N-06',47),('obturateur','MF-N-03',57),('tour','MF-N-05',69),('coq','MF-N-08',80),('platine','MF-N-02',82),('roue1','MF-N-10',94),('balancier','MF-N-09',94),('bas','MF-N-01',105),('cercle','MF-H-14',117),('mouvement','MF-H-17',131),('rotor','MF-H-15',146),('boite','MF-H-01',163),('fond','MF-H-06',182),('verre_fond','MF-H-07',193)],
     'seance':[('verre','MF-H-03',0),('lunette','MF-H-02',14),('rehaut','MF-H-05S',26),('seconde','MF-S-12',38),('minute','MF-S-11',44),('heure','MF-S-10',50),('tour','MF-S-09',60),('coq','MF-S-13',71),('bobine1','MF-S-02',76),('bobine2','MF-S-02',76),('fenetre','MF-S-08',76),('ruban','MF-S-06',86),('balancier','MF-S-14',86),('platine','MF-S-01',99),('cercle','MF-H-14',117),('mouvement','MF-H-17',131),('rotor','MF-H-15',146),('boite','MF-H-01',163),('fond','MF-H-06',182),('verre_fond','MF-H-07',193)]}
AVEC={'doigt':['doigt_axe'],'croix':['croix_axe'],'rotor':['rotor_axe'],'boite':['couronne'],'bobine1':['bobine1_axe'],'bobine2':['bobine2_axe'],'ruban':['ruban1','ruban2'],'roue1':['roue0','roue2','roue3','roue4','roue5']}
def eclate(n,larg,spp):
    b='noir' if n=='noir' else 'acier'; o=montre(n,b,brac=None,h=10,m=8,s=33); o['fond'].name='fond'
    v=[x for x in bpy.data.objects if x.name.startswith('verre_fond')][0]; bpy.context.view_layer.update(); m=v.matrix_world.copy(); v.parent=None; v.matrix_world=m; o['verre_fond']=v
    o['cercle']=plaque('cercle',cercle(17.5,q=64).difference(cercle(12.82,q=64)).difference(box(12,-1.1,18,1.1)),-3.3,-1.05,'acier_satin',None,.12,'acier_poli',2)
    if n=='noir':   # la platine et le pont, séparés
        p=o['platine']; q=p.copy(); q.data=p.data.copy(); lien(q); o['bas']=q
        for x,bas in ((p,False),(q,True)):
            bm=bmesh.new(); bm.from_mesh(x.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if (max(v.co.z for v in f.verts)<-.5)!=bas],context='FACES'); bm.to_mesh(x.data); bm.free()
    o['verre'].hide_render=True; o['verre_fond'].hide_render=True
    fait=set(); pos={}
    for k,ref,z in ORD[n]:
        for q in [k]+AVEC.get(k,[]):
            if q in o: o[q].location.z-=z; fait.add(q)
        pos[k]=(ref,z)
    print('oubliés',set(o)-fait)
    r=vide('g'); 
    for x in o.values():
        if x.parent is None: x.parent=r
    # la glace regarde vers la gauche et un peu vers nous
    r.rotation_euler=(radians(90),0,radians(-61)); r.rotation_euler=(radians(90),0,radians(-61)); bpy.context.view_layer.update()
    # cadre calculé sur les pièces
    c=W.camera((0,-900,190),(0,0,0),lens=50); d=c.data; d.type='ORTHO'; d.clip_end=5000; bpy.context.view_layer.update()
    inv=c.matrix_world.inverted(); X,Y=[],[]; env={}
    for k,(ref,z) in pos.items():
        xs,ys=[],[]
        for q in [k]+AVEC.get(k,[]):
            if q in o:
                x=o[q]
                for co in x.bound_box: p=inv@(x.matrix_world@Vector(co)); xs.append(p.x); ys.append(p.y)
                n_=len(x.data.vertices); a=np.empty(n_*3,np.float32); x.data.vertices.foreach_get('co',a); a=a.reshape(-1,3)[::max(1,n_//4000)]; M=np.array(inv@x.matrix_world); a=(M@np.c_[a,np.ones(len(a))].T).T[:,:2]
                if q==k: xs,ys=[],[]
                xs+=list(a[:,0]); ys+=list(a[:,1])
        env[k]=(min(xs),min(ys),max(xs),max(ys)); X+=xs; Y+=ys
    x0,x1,y0,y1=min(X)-3,max(X)+3,min(Y)-3,max(Y)+3; w,h=x1-x0,y1-y0; d.ortho_scale=max(w,h); 
    R=c.matrix_world.to_3x3(); c.location=c.location+R@Vector(((x0+x1)/2,(y0+y1)/2,0))
    json.dump({'w':w,'h':h,'pieces':{k:{'ref':pos[k][0],'b':[(env[k][0]-x0)/w,(env[k][1]-y0)/h,(env[k][2]-x0)/w,(env[k][3]-y0)/h]} for k in pos}},open(OUT_+f'eclate-{n}.json','w'),indent=1)
    lampe([(196,34,10,40,5,3.4),(226,30,8,40,5,2.4),(-42,24,10,60,8,3.0),(120,64,50,16,16,.7),(-80,40,8,40,10,1.4)],.16); W.sun((.55,.6,-.62),1.6,2.5)
    W.SEUIL=.03; W.render(OUT_+f'eclate-{n}.png',larg,int(larg*h/w),spp,transparent=True,view='Standard')
eclate(ARG[0],int(ARG[1]),int(ARG[2]))
