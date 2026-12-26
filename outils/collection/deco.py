"""décors gravés : images 16 bits en hauteur, 44 mm de côté"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import numpy as np, cv2; from math import *
N=4096; L=44.; g=(np.arange(N)+.5)/N*L-L/2; X,Y=np.meshgrid(g,-g); X=X.astype(np.float32); Y=Y.astype(np.float32)
def sauve(n,h): h=(h-h.min())/(h.max()-h.min()); cv2.imwrite(LAB+f'collection/out/{n}.png',(h*65535).astype(np.uint16))
# perlage : des cercles qui se recouvrent, posés rang après rang
def perlage(p=1.05,r=.72):
    H=np.zeros((N,N),np.float32); k=N/L; R=int(r*k)+1; yy,xx=np.mgrid[-R:R+1,-R:R+1]; d=np.hypot(xx,yy)/k; s=(np.cos(d*2*pi/.105)*.5*np.clip((r-d)/.08,0,1)-.55*(d/r)**2).astype(np.float32); m=d<r
    j=0; y=-17.5
    while y<17.5:
        x=-17.5+(p/2 if j%2 else 0)
        while x<17.5:
            cx,cy=int((x+L/2)*k),int((L/2-y)*k); a=H[cy-R:cy+R+1,cx-R:cx+R+1]; a[m]=s[m]; x+=p
        y+=p*.86; j+=1
    return H
def faisceau(c,n=150):   # la lumière qui sort de la fenêtre
    a=np.arctan2(Y-c[1],X-c[0]); d=np.hypot(X-c[0],Y-c[1]); t=a*n/(2*pi); f=t-np.floor(t); return (np.abs(f-.5)*2)**1.0*np.clip(d/9,0.05,1)
def cotes(p=1.75,ang=32):
    """côtes de Genève : bandes creusées, chacune rayée par la meule d'un trait en arc"""
    u=X*cos(radians(ang))+Y*sin(radians(ang)); v=-X*sin(radians(ang))+Y*cos(radians(ang)); f=u/p-np.floor(u/p); arc=np.sqrt(np.maximum(0,1.6-(f*1.05)**2))*p
    return np.clip(f/.94,0,1)*.80*np.clip((1-f)/.06,0,1)+.10*np.sin(2*pi*(v+arc)*8.5)
def rayons(c=(0,0),n=240):
    a=np.arctan2(Y-c[1],X-c[0]); return np.cos(a*n)
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or ('perlage','faisceau','cotes'): sauve(k,{'perlage':perlage,'cotes':cotes,'faisceau':lambda:faisceau((-.866*7.6,.5*7.6),180)}[k]())
