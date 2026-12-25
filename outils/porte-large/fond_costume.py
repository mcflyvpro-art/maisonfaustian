"""le plan large du costume bleu : la photo entière, et la retouche déjà faite sur le détail (porte2) remise à sa place"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np
A=cv2.imread('base/costume.png')      # la photo entière
B=LAB+'porte-gris/base/'
h=cv2.imread(B+'homme.png'); n=cv2.imread(B+'homme-net.png'); d=cv2.imread(B+'homme-dessus.png',0)
s=cv2.SIFT_create(6000); g=lambda a:cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); k1,d1=s.detectAndCompute(g(h),None); k2,d2=s.detectAndCompute(g(A),None)
m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.7*b.distance]; p=np.float32([k1[x.queryIdx].pt for x in m]); q=np.float32([k2[x.trainIdx].pt for x in m]); M,ok=cv2.estimateAffinePartial2D(p,q,ransacReprojThreshold=2); print('points',len(m),int(ok.sum()),M)
H,W=A.shape[:2]; w=lambda a:cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_AREA if M[0,0]<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); ho=w(cv2.GaussianBlur(h,(0,0),.5)); ne=w(cv2.GaussianBlur(n,(0,0),.5)); de=w(d)
dif=(np.abs(ne.astype(int)-ho.astype(int)).max(2)>3).astype(np.uint8); dif=cv2.morphologyEx(dif,cv2.MORPH_OPEN,np.ones((3,3))); f=cv2.GaussianBlur(cv2.dilate(dif,np.ones((15,15))).astype(np.float32),(0,0),4)[...,None]
z=~(dif>0); e=(A.astype(np.float32)-ho)[z&(cv2.dilate(dif,np.ones((61,61)))>0)].mean(0); print('écart de ton',e)
O=A*(1-f)+(ne.astype(np.float32)+e)*f; O=np.clip(O,0,255).astype(np.uint8)
# quelques poils qui passaient sur l'ancien bracelet, et ne tiennent plus à rien
# le bord du revers est prolongé en suivant sa pente, à partir du tissu juste au-dessus
y0,y1,x0,x1=474,556,1396,1512; yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32); sy=470-(yy-474)*.62; sx=xx+(yy-sy)*.435; src=cv2.remap(O,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC).astype(np.float32)
f=np.clip((yy-474)/6,0,1)*np.clip((xx-x0)/14,0,1)*np.clip((x1-xx)/10,0,1); f*=1-cv2.GaussianBlur(cv2.dilate(de,np.ones((9,9)))[y0:y1,x0:x1].astype(np.float32)/255,(0,0),1.5); f=f[...,None]; O[y0:y1,x0:x1]=np.clip(O[y0:y1,x0:x1]*(1-f)+src*f,0,255).astype(np.uint8)
cv2.imwrite('base/costume-net.png',O); cv2.imwrite('base/costume-dessus.png',de); 
k=M[0,0]; c=M@np.array([893,851,1]); print('centre',c,'mm',12.25*np.hypot(M[0,0],M[1,0]),A.shape); cv2.imwrite('/tmp/v.jpg',cv2.resize(np.clip(O,0,255).astype(np.uint8),(1500,1000),interpolation=cv2.INTER_AREA))
