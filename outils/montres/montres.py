"""Les trois montres : L'Instant (croix de Malte), Le Noir (obturateur), La Séance (deux bobines)."""
from geo import *

# ===== L'INSTANT : quatre cercles, la croix de Malte à six heures =====
E = (0, 8.0); D = (-6.6, -.6); X = (0, -7.2); B = (6.6, -.6)
C = hypot(D[0]-X[0], D[1]-X[1]); A = C*sin(pi/4); P = .42; SR = 4.75   # entraxe, rayon du doigt, goupille, disque d'arrêt
RE = 7.3

def croix_forme():
    g = cercle(A, q=60)
    for k in range(4):
        a = k*pi/2; g = g.difference(af.rotate(box(-P-.04, C-A-P-.12+P, P+.04, 20).union(cercle(P+.04, 0, C-A-.12)), -degrees(a), origin=(0, 0)))
        g = g.difference(cercle(SR+.08, *pol(C, a+pi/4), q=60))
    return g.difference(cercle(.55))

def instant():
    o = {}
    fosse = unary_union([cercle(7.05, *D), cercle(7.0, *X), cercle(6.35, *B), cercle(3.0, 0, .3)]).buffer(-.3).buffer(.3)
    haut = cercle(15.75, q=60).difference(fosse).buffer(-.25).buffer(.25)
    pl = [plaque('bas', cercle(15.7, q=48), -1.05, -.62, 'platine_perlee', None, .05, pas=1.0),
          plaque('haut', haut, -.62, .32, 'platine', None, .24, 'acier_poli', 2, pas=.8)]
    # secondes, gravées autour du doigt : zéro quand le doigt vise la croix
    zero = radians(135)
    for s in range(60):
        a = zero+2*pi*s/60; q = pol(7.7, a); x, y = D[0]+q[0], D[1]+q[1]
        if hypot(x, y) > 15.1 or hypot(x-E[0], y-E[1]) < RE+.75 or hypot(x-X[0], y-X[1]) < 7.6 or hypot(x-B[0], y-B[1]) < 7.0: continue
        l = 5 if s % 5 == 0 else 1; pl.append(trait(7.4, 8.15 if l == 5 else 7.85, .13 if l == 5 else .07, .32, a, 'argent_mat', D))
    # rubis et vis de la platine
    for x, y in ((-11.6, 9.4), (11.6, 9.4), (-9.0, -11.0), (9.2, -10.9)): pl += vis(x, y, .3, .8, fente=x*7)
    for x, y in ((12.9, 6.1), (-13.6, 4.6)): pl += rubis(x, y, .33, .42)
    pl.append(tour('axe', [(.9, -.62), (.9, -.1), (.55, -.05), (.55, .1)], 'acier_poli', seg=40)); pl[-1].location = (*X, 0)
    o['platine'] = joindre('platine_haut', pl)
    w = plaque('renvoi', roue(48, 2.75, .26, .7, 2.0, 5, .3), -.42, -.12, 'acier_satin', None, .06, 'acier_poli')
    o['renvoi'] = joindre('renvoi', [w, tour('ax', [(0, .1), (.3, .08), (.38, 0), (.38, -.6)], 'acier_poli', seg=24)]); o['renvoi'].location = (0, .3, 0)
    # la croix
    cx = croix_forme(); c = [plaque('croix', cx, .02, .72, 'acier_satin', None, .2, 'acier_poli', 2, pas=.8)]
    c.append(plaque('coeur', couronne(1.75, .5), .7, .92, 'acier_poli', None, .1))
    o['croix'] = joindre('croix', c); o['croix'].location = (*X, 0); o['croix_axe'] = joindre('croix_axe', rubis(0, 0, .95, .46)); o['croix_axe'].location = (*X, 0)
    # le doigt : disque d'arrêt échancré, aiguille de seconde et goupille
    dis = cercle(SR, q=60).difference(cercle(A+.14, 0, C, q=60)); aj = Polygon()
    for k in range(3): aj = aj.union(secteur(1.95, SR-.8, radians(112+52*k-22), radians(112+52*k+22)).buffer(-.18).buffer(.18))
    d = [plaque('arret', dis.difference(aj), .02, .72, 'acier_satin', None, .16, 'acier_poli', 2, pas=1.0)]
    bras = Polygon([(-.95, 0), (-.34, A-.3), (.34, A-.3), (.95, 0)]).union(cercle(1.45)).union(cercle(.72, 0, A)).union(Polygon([(-.75, 0), (-1.05, -3.1), (1.05, -3.1), (.75, 0)])).union(cercle(1.05, 0, -3.1))
    bras = bras.buffer(-.25).buffer(.5).buffer(-.25)
    d.append(plaque('doigt', bras.difference(cercle(.42, 0, -3.1)).difference(cercle(.42)), .98, 1.42, 'acier_poli', None, .16, 'acier_poli', 2))
    o['doigt_axe'] = joindre('doigt_axe', rubis(0, 0, 1.42, .44)); o['doigt_axe'].location = (*D, 0); g = tour('goupille', [(0, 1.7), (.2, 1.68), (P*.92, 1.55), (P*.92, .1), (0, .06)], 'rubis', seg=28); g.location = (0, A, 0); d.append(g)
    d.append(tour('canon', [(.8, .7), (.8, 1.0)], 'acier_poli', seg=30))
    o['doigt'] = joindre('doigt', d); o['doigt'].location = (*D, 0); o['doigt'].rotation_euler.z = -zero
    o['balancier'] = balancier(5.35, .76, B, .35); o['coq'] = coq(B, (13.05, 3.3), 0, 1.62, 1.0)
    # l'écran
    e = [plaque('ecran', cercle(RE-.28, q=60), 2.1, 2.42, 'opalin', None, .04, pas=1.1), tour('cadre', [(RE-.3, 2.36), (RE-.28, 2.62), (RE-.1, 2.72), (RE+.12, 2.62), (RE+.18, 2.3), (RE+.08, 1.95), (RE-.05, 1.86), (0, 1.86)], 'acier_poli', seg=160), tour('dos', [(RE-.3, 1.85), (0, 1.85)], 'platine_claire', seg=160)]
    for k in range(3): x, y = pol(RE-.9, radians((0, 105, 265)[k])); q = tour('pilier', [(.5, 1.95), (.5, .36), (.44, .3), (0, .3)], 'acier_poli', seg=28); q.location = (x, y, 0); e.append(q)
    for i in range(60): e.append(trait(RE-.72, RE-.46, .045 if i % 5 else .09, 2.42, 2*pi*i/60, 'encre'))
    for h in range(12):
        a = pi*h/6
        for dx in ((-.2, .2) if h == 0 else (0,)): e.append(baton(RE-2.05 if h % 3 else RE-2.35, RE-.95, .24, .16, 2.42, a, 'noir_poli', None, dx))
    e.append(lettres('MAISON FAUSTIAN', .74, 'encre', 2.43, espace=.13, centre=(0, 2.55)))
    o['ecran'] = joindre('ecran', e); o['ecran'].location = (*E, 0)
    o['heure'] = aiguille('heure', 3.75, .84, .9, .75, .16, 2.72, 'noir_poli', .34, pivot=E); o['minute'] = aiguille('minute', 5.7, .66, 1.05, .8, .15, 3.0, 'noir_poli', .3, pivot=E)
    o['rehaut'] = rehaut(15.75, .3)
    return o

# ===== LE NOIR : l'obturateur =====
BN = (0, -8.0)
def tour_heures(z, rint, rext, fond_, m_index, m_trait, nom='tour'):
    """anneau des heures, posé au-dessus du mécanisme"""
    o = [plaque('anneau', couronne(rext, rint, q=60), z-.4, z, fond_, None, .08, 'acier_poli' if fond_ != 'noir_satin' else 'noir_poli', 1, pas=1.2)]
    for i in range(60): 
        if i % 5: o.append(trait(rext-.55, rext-.12, .07, z, 2*pi*i/60, m_trait))
    for h in range(12):
        if h == 6: continue
        for dx in ((-.42, .42) if h == 0 else (0,)): o.append(baton(rint+.18, rext-.14, .52, .3, z, pi*h/6, m_index, None, dx))
    o.append(lettres('MAISON FAUSTIAN', .92, m_trait, z+.012, arc=((rint+rext)/2+.02, pi), espace=.13, bas=True))
    return joindre(nom, o)

def rouage(L, m='acier_satin'):
    """liste de (centre, dents, rayon, z, bras)"""
    o = {}
    for i, (c, N, r, z, k) in enumerate(L):
        w = [plaque('r', roue(N, r, .28 if r > 3 else .22, max(.7, r*.2), r-max(.55, r*.17), k, .3+r*.05), z, z+.26, m, None, .06, 'acier_poli'),
             plaque('pignon', roue(12, max(.75, r*.17), .2, .0001, .0002, 1, .1).buffer(0), z+.24, z+.75, 'acier_poli', None, .03), tour('pivot', [(0, z+1.1), (.2, z+1.08), (.26, z+.95), (.26, z-.3)], 'acier_poli', seg=20)]
        o[f'roue{i}'] = joindre(f'roue{i}', w); o[f'roue{i}'].location = (*c, 0)
    return o

def noir():
    o = {}
    trous = unary_union([cercle(5.9, *BN), cercle(4.2, -7.6, 5.6), cercle(3.1, 6.9, 6.4), cercle(2.4, 9.8, -.6), cercle(2.0, -9.6, -3.2)])
    base = cercle(15.7, q=60)
    pl = [plaque('bas', base, -1.05, -.62, 'platine_perlee', None, .05, pas=1.0)]
    # pont en faisceau : cinq rayons qui partent du centre, comme la lumière d'un projecteur
    f = couronne(15.7, 13.3)
    for a, w in ((24, 1.0), (88, 1.05), (136, .95), (222, .95), (272, 1.05), (334, 1.0)):
        a = radians(a); p0, p1 = pol(1.0, a), pol(14.2, a); d = Vector(pol(1, a)); n = Vector((-d[1], d[0]))
        f = f.union(Polygon([tuple(Vector(p0)+n*.5), tuple(Vector(p1)+n*w*1.9), tuple(Vector(p1)-n*w*1.9), tuple(Vector(p0)-n*.5)]))
    f = f.union(cercle(2.5)).difference(cercle(5.75, *BN)).buffer(-.35, quad_segs=8).buffer(.7, quad_segs=8).buffer(-.35, quad_segs=8).difference(cercle(.7))
    pl.append(plaque('pont', f, .55, 1.2, 'pont_radial', None, .22, 'acier_poli', 2, pas=.9))
    for a in (24, 88, 136, 222, 272, 334):
        for q in vis(*pol(14.35, radians(a)), 1.14, .55, fente=a*2): pl.append(q)
    for x, y in (pol(8.9, radians(334)), pol(9.0, radians(24)), pol(9.6, radians(88)), pol(10.2, radians(272))): pl += rubis(x, y, 1.21, .46)
    for x, y in ((-3.6, 12.2),): pass
    o['platine'] = joindre('platine_haut', pl)
    o.update(rouage([((-3.9, 8.0), 96, 6.3, -.45, 6), ((0, 0), 84, 5.2, -.05, 5), ((8.1, 4.2), 72, 4.6, -.35, 5), ((9.6, -3.4), 60, 3.5, .05, 4), ((-9.9, .35), 66, 4.0, -.15, 5), ((-8.7, -6.6), 15, 2.5, .05, 4)]))
    o['balancier'] = balancier(4.95, -.60, BN, .40); o['coq'] = coq(BN, (-7.9, -12.0), 0, 1.2, .95)
    # l'obturateur : une moitié de disque, l'autre moitié est vide ; un cerclage fin l'équilibre
    r = 13.25; d = secteur(1.3, r, pi, 2*pi, 90).union(couronne(r, r-.28, q=90)).union(cercle(1.9)).difference(cercle(.62))
    ob = [plaque('disque', d, 2.05, 2.3, 'noir_miroir', None, .05, 'noir_poli', 1, pas=1.6), trait(1.9, r-.3, .16, 2.305, 0, 'argent_mat')]
    ob.append(plaque('contre', cercle(.5), 2.3, 2.31, 'noir_poli', None, .001))
    o['obturateur'] = joindre('obturateur', ob); o['obturateur'].rotation_euler.z = 0
    o['heure'] = aiguille('heure', 8.6, 1.5, 1.6, 1.4, .3, 2.75, 'acier_poli', .95, blanc='opalin'); o['minute'] = aiguille('minute', 13.0, 1.25, 2.0, 1.5, .28, 3.2, 'acier_poli', .8, blanc='opalin')
    o['tour'] = tour_heures(2.3, 13.5, 16.05, 'noir_satin', 'opalin', 'argent_mat'); o['rehaut'] = rehaut(16.0, 1.9)
    return o

# ===== LA SÉANCE : un sablier de pellicule =====
H1 = (0, 7.35); H2 = (0, -7.35); BS = (-9.15, 0); G = 9.7; RB = 6.35
def flasque(pleine=False):
    """flasque de bobine : cinq ouvertures, comme les bobines de cabine"""
    d = cercle(RB, q=60).difference(cercle(.5))
    for k in range(5): d = d.difference(secteur(2.35, RB-.72, 2*pi*k/5+radians(8.5), 2*pi*(k+1)/5-radians(8.5)).buffer(-.42, quad_segs=8).buffer(.42, quad_segs=8))
    return d
AXES = {}
def bobine(nom, c, plein):
    """plein : part du ruban sur cette bobine, de 0 à 1"""
    r0 = 1.75; R = RB-.45; r = sqrt(r0*r0+plein*(R*R-r0*r0)); tours = (r-r0)/.135
    b = [plaque('bas', cercle(RB, q=60).difference(cercle(.5)), .0, .2, 'acier_satin', None, .06, 'acier_poli', 1, pas=1.2), tour('noyau', [(r0, 1.5), (r0, .2)], 'acier_poli', seg=60)]
    rub = spirale(r0+.04, r, tours, .3, 1.4, .07, 'ruban', 72, phase=pi/2-2*pi*tours)
    h = [plaque('flasque', flasque(), 1.55, 1.8, 'acier_satin', None, .09, 'acier_poli', 2, pas=1.0)]
    # le moyeu et ses vis ne tournent pas : la bobine tourne autour
    m = [plaque('coeur', couronne(1.5, .45), 1.82, 2.04, 'acier_poli', None, .1)] + rubis(0, 0, 2.06, .42)
    for k in range(3): m += vis(*pol(1.02, 2*pi*k/3+.5), 2.04, .24, fente=25+50*k)
    ax = joindre(nom+'_axe', m); ax.location = (*c, 0); AXES[nom+'_axe'] = ax
    j = joindre(nom, b+h); j.location = (*c, 0); q = joindre(nom+'_ruban', [rub]); q.location = (*c, 0); return j, q, r

def seance(plein=.62):
    o = {}
    from math import acos
    # le ruban : tangent à la bobine du haut, deux galets, le couloir, la bobine du bas
    gal = .85; Y = 4.1; r0 = 1.75; R = RB-.45; ray = lambda p: sqrt(r0*r0+p*(R*R-r0*r0)); r1, r2 = ray(plein), ray(1-plein)
    def tang(c, r, g, s):
        d = Vector(g)-Vector(c); return atan2(d.y, d.x)+s*acos(max(-1, min(1, (r-gal)/d.length)))
    def passage(r1, r2):
        q = []
        for s, c, r in ((1, H1, r1), (-1, H2, r2)):
            g = (G-gal, s*Y); a = tang(c, r, g, s)
            p = [(c[0]+r*cos(a), c[1]+r*sin(a)), (g[0]+gal*cos(a), g[1]+gal*sin(a))]+[(g[0]+gal*cos(a*(1-k/8)), g[1]+gal*sin(a*(1-k/8))) for k in range(1, 9)]
            q += p if s > 0 else p[::-1]
        return q
    pts = passage(r1, r2)
    couloir = unary_union([LineString(passage(ray(p), ray(1-p))).buffer(1.05) for p in (0, .25, .5, .75, 1)]+[cercle(1.7, G-gal, Y), cercle(1.7, G-gal, -Y), rr(4.2, 6.4, .8, G, 0)])
    trous = unary_union([cercle(RB+.3, *H1), cercle(RB+.3, *H2), cercle(5.0, *BS), couloir])
    trous = trous.buffer(-.4, quad_segs=8).buffer(.9, quad_segs=8).buffer(-.5, quad_segs=8)
    base = cercle(15.7, q=60)
    pl = [plaque('bas', base, -1.05, -.62, 'platine_perlee', None, .05, pas=1.0), plaque('haut', base.difference(trous), -.62, 1.3, 'platine_claire', None, .3, 'acier_poli', 2, pas=.8)]
    for x, y in ((-10.4, 7.8), (11.4, 6.6), (-10.4, -7.8), (11.4, -6.6)): pl += vis(x, y, 1.26, .72, fente=x*9+y*3)
    for x, y in ((13.0, 0), (5.2, 0)): pl += rubis(x, y, 1.31, .42)
    o['platine'] = joindre('platine_haut', pl)
    o['bobine1'], o['ruban1'], r1 = bobine('bobine1', H1, plein); o['bobine2'], o['ruban2'], r2 = bobine('bobine2', H2, 1-plein); o.update(AXES)
    v, f = [], []
    for x, y in pts: v += [(x, y, .3), (x, y, 1.4)]
    for i in range(len(pts)-1): f.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    o['ruban'] = joindre('ruban', [maille('ruban', v, f, 'ruban', None, 60)])
    gs = []
    for s in (1, -1):
        g = [tour('galet', [(0, 1.75), (.3, 1.73), (gal*.75, 1.6), (gal*1.12, 1.55), (gal*1.12, 1.45), (gal*.97, 1.4), (gal*.97, .3), (gal*1.12, .25), (gal*1.12, .1)], 'acier_poli', seg=48)]
        for q in g: q.location = (G-gal, s*Y, 0)
        gs += g
    # la fenêtre
    cad = rr(3.1, 4.6, .5).difference(rr(1.9, 2.55, .32)); q = plaque('fenetre', cad, 1.5, 1.95, 'acier_satin', None, .14, 'acier_poli', 2); q.location = (G, 0, 0); gs.append(q)
    q = plaque('verre', rr(2.0, 2.65, .3), 1.45, 1.5, 'opalin', None, .01); q.location = (G, 0, 0); gs.append(q)
    for s in (1, -1): gs += vis(G, s*1.82, 1.9, .26, fente=30)
    o['fenetre'] = joindre('fenetre', gs)
    o['balancier'] = balancier(4.05, -.2, BS); o['coq'] = coq(BS, (-13.0, 4.9), 0, 1.3, .85)
    o['heure'] = aiguille('heure', 8.6, 1.35, 1.6, 1.3, .3, 2.35, 'noir_poli', .85); o['minute'] = aiguille('minute', 13.0, 1.1, 2.0, 1.4, .28, 2.8, 'noir_poli', .72)
    o['seconde'] = joindre('seconde', [plaque('s', Polygon([(-.16, -3.6), (-.05, 14.6), (.05, 14.6), (.16, -3.6)]).union(cercle(.5)).union(couronne(.75, .42, c=(0, -3.6))), 3.2, 3.32, 'acier_poli', None, .02), tour('m', [(0, 3.62), (.36, 3.58), (.46, 3.45), (.46, 3.0)], 'acier_poli', seg=32)])
    o['tour'] = tour_heures(2.3, 13.95, 16.1, 'argent_clair', 'noir_poli', 'encre'); o['rehaut'] = rehaut(16.05, 1.9)
    return o

FACES = {'instant': instant, 'noir': noir, 'seance': seance}
