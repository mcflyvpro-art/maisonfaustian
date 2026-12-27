"""Les trois montres de la collection 2."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
from base3 import *
from math import asin, acos, tan
def IX(): return .10 if IMP['on'] else 0.      # index doubles : un trait que l'imprimante tient
def lisser(p,r=.35): return p.buffer(-r,quad_segs=8).buffer(2*r,quad_segs=8).buffer(-r,quad_segs=8)
def fenetre(c,r0,r1,bras,larg,rot=0.,arr=.35):
    """ouverture en couronne, coupée par des bras : on voit la roue dessous"""
    v=couronne(r1,r0,c=c)
    for k in range(bras): a=rot+2*pi*k/bras; v=v.difference(T(LineString([(0,0),(0,r1+1)]).buffer(larg/2,cap_style='flat'),c,a))
    return v.buffer(-arr,quad_segs=8).buffer(arr,quad_segs=8)
def sous(p,c): return p.intersection(cercle(12.95,-c[0],-c[1],q=96)) if IMP['on'] and hypot(*c)>8 else p      # à l'impression, aucun bout de dent ne dépasse du pont
def roue_(nom,c,N,mo,z0,z1,bras=5,jante=.92,moy=1.0,larg=.42,rot=0.,phase=0.,m='rhodium',bord='rhodium_poli'):
    o=PL(nom,sous(ENG(N,mo,moy,mo*N/2+mo-jante,bras,larg,phase,rot),c),z0,z1,m,bord,.035,at=c); REG[-1].update(dents=N,mod=mo,c=c); return o
def axe_(c,z0,z1,r=.42,m='acier_poli'): return TR('axe',[(0,z1),(r*.7,z1),(r,z1-.08),(r,z0)],m,c,28)
def tour_heures(r0,r1,z0,z1,m,bord,trou=None,b=.05):
    if IMP['on']: r1=16.8
    p=couronne(r1,r0,q=120); p=p.difference(trou) if trou is not None else p; return PL('tour_heures',p,z0,z1,m,bord,b)

# =============== L'INSTANT : la croix de Malte au centre, le doigt à dix heures, le vrai balancier à quatre heures
def instant(h=1,m=34,s=8.):
    REG.clear(); F_('platine'); o=[]; C=7.6; a=C/sqrt(2); b=a; rl=4.1; u=Vector(B).normalized(); F=(-u.x*C,-u.y*C); ax=atan2(F[0],F[1]); pin=ax+pi+radians(62)
    # platine ruthénium perlée, ouverte sur le balancier du calibre
    p=cercle(16.6,q=96).difference(cercle(RB+.35,*B,q=48)); o.append(PL('platine',p,-.75,0,'platine_perle','acier_poli',.12,pas=None))
    o.append(PL('cadre',couronne(*((RB+.85,RB+.15) if IMP['on'] else (RB+.52,RB+.26)),c=B),-.05,.42,'acier_satin','acier_poli',.14)); o+=coeur()
    refl=lambda q:(lambda d:(2*d*u.x-q[0],2*d*u.y-q[1]))(q[0]*u.x+q[1]*u.y)
    F,W1,W2,V1,V2=DE.instant_train(C,u,(5.9,6.9),(-.12,9.14)); mo=DE.MOD; r1=mo*34; r2=mo*17; n9,n3,n6=NB(90),NB(32),NB(66); mr=C/(57 if not IMP['on'] else 58); nr=57 if not IMP['on'] else 58
    # la roue du doigt mène les deux pignons ; chacun mène sa grande roue. Les phases partent du doigt
    p9=pin; pw2=DE.suivre(n9,p9,F,n3,W2); pw1=DE.suivre(n3,pw2,W2,n6,W1); pv2=DE.suivre(n9,p9,F,n3,V2); pv1=DE.suivre(n3,pv2,V2,n6,V1)
    F_('roue1'); o.append(roue_('roue',W1,66,mo,.12,.36,5,.85,1.2,.5,.2,pw1)); F_('roue2'); o.append(roue_('pignon',W2,32,mo,.12,.60,4,.70,.6,.34,.4,pw2))
    F_('roue3'); o.append(roue_('pignon',V2,32,mo,.12,.60,4,.70,.6,.34,.1,pv2))
    # le barillet du module : la réserve d'énergie du saut
    F_('ressort'); o.append(PL('barillet',sous(DE.denture(NB(66),mo*66/NB(66),pv1,*((.13,.80,1.15) if IMP['on'] else (.016,))),V1),.08,.30,'rhodium','rhodium_poli',.035,at=V1)); REG[-1].update(dents=66,mod=mo,c=V1); o.append(PL('barillet_jante',couronne(r1-.42,r1-.92),.30,.56,'rhodium','rhodium_poli',.07,at=V1))
    q=spirale(1.1,r1-1.12,*((5.5,.30,.54,.2) if IMP['on'] else (7.5,.30,.54,.11)),'spiral_gris',52); q.location=(*V1,0); o.append(q); REG.append(dict(t='sp',nom='ressort',c=V1,r0=1.1,r1=r1-1.12,n=7.5,z0=.30,z1=.54,e=.3,m='spiral_gris')); o.append(TR('bonde',[(0,.62),(.8,.6),(1.05,.5),(1.05,.28)],'rhodium_poli',V1))
    # deux ponts symétriques par rapport à l'axe doigt, croix, balancier
    F_('ponts'); zone=cercle(13.05,q=96).difference(unary_union([cercle(C-a+3.55,q=64),cercle(RB+1.35,*B,q=48),cercle(6.95+.05*IMP['on'],*F,q=64)])); n=Vector((-u.y,u.x))
    for sg,(w1,w2),rt in ((1,(W1,W2),.5),(-1,(V1,V2),.15)):
        demi=Polygon([tuple(-u*20+n*sg*.35),tuple(u*20+n*sg*.35),tuple(u*20+n*sg*25),tuple(-u*20+n*sg*25)]); z_=lisser(zone.intersection(demi),.5); z_=max(z_.geoms,key=lambda g:g.area) if hasattr(z_,'geoms') else z_
        for c,r,k,l in ((w1,r1-.87-.18*IMP['on'],3,1.15),(w2,r2-.47-.10*IMP['on'],3,.62+.2*IMP['on'])): z_=z_.difference(fenetre(c,1.35 if r>3 else .8,r,k,l,rt+(ax if sg<0 else 0),.3))
        o.append(PL('pont',lisser(z_,.32 if IMP['on'] else .2),.70,1.3,'pont_clair','acier_poli',.22,3))
        for c,r in ((w1,.56),(w2,.40)): o+=RUB(*c,1.31,r)
        for k,(rr_,da) in enumerate(((12.0,-.62),(12.15,.06),(7.6,-.80))):
            aa=atan2(n.x*sg,n.y*sg)+da*sg*1.0; x,y=pol(rr_,aa); o+=VIS(x,y,1.3,.50,'acier_poli',radians(0)+40*k) if z_.contains(cercle(.72,x,y)) else []      # une vis tient toujours dans son pont
    # deux roues égales sous la croix : la seconde du calibre arrive au doigt, tour pour tour
    for c,ph,k_ in ((F,pin,0),((0.,0.),DE.suivre(NB(nr),pin,F,NB(nr),(0.,0.)),1)): F_('renvoi' if k_ else 'doigt'); o.append(roue_('renvoi',c,nr,C/nr,.08,.28,4,.75,1.0,.42,0 if k_ else pi/57,ph))
    # le doigt : une roue d'or, un croissant poli, une goupille de rubis
    F_('doigt'); o.append(roue_('roue_doigt',F,90,mo,.38,.60,6,1.25,1.5,.55,pin,p9)); o.append(axe_(F,.1,1.4,1.5,'rhodium_poli'))
    cr=cercle(rl-.05,q=64).difference(cercle(b+.22,0,C,q=64)).buffer(-.12,quad_segs=8).buffer(.12,quad_segs=8); o.append(PL('croissant',cr,1.48,2.05,'miroir','acier_poli',.17,3,at=F,rot=pin)); o+=RUB(*F,2.06,.55)
    gx,gy=pol(a,pin); o.append(TR('goupille',[(0,2.16),(.3,2.14),(.44,2.0),(.44,.60)],'or_rose',(F[0]+gx,F[1]+gy),40)); o.append(TR('collier',[(.44,1.28),(.72,1.26),(.8,1.18),(.8,.60)],'rhodium_poli',(F[0]+gx,F[1]+gy),40))
    # la croix
    F_('croix'); cx=cercle(b,q=96)
    for k in range(4): cx=cx.difference(T(box(-.5,C-a-.5,.5,9).union(cercle(.5,0,C-a-.5)),(0,0),pi/4+k*pi/2)).difference(cercle(rl,*pol(C,k*pi/2),q=64))
    cx=cx.buffer(-.09,quad_segs=8).buffer(.09,quad_segs=8); o.append(PL('croix',cx.difference(cercle(1.25)),1.48,2.08,'or_rose_satin','or_rose',.2,3,rot=ax)); o.append(TR('moyeu_croix',[(1.0,2.3),(1.32,2.3),(1.5,2.2),(1.5,1.4)],'or_rose')); o.append(axe_((0,0),.0,1.5,1.3))
    # secondes : un arc blanc autour du doigt
    F_('secondes'); ar=couronne(6.72,6.12-.16*IMP['on'],c=F,q=96).difference(cercle(b+.35,q=64)); o.append(PL('secondes',ar,1.95,2.17,'opalin','acier_poli',.05))
    for k in range(0,60,IMP['on']+1):
        an=2*pi*k/60; x,y=pol(6.42,an); 
        if hypot(F[0]+x,F[1]+y)>b+.6: o.append(PL('trait_s',box(-LA(.10)/2 if k%5 else -LA(.18)*.6,-.2,LA(.10)/2 if k%5 else LA(.18)*.6,.2),2.165,2.19,'encre','encre',.004,at=(F[0]+x,F[1]+y),rot=an))
    for da in (-.52,.52): o.append(PL('patte',box(-.55,6.25,.55,7.75),1.60,1.94,'rhodium','rhodium_poli',.05,at=F,rot=ax+da))      # deux pattes portent l'arc : elles sont prises sous le tour d'heures
    # le tour d'heures est une boucle de pellicule : soixante perforations, soixante minutes
    F_('tour'); mord=cercle(6.98+.04*IMP['on'],*F,q=96); pf=unary_union([T(rr(.86,.62,.16,0,15.55,4),(0,0),2*pi*(k+.5)/60) for k in range(60)]); o.append(tour_heures(13.45,16.28,1.92,2.2,'opalin','rhodium_poli',mord.union(pf)))
    o.append(PL('fond_perf',couronne(16.1,15.0,q=96).difference(mord),1.7,1.93,'gris_mat','gris_mat',.02))
    for k in range(12):
        an=2*pi*k/12; x,y=pol(14.3,an)
        if mord.contains(Point(*pol(13.6,an))): continue
        for dx in ((-.36-IX(),.36+IX()) if k==0 else (0,)): o.append(BAT(13.7,15.0,.44+IX() if k==0 else .56,.36,2.2,an,'noir_poli_aig',dx))
    o+=[REH('acier_satin')]
    H=2*pi*(h%12+m/60)/12; M_=2*pi*m/60; F_('heure'); o+=AIG('heure',feuille(8.9,1.42,1.9),2.45,.24,'noir_poli_aig',.86,H); F_('minute'); o+=AIG('minute',feuille(14.5,1.16,2.3),3.04,.22,'noir_poli_aig',.72,M_)
    if not IMP['on']: F_('ponts'); o+=[TXT(t_,.70,'encre',1.312,arc=(r_,radians(77.5)),esp=.24) for t_,r_ in (('MAISON',11.95),('FAUSTIAN',10.75))]
    F_('minute')
    o.append(TR('axe_c',[(0,3.42),(.3,3.4),(.4,3.3),(.4,3.0)],'rhodium_poli',seg=32)); return o
def REH(m): return rehaut3(m)

# =============== LE NOIR : l'obturateur passe devant une lampe ; le mécanisme se lit en ombre chinoise
def noir(h=10,m=9,s=33.):
    REG.clear(); F_('platine'); o=[]; CE=(6.7,11.45)
    o.append(PL('platine',cercle(16.6,q=96).difference(cercle(RB+.3,*B,q=48)),-.75,-.12,'noir_satin','noir_anglage',.1))
    o.append(PL('lampe',cercle(13.35,q=96).difference(cercle(RB+.62,*B,q=48)),-.13,0,'ivoire','ivoire',.02)); o.append(PL('cadre',couronne(RB+.9,RB+.28,c=B),-.1,.38,'noir_poli','noir_anglage',.12)); o+=coeur(serge='rhodium_noir')
    # la mire de l'amorce, imprimée sur la lampe
    libre=cercle(RB+.95,*B)
    for r in CE: o.append(PL('mire',couronne(r+LA(.18)/2,r-LA(.18)/2,q=96).difference(libre),0,.02,'encre','encre',.003))
    for k in range(4): o.append(PL('mire',T(box(-LA(.14)/2,1.5,LA(.14)/2,13.3),(0,0),k*pi/2).difference(libre),0,.02,'encre','encre',.003))
    # rouage noir, posé devant la lumière
    CG=DE.noir_train(); K_=(5,5,6,4,4,5); PH={3:0.}      # même module : chaque roue engrène la suivante
    for i,j in DE.NOIR_P: PH[j]=DE.suivre(NB(DE.NOIR_N[i]),PH[i],CG[i],NB(DE.NOIR_N[j]),CG[j])
    G=[(CG[i],DE.NOIR_N[i],DE.MN*(DE.NOIR_N[i]+2)/2,K_[i],.30) for i in range(6)]
    for i,(c,N,r,k,z) in enumerate(G): F_(f'roue{i}'); o.append(roue_('roue',c,N,DE.MN,z,z+.24,k,.95,1.0 if r>3 else .7,.44,.3*i,PH[i],'noir_poli','noir_anglage')); o.append(axe_(c,0,.7,.36,'noir_poli'))
    # les ponts : des rayons fins qui partent du centre
    F_('ponts'); br=cercle(1.9)
    for c,w in ((G[0][0],1.0),(G[1][0],.85),(G[2][0],.95),(G[4][0],.75),(G[5][0],.85)):
        v=Vector(c); e=v.normalized()*13.0; br=br.union(LineString([(0,0),tuple(v)]).buffer(w*.42,cap_style='flat')).union(cercle(1.05,*c)).union(LineString([tuple(v),tuple(e)]).buffer(w*.34,cap_style='flat'))
    br=br.union(couronne(13.35,12.95 if IMP['on'] else 12.55,q=96)).difference(cercle(RB+1.0,*B)); br=br.buffer(.55,quad_segs=8).buffer(-.55,quad_segs=8); br=max(br.geoms,key=lambda g:g.area) if hasattr(br,'geoms') else br
    o.append(PL('pont',br,.72,1.22,'noir_pont','noir_anglage',.17,3))
    for c,*_ in G[:3]+G[4:]: o+=RUB(*c,1.23,.44,'rhodium_noir')
    for an in (() if IMP['on'] else (radians(338),radians(38),radians(75),radians(160),radians(212),radians(262))): x,y=pol(12.95,an); o+=VIS(x,y,1.2,.36,'acier_poli',degrees(an)+40)
    # l'obturateur : un demi-disque, un tour par minute. Son bord blanc donne la seconde
    F_('obturateur'); S=2*pi*s/60; dq=cercle(12.35,q=128).intersection(box(0,-20,20,20)).union(cercle(2.0)); dq=dq if IMP['on'] else dq.union(couronne(12.35,11.92,q=128))
    o.append(PL('obturateur',dq,1.72,1.96,'soleil_noir','noir_anglage',.06,2,rot=S))
    for r in CE: 
        if r<11.9: o.append(PL('cercle_o',couronne(r+LA(.16)/2,r-LA(.16)/2,q=96).intersection(box(.12,-20,20,20)),1.955,1.985,'blanc','blanc',.004,rot=S))
    o.append(PL('seconde',box(.02,2.0,.26,12.2),1.955,1.99,'blanc','blanc',.004,rot=S)); o.append(PL('seconde2',box(.02,-12.2,.12,-2.0),1.955,1.985,'blanc','blanc',.004,rot=S)); o.append(TR('moyeu_o',[(1.0,2.2),(1.5,2.19),(1.7,2.08),(1.7,1.6)],'noir_poli'))
    F_('tour')
    # tour d'heures noir
    if IMP['on']: o.append(PL('fente',couronne(12.9,12.2,q=96).intersection(T(box(-.5,-20,20,20),(0,0),S)),.8,1.35,'noir_mat','noir_mat',.05))
    o.append(tour_heures(12.75,16.3,1.95,2.2,'noir_satin','noir_anglage'))
    for k in range(60):
        if k%5: o.append(PL('trait_m',T(box(-LA(.09)/2,15.2,LA(.09)/2,15.95),(0,0),2*pi*k/60),2.195,2.22,'blanc','blanc',.003))
    for k in range(12):
        an=2*pi*k/12
        for dx in ((-.42-IX()/2,.42+IX()/2) if k==0 else (0,)): 
            o.append(BAT(13.3,15.95,.62 if k else .56,.34,2.2,an,'acier_poli',dx)); o.append(PL('lume',T(box(dx-.13,13.62,dx+.13,15.6),(0,0),an),2.44,2.56,'ivoire','ivoire',.01))
    o+=[REH('noir_satin')]
    H=2*pi*(h%12+m/60)/12; M_=2*pi*m/60
    for nom,L_,w,z,an,mo in (('heure',8.8,1.55,2.47,H,1.0),('minute',14.6,1.3,3.04,M_,.8)):
        F_(nom); p=Polygon([(-w*.30,0),(-w/2,L_*.72),(0,L_),(w/2,L_*.72),(w*.30,0)]).union(box(-.22,-2.6,.22,.4)); o+=AIG(nom,p,z,.24,'acier_poli',mo,an); o.append(PL('lume',T(Polygon([(-w*.15,L_*.32),(-w*.27,L_*.71),(0,L_*.89),(w*.27,L_*.71),(w*.15,L_*.32)]),(0,0),an),z+.23,z+.27,'ivoire','ivoire',.01))
    o.append(TR('axe_c',[(0,3.5),(.3,3.48),(.4,3.36),(.4,3.0)],'noir_poli',seg=32)); return o

# =============== LA SÉANCE : deux bobines et le vrai balancier, trois cercles égaux à 120 degrés
P1=(0.,8.72); P2=(-7.55,-4.36); RBO=6.75
def brin(p,*bob):
    """à l'impression : le film quitte la bobine en s'amincissant, sans crochet"""
    d=[cercle(r,*c,q=96) for c,r in bob]; u=unary_union([p]+d).buffer(.55,quad_segs=24).buffer(-.55,quad_segs=24); u=u.difference(unary_union(d).buffer(-.45)).buffer(-.02).buffer(.02); return max(u.geoms,key=lambda g:g.area) if hasattr(u,'geoms') else u
def bobine(c,rf,rot):
    f0=FO['n']
    o=[]; o.append(PL('flasque_b',cercle(RBO,q=96),.16,.34,'rhodium','rhodium_poli',.06,at=c))
    r=1.55; k=0; F_('film_'+f0); o.append(PL('film',couronne(rf,1.45,q=72),.34,1.02,'film','film',.02,at=c))
    n=int((rf-1.5)/.24)                      # les tours de film, un sur deux un rien plus haut
    for i in range(n): r_=1.5+(rf-1.5)*(i+.5)/n; q=(rf-1.5)/n*.30; o.append(PL('spire',couronne(r_+q,r_-q,q=64),.98,1.075,'film_clair' if i%2 else 'film','film_clair',.03,at=c,note=False))
    F_(f0); d=cercle(RBO,q=128)
    for i in range(5): d=d.difference(cercle(1.62,*pol(4.05,2*pi*i/5),q=32))
    for i in range(5): d=d.difference(cercle(.42,*pol(5.55,2*pi*(i+.5)/5),q=16))
    o.append(PL('flasque_h',d.difference(cercle(.5)),1.14,1.52,'soleil','acier_poli',.15,3,at=c,rot=rot)); o.append(TR('moyeu_b',[(.6,1.86),(1.15,1.86),(1.42,1.74),(1.5,1.5)],'laiton',c)); o+=RUB(*c,1.84,.46,None)
    for i in range(3): x,y=pol(1.98,rot+2*pi*(i+.5)/3); o+=VIS(c[0]+x,c[1]+y,1.5,.30,'acier_poli',50*i)
    return o
def seance(h=10,m=30,s=20.):
    REG.clear(); F_('platine'); o=[]; g=(-.866,.5); K=lambda t,n_:(g[0]*t-g[1]*n_,g[1]*t+g[0]*n_)       # repère de la fenêtre : t vers dix heures, n_ le long du film
    o.append(PL('platine',cercle(16.6,q=96).difference(cercle(RB+.35,*B,q=48)),-.75,0,'ombre','laiton',.12)); o.append(PL('cadre',couronne(RB+.98,RB+.32,c=B),-.05,.46,'acier_satin','acier_poli',.15)); o+=coeur()
    F_('bobine1'); o+=bobine(P1,5.9,.18); F_('bobine2'); o+=bobine(P2,3.5,.55)
    # le film : de la première bobine à la seconde, par deux galets
    rg=.82; th=radians(39.5); R1=(-12.45*sin(th),12.45*cos(th)); d_=R1[0]*g[0]+R1[1]*g[1]; R2=(2*d_*g[0]-R1[0],2*d_*g[1]-R1[1])
    from math import acos
    def tg(c0,r0,c1,r1,s0,s1):
        dx,dy=c1[0]-c0[0],c1[1]-c0[1]; D=hypot(dx,dy); an=atan2(dy,dx); be=acos((s0*r0-s1*r1)/D); q=an+be; return (c0[0]+s0*r0*cos(q),c0[1]+s0*r0*sin(q)),(c1[0]+s1*r1*cos(q),c1[1]+s1*r1*sin(q))
    def arc(c,r,a0,a1,n=14): return [(c[0]+r*cos(a0+(a1-a0)*i/n),c[1]+r*sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
    def ang(c,p): return atan2(p[1]-c[1],p[0]-c[0])
    out=atan2(g[1],g[0]); q0,q1=tg(P1,5.9,R1,rg,-1,1); q2,q3=tg(R2,rg,P2,3.5,1,-1); court=lambda a0,a1:a0+(a1-a0+pi)%(2*pi)-pi
    a0=ang(R1,q1); ch=[q0]+arc(R1,rg,a0,court(a0,out))+arc(R2,rg,out,court(out,ang(R2,q2)))+[q3]
    F_('ruban'); o.append(PL('ruban',LineString(ch).buffer(.13,cap_style='flat',join_style='round'),.36,1.02,'film','film',.02,note=False)); REG.append(dict(t='pl',nom='ruban',p=brin(LineString(ch).buffer(.13,cap_style='flat').union(LineString(ch).buffer(.62,single_sided=True)),(P1,5.9),(P2,3.5)),z0=.3,z1=1.02,b=.02,m='film',bord='film',g=None))
    F_('galets')
    for c in (R1,R2): o.append(TR('galet',[(0,1.52),(.5,1.52),(.78,1.44),(.95,1.36),(.95,1.18),(.72,1.12),(.68,.3),(.95,.24),(.95,.05)],'acier_poli',c,48)); o+=VIS(*c,1.5,.34,'acier_poli',30)
    # l'objectif, vu de côté : un tube cannelé, posé dans l'axe du balancier. Sa lentille est tournée vers lui
    rot=atan2(g[0],g[1]); W_=lambda t0,t1,w:box(-w,t0,w,t1)
    F_('objectif'); o.append(PL('couloir',rr(3.7,1.5,.25,0,11.0),.1,1.35,'acier_satin','acier_poli',.16,3,rot=rot))
    prof=[(7.0,.95),(7.35,1.22),(7.5,1.22),(7.52,1.05),(7.7,1.05),(7.72,1.32),(8.15,1.32)]+[(8.15+.17*i,1.32 if i%2 else 1.20) for i in range(1,10)]+[(9.75,1.32),(9.77,1.05),(9.95,1.05),(9.97,1.42),(10.45,1.42),(10.45,0)]
    v,f=[],[]; ns=28
    for t,r in prof:
        for i in range(ns+1): q=pi*i/ns; v.append((r*cos(q),t,.32+r*sin(q)*.98))
    for i in range(len(prof)-1):
        for k in range(ns): f.append((i*(ns+1)+k,(i+1)*(ns+1)+k,(i+1)*(ns+1)+k+1,i*(ns+1)+k+1))
    ob=maille('objectif',v,f,'laiton',None,30); ob.rotation_euler.z=-rot; o.append(ob); REG.append(dict(t='obj',nom='objectif',prof=prof,rot=rot,m='laiton',z=.32))
    v,f=[],[]
    for j in range(8):
        for i in range(ns+1): q=pi*i/ns; r=.95*cos(pi/2*j/7.02); v.append((r*cos(q),7.02-.42*sin(pi/2*j/7.02),.32+r*sin(q)))
    for i in range(7):
        for k in range(ns): f.append((i*(ns+1)+k,(i+1)*(ns+1)+k,(i+1)*(ns+1)+k+1,i*(ns+1)+k+1))
    le=maille('lentille',v,f,'saphir',None,80); le.rotation_euler.z=-rot; o.append(le); REG.append(dict(t='len',nom='lentille',rot=rot,m='saphir',z=.32))
    # le faisceau : un cône de lumière tangent au cadre du balancier
    F_('platine'); L0=6.9; Db=hypot(*B); RF=RB+.98; al=asin(RF/(L0+Db)); lg=(L0+Db)*cos(al); u_=(-g[0],-g[1]); src=(g[0]*L0,g[1]*L0)
    lc=lg*cos(al); co=Polygon([(-.6,0),(-RF*cos(al),-lc),(RF*cos(al),-lc),(.6,0)]); co=T(co,src,rot).difference(cercle(RF,*B)).buffer(0); co=max(co.geoms,key=lambda q:q.area) if hasattr(co,'geoms') else co
    o.append(PL('faisceau',co,-.02,.07,'champagne','laiton',.05))
    # le cartouche, entre la bobine et le balancier
    e2=(sin(radians(60)),cos(radians(60))); ec=(9.55,5.05); F_('cartouche'); o.append(PL('cartouche',rr(6.5,3.6,.45,q=8),-.02,.34,'carton','laiton',.09,3,at=ec))
    for i,t in enumerate(('MAISON','FAUSTIAN')): o+=[] if IMP['on'] else [TXT(t,.86,'ivoire_encre',.355,at=(ec[0],ec[1]+(.62 if i==0 else -.62)),esp=.2)]; REG.append(dict(t='txt',nom='nom',txt=t,h=.86,at=(ec[0],ec[1]+(.62 if i==0 else -.62)),z=.34))
    # le pont du balancier et ses vis
    F_('platine')
    for an in (radians(98),radians(176)): x,y=pol(12.35,an); o+=VIS(x,y,0,.55,'laiton',degrees(an))
    x,y=pol(12.0,radians(206)); 
    # tour d'heures ivoire, minutes imprimées comme des perforations
    F_('tour'); o.append(tour_heures(13.75,16.28,1.9,2.18,'opalin_chaud','laiton'))
    for k in range(60): o.append(PL('perf',T(rr(.34 if k%5 else .62,.55 if k%5 else .55,.1,0,15.72,3),(0,0),2*pi*k/60),2.175,2.2,'encre_brune','encre_brune',.003))
    for k in range(12):
        an=2*pi*k/12
        for dx in ((-.36-IX(),.36+IX()) if k==0 else (0,)): o.append(BAT(13.95,15.2,.44+IX() if k==0 else .56,.36,2.18,an,'laiton_fonce',dx))
    o+=[REH('champagne_lisse')]
    H=2*pi*(h%12+m/60)/12; M_=2*pi*m/60; S=2*pi*s/60
    F_('heure'); o+=AIG('heure',feuille(8.4,1.42,1.9),2.45,.24,'laiton_fonce',.86,H); F_('minute'); o+=AIG('minute',feuille(14.4,1.16,2.3),3.04,.22,'laiton_fonce',.72,M_)
    o.append(TR('axe_c',[(0,3.42),(.3,3.4),(.4,3.3),(.4,3.0)],'laiton',seg=32)); return o
HEURES=dict(instant=dict(h=2,m=2,s=9),noir=dict(h=10,m=9,s=33),seance=dict(h=12,m=32))
MONTRES=dict(instant=instant,noir=noir,seance=seance); BOITE=dict(instant='acier',noir='noir',seance='bronze')
def habiller(n):
    M=matieres; regler(BOITE[n]); D=LAB+'collection/out/'
    C=lambda q,c:matieres.mat(q).node_tree.nodes['Principled BSDF'].inputs['Base Color'].__setattr__('default_value',(*c,1))
    M.base('ruthenium_perle',.20,1,.30); C('ruthenium_perle',(.115,.118,.125)); relief('ruthenium_perle',D+'perlage.png',.6,.04)
    M.brosse('pont_cotes3',.10,.27,'x',.05,.6,1.6); C('pont_cotes3',(.085,.088,.096)); relief('pont_cotes3',D+'cotes.png',.5,.085)
    M.brosse('croix',.74,.17,'rayon',.10,.75,1.4)
    M.base('platine_perle',.24,1,.32); C('platine_perle',(.15,.15,.152)); relief('platine_perle',D+'perlage.png',.5,.035)
    M.brosse('pont_clair',.50,.26,'x',.04,.6,1.6); C('pont_clair',(.50,.495,.485)); relief('pont_clair',D+'cotes.png',.55,.09); M.base('gris_mat',.16,1,.5)
    M.brosse('rhodium_noir',.16,.24,'rond',.06,.6,2.); C('rhodium_noir',(.17,.17,.172))
    M.base('laiton',.6,1,.12); C('laiton',(.60,.465,.31)); M.base('laiton_fonce',.3,1,.13); C('laiton_fonce',(.040,.026,.017)); M.base('encre_brune',.05,0,.5); C('encre_brune',(.055,.034,.020)); M.base('ivoire_encre',.8,0,.5); C('ivoire_encre',(.80,.74,.62)); M.base('carton',.03,.4,.42); C('carton',(.032,.021,.014))
    M.brosse('champagne',.5,.33,'rayon',.02,.3,1.); C('champagne',(.50,.365,.22)); relief('champagne',D+'faisceau.png',.55,.12); M.base('champagne_lisse',.6,1,.34); C('champagne_lisse',(.44,.31,.19))
    M.brosse('ombre',.1,.36,'rayon',.02,.3,1.); C('ombre',(.185,.120,.075)); relief('ombre',D+'faisceau.png',.5,.10); M.base('film_clair',.05,.35,.24); C('film_clair',(.075,.058,.045))
    M.base('saphir',.1,.0,.02); C('saphir',(.035,.036,.038)); mat('saphir').node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1; m_,nt,b_=M.brosse('film_spire',.03,.3,'rond',.9,.6,5.)
def boite3(n,arriere=False,cuir=None,mode='plat'):
    r=(bracelet3(mode) if cuir=='acier' else [sangle(cuir,mode)] if cuir else [])+[carrure(),cour3(),(dict(instant=lun_instant,noir=lun_noir,seance=lun_seance)[n]())[0],verre3()]
    if arriere: r+=[fond3()]+dos3()
    return r
