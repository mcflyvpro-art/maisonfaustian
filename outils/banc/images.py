"""images fixes du site, faites avec le même moteur que la 3D en direct. images.py [filtre]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,json,base64,io,os,subprocess
F=sys.argv[1:] or ['']
import banc; from banc import *
D=LAB+'../public/images/5/'; os.makedirs(D+'m',exist_ok=True)
V=dict(face={'yaw':0,'pitch':0,'taille':60},ouv={'yaw':-28,'pitch':50,'taille':23,'cible':[-1.2,-4.6,.6]},
 mec={'instant':{'yaw':-16,'pitch':40,'taille':45},'noir':{'yaw':18,'pitch':38,'taille':45},'seance':{'yaw':-18,'pitch':40,'taille':45}},
 pl={'yaw':-30,'pitch':30,'taille':76,'cible':[0,0,-7]},ph={'yaw':-24,'pitch':34,'taille':82,'cible':[0,-2,-16]})
J=[]; SANGLES=dict(instant=('pellicule','cuir-noir','cuir-marron','cuir-blanc'),noir=('pellicule','cuir-noir','cuir-marron','cuir-blanc'),seance=('pellicule','cuir-noir','cuir-marron','cuir-blanc')); DEPART=dict(instant='cuir-noir',noir='pellicule',seance='cuir-marron')
for m in('instant','noir','seance'):
    for s in SANGLES[m]: J.append((f'm/{m}-{s}',dict(m=m,s=s,w=1000,h=1000,vue=V['face']),84))
    dep=dict(m=m,s=DEPART[m])
    J+= [(f'mecanisme-{m}',dict(dep,w=2000,h=850,vue=V['mec'][m]),82),(f'mecanisme-{m}-tel',dict(dep,w=900,h=1900,vue=V['mec'][m]),80),(f'pieces-{m}',dict(dep,w=2000,h=850,vue=V['pl']),82),(f'pieces-{m}-tel',dict(dep,w=1000,h=690,vue=V['ph']),80)]
    J+= [(f'plan-{m}',dict(dep,w=1200,h=1200,plat=1,vue={'yaw':0,'pitch':0,'taille':56}),84)]
os.makedirs(D+'ouverture',exist_ok=True)
for k in range(5): J+=[(f'ouverture/pc-{k}',dict(m='instant',s='cuir-noir',w=2200,h=1000,course=k/4),76 if k else 82),(f'ouverture/tel-{k}',dict(m='instant',s='cuir-noir',w=840,h=1830,course=k/4),72 if k else 80)]
JS2='''async(o)=>{ %s }'''
def main():
    with sync_playwright() as p:
        b=ouvrir(p); g=b.new_page(viewport={'width':2400,'height':2000}); g.goto(U); g.wait_for_timeout(400)
        for n,o,q in J:
            if not any(f in n for f in F): continue
            if n.startswith('m/') and os.path.exists(D+n+'.webp') and os.path.getmtime(D+n+'.webp')>os.path.getmtime(LAB+'../lib/atelier/matieres.ts'): continue
            o=dict(o,net=2); g.evaluate(JS,o); g.wait_for_timeout(150); g.evaluate(JS,o)
            u=g.evaluate("()=>document.getElementById('c').toDataURL('image/png')"); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); w,h=o['w'],o['h']
            # réduction en alpha prémultiplié : pas de liseré autour de la montre
            import numpy as np,cv2
            a=np.asarray(im).astype(np.float32)/255; a[...,:3]*=a[...,3:]; a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); al=np.maximum(a[...,3:],1e-4); a[...,:3]=np.where(a[...,3:]>0,a[...,:3]/al,0); out=a.copy()
            if o.get('rot'): out=np.rot90(out).copy()
            if 'gris' in o:   # fond de studio : un dégradé, plus clair en haut à gauche
                yy,xx=np.mgrid[0:h,0:w]; d=np.hypot((xx/w-.3)*1.1,(yy/h-.12)*.95); v=o['gris']; f=np.clip(v*(1.22-.72*d),0,1); f=np.minimum(f,.965)[...,None]; f=f*np.array([1.03,.997,.95] if v>.3 else [1.16,1.,.86]); out=out[...,:3]*out[...,3:]+np.clip(f,0,1)*(1-out[...,3:]); out+=np.random.default_rng(2).normal(0,.004,out.shape[:2])[...,None]
                Image.fromarray((np.clip(out,0,1)*255+.5).astype('uint8'),'RGB').save(D+n+'.webp',quality=q,method=5); print(n,os.path.getsize(D+n+'.webp')//1024,'Ko',flush=True); continue
            Image.fromarray((np.clip(out,0,1)*255+.5).astype('uint8'),'RGBA').save(D+n+'.webp',quality=q,method=5,alpha_quality=90); print(n,os.path.getsize(D+n+'.webp')//1024,'Ko',flush=True)
        b.close()
main()
