"""les quatre poignets, sans leur ancienne montre. Sortie : base/<nom>-net.png (couleur) et base/<nom>-dessus.png (tissu qui passe devant la montre)"""
import cv2,numpy as np,sys; from comble import comble
from scipy.interpolate import CubicSpline
B='base/'
def masque(sh,p,dil=0):
    m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*8).astype(np.int32)],255,cv2.LINE_8,3); m=m>127
    return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*dil+1,)*2))>0 if dil else m
def courbe(p,n=200):
    p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; return CubicSpline(t,p)(np.linspace(0,t[-1],n))
def sauver(n,net,dessus=None):
    cv2.imwrite(B+n+'-net.png',net)
    if dessus is not None: cv2.imwrite(B+n+'-dessus.png',np.clip(dessus*255,0,255).astype(np.uint8))
def bout(I,box,trou,zone=None,interdit=None,**k):
    x0,y0,x1,y1=box; s=(slice(y0,y1),slice(x0,x1)); J=I.copy(); J[s]=comble(np.ascontiguousarray(I[s]),np.ascontiguousarray(trou[s]),None if zone is None else np.ascontiguousarray(zone[s]),None if interdit is None else np.ascontiguousarray(interdit[s]),**k); return J

def lisse(I,trou,bord):
    """tissu uni : la couleur est prolongée sans pli depuis le bord, la trame est reprise à côté"""
    J=I.astype(np.float32); k=trou; ys,xs=np.where(k); y0,y1,x0,x1=ys.min()-30,ys.max()+30,xs.min()-30,xs.max()+30; s=(slice(y0,y1),slice(x0,x1)); a=J[s].copy(); m=k[s]; ok=(~m)&bord[s]
    def res(a,ok,dedans):
        if min(a.shape[:2])>16:
            z=(a.shape[1]//2,a.shape[0]//2); w=ok.astype(np.float32); ww=cv2.resize(w,z,interpolation=cv2.INTER_AREA); b=cv2.resize(a*w[...,None],z,interpolation=cv2.INTER_AREA)/np.maximum(ww,1e-3)[...,None]; r=res(b,ww>.4,None); a=np.where(ok[...,None],a,cv2.resize(r,a.shape[1::-1],interpolation=cv2.INTER_LINEAR))
        for _ in range(40): a=np.where(ok[...,None],a,cv2.blur(a,(3,3),borderType=cv2.BORDER_REPLICATE))
        return a
    g=res(cv2.GaussianBlur(a,(0,0),3)*0+a,ok&(cv2.erode(ok.astype(np.uint8),np.ones((5,5)))>0),None); out=J.copy(); out[s]=np.where(m[...,None],g,a); return out
def homme():
    I=cv2.imread(B+'homme.png'); H,W=I.shape[:2]; d=lambda P:[(400+x/.9,350+y/.9) for x,y in P]
    old=masque(I.shape,d([(218,350),(232,318),(262,312),(285,320),(296,288),(340,254),(366,268),(384,222),(442,216),(452,240),(540,238),(580,240),(606,250),(660,236),(686,280),(722,290),(732,358),(776,405),(730,452),(730,488),(668,572),(560,668),(500,698),(420,732),(320,746),(296,728),(270,736),(182,792),(160,796),(124,752),(88,662),(52,612),(100,578),(160,532),(154,500),(228,392)]),5)
    # bord de la manchette, prolongé sous l'ancienne montre
    ligne=courbe([(330,1492),(425,1411),(600,1277),(740,1163),(905,1040),(1080,914),(1200,832),(1268,793)]); 
    manche=masque(I.shape,[*ligne,(1330,880),(1500,1160),(1640,1420),(1700,3000),(300,3000),(280,1560)])
    # zones : 1 manchette, 2 peau, 3 fond sombre, 0 le reste (chemise floue derrière)
    zone=np.zeros((H,W),np.uint8)
    peau=masque(I.shape,[(0,0),(930,0),(975,320),(1010,430),(1060,540),(1130,700),(1215,790),(1080,914),(740,1163),(612,1268),(578,1286),(530,1180),(478,1020),(380,850),(230,690),(60,520),(0,440)]); zone[peau]=2
    zone[masque(I.shape,[(0,440),(60,520),(230,690),(380,850),(478,1020),(530,1180),(578,1286),(330,1492),(0,1600)])]=3
    zone[manche]=1
    J=bout(I,(250,250,1500,1650),old,zone)
    trou=cv2.dilate(old.astype(np.uint8),np.ones((31,31)))>0; trou&=manche; F=lisse(I,trou,manche)
    hf=I.astype(np.float32)-cv2.GaussianBlur(I,(0,0),5).astype(np.float32); t=hf[1330:1330+300,760:760+420]; t=np.hstack([t,t[:,::-1]]); t=np.vstack([t,t[::-1]]); H2,W2=t.shape[:2]; T=np.tile(t,(H//H2+1,W//W2+1,1))[:H,:W]
    cl=F.mean(2,keepdims=True); F=F+T*np.clip((252-cl)/28,.1,1)*trou[...,None]; q=cv2.GaussianBlur(trou.astype(np.float32),(0,0),3)[...,None]
    # le bord : une arête nette, l'épaisseur du tissu juste derrière
    dd=cv2.distanceTransform(manche.astype(np.uint8),cv2.DIST_L2,5); omb=(1-.16*np.exp(-((dd-1.5)/2.2)**2)-.05*np.exp(-((dd-15)/2.5)**2))[...,None]
    N=J*(1-q)+F*q; N=np.where(manche[...,None],N*np.where(trou[...,None],omb,1),J); J=np.clip(N,0,255).astype(np.uint8)
    # la manchette, seule : dans l'ancienne montre le tissu est recopié, ailleurs c'est la photo
    a=cv2.GaussianBlur(manche.astype(np.float32),(0,0),1.0)
    sauver('homme',J,a)
def femme():
    I=cv2.imread(B+'femme.png'); H,W=I.shape[:2]; d=lambda P:[(420+x-900,480+y) for x,y in P]
    old=masque(I.shape,d([(1100,352),(1128,345),(1150,300),(1240,246),(1270,186),(1290,182),(1322,112),(1370,112),(1512,170),(1506,268),(1500,262),(1488,310),(1514,400),(1514,520),(1470,590),(1396,640),(1352,690),(1262,712),(1232,670),(1140,612),(1146,572),(1118,520),(1100,420)]),4)
    bord=courbe(d([(1512,168),(1511,240),(1505,340),(1498,440),(1478,540),(1434,612),(1392,662),(1368,720),(1352,778)]))
    manche=masque(I.shape,[*bord,*d([(1400,850),(1450,880),(1560,860),(1700,700),(1700,150),(1560,165)])])
    zone=np.zeros((H,W),np.uint8)
    zone[masque(I.shape,[(0,405),(200,450),(370,470),(500,515),(700,550),(850,600),(935,660),(1010,700),(1000,960),(900,1060),(800,1075),(640,1050),(480,1030),(300,1045),(0,1062)])]=2
    fondh=masque(I.shape,d([(1240,20),(1330,100),(1480,240),(1600,240),(1640,150),(1560,20)]))&~manche&(zone==0); zone[manche]=1; J=bout(I,(330,420,1330,1420),old,zone)
    F=lisse(I,old&fondh,fondh); q=cv2.GaussianBlur((old&fondh).astype(np.float32),(0,0),1.5)[...,None]; g=np.random.default_rng(1).normal(0,2.0,I.shape[:2]).astype(np.float32); F=F+cv2.GaussianBlur(g,(0,0),.9)[...,None]; J=np.clip(J*(1-q)+F*q,0,255).astype(np.uint8); sauver('femme',J,cv2.GaussianBlur(manche.astype(np.float32),(0,0),1.3))
def nuit():
    I=cv2.imread(B+'nuit.png'); I[:,1806:]=I[:,1790:1791]; H,W=I.shape[:2]; d=lambda P:[(150+x/.8182,300+y/.8182) for x,y in P]
    old=masque(I.shape,d([(20,555),(130,575),(255,650),(262,705),(190,800),(60,785),(10,690)]),4)|masque(I.shape,d([(565,66),(580,66),(740,205),(738,240),(712,362),(724,380),(718,430),(716,560),(690,630),(600,712),(470,760),(430,775),(408,762),(290,850),(225,860),(60,745),(36,690),(46,600),(84,576),(108,630),(100,690),(160,740),(250,668),(240,640),(296,600),(296,480),(318,430),(306,405),(336,376),(352,392),(410,345),(500,326),(550,262),(560,240)]),6)
    zone=np.full((H,W),3,np.uint8)
    zone[masque(I.shape,[(0,0),(500,0),(700,170),(850,390),(1040,590),(1200,740),(1185,860),(1120,1040),(960,1420),(828,1760),(490,1330),(270,1030),(100,810),(0,760)])]=2
    J=bout(I,(100,250,1300,1500),old,zone); sauver('nuit',J)
def studio():
    I=cv2.imread(B+'studio.png'); I[:,1720:]=2; H,W=I.shape[:2]; d=lambda P:[(200+x-900,480+y) for x,y in P]
    old=masque(I.shape,d([(1056,355),(1070,340),(1184,316),(1190,298),(1250,296),(1290,250),(1380,206),(1500,204),(1600,250),(1640,304),(1678,312),(1680,400),(1748,478),(1680,560),(1674,582),(1620,580),(1560,630),(1460,662),(1456,692),(1390,692),(1384,662),(1300,630),(1240,572),(1186,572),(1180,556),(1070,560),(1054,460)]),5)
    zone=np.full((H,W),3,np.uint8)
    g=courbe([(388,0),(406,160),(418,330),(422,490),(412,640),(396,760),(394,900),(398,1030),(392,1120),(350,1220),(290,1420),(258,1560)]); dr=courbe([(988,0),(978,120),(958,300),(951,480),(954,640),(956,790),(962,920),(976,1040),(1030,1160),(1090,1300),(1135,1500)])
    zone[masque(I.shape,[*g,*dr[::-1]])]=2
    J=bout(I,(330,560,1120,1300),old,zone); sauver('studio',J)
for n in (sys.argv[1:] or ('homme','femme','nuit','studio')): globals()[n](); print(n,flush=True)
