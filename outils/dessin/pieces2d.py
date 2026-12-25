"""pièces de la 3D du site -> dessins au crayon"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; F=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,LAB+'banc'); sys.path.insert(0,LAB+'dessin')
from banc import *; import base64,numpy as np; from passe import papier,D; from crayon import crayon
os.chdir(LAB+'banc')
P=[]
def p(n,m,ch,y,pi_,t,c,w=1500,h=1148,**k):
    pc=k.pop('pc',1); P.append(('piece-'+n if pc else n,{**dict(m=m,ouvert=1,choisie=ch,vue={'yaw':y,'pitch':pi_,'taille':t,'cible':c},w=w,h=h),**k}))
p('balancier','instant','balancier',-26,46,16.5,[7.6,.4,.9]); p('ecran','instant','ecran',-20,40,19,[0,7.6,1.4]); p('bobine-haut','seance','bobine1',-24,48,17,[0,7.35,1]); p('platine','instant','platine',-24,46,37,[0,0,0]); p('aiguilles','seance','aiguilles',-14,30,25,[0,1.6,2.6]); p('rouage','noir','rouage',-24,44,33,[-.6,.4,0])
p('croix-seule','instant','croix',22,42,19,[-1.6,-5,.5]); p('roue','noir','rouage',-24,44,14.5,[-4,7.6,0]); p('lunette','instant','lunette',-26,62,40,[0,0,3.6]); p('obturateur','noir','obturateur',-24,44,30,[0,0,2.2]); p('echappement','noir','rouage',18,40,7.6,[-8.7,-6.6,.3]); p('bobine-bas','seance','bobine2',26,46,17,[0,-7.35,1])
p('verre','instant','verre',-24,68,38,[0,0,5]); p('gradins','instant','rehaut',-22,30,40,[0,0,2]); p('couronne','instant','couronne',56,18,11,[21.6,0,-.75]); p('masse','instant','rotor',180-22,36,33,[0,0,-4.2]); p('doigt','instant','doigt',-28,50,17,[-5.6,-1.6,.9]); p('coq','noir','balancier',24,42,15,[-2.4,-9,.6])
p('tour','seance','tour',-22,46,38,[0,0,1.7]); p('boite','instant','boite',-30,56,48,[2,0,-1]); p('bracelet','instant','bracelet',-34,46,62,[0,-6,-24]); p('fenetre','seance','ruban',30,40,16,[8,0,1.2]); p('mouvement','instant','mouvement',180-24,34,38,[0,0,-2.5]); p('fond','instant','fond',180-22,34,43,[0,0,-5])
p('eclate','instant',None,-58,16,104,[0,0,1],w=1600,h=1224,pc=0,plat=1); p('croquis-instant','instant',None,-30,34,64,[0,-1,-10],w=1300,h=1500,pc=0,ouvert=0)
p('planche-cadre','instant',None,-14,44,15,[2,6.4,1.4],w=1500,h=628,pc=0,plein_=1); p('planche-ombre','noir',None,12,40,20,[0,1.4,1],w=1500,h=628,pc=0,plein_=1); p('planche-duree','seance',None,-24,31,21,[0,0,1],w=1500,h=628,pc=0,plein_=1)
with sync_playwright() as pw:
    b=ouvrir(pw); g=b.new_page(viewport={'width':1700,'height':1600}); g.goto(U); g.wait_for_timeout(400)
    for n,o in P:
        if F and not any(f in n for f in F): continue
        if n in('croquis-instant','planche-cadre','planche-ombre','planche-duree'): o['ouvert']=0
        o['net']=1; o['heure']=36573 if n!='planche-ombre' else 36600; g.evaluate(JS,o); g.wait_for_timeout(120); g.evaluate(JS,o); u=g.evaluate("()=>document.getElementById('c').toDataURL('image/png')")
        a=np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')).astype(np.float32)/255; L=a[...,:3].mean(-1); m=a[...,3]
        L=L*m+.96*(1-m); L=L**{'piece-gradins':.36,'piece-platine':.52,'piece-verre':5.5,'piece-lunette':1.2,'piece-obturateur':.55}.get(n,.72)
        if n=='piece-verre':
            import cv2; b_=(m>.5).astype(np.uint8); e=cv2.morphologyEx(b_,cv2.MORPH_GRADIENT,np.ones((5,5),np.uint8)); L=np.where(e>0,.12,L)
        G=crayon(L,o['w'],masque=None if o.get('plein_') else np.clip(m*1.2,0,1),marge=.002 if o.get('plein_') else .03,suit=.9,gamma=.95,egal=.28); papier(G,D+n+'.webp')
    b.close()
