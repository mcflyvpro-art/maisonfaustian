"""rendus -> dessins du site"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,LAB+'dessin'); from crayon import *; import os,glob
D=LAB+'../public/images/dessin/'
def papier(G,dst,q=62): Image.fromarray(np.clip(G[...,None]*np.array([23,20,18])+(1-G[...,None])*np.array([241,240,236]),0,255).astype(np.uint8)).save(dst,quality=q,method=6); print(dst[len(D):],G.shape,os.path.getsize(dst)//1024,'Ko',flush=True)
def lieux(noms=('luberon','sorgue','niolon','corse')):
    for n in noms:
        a=cv2.imread(LAB+f'dessin/out/lieux/{n}.png',-1); L=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32)/65535
        m=(L>.93).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),2.5); kw=dict(luberon=dict(gamma=.95),sorgue=dict(gamma=.85,egal=.5),niolon=dict(gamma=.9,egal=.45),corse=dict(gamma=1.0))[n]
        G=crayon(L*(1-m)+m*np.clip(L+.2,0,1),1200,**kw); papier(G,D+n+'.webp')
if __name__=='__main__': lieux(sys.argv[1:] or ('luberon','sorgue','niolon','corse'))
