import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import ctypes,numpy as np,cv2
_l=ctypes.CDLL(LAB+'porte-base/libcomble.so'); P=4
def comble(img,trou,zone=None,interdit=None,niveaux=5,iters=(14,10,8,5,3),pm=4):
    """img uint8 HxWx3 ; trou bool ; zone uint8 (0..7) : on ne copie que de la même zone ; interdit bool : jamais copié"""
    zone=np.zeros(trou.shape,np.uint8) if zone is None else zone; interdit=trou if interdit is None else (interdit|trou)
    pyr=[]
    for l in range(niveaux):
        s=2**l; sz=(max(trou.shape[1]//s,2*P+3),max(trou.shape[0]//s,2*P+3))
        w=(~interdit).astype(np.float32); a=cv2.resize(img.astype(np.float32)*w[...,None],sz,interpolation=cv2.INTER_AREA); ww=cv2.resize(w,sz,interpolation=cv2.INTER_AREA); t=cv2.resize(trou.astype(np.float32),sz,interpolation=cv2.INTER_AREA)>.02; it=ww<.98
        z=cv2.resize(zone,sz,interpolation=cv2.INTER_NEAREST); im=a/np.maximum(ww,1e-3)[...,None]; o=cv2.resize(img.astype(np.float32),sz,interpolation=cv2.INTER_AREA); im=np.where((ww>.02)[...,None],im,o); pyr.append((im.astype(np.float32),t,it,z))
    N=None; prev=None
    for l in range(niveaux-1,-1,-1):
        im,t,it,z=pyr[l]; H,W=t.shape; im=np.ascontiguousarray(im.copy())
        ok=cv2.erode((~it).astype(np.uint8),np.ones((2*P+1,)*2),borderValue=0); ok[:P]=ok[-P:]=0; ok[:,:P]=ok[:,-P:]=0
        if prev is None:
            im8=np.clip(im,0,255).astype(np.uint8); im=np.where(t[...,None],cv2.inpaint(im8,t.astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32),im)
        else: im=np.where(t[...,None],cv2.resize(prev,(W,H),interpolation=cv2.INTER_CUBIC),im)
        d=cv2.distanceTransform(t.astype(np.uint8),cv2.DIST_L2,3); wt=np.power(1.3,-np.minimum(d,30)).astype(np.float32)
        if N is None: n=np.zeros((H,W),np.int32); init=0
        else:
            hh,ww2=N.shape; yy,xx=np.mgrid[0:H,0:W]; a=N[np.minimum(yy//2,hh-1),np.minimum(xx//2,ww2-1)]; v=np.clip(a//ww2*2+yy%2,P,H-P-1); u=np.clip(a%ww2*2+xx%2,P,W-P-1); n=np.where(a>=0,v*W+u,-1).astype(np.int32); init=1
        im=np.ascontiguousarray(im.astype(np.float32)); n=np.ascontiguousarray(n); tt=np.ascontiguousarray(t.astype(np.uint8)); z=np.ascontiguousarray(z)
        p=lambda a,ty: a.ctypes.data_as(ctypes.POINTER(ty))
        _l.comble(p(im,ctypes.c_float),p(tt,ctypes.c_uint8),p(ok,ctypes.c_uint8),p(z,ctypes.c_uint8),p(wt,ctypes.c_float),p(n,ctypes.c_int),H,W,iters[niveaux-1-l],pm,init); prev=im; N=n
    f=cv2.GaussianBlur(cv2.dilate(trou.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),1.2)[...,None]; return np.clip(img*(1-f)+prev*f,0,255).astype(np.uint8)
