"""écrit les photos portées du site"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,glob,os; sys.path.insert(0,LAB+'porte')
from compose4 import *; from PIL import Image
S=LAB+'../public/images/5/porte/'; I0=LAB+'poignet/'
def ecrire(a,f,q): Image.fromarray(a[...,::-1]).save(f,quality=q,method=5)
n=0
for f in sorted(glob.glob(I0+'out/*.npy')):
    k=os.path.basename(f)[:-4]; p=k.split('-')[0]; b=S+k+'.webp'
    if os.path.exists(b) and os.path.getmtime(b)>os.path.getmtime(f): continue
    I=poser(p,f); ecrire(cadre(I,p,'large',min(1920,CADRES[p]['large'][2])),b,84); n+=1
    if k=='costume-instant-pellicule': ecrire(cadre(I,p,'pano',2300),S+'costume-plan.webp',82); ecrire(cadre(I,p,'large',1200),S+'costume-plan-tel.webp',82)
print(n,len(os.listdir(S)))
