import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0, LAB+'rendu'); sys.path.insert(0, LAB+'montres')
from geo import *; from montres import FACES; import matieres, geo
import watch as W
NE = 10   # maillons de chaque côté
def bez(P, t): a = 1-t; return tuple(a**3*P[0][k]+3*a*a*t*P[1][k]+3*a*t*t*P[2][k]+t**3*P[3][k] for k in (0, 1))
def chemin(mode, n=400):
    """profil (y, z) du bracelet, côté midi, paramétré par la longueur"""
    if isinstance(mode, list):
        p = catmull(mode, 40); L = [0]
        for i in range(len(p)-1): L.append(L[-1]+hypot(p[i+1][0]-p[i][0], p[i+1][1]-p[i][1]))
        return p, L
    if mode == 'porte': P = [(YB-.3, -3.2), (31.5, -6.6), (33.0, -46.4), (0, -46.6)]
    else: P = [(YB-.3, -3.2), (27.5, -5.2), (45, -6.2), (92, -6.2)]
    p = [bez(P, i/n) for i in range(n+1)]; L = [0]
    for i in range(n): L.append(L[-1]+hypot(p[i+1][0]-p[i][0], p[i+1][1]-p[i][1]))
    return p, L
def au(p, L, d):
    i = min(max(1, next((k for k in range(len(L)) if L[k] >= d), len(L)-1)), len(L)-1); q = (d-L[i-1])/max(1e-9, L[i]-L[i-1]); a, b = Vector(p[i-1]), Vector(p[i]); return a.lerp(b, q), (b-a).normalized()
def bracelet(mode='porte', boite='acier'):
    racine = vide('bracelet'); at = attache(); at.location.z = 0; at.parent = racine
    e2 = lien(bpy.data.objects.new('attache2', at.data), racine); e2.rotation_euler.z = pi
    for o in (at, e2): o.location.z = -.35; 
    m = maillon(); me = m.data; bpy.data.objects.remove(m); p, L = chemin(mode); n = NE if mode == 'porte' else 11
    print('longueur bracelet', L[-1], 'maillons', L[-1]/(2*PASP))
    P = 2*PASP
    for s in (1, -1):
        for k in range(n):
            q, t = au(p, L, P*(k+.5)+.06); w = 1-.2*min(1, (k+.5)/n); o = lien(bpy.data.objects.new('maillon', me), racine)
            nr = Vector((-t.y, t.x))
            if nr.y < 0 and mode != 'porte': nr = -nr
            # x garde son sens ; y suit le chemin ; z vers l'extérieur
            o.matrix_local = Matrix(((w*s, 0, 0, 0), (0, s*t.x, s*nr.x, s*(q.x)), (0, t.y, nr.y, q.y+2.0*nr.y*1-0), (0, 0, 0, 1)))
            o.location.y += s*nr.x*2.0
    if mode == 'porte':
        f = fermoir(); f.parent = racine; q, t = au(p, L, L[-1]); f.rotation_euler = (pi, 0, 0); f.location = (0, 0, q.y-2.0+1.9)
    return racine
def montre(nom, boite='acier', brac='porte', h=10, m=9, s=33, avec_verre=True, arriere=True):
    geo.reset(); o = FACES[nom](); o['boite'] = geo.boite(); o['lunette'] = lunette(); o['couronne'] = couronne_remontoir()
    if avec_verre: o['verre'] = geo.verre()
    if arriere: o['fond'] = fond(); o['mouvement'] = mouvement(); o['rotor'], o['rotor_axe'] = rotor()
    if brac: o['bracelet'] = bracelet(brac)
    o['heure'].rotation_euler.z = -2*pi*((h % 12)+m/60)/12; o['minute'].rotation_euler.z = -2*pi*m/60
    if 'seconde' in o: o['seconde'].rotation_euler.z = -2*pi*s/60
    if 'obturateur' in o: o['obturateur'].rotation_euler.z = -2*pi*s/60
    if 'doigt' in o: o['doigt'].rotation_euler.z = -(radians(135)+2*pi*s/60)
    matieres.regler(boite); return o
STUDIO = [(140, 46, 20, 26, 14, 3.2), (-30, 24, 6, 50, 8, 2.6), (205, 20, 8, 40, 8, 1.6), (80, 14, 40, 6, 8, .7)]
def tris():
    dg = bpy.context.evaluated_depsgraph_get(); r = {}
    for o in bpy.data.objects:
        if o.type == 'MESH': o.data.calc_loop_triangles(); r[o.name.split('.')[0]] = r.get(o.name.split('.')[0], 0)+len(o.data.loop_triangles)
    return r
