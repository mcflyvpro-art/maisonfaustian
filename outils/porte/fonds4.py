"""les fonds, sans leur ancienne montre. Chaque matière est refaite seule (peau, fond, tissu) : la lumière est prolongée depuis les bords,
le grain est repris sur la même matière, puis les couches se recouvrent dans l'ordre, avec le bord relevé sur la photo."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,cv2,numpy as np; sys.path.insert(0,LAB+'porte-base'); from comble import comble
from scipy.interpolate import CubicSpline
B2=LAB+'porte-base/base/'; B=LAB+'porte/base/'
DBG=[]
def masque(sh,p,dil=0):
    m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*16).astype(np.int32)],255,cv2.LINE_8,4); m=m>127
    return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*dil+1,)*2))>0 if dil else m
def doux(sh,p,s):
    m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*16).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),s)
def courbe(p,n=240): p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; return CubicSpline(t,p)(np.linspace(0,t[-1],n))
def prolonge(a,ok,pas=3):
    """la lumière, tendue comme une membrane entre les bords connus (équation de Laplace, résolue exactement)"""
    import scipy.sparse as sp; from scipy.sparse.linalg import spsolve
    H,W=ok.shape; z=(W//pas,H//pas); w=ok.astype(np.float32); ww=cv2.resize(w,z,interpolation=cv2.INTER_AREA); b=cv2.resize(a.astype(np.float32)*w[...,None],z,interpolation=cv2.INTER_AREA)/np.maximum(ww,1e-4)[...,None]; k=ww>.5; h,l=k.shape; idx=-np.ones((h,l),int); u=~k; idx[u]=np.arange(u.sum()); n=int(u.sum()); ys,xs=np.where(u); R,C,V=[],[],[]; B=np.zeros((n,3)); dg=np.zeros(n)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        y,x=ys+dy,xs+dx; ins=(y>=0)&(y<h)&(x>=0)&(x<l); i=np.where(ins)[0]; dg[i]+=1; j=idx[y[i],x[i]]; m=j>=0; R.append(i[m]); C.append(j[m]); V.append(-np.ones(m.sum())); np.add.at(B,i[~m],b[y[i][~m],x[i][~m]])
    A=sp.csr_matrix((np.r_[dg+1e-6,np.concatenate(V)],(np.r_[np.arange(n),np.concatenate(R)],np.r_[np.arange(n),np.concatenate(C)])),shape=(n,n)).tocsc(); X=spsolve(A,B); b[u]=X.reshape(-1,3) if n else b[u]; g=cv2.resize(b,(W,H),interpolation=cv2.INTER_CUBIC); f=cv2.GaussianBlur(cv2.erode(ok.astype(np.uint8),np.ones((7,7))).astype(np.float32),(0,0),2.5)[...,None]; return a*f+g*(1-f)
def copie(R,ok,zones,sh,plume=9):
    """le grain, copié d'un seul tenant depuis la peau voisine : (contour, décalage)"""
    out=np.ones_like(R); p=np.zeros(sh[:2],np.float32)
    for poly,(dx,dy) in zones:
        M=np.float32([[1,0,-dx],[0,1,-dy]]); r=cv2.warpAffine(np.where(ok[...,None],R,1).astype(np.float32),M,(sh[1],sh[0]),borderValue=(1,1,1)); m=doux(sh,poly,plume); out=out*(1-m[...,None])+r*m[...,None]; p=np.maximum(p,m)
    return out,p
def couche(I,trou,ici,s=9,grain=None,force=1.,forme=None,zones=None):
    """une matière refaite dans tout le trou (et un peu au-delà de son bord). ici : où elle est vraiment visible ; grain : où prendre son grain"""
    ok=ici&~trou; ok=cv2.erode(ok.astype(np.uint8),np.ones((7,7)))>0; F=I.astype(np.float32)+1
    f=lambda a:cv2.GaussianBlur(a,(0,0),s); w=f(ok.astype(np.float32)); LF=f(F*ok[...,None])/np.maximum(w,1e-4)[...,None]; bon=ok&(w>.55); L=prolonge(np.where(bon[...,None],LF,0),bon)
    r=np.where(ok[...,None],F/np.maximum(np.where(w[...,None]>.02,LF,1),1),1.)
    if zones is not None: n,_=copie(r,ok,zones,I.shape); DBG.append((L,bon,LF)); return np.clip(L*(1+(n-1)*force)-1,0,255)
    r8=np.clip(r*110,0,255).astype(np.uint8); src=ok if grain is None else ok&grain; vide=(~ok)&(cv2.dilate(((trou&(ici if forme is None else forme))).astype(np.uint8),np.ones((25,25)))>0)
    n=comble(np.ascontiguousarray(r8),np.ascontiguousarray(vide),None,np.ascontiguousarray(~src)).astype(np.float32)/110; return np.clip(L*(1+(n-1)*force)-1,0,255)
def glisse(I,trou,ici,forme,pas,nmax=5,s=9,plume=5,seuil=.6,gris=False):
    """la peau est reprise plus haut sur le bras, dans l'axe du bras : même grain, mêmes poils, même lumière d'un bord à l'autre.
    Une membrane efface l'écart de lumière au raccord."""
    H,W=trou.shape; ok=cv2.erode((ici&~trou).astype(np.uint8),np.ones((7,7)))>0; F=I.astype(np.float32); f=lambda a,q=s:cv2.GaussianBlur(a,(0,0),q); reste=~ok; S=np.zeros_like(F); P=np.zeros((H,W),np.float32)
    for m in range(1,nmax+1):
        M=np.float32([[1,0,-m*pas[0]],[0,1,-m*pas[1]]]); k=cv2.warpAffine(ok.astype(np.uint8),M,(W,H))>0; c=cv2.warpAffine(F,M,(W,H)); pris=k&reste; w=f((cv2.dilate(pris.astype(np.uint8),np.ones((2*plume+1,)*2))>0).astype(np.float32),plume)*cv2.erode(k.astype(np.uint8),np.ones((3,3))); w=np.where(k,np.maximum(w,1e-4),0); S+=c*w[...,None]; P+=w; reste&=~k
    v=P>1e-3; S=S/np.maximum(P,1e-6)[...,None]; wv=f(v.astype(np.float32)); LS=f(S*v[...,None])/np.maximum(wv,1e-4)[...,None]; wo=f(ok.astype(np.float32)); LI=f(F*ok[...,None])/np.maximum(wo,1e-4)[...,None]
    bon=ok&(wo>seuil)&v&(wv>.6); R=np.where(bon[...,None],np.log((LI+3)/(LS+3)),0); g=prolonge(R,bon); g=g.mean(2,keepdims=True)+0*g if gris else g; base=(S+3)*np.exp(np.clip(g,-1.2,1.2))-3
    # là où rien n'a pu être repris (sous la montre, au ras du bord), la lumière seule est prolongée
    Lb=np.where(bon[...,None],LI,0); vv=v&(wv>.6)&~ok; Lb=np.where(vv[...,None],(LS+3)*np.exp(np.clip(g,-1.2,1.2))-3,Lb); L=prolonge(Lb,bon|vv); a=f(cv2.erode(v.astype(np.uint8),np.ones((5,5))).astype(np.float32),2)[...,None]*v[...,None]; return np.clip(base*a+L*(1-a),0,255)
def tissu(I,trou,ici,motif,seuil=252.,pente=28.):
    """tissu : la lumière est prolongée, la trame est copiée sur un morceau bien éclairé"""
    ok=ici&~trou; ok=cv2.erode(ok.astype(np.uint8),np.ones((9,9)))>0; F=I.astype(np.float32); f=lambda a:cv2.GaussianBlur(a,(0,0),6); w=f(ok.astype(np.float32)); LF=f(F*ok[...,None])/np.maximum(w,1e-4)[...,None]; bon=ok&(w>.6); L=prolonge(np.where(bon[...,None],LF,0),bon)
    y0,y1,x0,x1=motif; hf=F-cv2.GaussianBlur(F,(0,0),5); t=hf[y0:y1,x0:x1]; t=np.hstack([t,t[:,::-1]]); t=np.vstack([t,t[::-1]]); H,W=ici.shape; T=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W]; cl=L.mean(2,keepdims=True); return np.clip(L+T*np.clip((seuil-cl)/pente,.1,1),0,255)
def fondre(I,C,trou,s=2.2):
    m=cv2.GaussianBlur(cv2.dilate(trou.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),s)[...,None]; return I*(1-m)+C*m
def boite(F,box):
    x0,y0,x1,y1=box; return (slice(y0,y1),slice(x0,x1))
def costume():
    I=cv2.imread(B2+'homme.png'); s=boite(I,(250,250,1500,1650)); J=I[s]; O=np.array([250,250.]); q=lambda P:np.array(P,float)-O; sh=J.shape; d=lambda P:q([(400+x/.9,350+y/.9) for x,y in P])
    old=masque(sh,d([(218,350),(232,318),(262,312),(285,320),(296,288),(340,254),(366,268),(384,222),(442,216),(452,240),(540,238),(580,240),(606,250),(660,236),(686,280),(722,290),(732,358),(776,405),(730,452),(730,488),(668,572),(560,668),(500,698),(420,732),(320,746),(296,728),(270,736),(182,792),(160,796),(124,752),(88,662),(52,612),(100,578),(160,532),(154,500),(228,392)]),7)
    old|=masque(sh,q([(1196,690),(1212,690),(1262,700),(1270,745),(1330,735),(1335,772),(1262,800),(1225,790),(1180,725)]),3)      # poils qui passaient sur l'ancien bracelet
    ligne=courbe(q([(330,1492),(425,1411),(560,1300),(620,1257),(735,1175),(905,1064),(1080,945),(1196,857),(1250,806),(1268,793)]),400); ligne[60:-14]=np.stack([cv2.GaussianBlur(ligne[:,k:k+1].astype(np.float64),(1,61),11)[:,0] for k in (0,1)],1)[60:-14]; man=[*ligne,*q([(1330,880),(1500,1160),(1640,1420),(1700,3000),(300,3000),(280,1560)])]; manche=masque(sh,man)
    droite=courbe(q([(1000,435),(1035,490),(1060,535),(1085,580),(1107,625),(1130,672),(1152,718),(1174,766),(1194,815),(1212,870)])); gauche=courbe(q([(300,752),(380,840),(427,890),(450,935),(475,975),(499,1007),(527,1062),(555,1117),(581,1170),(603,1215),(613,1262)]))
    pe=[*q([(300,200),(930,200),(975,380)]),*droite,*q([(1200,1000),(740,1230),(620,1300)]),*gauche[::-1]]; peau=masque(sh,pe)
    peau&=~manche; fd=~masque(sh,pe)&~manche; forme=masque(sh,pe)
    P=glisse(J,old,peau,forme,(-80,-157),seuil=.35); print('peau',flush=True)
    # derrière : la chemise floue et le revers bleu, chacun prolongé seul, puis un bord flou comme sur la photo
    dedans=masque(sh,q([(425,1335),(450,1318),(505,1270),(560,1218),(600,1180),(640,1180),(640,1300),(560,1330)])); trouf=(cv2.dilate(old.astype(np.uint8),np.ones((13,13)))>0)&~dedans|old; fd&=~dedans; rev=courbe(q([(1345,410),(1312,500),(1282,590),(1250,682),(1228,745),(1206,810),(1185,880)])); bleu=masque(sh,[*rev,*q([(1500,900),(1500,250),(1400,250)])]); db=cv2.distanceTransform(bleu.astype(np.uint8),2,5)-cv2.distanceTransform((~bleu).astype(np.uint8),2,5); dr=np.mgrid[0:sh[0],0:sh[1]][1]>600
    f=lambda z,s_:(lambda ok:(lambda w,A:prolonge(np.where((ok&(w>.5))[...,None],A/np.maximum(w,1e-4)[...,None],0),ok&(w>.5)))(cv2.GaussianBlur(ok.astype(np.float32),(0,0),s_),cv2.GaussianBlur(J*ok[...,None].astype(np.float32),(0,0),s_)))(cv2.erode((z&~trouf).astype(np.uint8),np.ones((5,5)))>0)
    fr=fd&dr&(cv2.dilate(masque(sh,pe).astype(np.uint8),np.ones((41,41)))==0)&(cv2.dilate(manche.astype(np.uint8),np.ones((41,41)))==0); halo=(cv2.dilate(manche.astype(np.uint8),np.ones((41,41)))>0)&fd&dr; Gr=glisse(J,trouf|(fd&dr&~fr&(np.mgrid[0:sh[0],0:sh[1]][0]>600-250)),fr,fd&dr,(43,-123),nmax=3,s=5,gris=True); Gg=f(fd&~dr,3); Gi=glisse(J,old,dedans&~manche,dedans,(-52,49),nmax=3,s=5); G=np.where(dr[...,None],Gr,Gg); rg=np.random.default_rng(4).normal(0,1,(*sh[:2],3)).astype(np.float32); G=G+cv2.GaussianBlur(rg,(0,0),.8)*np.where(dr[...,None],0,3.0); ai=doux(sh,q([(425,1335),(450,1318),(505,1270),(560,1218),(600,1180),(640,1180),(640,1300),(560,1330)]),1.4)[...,None]; G=G*(1-ai)+Gi*ai
    tm=(cv2.dilate(old.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))>0)&manche&(np.mgrid[0:sh[0],0:sh[1]][1]<1258-250); M=tissu(J,tm,manche,(1240-250,1420-250,800-250,1000-250))
    ap=doux(sh,pe,1.1)[...,None]; am=doux(sh,man,1.0)[...,None]; C=G*(1-ap)+P*ap; N=fondre(J.astype(np.float32),C,(old|(trouf&fd))&~manche); 
    dd=cv2.distanceTransform(manche.astype(np.uint8),cv2.DIST_L2,5); om=(1-.13*np.exp(-((dd-1.5)/2.2)**2)-.05*np.exp(-((dd-15)/2.5)**2))[...,None]
    te=cv2.dilate(old.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))>0; te&=(np.mgrid[0:sh[0],0:sh[1]][1]<1262-250); Mf=fondre(J.astype(np.float32),M*om,te,5); D=I.copy(); D[s]=np.clip(N*(1-am)+Mf*am,0,255); cv2.imwrite(B+'costume-net.png',D); a=np.zeros(I.shape[:2],np.uint8); a[s]=np.clip(am[...,0]*255,0,255); a[1500:,400:]=np.maximum(a[1500:,400:],0); cv2.imwrite(B+'costume-dessus.png',a); T=np.clip(Mf,0,255).astype(np.uint8); Q=I.copy(); Q[s]=T; cv2.imwrite(B+'costume-manche.png',Q); np.save(B+'costume-ligne.npy',ligne+O)
def lisse(J,ok,s=3):
    ok=cv2.erode(ok.astype(np.uint8),np.ones((5,5)))>0; w=cv2.GaussianBlur(ok.astype(np.float32),(0,0),s); A=cv2.GaussianBlur(J*ok[...,None].astype(np.float32),(0,0),s); b=ok&(w>.5); return prolonge(np.where(b[...,None],A/np.maximum(w,1e-4)[...,None],0),b)
def grain_de_beaute(I):
    """la source, sans le petit grain de beauté : il ne doit exister qu'une fois"""
    F=I.astype(np.float32); yy,xx=np.mgrid[0:I.shape[0],0:I.shape[1]]; m=np.clip((19-np.hypot(xx-678,yy-640))/6,0,1)[...,None].astype(np.float32); c=cv2.warpAffine(F,np.float32([[1,0,42],[0,1,10]]),I.shape[1::-1]); g=lambda a:cv2.GaussianBlur(a,(0,0),14); return np.clip(F*(1-m)+(c+g(cv2.warpAffine(F,np.float32([[1,0,-42],[0,1,-10]]),I.shape[1::-1]))-g(c)*.5-g(cv2.warpAffine(F,np.float32([[1,0,-42],[0,1,-10]]),I.shape[1::-1]))*.5)*m,0,255).astype(np.uint8)
def soie():
    I=cv2.imread(B2+'femme.png'); s=boite(I,(330,420,1330,1420)); J=I[s]; Js=grain_de_beaute(I)[s]; O=np.array([330,420.]); q=lambda P:np.array(P,float)-O; sh=J.shape; d=lambda P:q([(420+x-900,480+y) for x,y in P])
    old=masque(sh,d([(1100,352),(1128,345),(1150,300),(1240,246),(1270,186),(1290,182),(1322,112),(1370,112),(1512,170),(1506,268),(1500,262),(1488,310),(1514,400),(1514,520),(1470,590),(1396,640),(1352,690),(1262,712),(1232,670),(1140,612),(1146,572),(1118,520),(1100,420)]),7)|masque(sh,q([(640,1040),(760,1110),(790,1200),(900,1165),(945,1100),(985,1060),(960,1000)]),4)
    gauche=courbe(q([(1028,652),(1016,690),(1008,725),(1003,768),(1002,815),(1003,870),(1000,930),(988,990),(965,1045),(935,1088),(909,1122),(899,1160),(898,1200),(885,1236),(871,1258),(895,1290),(945,1345)])); man=[*gauche,*q([(1010,1400),(1330,1400),(1330,700),(1180,690),(1080,655)])]; manche=masque(sh,man)
    haut=courbe(q([(330,466),(448,487),(522,513),(596,531),(670,545),(744,564),(780,575),(818,588),(848,606),(900,626),(960,649),(1010,671),(1040,686)])); bas=courbe(q([(330,1037),(374,1027),(448,1021),(522,1025),(560,1033),(596,1043),(663,1057),(740,1073),(820,1092),(905,1114),(950,1127)])); pe=[*haut,*q([(1100,900)]),*bas[::-1]]; forme=masque(sh,pe); peau=forme&~manche; fd=~forme&~manche; yy,xx=np.mgrid[0:sh[0],0:sh[1]]
    P=glisse(Js,old,peau,forme,(-112,-31),nmax=5,s=9,seuil=.45)
    hb=yy<880-420; rg=np.random.default_rng(5).normal(0,1,(*sh[:2],3)).astype(np.float32); br=cv2.GaussianBlur(rg,(0,0),.9)
    tf=cv2.dilate(old.astype(np.uint8),np.ones((11,11)))>0; pr=cv2.dilate(forme.astype(np.uint8),np.ones((13,13)))>0
    Gh=glisse(J,tf,fd&hb&~(pr&tf),fd&hb,(-62,-52),nmax=3,s=5); Gb=lisse(J,fd&~hb&~tf)+br*3.2; G=np.where(hb[...,None],Gh,Gb)
    tm=(cv2.dilate(old.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35)))>0)&manche; M=tissu(J,tm,manche,(700-420,790-420,1052-330,1112-330),seuil=999)
    ap=doux(sh,pe,1.3)[...,None]; am=doux(sh,man,1.2)[...,None]; C=G*(1-ap)+P*ap; N=fondre(J.astype(np.float32),C,(old|(tf&fd))&~manche)
    dd=cv2.distanceTransform(manche.astype(np.uint8),cv2.DIST_L2,5); om=(1+.10*np.exp(-((dd-5)/4)**2)-.16*np.exp(-((dd-.5)/1.8)**2))[...,None]
    te=cv2.dilate(old.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35)))>0; Mf=fondre(J.astype(np.float32),M*om,te,4); D=I.copy(); D[s]=np.clip(N*(1-am)+Mf*am,0,255); cv2.imwrite(B+'soie-net.png',D); a=np.zeros(I.shape[:2],np.uint8); a[s]=np.clip(am[...,0]*255,0,255); cv2.imwrite(B+'soie-dessus.png',a); Q=I.copy(); Q[s]=np.clip(Mf,0,255); cv2.imwrite(B+'soie-manche.png',Q)
def chemise():
    import poignets as PO
    I=cv2.imread(LAB+'porte-gris/base/base.png'); N0=cv2.imread(LAB+'porte-lumiere/base/chemise-net.png'); s=boite(I,(740,1420,1800,2640)); O=np.array([740,1420.]); J=I[s].copy(); K=N0[s]; q=lambda P:np.array(P,float)-O; sh=J.shape; yy,xx=np.mgrid[0:sh[0],0:sh[1]]
    old=masque(sh,q([(1403,1692),(1427,1688),(1464,1710),(1508,1756),(1558,1800),(1590,1848),(1590,1890),(1564,1955),(1505,2060),(1488,2085),(1500,2115),(1500,2145),(1478,2175),(1255,2375),(1215,2397),(1185,2394),(1155,2380),(1095,2330),(1035,2275),(980,2226),(958,2200),(948,2168),(965,2145),(1050,2088),(1052,2055),(1060,2015),(1090,2003),(1118,2012),(1212,1936),(1248,1890),(1300,1882),(1328,1915),(1396,1765)]),8)
    p=PO.PH['chemise']; C=PO.contour(p,1,np.linspace(-24,26,120))[0]; C=C[(C[:,0]>1000)&(C[:,0]<1250)]; C=C[np.argsort(C[:,0])][::14]; H=PO.contour(p,-1,np.linspace(-24,26,120))[0]; H=H[(H[:,0]>1418)&(H[:,0]<1570)]; H=H[np.argsort(H[:,0])][::12]
    haut=courbe(q([(1240,1380),(1303,1500),(1320,1540),(1345,1590),(1370,1640),(1393,1675),(1410,1700),*H,(1578,1874),(1600,1881),(1625,1898),(1645,1915),(1668,1945)])); bas=courbe(q([(740,2030),(850,2071),(880,2081),(905,2091),(935,2105),(960,2119),(985,2133),*C,(1262,2387),(1285,2412),(1302,2437),(1330,2462)])); pe=[*q([(740,1380)]),*haut,*q([(1700,2050),(1700,2400),(1420,2560)]),*bas[::-1]]; forme=masque(sh,pe)
    # la peau visible, sans la manche
    vis=forme&~masque(sh,q([(1652,1905),(1700,1990),(1712,2070),(1700,2300),(1680,2640),(1800,2640),(1800,1900)]),6)&~masque(sh,q([(1240,2390),(1262,2387),(1420,2560),(1500,2640),(1240,2640)]),3)
    P=glisse(J,old,vis,forme,(-112,-106),nmax=5,s=10,seuil=.45)
    G=K.astype(np.float32); bb=~forme&(yy-(xx-245)*.93>715-0); fb=bb&~masque(sh,q([(1235,2380),(1262,2387),(1500,2640),(1235,2640)]),2); Gb=glisse(J,old,fb,bb,(8,202),nmax=3,s=16,plume=14,gris=True); bas_=(yy-(xx-245)*.93)>715; G=np.where(bas_[...,None],Gb,G)
    ap=doux(sh,pe,1.7)[...,None]; C2=G*(1-ap)+P*ap; diff=(np.abs(K.astype(int)-J.astype(int)).max(2)>4)&~old&~forme; N=fondre(J.astype(np.float32),C2,old,2.5); lg=cv2.dilate(cv2.morphologyEx((diff&(yy<300)&(xx>680)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))),np.ones((9,9)))>0; N=fondre(N,K.astype(np.float32),lg,2)
    D=N0.copy(); D[s]=np.clip(N,0,255); cv2.imwrite(B+'chemise-net.png',D)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
