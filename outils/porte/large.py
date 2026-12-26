"""le costume : la photo entière à la définition du détail, avec la retouche à sa place"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np
B=LAB+'porte/base/'; A=cv2.imread(LAB+'porte-lumiere/base/costume.png'); h=cv2.imread(LAB+'porte-base/base/homme.png'); n=cv2.imread(B+'costume-net.png')
s=cv2.SIFT_create(6000); g=lambda a:cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); k1,d1=s.detectAndCompute(g(h),None); k2,d2=s.detectAndCompute(g(A),None)
m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.7*b.distance]; p=np.float32([k1[x.queryIdx].pt for x in m]); q=np.float32([k2[x.trainIdx].pt for x in m]); M,ok=cv2.estimateAffinePartial2D(p,q,ransacReprojThreshold=1.5)
k=float(np.hypot(M[0,0],M[1,0])); print('points',len(m),int(ok.sum()),M,k)
# grand cadre : l'échelle du détail, sans rotation
W,H=round(A.shape[1]/k),round(A.shape[0]/k); G=cv2.resize(A,(W,H),interpolation=cv2.INTER_CUBIC); T=M.copy(); T/=k      # détail -> grand
w=lambda a,f=cv2.INTER_CUBIC,b=0:cv2.warpAffine(a,T,(W,H),flags=f,borderValue=b); ho=w(h); ne=w(n); de=w(cv2.imread(B+'costume-dessus.png',0),cv2.INTER_LINEAR); mc=w(cv2.imread(B+'costume-manche.png')); v=w(np.full(h.shape[:2],255,np.uint8),cv2.INTER_NEAREST)
v=cv2.erode((v>0).astype(np.uint8),np.ones((9,9)),borderValue=1); f=np.clip(cv2.distanceTransform(cv2.copyMakeBorder(v,1,1,0,0,cv2.BORDER_CONSTANT,value=1),2,5)[1:-1]/90,0,1); f=(f*f*(3-2*f))[...,None]
z=(v>0)&(np.abs(ho.astype(int)-G.astype(int)).max(2)<30); e=(G.astype(np.float32)-ho)[z].mean(0); print('écart de ton',e)
O=G*(1-f)+(ne.astype(np.float32)+e)*f; Mc=G*(1-f)+(mc.astype(np.float32)+e)*f
cv2.imwrite(B+'costume-grand.png',np.clip(O,0,255).astype(np.uint8)); cv2.imwrite(B+'costume-grand-manche.png',np.clip(Mc,0,255).astype(np.uint8)); cv2.imwrite(B+'costume-grand-dessus.png',de); np.save(B+'costume-grand.npy',T); print(W,H,T)
