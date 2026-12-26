import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,LAB+'porte')
from compose4 import *
def vue(k,q='large',W=900,d='out'): p=k.split('-')[0]; I=poser(p,LAB+f'poignet/{d}/{k}.npy'); return cadre(I,p,q,W) if q!='zoom' else zoom(I,p,W=W)
if __name__=='__main__':
    q,W,out,*L=sys.argv[1:]; W=int(W); ims=[vue(k,q,W) for k in L]; h=min(i.shape[0] for i in ims); cv2.imwrite(out,np.hstack([i[:h] for i in ims]),[1,92])
