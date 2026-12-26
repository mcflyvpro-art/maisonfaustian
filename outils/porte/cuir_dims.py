def largeur(d): return 20.-(4.0*min(1,max(0,d)/62))
def epaisseur(d): e=lambda a,b,t:a+(b-a)*(3*t*t-2*t**3); return e(2.7,3.75,min(1,max(0,d)/9)) if d<9 else e(3.75,2.35,min(1,(d-9)/44))
