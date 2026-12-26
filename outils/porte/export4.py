"""écrit les images du site : export4.py [filtre]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,os,glob,cv2,numpy as np; from PIL import Image; from compose4 import *
S=LAB+'../public/images/3/porte/'; PLAN={'chemise':['instant'],'costume':['noir'],'soie':['seance']}; n=0
def ecrire(a,f,q): Image.fromarray(a[...,::-1]).save(f,quality=q,method=5)
for f in sorted(glob.glob(LAB+'porte/out/*.npy')):
    k=os.path.basename(f)[:-4]; p,reste=k.split('-',1)
    if len(sys.argv)>1 and not any(x in k for x in sys.argv[1:]): continue
    b=S+p+'-large-'+reste+'.webp'; pl=S+p+'-plan-'+reste+'.webp'; veut=reste.split('-')[0] in PLAN[p] or (p=='costume' and reste.startswith('instant-acier-pellicule'))
    if os.path.exists(b) and os.path.getmtime(b)>max(os.path.getmtime(f),os.path.getmtime(LAB+'porte/compose4.py'),os.path.getmtime(B+F_[p])): continue
    I=poser(p,f); ecrire(cadre(I,p,'large',min(1920,CADRES[p]['large'][2])),b,84); n+=1
    if veut: ecrire(cadre(I,p,'pano',{'chemise':2000,'costume':2300,'soie':1900}[p]),pl,82)
print(n,'versions',len(os.listdir(S)))
