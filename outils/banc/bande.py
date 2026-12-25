"""la pellicule du téléphone : une image par pièce, bout à bout. bande.py [modele]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; F=sys.argv[1:]; sys.argv=['x']; from banc import *; import base64,numpy as np
D=LAB+'../public/images/3/'; W,H=264,198
yy,xx=np.mgrid[0:H,0:W]; f=np.clip(1.0-.30*np.hypot((xx/W-.3)*.9,(yy/H-.1)*.9),0,1)[...,None]
with sync_playwright() as p:
    b=ouvrir(p); g=b.new_page(viewport={'width':1200,'height':900}); g.goto(U); g.wait_for_timeout(400)
    for m in F or ('instant','noir','seance'):
        ids=g.evaluate("(m)=>PIECES[m].map(p=>p.id)",m); dep=dict(m=m,b='noir' if m=='noir' else 'acier',s={'seance':'cuir-noir','instant':'cuir-marron'}.get(m,'pellicule'),w=W*2,h=H*2,net=1)
        L=[dict(dep,vue={'yaw':-26,'pitch':32,'taille':52,'cible':[0,0,-2]}),dict(dep,ouvert=1,vue={'yaw':-58,'pitch':15,'taille':104,'cible':[0,0,1]})]+[dict(dep,ouvert=1,choisie=i,cadre={'l':.86,'h':.86}) for i in ids]
        pl=np.zeros((H,W*len(L),3))
        for k,o in enumerate(L):
            g.evaluate(JS,o); g.wait_for_timeout(60); g.evaluate(JS,o); u=g.evaluate("()=>document.getElementById('c').toDataURL('image/png')")
            a=np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; a=a.reshape(H,2,W,2,4).mean((1,3)); pl[:,k*W:(k+1)*W]=a[...,:3]+f*np.array([1.,.988,.965])*(1-a[...,3:])
        n=D+f'bande-{m}.webp'; Image.fromarray((np.clip(pl,0,1)*255+.5).astype('uint8')).save(n,quality=80,method=6); print(n[len(D):],pl.shape,os.path.getsize(n)//1024,'Ko',flush=True)
    b.close()
