"""rendus de scenes3.py -> images et video du site"""
import os, glob, subprocess, numpy as np, cv2
from PIL import Image
from tone import tone
from export2 import rgba, neuf
D=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'images', ''); O=os.path.dirname(os.path.abspath(__file__))+'/out/n/'
T={'trio':(.10,.87,1.08,.45),'pieces':(.09,.90,1.14,.45),'pieces-p':(.09,.90,1.14,.45),'ecrin':(.08,.84,1.1,.45),'aiguilles':(.05,.82,1.15,.42),'index':(.06,.84,1.08,.4),
 'fin-cotes':(.06,.86,1.25,.4),'fin-perlage':(.06,.86,1.25,.4),'fin-anglage':(.06,.86,1.25,.4),'fin-soleillage':(.02,.50,.92,.3),'fin-azurage':(.06,.86,1.2,.4),'fin-satin':(.05,.84,1.15,.4)}
def photos():
    for n,t in T.items():
        p=O+n+'.png'; dst=D+n.replace('pieces-p','pieces-mobile')+'.webp'
        if not os.path.exists(p) or not neuf(p,dst): continue
        o,_=tone(p,*t); g=np.random.default_rng(3).normal(0,1.1,o.shape); Image.fromarray(np.clip(o+g,0,255).astype(np.uint8)).convert('RGB').save(dst,quality=86,method=5); print(n,o.shape,os.path.getsize(dst)//1024,'Ko')
def plans():
    for n,t in (('plan',(.045,.82,1.05,.35)),('plan-esterel',(.045,.82,1.05,.35)),('plan-rade',(.045,.82,1.05,.35)),('profil',(.08,.92,1.3,.45)),('profil-esterel',(.03,.80,1.1,.4))):
        p=O+n+'.png'
        if os.path.exists(p) and neuf(p,D+n+'.webp'): o,al=tone(p,*t); rgba(o,al,D+n+'.webp',88); print(n,os.path.getsize(D+n+'.webp')//1024,'Ko')
def nuit():
    os.makedirs(D+'nuit',exist_ok=True)
    for p in sorted(glob.glob(O+'nuit_*.png')):
        dst=D+'nuit/'+p[-6:-4]+'.webp'
        if neuf(p,dst):
            o,al=tone(p,.012,.55,.96,.3); o=cv2.resize(o,(900,900),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(900,900),interpolation=cv2.INTER_AREA); rgba(o,al,dst,80)
def video():
    F=sorted(glob.glob(O+'bal_*.png'))
    if len(F)<25: return
    V=os.path.dirname(os.path.abspath(__file__))+'/../../public/video/'; os.makedirs(V,exist_ok=True)
    ims=[tone(p,.05,.86,1.2,.42)[0] for p in F]; seq=ims+ims[-2:0:-1]
    pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','gray','-s','880x880','-r','24','-i','-','-c:v','libx264','-profile:v','high','-pix_fmt','yuv420p','-crf','21','-preset','slow','-movflags','+faststart','-an',V+'balancier.mp4'],stdin=subprocess.PIPE)
    for i in seq: pr.stdin.write(i.tobytes())
    pr.stdin.close(); pr.wait(); Image.fromarray(ims[8]).convert('RGB').save(D+'balancier.webp',quality=86,method=5); print('video',os.path.getsize(V+'balancier.mp4')//1024,'Ko')
if __name__=='__main__': photos(); plans(); nuit(); video()
