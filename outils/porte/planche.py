"""planche.py sortie poignet taille [filtre] : toutes les versions déjà calculées, de près"""
import sys,glob,os; from compose4 import *
out,p,t=sys.argv[1:4]; F=sys.argv[4] if len(sys.argv)>4 else ''
L=[f for f in sorted(glob.glob(f'out/{p}-*-{t}.npy')) if F in f][:12]; X={'chemise':((-27,29),(42,-24)),'costume':((-39,30),(31,-34)),'soie':((-26,26),(33,-34))}[p]; T=[]
for f in L: z=zoom(poser(p,f),p,*X,470); T.append(z); print(os.path.basename(f))
n=4; h=T[0].shape[0]; cv2.imwrite(out,np.vstack([np.hstack((T[i:i+n]+[np.zeros_like(T[0])]*n)[:n]) for i in range(0,len(T),n)]),[1,90])
