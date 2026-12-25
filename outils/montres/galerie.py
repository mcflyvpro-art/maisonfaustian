"""les photos de studio de la fiche produit, pour chaque version. python3 galerie.py essai angle modele boite bracelet | tout"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys, os; ARG=sys.argv[1:]; sys.argv=['photos','1','24']; sys.path.insert(0,LAB+'montres')
from photos import *; import cuirs, time
OUT_=LAB+'montres/out/g/'; os.makedirs(OUT_,exist_ok=True)
def brac(b,mode='porte'): return bracelet(mode) if b=='pellicule' else cuirs.cuir(b[5:],mode)
def nettoyer():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
TEINTES={'pierre':(1.045,1.0,.935),'nuit':(1.9,1.15,.72)}
def teinte(t,c):
    m=mat('sol'); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[min(1,c*x) for x in TEINTES[t]],1)
def soleil(c=(1,.915,.79)):
    for l in bpy.data.lights:
        if l.type=='SUN': l.color=c
def studio(c=.42,r=.5): o=sol(c*1.45,r,0,0,.12,.25); teinte('pierre',c*1.45); return o
def trois_quarts(n,b,br):
    o=montre(n,b,brac=None,h=10,m=9,s=33); o['bracelet']=brac(br); groupe(o,(0,0,ZD),(90,0,-27)); studio(.40); lampe([(196,34,9,34,4,3.0),(218,36,8,34,4,2.7),(-58,24,8,46,8,2.2),(64,30,14,40,14,.8),(20,64,16,12,8,.03)],.13); W.sun((.5,.55,-.62),2.0,1.6)
    cam((26,-300,84),(6.5,4,28.2),124,1.7,(-3,-14,33))
def couche(n,b,br):
    """posée sur le flanc du bracelet, la couronne vers nous"""
    o=montre(n,b,brac=None,h=10,m=9,s=33); o['bracelet']=brac(br); groupe(o,(0,0,10.4),(0,-90,0)) if False else groupe(o,(0,0,ZD),(90,0,-68)); studio(.34); lampe([(196,30,9,34,4,3.0),(222,34,8,34,4,2.6),(-30,22,8,46,8,2.0),(70,26,12,40,12,.9),(20,66,16,12,8,.03)],.12); W.sun((.62,.5,-.6),2.0,1.4)
    cam((-36,-300,112),(13,4,27.4),112,1.7,(2,-14,30))
def dos(n,b,br):
    o=montre(n,b,brac=None); o['bracelet']=brac(br); o['rotor'].rotation_euler.z=radians(40); groupe(o,(0,0,ZD),(90,0,152)); studio(.40); lampe([(196,34,9,34,4,3.0),(218,36,8,34,4,2.7),(-58,24,8,46,8,2.2),(64,30,14,40,14,.8)],.14); W.sun((.5,.55,-.62),1.8,1.6)
    cam((22,-300,88),(-7.5,4,28.4),118,1.7,(2,-6,31))
def macro(n,b,br):
    o=montre(n,b,brac=None,h=10,m=9,s=33); o['bracelet']=brac('pellicule'); groupe(o); sol(.03,.34,-60); teinte('nuit',.03); lampe([(196,40,9,34,4,3.0),(218,40,8,34,4,2.7),(-30,30,8,50,10,1.9),(75,18,46,7,8,.8)],.05); W.sun((.5,-.4,-.8),2.0,1.2)
    cam((-24,-72,66),(0,-1.6,1),86,1.8,(0,-4,2))
def detail(n,b,br):
    matieres.regler(b); r=brac(br,'plat'); r.location=(0,0,8.6); studio(.38); k=.30 if br=='pellicule' else 1; lampe([(128,42,9,22,4,3.4*k),(150,42,9,22,4,3.1*k),(-24,26,8,46,8,1.8*k),(60,62,14,12,8,.03)],.10); W.sun((.45,-.5,-.66),2.2*(.8 if br=='pellicule' else 1),1.6)
    y=60 if br!='pellicule' else 44
    cam((-46,y-112,76),(-1.5,y+(2 if br!='pellicule' else 0),5),106,1.3,(0,y-4,8.6))
A_={'trois-quarts':trois_quarts,'couche':couche,'dos':dos,'macro':macro,'detail':detail}
def faire(a,n,b,br,f,k,spp):
    geo.reset(); A_[a](n,b,br); soleil(); W.SEUIL=.075; W.render(f,int(1200*k),int(1500*k),spp)
def liste():
    BR=('pellicule','cuir-noir','cuir-marron','cuir-blanc'); L=[]
    for n in ('instant','noir','seance'):
        for b in ('acier','noir'): L.append(('macro',n,b,'pellicule',f'macro-{n}-{b}'))
    for b in ('acier','noir'):
        for br in BR: L+=[('detail','instant',b,br,f'detail-{b}-{br}'),('dos','instant',b,br,f'dos-{b}-{br}')]
    for a in ('trois-quarts','couche'):
        for n in ('instant','noir','seance'):
            for b in ('acier','noir'):
                for br in BR: L.append((a,n,b,br,f'{a}-{n}-{b}-{br}'))
    return L
if __name__=='__main__':
    if ARG[0]=='essai': faire(*ARG[1:5],LAB+f'montres/out/ge-{"-".join(ARG[1:5])}.png',float(ARG[5]) if len(ARG)>5 else .36,16)
    else:
        for a,n,b,br,f in liste():
            if not os.path.exists(OUT_+f+'.png'): faire(a,n,b,br,OUT_+f+'.png',.9,11)
