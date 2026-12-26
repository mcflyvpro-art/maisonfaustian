"""calibre.py : mesure chaque matière dans les trois photos et règle sa teinte pour qu'elle soit la même partout. calibre.py [tours]"""
import subprocess,json,sys,os,numpy as np; from mesure import mesure
from math import *
lin=lambda v:(np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)); srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
S=[('instant','acier','cuir-marron'),('noir','noir','cuir-noir'),('seance','acier','pellicule'),('instant','noir','cuir-blanc'),('noir','acier','cuir-marron'),('seance','noir','pellicule')]; P=('chemise','costume','soie')
# couleurs voulues (0-255), relevées sur les photos de studio
CIB={'platine':(60,60,60),'platine_perlee':(48,48,49),'opalin':(232,231,228),'noir_satin':(34,34,34),'cuir|marron':(106,64,42),'cuir|noir':(40,38,37),'cuir|blanc':(214,208,197),'cuir_fil|marron':(198,174,140),'cuir_fil|blanc':(222,212,194),'cuir_tranche|marron':(56,38,30),'cuir_doublure|marron':(120,92,66)}
def nom(m,b,br): return m+'|'+br[5:] if m.startswith('cuir') else m
def rendre():
    for p in P:
        for m,b,br in S:
            k=f'{p}-{m}-{b}-{br}-39'
            if not os.path.exists(f'essai/ident-{k}.npy'): subprocess.run(['python3','ident.py',p,m,b,br,'39'],capture_output=True)
            subprocess.run(['python3','porte4.py','essai',p,m,b,br,'39','10','.6'],capture_output=True)
def lire():
    T={}
    for p in P:
        for m,b,br in S:
            for q,(n,c,_) in mesure(f'{p}-{m}-{b}-{br}-39').items():
                if q in('chemise','marque') or n<200: continue
                q=nom(q,b,br); q=q+'@'+b if q.split('_')[0] in('boite','bracelet') else q; T.setdefault(q,{}).setdefault(p,[]).append((n,c))
    return {q:{p:sum(n*c for n,c in v)/sum(n for n,c in v) for p,v in d.items()} for q,d in T.items()}
for tour in range(int(sys.argv[1]) if len(sys.argv)>1 else 2):
    rendre(); T=lire(); CAL=json.load(open('cal.json')) if os.path.exists('cal.json') else {}
    for q,d in sorted(T.items()):
        c=lin(np.array(CIB[q])/255.) if q in CIB else np.exp(np.mean([np.log(np.maximum(v,1e-4)) for v in d.values()],0))
        if q not in CIB: c=c.mean()*np.ones(3)*.5+c*.5
        print('%-24s'%q,'voulu',(srgb(c)*255).round().astype(int),{p:list((srgb(v)*255).round().astype(int)) for p,v in d.items()})
        if '@' in q or q.startswith('verre'): continue
        for p,v in d.items(): f=np.array(CAL.setdefault(p,{}).get(q,[1,1,1])); r=np.clip(c/np.maximum(v,1e-4),.25,3.5); CAL[p][q]=[float(x) for x in np.clip(f*r**1.0,.05,6)]
    json.dump(CAL,open('cal.json','w'),indent=1); print('---',flush=True)
