import cv2, numpy as np
def tone(p, lo, hi, g, s, bg=None):
    a=cv2.imread(p,cv2.IMREAD_UNCHANGED); 
    al=None
    if a.shape[2]==4: al=a[...,3].astype(np.float32)/65535
    x=np.arange(65536,dtype=np.float32)/65535
    y=np.clip((x-lo)/(hi-lo),0,1)**g
    y=y*(1-s)+s*(y*y*(3-2*y))
    lut=(y*255+.5).astype(np.uint8)
    gray=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2GRAY); o=lut[gray]
    return o,al
T={'garoupe-face':(.05,.775,1.0,.35),'garoupe-face-hi':(.05,.775,1.0,.35),'esterel-face':(.03,.80,1.15,.3),'rade-face':(.06,.82,1.05,.35),
'esterel-macro':(.06,.84,1.35,.45),'esterel-macro-p':(.06,.84,1.35,.45),'esterel-crown':(.04,.84,1.2,.4),'shutters':(.10,.86,1.05,.5),'shutters-p':(.10,.86,1.05,.5),'rade-seconds':(.06,.84,1.15,.4),'rade-macro':(.06,.84,1.15,.4),'rade-macro-p':(.06,.84,1.15,.4),
'garoupe-macro':(.10,.86,1.05,.45),'garoupe-lug':(.10,.86,1.05,.45),'eclipse':(.0,.62,1.05,.3),'eclipse-p':(.0,.62,1.05,.3),'profile':(.03,.86,1.15,.4)}
if __name__=='__main__':
    import sys
    W=620; ims=[]
    for n in sys.argv[2:]:
        o,al=tone(f'out/{n}.png',*T[n])
        if al is not None: o=(o*al+(1-al)*float(244)).astype(np.uint8)
        h=int(o.shape[0]*W/o.shape[1]); o=cv2.resize(o,(W,h),interpolation=cv2.INTER_AREA); ims.append(o)
    cols=[[],[],[]]; H=[0,0,0]
    for o in ims:
        i=int(np.argmin(H)); cols[i].append(o); H[i]+=o.shape[0]
    M=max(H); out=np.full((M,W*3),128,np.uint8)
    for i,c in enumerate(cols):
        y=0
        for o in c: out[y:y+o.shape[0],i*W:(i+1)*W]=o; y+=o.shape[0]
    cv2.imwrite(sys.argv[1],out,[1,86])
