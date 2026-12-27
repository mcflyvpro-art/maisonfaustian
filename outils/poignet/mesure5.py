import json,numpy as np
srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
T={}
for p in ('chemise','costume','soie'):
    for n,br in (('instant','cuir-marron'),('noir','cuir-noir'),('seance','cuir-blanc'),('instant','pellicule'),('noir','pellicule'),('seance','pellicule')):
        k=f'{p}-{n}-{br}'; r=np.load(f'essai/m-{k}.npy').astype(np.float32); i=np.load(f'essai/ident-{k}.npy').astype(np.float32); N=json.load(open(f'essai/ident-{k}.json')); d=np.rint(i[...,0]*128).astype(int); ok=(i[...,3]>.99)&(np.abs(i[...,0]*128-d)<.02)
        for q,m in N.items():
            z=ok&(d==int(q))
            if z.sum()>120 and not m.startswith(('chemise','peau','tissu')): m=m+('|'+br[5:] if m.startswith('cuir') else '@'+n if m.startswith(('boite','bracelet')) else ''); T.setdefault(m,{}).setdefault(p,[]).append((int(z.sum()),r[z][:,:3].mean(0)))
json.dump({m:{p:[sum(a for a,_ in L),*(sum(a*c for a,c in L)/sum(a for a,_ in L)).tolist()] for p,L in d.items()} for m,d in T.items()},open('mes.json','w'))
if __name__=='__main__':
    for m,d in sorted(T.items()): print('%-26s'%m,'  '.join(f"{p[:3]} {sum(a for a,_ in L):6d} {(srgb(sum(a*c for a,c in L)/sum(a for a,_ in L))*255).round().astype(int)}" for p,L in d.items()))
