import sys; sys.argv=['porte5']
import porte5 as P5, json, numpy as np
M=json.load(open('mes.json')); O=json.load(open('cal5.json')) if __import__('os').path.exists('cal5.json') else {}
AUTO=['rhodium','rhodium_poli','or_rose','or_rose_satin','laiton','champagne','champagne_lisse','miroir','ombre','film','soleil','platine_perle','pont_clair','noir_anglage','ivoire','opalin_chaud','boite_satin@seance','boite_brosse@instant','boite_brosse@seance','noir_pont','soleil_noir']
for m in AUTO:
    if m not in M or len(M[m])<3: print('absent',m); continue
    d=M[m]; k=m.split('@')[0]; v={p:np.array(x[1:]) for p,x in d.items()}; c=np.exp(np.mean([np.log(np.maximum(x,1e-4)) for x in v.values()],0))
    for p,x in v.items():
        f=np.clip(c/np.maximum(x,1e-4),.35,2.6); 
        if k in('boite_satin','boite_brosse','bracelet_satin','bracelet_poli'): f=np.ones(3)*float(f.mean())**(.75 if k=='boite_brosse' else 1)
        b=np.array(P5.P4.CAL.get(p,{}).get(k,[1,1,1])); O.setdefault(p,{})[k]=[float(z) for z in b*f] if not (k in O.get(p,{}) and m.endswith('seance') and k=='boite_brosse') else O[p][k]
json.dump(O,open('cal5.json','w'),indent=1); print({p:{k:[round(z,2) for z in x] for k,x in c.items()} for p,c in O.items()})
