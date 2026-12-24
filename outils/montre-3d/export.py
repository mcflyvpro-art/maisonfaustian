import sys, os, numpy as np
from PIL import Image
from tone import tone, T
D=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'images', '')
N={'garoupe-face':'garoupe-face','garoupe-face-hi':'garoupe-loupe','esterel-face':'esterel-face','rade-face':'rade-face','esterel-macro':'esterel-macro','esterel-macro-p':'esterel-mobile','esterel-crown':'esterel-couronne','shutters':'persiennes','shutters-p':'persiennes-mobile','rade-seconds':'rade-secondes','rade-macro':'rade-macro','rade-macro-p':'rade-mobile','garoupe-macro':'garoupe-macro','garoupe-lug':'garoupe-corne','eclipse':'eclipse','eclipse-p':'eclipse-mobile'}
for src in sys.argv[1:]:
    for k,v in N.items():
        p=f'{src}/{k}.png'
        if not os.path.exists(p): continue
        o,al=tone(p,*T[k])
        if al is not None:
            im=Image.merge('RGBA',[Image.fromarray(o)]*3+[Image.fromarray((al*255+.5).astype(np.uint8))]); im.save(D+v+'.webp',quality=92,alpha_quality=95,method=5)
        else:
            # very light film grain, avoids banding in the gradients
            rng=np.random.default_rng(3); g=rng.normal(0,1.1,o.shape)
            im=Image.fromarray(np.clip(o+g,0,255).astype(np.uint8)).convert('RGB'); im.save(D+v+'.webp',quality=90,method=5)
        print(v,im.size,os.path.getsize(D+v+'.webp')//1024,'ko')
