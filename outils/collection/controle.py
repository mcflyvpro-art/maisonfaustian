"""recherche les pièces qui se touchent : volumes communs entre pièces, et jeux verticaux"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.argv=['x','.5','8']; sys.path.insert(0,LAB+'collection')
from montres3 import *
import itertools
for n in MONTRES:
    geo.reset(); MONTRES[n](); R=[r for r in REG if r['t']=='pl' and r['nom'] not in('trait_s','trait_m','mire','secondes','perf','cercle_o','seconde','seconde2','lume')]; print('==',n,len(REG),'pieces, haut',max(r['z1'] for r in R))
    vus={}
    for a,b in itertools.combinations(R,2):
        z=min(a['z1'],b['z1'])-max(a['z0'],b['z0'])
        if z>.03 and a['p'].intersects(b['p']):
            s=a['p'].intersection(b['p']).area
            if s>.05: k=(a['nom'],b['nom']); vus[k]=max(vus.get(k,(0,0)),(round(s,2),round(z,2)))
    for k,v in vus.items(): print('  ',k,v)
