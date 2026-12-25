"""le faisceau d'un projecteur, vu de côté dans le noir : derrière la montre, puis un voile devant"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import cv2,numpy as np; from PIL import Image
D=LAB+'../public/images/3/'; W,H=2200,1400; r=np.random.default_rng(12); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); ax,ay=2330.,-120.; dx,dy=ax-xx,yy-ay; d=np.hypot(dx,dy); a=np.degrees(np.arctan2(dy,dx)); c=41.; u=(a-c)/11.
def bruit(e,s,g): n=cv2.resize(r.normal(0,1,(int(H/e[1])+2,int(W/e[0])+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); return cv2.GaussianBlur(n,(0,0),g)*s
# des rais un peu inégaux, comme l'image projetée les découpe
t=np.interp(a.ravel(),np.linspace(20,64,160),np.clip(1+cv2.GaussianBlur(r.normal(0,1,(160,1)).astype(np.float32),(0,0),1.4).ravel()*.55,.25,1.9)).reshape(H,W).astype(np.float32)
bord=1/(1+np.exp((np.abs(u)-1)*16)); fum=1+bruit((420,150),.12,46)+bruit((60,46),.05,9); F=bord*(.55+.45*t)*np.clip(fum,.3,2)*(520/(d+260))**.85; halo=np.exp(-(u/1.9)**2)*(420/(d+300))**1.1*.35
I=F*.40+halo*.55; po=np.zeros((H,W),np.float32)
for k in range(620):
    x,y=r.uniform(0,W),r.uniform(0,H); i=int(y),int(x)
    if bord[i]<.4: continue
    s=r.choice([.8,1.2,1.8,3.2,6.5],p=[.42,.3,.17,.08,.03]); q=int(s*4)+2; Y,X=np.mgrid[-q:q+1,-q:q+1]; b=np.exp(-(X**2+Y**2)/(2*s*s))*r.uniform(.12,.75)/(1+.28*s); y0,x0=i[0]-q,i[1]-q
    if y0<0 or x0<0 or y0+2*q+1>H or x0+2*q+1>W: continue
    po[y0:y0+2*q+1,x0:x0+2*q+1]+=b.astype(np.float32)*min(1,(700/(d[i]+200)))
def ecrire(n,v,fond): c_=np.array([1.0,.85,.64],np.float32); o=1-np.exp(-(v[...,None]*c_)*1.25); o=np.sqrt(np.clip(o,0,1)); o=np.maximum(o,0)*(1-fond)+fond; o+=r.normal(0,.006,(H,W,1)); Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(D+n,quality=84,method=5)
ecrire('faisceau.webp',I+po,np.array([.031,.020,.016],np.float32)); ecrire('faisceau-devant.webp',F*.055+po*.30,np.float32(0))
