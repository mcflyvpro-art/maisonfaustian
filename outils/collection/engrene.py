"""chaque paire de roues en prise : module, distance des centres, jeu entre les dents, sur un tour complet. python3 engrene.py [imp]"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; I_='imp' in sys.argv; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
for n in ('instant','noir'):
    IMP['on']=I_; geo.reset(); REG.clear(); MONTRES[n](**HEURES[n]); print('==',n); W_=[r for r in REG if 'dents' in r]
    for i in range(len(W_)):
        for j in range(i):
            a,b=W_[i],W_[j]; D=hypot(a['c'][0]-b['c'][0],a['c'][1]-b['c'][1]); h=min(a['z1'],b['z1'])-max(a['z0'],b['z0']); th=(a['mod']*a['dents']+b['mod']*b['dents'])/2
            if h<=0 or D<.5 or D>th+.4: continue
            s=[];e=[]
            for k in range(24):
                t=2*pi/a['dents']/(1 if not I_ else .5)*k/24; p=af.rotate(a['p'],-degrees(t),origin=a['c']); q=af.rotate(b['p'],degrees(t*a['dents']/b['dents']),origin=b['c']); s.append(p.intersection(q).area); e.append(p.distance(q))
            print('  ',b['nom'],b['dents'],'/',a['nom'],a['dents'],'module',round(a['mod'],4),round(b['mod'],4),'distance',round(D,4),'juste',round(th,4),'hauteur en prise',round(h,2),'| choc max',round(max(s),5),'jeu min',round(min(e),4))
