import sys,json,numpy as np
srgb=lambda v: np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
def mesure(k,ref=None):
    r=np.load(f'essai/{k}.npy').astype(np.float32); i=np.load(f'essai/ident-{ref or k}.npy').astype(np.float32); n=json.load(open(f'essai/ident-{ref or k}.json')); d=np.rint(i[...,0]*64).astype(int); ok=(i[...,3]>.99)&(np.abs(i[...,0]*64-d)<.02); out={}
    for q,m in n.items():
        z=ok&(d==int(q))
        if z.sum()>150: out[m]=(int(z.sum()),r[z][:,:3].mean(0),np.percentile(r[z][:,:3].mean(1),[10,50,90]))
    return out
if __name__=='__main__':
    for k in sys.argv[1:]:
        print(k)
        for m,(n,c,p) in mesure(k).items(): print('  %-16s %6d  sRGB moyen %s  p10/50/90 %s'%(m,n,(srgb(c)*255).round().astype(int),(srgb(p)*255).round().astype(int)))
