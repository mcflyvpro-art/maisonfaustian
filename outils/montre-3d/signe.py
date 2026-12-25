"""Le signe : geometrie unique, partagee par le site, la 3D et les documents. Boite de 100 x 100, centre en 0."""
from math import sin,cos,radians,pi,sqrt
def contours(f=1.9,h=9.0,bras=49.0,petit=32.5,n=90):
    """trois contours pleins : la ligne (cadran puis pellicule), la hampe (midi a six heures), la petite aiguille"""
    R=50.; r=R-f
    ext=[(-R*sin(pi*i/n),R*cos(pi*i/n)) for i in range(n+1)]      # de 6 h a 12 h par la gauche (y vers le bas)
    inn=[(-r*sin(pi*i/n),r*cos(pi*i/n)) for i in range(n+1)]
    ligne=ext+[(bras,-R),(bras,-r)]+inn[::-1]
    y=sqrt(r*r-h*h); m=12
    from math import asin
    a=asin(h/r); haut=[(-r*sin(a*(m-i)/m),-r*cos(a*(m-i)/m)) for i in range(m+1)]
    hampe=haut+[(x,-yy) for x,yy in haut[::-1]]
    aig=[(0,-f/2),(petit,-f/2),(petit,f/2),(0,f/2)]
    return [ligne,hampe,aig]
def svg(f=1.9,h=9.0,**k):
    """trace compact, avec de vrais arcs"""
    R=50.;r=R-f;y=sqrt(r*r-h*h);b=k.get('bras',49);p=k.get('petit',32.5); g=lambda v:f'{v:.3f}'.rstrip('0').rstrip('.')
    return f'M0 50A50 50 0 0 1 0-50H{g(b)}V{g(-r)}H0A{g(r)} {g(r)} 0 0 0 0 {g(r)}ZM{g(-h)} {g(-y)}A{g(r)} {g(r)} 0 0 1 0 {g(-r)}V{g(r)}A{g(r)} {g(r)} 0 0 1 {g(-h)} {g(y)}ZM0 {g(-f/2)}H{g(p)}V{g(f/2)}H0Z'
if __name__=='__main__': print(svg()); print(svg(4.2,13))
