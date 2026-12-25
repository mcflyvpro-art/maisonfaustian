"""images fixes du site, faites avec le même moteur que la 3D en direct. images.py [filtre]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,json,base64,io,os,subprocess
sys.argv=[sys.argv[0]]+sys.argv[1:]; F=sys.argv[1:] or ['']
import banc; from banc import *
D=LAB+'../public/images/'; os.makedirs(D+'2/m',exist_ok=True)
V=dict(face={'yaw':0,'pitch':0,'taille':60},ouv={'yaw':-28,'pitch':50,'taille':23,'cible':[-1.2,-4.6,.6]},
 mec={'instant':{'yaw':-16,'pitch':40,'taille':45},'noir':{'yaw':18,'pitch':38,'taille':45},'seance':{'yaw':-18,'pitch':40,'taille':45}},
 pl={'yaw':-30,'pitch':30,'taille':76,'cible':[0,0,-7]},ph={'yaw':-22,'pitch':40,'taille':66,'cible':[0,0,-6]})
J=[]
for m in('instant','noir','seance'):
    for b in('acier','noir'):
        for s in('pellicule','cuir-noir','cuir-gris','cuir-blanc'): J.append((f'm/{m}-{b}-{s}',dict(m=m,b=b,s=s,w=1000,h=1000,vue=V['face']),84))
    dep=dict(m=m,b='noir' if m=='noir' else 'acier',s='cuir-noir' if m=='seance' else 'pellicule')
    J+= [(f'mecanisme-{m}',dict(dep,w=2000,h=850,vue=V['mec'][m]),82),(f'mecanisme-{m}-tel',dict(dep,w=900,h=1900,vue=V['mec'][m]),80),(f'pieces-{m}',dict(dep,w=2000,h=850,vue=V['pl']),82),(f'pieces-{m}-tel',dict(dep,w=1000,h=690,vue=V['ph']),80)]
    J+= [(f'plan-{m}',dict(dep,w=1200,h=1200,plat=1,vue={'yaw':0,'pitch':0,'taille':56}),84)]
J+=[('profil-acier',dict(m='instant',w=700,h=1600,plat=1,vue={'yaw':-90,'pitch':0,'taille':28,'cible':[0,0,-1]},rot=1),84),('profil-noir',dict(m='noir',w=700,h=1600,plat=1,vue={'yaw':-90,'pitch':0,'taille':28,'cible':[0,0,-1]},rot=1),84)]
G='g'; Q=lambda n,m,ch,y,p,t,c,w=1400,h=1400,**k: J.append((n,dict(m=m,w=w,h=h,ouvert=1 if ch else 0,choisie=ch,vue={'yaw':y,'pitch':p,'taille':t,'cible':c},gris=k.pop('gris',.80),**k),84))
Q('croix-angle','instant','croix',-34,52,7.2,[3.6,-9.2,.6],gris=.10); Q('gradins','instant',None,-34,44,13,[11.5,5.5,1.6],gris=.10); Q('flanc','instant',None,-26,66,24,[2,-19.5,-.6],gris=.62); Q('cuir-perfore','seance',None,-20,70,17,[0,-29,-10],s='cuir-noir',gris=.55)
Q('boite-ouverte','instant','boite',-30,56,50,[2,0,-1],gris=.70); Q('trois-pieces','instant','croix',-22,38,19,[-2.4,-4.6,.6],gris=.12)
for a,b_ in (('pellicule','acier'),('cuir-noir','acier'),('cuir-gris','acier'),('cuir-blanc','noir')): Q('etal-'+a,'instant','bracelet',-34,50,46 if a!='pellicule' else 44,[0,-20,-22],s=a,b=b_,gris={'pellicule':.30,'cuir-noir':.80,'cuir-gris':.88,'cuir-blanc':.42}[a],w=1600 if a=='pellicule' else 1200,h=1100 if a=='pellicule' else 1500)
Q('finition-cotes','instant','mouvement',180-22,30,8.5,[-8.4,9.4,-3],w=700,h=700,gris=.2); Q('finition-perlage','instant','platine',-20,38,8,[-6.5,-1,-.6],w=700,h=700,gris=.2); Q('finition-anglage','instant','croix',-30,50,4.4,[4.9,-7.6,.6],w=700,h=700,gris=.06); Q('finition-soleillage','instant','rotor',180-20,30,13,[-6,-1.5,-4.4],w=700,h=700,gris=.2); Q('finition-poli','noir','obturateur',24,48,15,[-5,3,2.3],w=700,h=700,gris=.55); Q('finition-satin','instant','boite',-26,74,8,[6,-18.4,-.6],w=700,h=700,gris=.4)

os.makedirs(D+'ouverture',exist_ok=True)
for k in range(5): J+=[(f'ouverture/pc-{k}',dict(m='instant',w=2200,h=1000,course=k/4),76 if k else 82),(f'ouverture/tel-{k}',dict(m='instant',w=840,h=1830,course=k/4),72 if k else 80)]
J=[(n if n.startswith('ouverture/') else '2/'+n,o,q) for n,o,q in J]
JS2='''async(o)=>{ %s }'''
def main():
    with sync_playwright() as p:
        b=ouvrir(p); g=b.new_page(viewport={'width':2400,'height':2000}); g.goto(U); g.wait_for_timeout(400)
        for n,o,q in J:
            if not any(f in n for f in F): continue
            o=dict(o,net=2); g.evaluate(JS,o); g.wait_for_timeout(150); g.evaluate(JS,o)
            u=g.evaluate("()=>document.getElementById('c').toDataURL('image/png')"); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); w,h=o['w'],o['h']
            # réduction en alpha prémultiplié : pas de liseré autour de la montre
            import numpy as np,cv2
            a=np.asarray(im).astype(np.float32)/255; a[...,:3]*=a[...,3:]; a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); al=np.maximum(a[...,3:],1e-4); a[...,:3]=np.where(a[...,3:]>0,a[...,:3]/al,0); gr=a[...,:3].mean(-1,keepdims=True); out=np.concatenate([gr,gr,gr,a[...,3:]],-1)
            if o.get('rot'): out=np.rot90(out).copy()
            if 'gris' in o:   # fond de studio : un dégradé, plus clair en haut à gauche
                yy,xx=np.mgrid[0:h,0:w]; d=np.hypot((xx/w-.3)*1.1,(yy/h-.12)*.95); v=o['gris']; f=np.clip(v*(1.22-.72*d),0,1); f=np.minimum(f,.965)[...,None]; out=np.concatenate([(out[...,:1]*out[...,3:]+f*(1-out[...,3:]))]*3,-1); out+=np.random.default_rng(2).normal(0,.004,out.shape[:2])[...,None]
                Image.fromarray((np.clip(out,0,1)*255+.5).astype('uint8'),'RGB').save(D+n+'.webp',quality=q,method=5); print(n,os.path.getsize(D+n+'.webp')//1024,'Ko',flush=True); continue
            Image.fromarray((np.clip(out,0,1)*255+.5).astype('uint8'),'RGBA').save(D+n+'.webp',quality=q,method=5,alpha_quality=90); print(n,os.path.getsize(D+n+'.webp')//1024,'Ko',flush=True)
        b.close()
main()
