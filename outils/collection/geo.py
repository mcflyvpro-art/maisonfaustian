"""Géométrie des montres Maison Faustian, en millimètres. z = 0 : dessus de la platine. +y = 12 heures, +x = 3 heures."""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import bpy, bmesh, os, sys
import numpy as np
from math import sin, cos, pi, radians, degrees, sqrt, hypot, atan2, ceil
from mathutils import Vector, Matrix
from shapely.geometry import Polygon, Point, box, LineString, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as af

POLICE = LAB+'rendu/antic.ttf'
MAT = {}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MAT.clear()

def lien(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def vide(nom, loc=(0, 0, 0), parent=None):
    o = lien(bpy.data.objects.new(nom, None), parent); o.location = loc; return o

def mat(nom):
    """matière par son nom ; les réglages sont dans matieres.py (Cycles) et lib/atelier (site)"""
    if nom not in MAT:
        MAT[nom] = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    return MAT[nom]

# ---------- maillages ----------
def maille(nom, v, f, m, parent=None, lisse=35, mi=None):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(p) for p in v], [], f); me.update()
    ms = m if isinstance(m, (list, tuple)) else [m]
    for x in ms: me.materials.append(mat(x))
    if mi is not None: me.polygons.foreach_set('material_index', mi)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if lisse is not None:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=radians(lisse))
    return lien(bpy.data.objects.new(nom, me), parent)

def catmull(pts, n):
    P = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(P)-2):
        p0, p1, p2, p3 = P[i-1:i+3]
        for k in range(n):
            t = k/n
            out.append(tuple(0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3) for a, b, c, d in zip(p0, p1, p2, p3)))
    out.append(tuple(pts[-1])); return out

def tour(nom, prof, m, parent=None, seg=180, lisse=35, axe='z', mod=None, angles=None, mi=None, ferme=False):
    """pièce de tour : profil (r, z)"""
    A = angles or [2*pi*s/seg for s in range(seg)]; S = len(A); n = len(prof); v, f, idx = [], [], []
    for a in A:
        for i, (r, z) in enumerate(prof):
            rr = r if mod is None else mod(r, z, a)
            v.append((rr*cos(a), rr*sin(a), z) if axe == 'z' else (z, rr*cos(a), rr*sin(a)))
    for s in range(S):
        t = (s+1) % S
        for i in range(n if ferme else n-1):
            j = (i+1) % n
            f.append((s*n+i, t*n+i, t*n+j, s*n+j)); idx.append(mi(s, i) if mi else 0)
    return maille(nom, v, f, m, parent, lisse, idx if mi else None)

def anneaux(p):
    ps = p.geoms if hasattr(p, 'geoms') else [p]
    for q in ps:
        if q.is_empty or q.area < 1e-4: continue
        yield [list(q.exterior.coords)[:-1]] + [list(r.coords)[:-1] for r in q.interiors]

def _triangles(p):
    """triangles d'un contour à trous, sans jamais inventer de point"""
    import shapely
    for q in (p.geoms if hasattr(p, 'geoms') else [p]):
        if q.is_empty or q.geom_type != 'Polygon' or q.area < 1e-7: continue
        for t in shapely.constrained_delaunay_triangles(q).geoms: yield list(t.exterior.coords)[:3]

def _solide(poly, z0, z1, b, res, pas=None):
    """plaque anglée, sûre même dans les pointes : le biseau suit le vrai retrait du contour (angles rentrants compris).
    Rend sommets, faces, et pour chaque face 0 (plat) ou 1 (chant et biseau), toutes tournées vers l'extérieur."""
    h = z1-z0; n = max(1, res)+1; V, F, M, idx = [], [], [], {}
    def som(x, y, z):
        k = (round(x, 5), round(y, 5), round(z, 5))
        if k not in idx: idx[k] = len(V); V.append(k)
        return idx[k]
    def tri(a, b_, c, m):
        if len({a, b_, c}) == 3: F.append((a, b_, c)); M.append(m)
    def plat_(t, s, z_):
        q = []
        for x, y in t:
            k = som(x, y, z_)
            if k not in q: q.append(k)
        if len(q) < 3: return
        if (Polygon(t).exterior.is_ccw) != (s > 0): q = q[::-1]
        F.append(tuple(q)); M.append(0)
    niv = [(b*(1-cos(pi/2*i/n)), b*(1-sin(pi/2*i/n))) for i in range(n+1)]     # retrait, descente sous le plat
    lisse = lambda q: q.simplify(.0025)
    C = [lisse(poly.buffer(-r, join_style='mitre', mitre_limit=3.)) if r > 1e-9 else poly for r, _ in niv]
    # le chant droit
    for rings in anneaux(poly):
        for k, r in enumerate(rings):
            q = Polygon(r); pos = q.exterior.is_ccw
            for i in range(len(r)):
                a, c = r[i], r[(i+1) % len(r)]
                if (k == 0) != pos: a, c = c, a          # la matière est à gauche
                A, B_, C_, D = som(*a, z0+b), som(*c, z0+b), som(*c, z1-b), som(*a, z1-b); tri(A, B_, C_, 1); tri(A, C_, D, 1)
    # les biseaux, puis les plats
    for s, z_, sg in ((1, z1, -1), (-1, z0, 1)):
        for i in range(n):
            ext, inte = C[i], C[i+1]; ze, zi = z_+sg*niv[i][1], z_+sg*niv[i+1][1]
            bi = inte.boundary if not inte.is_empty else None; an = ext.difference(inte) if bi is not None else ext
            if an.is_empty: continue
            dedans = {(round(x, 5), round(y, 5)) for rings in anneaux(inte) for r in rings for x, y in r} if bi is not None else set()
            for t in _triangles(an):
                q = [som(x, y, zi if (round(x, 5), round(y, 5)) in dedans else ze) for x, y in t]; ar = (t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1])
                if (ar > 0) != (s > 0): q = q[::-1]
                tri(*q, 1)
        if pas:                 # surface bombée : un quadrillage régulier, pour que le reflet y reste lisse
            x0, y0, x1, y1 = poly.bounds
            for i in range(int((x1-x0)/pas)+1):
                for j in range(int((y1-y0)/pas)+1):
                    c = C[-1].intersection(box(x0+i*pas, y0+j*pas, x0+(i+1)*pas, y0+(j+1)*pas))
                    for q in (c.geoms if hasattr(c, 'geoms') else [c]):
                        if q.geom_type != 'Polygon' or q.area < 1e-6: continue
                        r = list(q.exterior.coords)[:-1]
                        if q.interiors or len(r) > 5: 
                            for t in _triangles(q): plat_(t, s, z_)
                        else: plat_(r, s, z_)
        else:
            for t in _triangles(C[-1]): plat_(t, s, z_)
    return V, F, M, C[-1].area

def plaque(nom, poly, z0, z1, m, parent=None, biseau=.1, bord=None, res=1, pas=None, bombe=None):
    """plaque découpée, à bords anglés. m : dessus et dessous ; bord : chant et biseaux. pas : quadrillage pour l'ombre cuite"""
    poly = poly.simplify(.004).buffer(0); b = min(biseau, (z1-z0)/2*.96)
    V, F, M, plat = _solide(poly, z0, z1, b, res, pas if bombe else None); me = bpy.data.meshes.new(nom); me.from_pydata(V, [], F); me.materials.append(mat(m)); me.materials.append(mat(bord or m)); me.polygons.foreach_set('material_index', M); me.update()
    haut = sum(f.area for f in me.polygons if f.material_index == 0 and f.normal.z > .99); bas = sum(f.area for f in me.polygons if f.material_index == 0 and f.normal.z < -.99)
    assert abs(haut-plat) < .01*plat+.002 and abs(bas-plat) < .01*plat+.002, (nom, plat, haut, bas)      # un dessus incomplet se verrait au travers
    if pas:
        bm = bmesh.new(); bm.from_mesh(me); x0, y0, x1, y1 = poly.bounds
        for ax, a, c in ((0, x0, x1), (1, y0, y1)):
            for k in range(1, int((c-a)/pas)+1):
                co = [0, 0, 0]; no = [0, 0, 0]; co[ax] = a+k*pas; no[ax] = 1
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=co, plane_no=no, dist=1e-5)
        bm.to_mesh(me); bm.free()
    if bombe:
        for ve in me.vertices: ve.co.z += bombe(ve.co.x, ve.co.y)
    for p in me.polygons: p.use_smooth = True
    me.update(); me.set_sharp_from_angle(angle=radians(32))
    return lien(bpy.data.objects.new(nom, me), parent)

def rr(w, h, r, cx=0, cy=0, q=6):
    return af.translate(box(-w/2+r, -h/2+r, w/2-r, h/2-r).buffer(r, quad_segs=q), cx, cy) if r > 0 else box(cx-w/2, cy-h/2, cx+w/2, cy+h/2)

def cercle(r, cx=0, cy=0, q=32): return Point(cx, cy).buffer(r, quad_segs=q)
def couronne(r1, r0, q=48, c=(0, 0)): return cercle(r1, *c, q=q).difference(cercle(r0, *c, q=q))
def pol(r, a): return r*sin(a), r*cos(a)          # a depuis midi, dans le sens des aiguilles

def secteur(r0, r1, a0, a1, n=24):
    p = [pol(r1, a0+(a1-a0)*i/n) for i in range(n+1)]+[pol(r0, a1+(a0-a1)*i/n) for i in range(n+1)]
    return Polygon(p).buffer(0)

def roue(N, r, h, moyeu, jante, bras, larg, courbe=0.):
    """roue dentée ajourée : N dents, r rayon de tête, h hauteur de dent"""
    p = []
    for i in range(N):
        a = 2*pi*i/N; q = 2*pi/N
        for da, rr_ in ((-.27, r-h), (-.13, r), (.13, r), (.27, r-h)): p.append(pol(rr_, a+da*q))
    g = Polygon(p); vide_ = couronne(jante, moyeu)
    for k in range(bras):
        a = 2*pi*k/bras
        if courbe:
            L = LineString([pol(moyeu*.8+(jante*1.05-moyeu*.8)*t, a+courbe*t*t) for t in np.linspace(0, 1, 14)]).buffer(larg/2, cap_style='flat')
        else: L = LineString([pol(0, a), pol(jante*1.05, a)]).buffer(larg/2, cap_style='flat')
        vide_ = vide_.difference(L)
    c = min(.25, larg*.5); vide_ = vide_.buffer(-c, quad_segs=4).buffer(c, quad_segs=4)
    return g.difference(vide_)

def joindre(nom, objs, pivot=(0, 0, 0), parent=None):
    """réunit les objets en un seul, dont l'origine est le pivot"""
    bpy.context.view_layer.update(); objs = [o for o in objs if o is not None]
    bm = bmesh.new(); noms = []; T = Matrix.Translation(-Vector(pivot))
    for o in objs:
        me = o.data.copy(); me.transform(T @ o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        remap = []
        for m in o.data.materials:
            if m.name not in noms: noms.append(m.name)
            remap.append(noms.index(m.name))
        n = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        for fa in bm.faces[n:]: fa.material_index = remap[fa.material_index] if remap else 0
        bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    for n in noms: me.materials.append(mat(n))
    for o in objs: bpy.data.objects.remove(o)
    o = lien(bpy.data.objects.new(nom, me), parent); o.location = pivot; return o

# ---------- petites pièces ----------
def lettres(txt, taille, m, z=0, parent=None, espace=.1, arc=None, epais=.03, centre=(0, 0), bas=False):
    """texte découpé, droit ou en arc (arc = (rayon, angle depuis midi))"""
    from fontTools.ttLib import TTFont
    F = TTFont(POLICE); cm = F.getBestCmap(); hm = F['hmtx']; em = F['head'].unitsPerEm; k = taille/em
    av = [hm[cm[ord(c)]][0]*k+espace*taille for c in txt]; L = sum(av)-espace*taille; x = -L/2; out = []
    fnt = bpy.data.fonts.load(POLICE, check_existing=True)
    for c, a in zip(txt, av):
        if c != ' ':
            cu = bpy.data.curves.new('t', 'FONT'); cu.body = c; cu.size = taille; cu.font = fnt; cu.extrude = epais/2; cu.offset = .012*taille; cu.resolution_u = 4
            cu.align_x = 'CENTER'; o = lien(bpy.data.objects.new('t', cu)); dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(mat(m))
            o = lien(bpy.data.objects.new('t', me), parent); cx = x+(a-espace*taille)/2
            if arc:
                R, a0 = arc
                if bas: an = a0-cx/R; o.location = (centre[0]+(R+.35*taille)*sin(an), centre[1]+(R+.35*taille)*cos(an), z); o.rotation_euler.z = pi-an
                else: an = a0+cx/R; o.location = (centre[0]+(R-.35*taille)*sin(an), centre[1]+(R-.35*taille)*cos(an), z); o.rotation_euler.z = -an
            else: o.location = (centre[0]+cx, centre[1]-.35*taille, z)
            out.append(o)
        x += a
    return joindre('texte', out, parent=parent)

def baton(r0, r1, w, h, z, a, m, parent=None, dec=0, c=(0, 0)):
    """index en toit, posé"""
    hw = w/2; e = w*.55
    v = [(-hw, r0, 0), (hw, r0, 0), (hw, r1, 0), (-hw, r1, 0), (-hw, r0, h*.5), (hw, r0, h*.5), (hw, r1, h*.5), (-hw, r1, h*.5), (0, r0+e, h), (0, r1-e, h)]
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 9, 8), (6, 7, 9), (7, 4, 8, 9)]
    R = Matrix.Rotation(-a, 4, 'Z'); v = [R @ Vector((x+dec, y, zz+z)) for x, y, zz in v]
    return maille('index', [(p.x+c[0], p.y+c[1], p.z) for p in v], f, m, parent, None)

def trait(r0, r1, w, z, a, m, c=(0, 0), e=.012):
    R = Matrix.Rotation(-a, 4, 'Z'); v = [R @ Vector(p) for p in ((-w/2, r0, z+e), (w/2, r0, z+e), (w/2, r1, z+e), (-w/2, r1, z+e))]
    return maille('trait', [(p.x+c[0], p.y+c[1], p.z) for p in v], [(0, 1, 2, 3)], m, None, None)

def aiguille(nom, L, W, queue, base, h, z, m, moyeu, parent=None, blanc=None, pivot=(0, 0)):
    """aiguille dauphine à deux faces, avec son moyeu"""
    v = [(0, -queue, 0), (W/2, base, 0), (0, L, 0), (-W/2, base, 0), (0, -queue, h*.5), (W/2, base, h*.3), (0, L, h*.4), (-W/2, base, h*.3), (0, base, h)]
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8), (0, 3, 2, 1)]
    o = [maille(nom, [(x, y, zz+z) for x, y, zz in v], f, m, None, None),
         tour('moyeu', [(0, z+h*1.15), (moyeu*.8, z+h*1.12), (moyeu, z+h*.9), (moyeu, z-.15), (0, z-.15)], m, seg=40)]
    if blanc: o.append(maille('lume', [(-W*.17, base+L*.12, z+h*.86), (W*.17, base+L*.12, z+h*.86), (W*.05, L*.8, z+h*.52), (-W*.05, L*.8, z+h*.52)], [(0, 1, 2, 3)], blanc, None, None))
    j = joindre(nom, o, parent=parent); j.location = (*pivot, 0); return j

def vis(x, y, z, r, m='acier_poli', fente=0.):
    """tête de vis polie, fendue"""
    p = cercle(r, q=8).difference(af.rotate(box(-r*2, -r*.13, r*2, r*.13), fente, origin=(0, 0)))
    o = plaque('vis', p, z, z+r*.55, m, None, r*.14); o.location = (x, y, 0)
    f = tour('fond', [(0, z+r*.2), (r*.96, z+r*.2)], 'noir_mat', seg=24); f.location = (x, y, 0); return [o, f]

def rubis(x, y, z, r, chaton=True):
    o = [tour('rubis', [(r*.22, z-.12), (r*.26, z+.0), (r*.6, z+.07), (r*.92, z+.02), (r, z-.05)], 'rubis', seg=56), tour('trou', [(0, z-.06), (r*.24, z-.06)], 'noir_mat', seg=12)]
    if chaton: o.append(tour('chaton', [(r, z-.05), (r*1.04, z+.06), (r*1.38, z+.06), (r*1.5, z-.02), (r*1.5, z-.1)], 'acier_poli', seg=56))
    for q in o: q.location = (x, y, 0)
    return o

def spirale(r0, r1, tours, z0, z1, e, m, n=44, phase=0.):
    """ruban debout, enroulé"""
    v, f = [], []; N = int(tours*n)
    for i in range(N+1):
        t = i/N; a = phase+2*pi*tours*t; r = r0+(r1-r0)*t
        for rr_, z in ((r-e/2, z0), (r+e/2, z0), (r+e/2, z1), (r-e/2, z1)): v.append((rr_*sin(a), rr_*cos(a), z))
    for i in range(N):
        for k in range(4): l = (k+1) % 4; f.append((4*i+k, 4*i+l, 4*i+4+l, 4*i+4+k))
    return maille('spirale', v, f, m, None, 40)

def balancier(R, z, pivot, e=.55):
    """serge à quatre masselottes, trois bras, spiral"""
    s = couronne(R, R-.75).union(cercle(.75))
    for k in range(3): s = s.union(LineString([(0, 0), pol(R-.4, 2*pi*k/3)]).buffer(.24, cap_style='flat'))
    q_ = e/.55; o = [plaque('serge', s, z, z+e, 'acier_satin', None, .1, 'acier_poli')]
    for k in range(12):
        a = 2*pi*(k+.5)/12; x, y = pol(R+.12, a)
        t = tour('masselotte', [(0, .3), (.2*q_, .3), (.24*q_, .24), (.24*q_, -.3), (0, -.3)], 'acier_poli', seg=14); t.location = (x, y, z+e/2); t.rotation_euler = (pi/2, 0, -a); o.append(t)
    o += [spirale(.7, R*.52, 11, z+e+.2*q_, z+e+.43*q_, .035, 'acier_bleui', 40), tour('virole', [(0, z+e+.7*q_), (.3, z+e+.67*q_), (.62, z+e+.45*q_), (.62, z+e-.05)], 'acier_poli', seg=28)]
    j = joindre('balancier', o); j.location = (*pivot, 0); return j

def coq(pivot, pied, R, z, larg=1.15):
    """pont du balancier : un bras effilé, du bord vers l'axe"""
    p, q = Vector(pivot), Vector(pied); d = (q-p).normalized(); n = Vector((-d.y, d.x))
    bras = Polygon([tuple(p+n*larg*.62), tuple(q+n*larg*1.5), tuple(q-n*larg*1.5), tuple(p-n*larg*.62)]).union(cercle(larg, *p)).union(cercle(larg*1.62, *q))
    bras = bras.buffer(-.4).buffer(.8).buffer(-.4)
    o = [plaque('coq', bras.difference(cercle(.42, *p)), z, z+.55, 'acier_satin', None, .16, 'acier_poli', 2, pas=.9)]
    o += rubis(*p, z+.56, .42)
    pd = tour('pied', [(larg*1.3, z+.02), (larg*1.3, 0)], 'acier_satin', seg=32); pd.location = (*q, 0); o.append(pd)
    for s in (-1, 1): o += vis(*(q+n*s*larg*.72+d*.15), z+.55, .42, fente=30+50*s)
    return joindre('coq', o)

# ---------- habillage commun ----------
R_BOITE = 19.5; Z_TIGE = -2.55; DF = -.70   # axe de la tige du SW300-1 ; fond abaissé pour une glace arrière de 1 mm
def boite():
    B = 'boite_satin'; P = 'boite_poli'
    o = [tour('flanc', [(18.55, -4.55), (19.1, -4.0), (19.42, -2.6), (19.5, -1.0), (19.48, .8), (19.4, 2.15)], B, seg=240),
         tour('chanfrein', [(19.4, 2.15), (19.3, 2.42), (19.02, 2.62), (17.85, 2.64), (17.85, -4.6)], P, seg=240),
         tour('dessous', [(18.55, -4.55), (18.3, -4.72), (17.9, -4.75), (17.55, -4.6), (17.55, 2.6)], P, seg=240)]
    # tube de couronne
    o.append(tour('tube', [(1.9, 18.6), (2.05, 19.45), (2.05, 19.9), (0, 19.9)], P, seg=48, axe='x'))
    o[-1].location.z = Z_TIGE
    # logements où la pellicule entre dans la boîte
    for s in (1, -1):
        v, f = [], []; n = 40
        for i in range(n+1):
            x = -HB-.25+(LB+.5)*i/n; y = sqrt(19.54**2-x*x)*s
            v += [(x, y, .62), (x, y, -2.72)]
        for i in range(n): f.append((2*i, 2*i+1, 2*i+3, 2*i+2))
        o.append(maille('fente', v, f, 'noir_mat', None, 60))
    return joindre('boite', o)

def lunette():
    """lunette crantée comme une bague de mise au point : vingt-quatre crans"""
    A = []; per = 2*pi/24; h = radians(.72); e = radians(.2)
    pas = [-h, -h+e, 0, h-e, h]+[h+(per-2*h)*k/9 for k in range(1, 9)]
    for k in range(24): A += [per*(k+.5)+a for a in pas]
    n = len(pas)
    prof = [(19.12, 2.66), (19.24, 2.78), (19.24, 3.02), (19.12, 3.2), (18.98, 3.28), (17.72, 4.34), (17.6, 4.44), (17.38, 4.55), (17.18, 4.52), (17.06, 4.38), (17.04, 3.85)]
    def mod(r, z, a):
        k = (a/per) % 1-.5; k = abs(k)*per
        return r-(.0 if k > h-e*.5 or not 3.0 < z < 4.40 else .17)
    def mi(s, i):
        q = s % n
        return 1 if 4 == i else 0
    def mz(r, z, a): return z
    o = tour('lunette', prof, ['boite_poli', 'boite_satin', 'noir_mat'], angles=A, mod=mod, mi=mi, lisse=28)
    return joindre('lunette', [o])

def rehaut(rint=15.7, bas=0.):
    """gradins noirs, comme l'intérieur d'un objectif : ils retiennent les reflets"""
    n = 6; p = [(17.03, 3.88)]; r, z = 17.03, 3.88; dr = (17.03-rint)/n; dz = (3.88-bas)/n
    for i in range(n): p += [(r-dr*.12, z-.04), (r-dr*.12, z-dz+.04), (r-dr*.25, z-dz), (r-dr, z-dz)]; r -= dr; z -= dz
    o = joindre('rehaut', [tour('rehaut', p, 'noir_satin', seg=200, lisse=30)])
    m = o.data; c = m.polygons[0]
    if c.normal.dot(Vector((c.center.x, c.center.y, 0))) > 0: m.flip_normals()
    return o

def verre(plein=False):
    """le verre bombé. plein : un vrai volume, avec sa tranche et sa face du dessous (pour la 3D du site, où on peut le retourner)"""
    p = [(17.02, 4.4), (17.0, 4.52)]+[(16.9*(1-k/18), 4.56+.75*(1-(1-k/18)**2)) for k in range(19)]
    o = [tour('verre', p, 'verre', seg=120, lisse=60)]
    if plein:
        o.append(tour('tranche', [(17.02, 3.9), (17.02, 4.4)], 'verre_bord', seg=120, lisse=60)); o.append(tour('chanfrein', [(16.8, 3.72), (17.02, 3.9)], 'verre_bord', seg=120, lisse=60))
        o.append(tour('dessous', [(16.8*k/18, 3.72+.62*(1-(k/18)**2)) for k in range(19)], 'verre', seg=120, lisse=60))
        for q, haut in ((o[1], None), (o[2], None), (o[3], False)):       # les faces regardent vers l'extérieur du verre
            c = q.data.polygons[0]; n = c.normal; d = -n.z if haut is False else n.x*c.center.x+n.y*c.center.y
            if d < 0: q.data.flip_normals()
    return joindre('verre', o)

def couronne_remontoir():
    N = 24
    def fl(r, x, a): return r-.24*(.5+.5*cos(N*a))**3 if .55 < x < 3.0 and r > 3 else r
    prof = [(1.9, 0), (1.9, .3), (2.9, .3), (3.12, .42), (3.24, .62), (3.3, .9), (3.3, 2.5), (3.24, 2.85), (3.1, 3.06), (2.85, 3.2)]
    o = [tour('c', prof, 'boite_poli', seg=N*14, axe='x', mod=fl, lisse=38), tour('bout', [(2.85, 3.2), (2.62, 3.2), (2.5, 3.08), (0, 3.08)], 'noir_satin', seg=96, axe='x')]
    # le signe, en acier poli sur un fond noir quelle que soit la couronne, à égale distance du bord, midi vers le haut
    sys.path.insert(0, LAB+'signe'); import signe as SG
    for pts in SG.contours(6.4, 16):
        p = Polygon([((x-2.0)*.030, -(y+2.5)*.030) for x, y in pts]).buffer(0); q = plaque('signe', p, 3.06, 3.24, 'acier_poli', None, .035)
        q.matrix_world = Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (-1, 0, 0, 0), (0, 0, 0, 1))); o.append(q)
    j = joindre('couronne', o); j.data.transform(Matrix.Diagonal((.92, .88, .88, 1))); j.location = (19.7, 0, Z_TIGE); return j

def fond(phrase=None):
    o = [tour('fond', [(18.2, -4.60), (18.16, -5.25), (17.95, -5.62), (17.3, -5.85)], 'boite_poli', seg=200), tour('fond2', [(17.3, -5.85), (14.6, -5.95)], 'boite_satin', seg=200),
         tour('fond3', [(14.6, -5.95), (14.35, -5.9), (14.2, -5.7), (14.2, -4.55), (17.55, -4.5)], 'boite_poli', seg=200)]
    t = lettres('MAISON FAUSTIAN', 1.35, 'marque', 0, arc=(15.95, 0), espace=.18); t.rotation_euler = (0, pi, 0); t.location.z = -5.235+DF; o.append(t)
    if phrase: t = lettres(phrase, 1.05, 'noir_mat', 0, arc=(15.95, pi), espace=.16, bas=True); t.rotation_euler = (0, pi, 0); t.location.z = -5.235+DF; o.append(t)
    for k in range(6):
        a = radians((50, 90, 130, 230, 270, 310)[k]); x, y = pol(16.0, a)
        for q in vis(0, 0, 0, .62, 'boite_poli', 40*k): q.matrix_world = Matrix.Translation((x, y, -5.12+DF)) @ Matrix.Rotation(pi, 4, 'Y'); o.append(q)
    j = joindre('fond', o)
    v = joindre('verre_fond', [tour('v', [(0, -5.02+DF), (7, -5.02+DF), (14.2, -4.98+DF)], 'verre', seg=80)]); v.parent = j
    if v.data.polygons[0].normal.z > 0: v.data.flip_normals()      # il regarde vers le poignet
    return j

def mouvement():
    """ce que l'on voit par le fond : ponts, rouage, barillet"""
    base = cercle(15.4, q=48); o = []
    trous = [((-6.6, 5.4), 5.2), ((6.2, 5.8), 3.6), ((8.6, -2.6), 2.6), ((0, -8.2), 5.0)]
    T = unary_union([cercle(r, *c) for c, r in trous])
    # pont supérieur découpé en deux
    sep = unary_union([LineString([(-16, -2.2), (-3, -2.2), (3.2, 1.2), (6, -6.5), (15, -9.5)]).buffer(.32, join_style='round')])
    pont = base.buffer(-.25).difference(cercle(5.6, 0, -8.2)).difference(cercle(4.2, -6.6, 5.4)).difference(cercle(3.0, 6.2, 5.8)).difference(cercle(2.2, 8.6, -2.6)).difference(sep)
    pont = pont.buffer(-.3).buffer(.3)
    o.append(plaque('platine', base.difference(cercle(4.6, 0, -8.2)), -1.6, -1.05, 'platine_perlee', None, .1, 'acier_poli', pas=1.6))
    for x, y in ((0, 0), (-6.6, 5.4), (6.2, 5.8), (8.6, -2.6), (-9.2, -4.4)): o += rubis(x, y, -1.03, .46)
    for x, y, a in ((-3.4, 12.4, 10), (11.8, 7.6, 60), (-13.0, 2.2, 95), (12.6, -5.8, 30)): o += vis(x, y, -1.08, .7, fente=a)
    o.append(plaque('ponts', pont, -3.0, -2.2, 'pont_cotes', None, .2, 'acier_poli', 2, pas=1.3))
    # barillet, roues
    b = plaque('barillet', roue(84, 5.0, .32, 1.6, 3.4, 5, .8), -2.45, -2.1, 'acier_satin', None, .07, 'acier_poli'); b.location = (-6.6, 5.4, 0); o.append(b)
    s = spirale(1.4, 4.2, 9, -2.05, -1.7, .09, 'acier_satin', 40); s.location = (-6.6, 5.4, 0); o.append(s)
    for (x, y), N, r, z in (((6.2, 5.8), 64, 3.5, -2.4), ((8.6, -2.6), 48, 2.5, -2.55), ((1.2, 2.2), 72, 3.4, -1.95)):
        w = plaque('roue', roue(N, r, .26, .6, r-.75, 4, .36), z, z+.22, 'acier_satin', None, .05, 'acier_poli'); w.location = (x, y, 0); o.append(w)
        q = tour('axe', [(0, -2.9), (.32, -2.86), (.38, -2.7), (.38, -1.7)], 'acier_poli', seg=20); q.location = (x, y, 0); o.append(q)
    out = []
    for x, y in ((-6.6, 5.4),): out += [tour('axe', [(0, -3.1), (.9, -3.08), (1.05, -2.95), (1.05, -2.2)], 'acier_poli', seg=36)]; out[-1].location = (x, y, 0)
    def retourne(objs):   # pièces dessinées vers le haut, à voir du dessous
        for q in objs: q.matrix_world = Matrix.Diagonal((1, 1, -1, 1)) @ q.matrix_world
        return objs
    for x, y, r in ((12.2, 5.2, .5), (-12.8, 1.2, .5), (-1.2, 11.8, .5), (12.9, -5.6, .45), (3.4, 5.2, .42), (-9.6, -5.2, .5), (-12, -5.6, .42)): o += retourne(rubis(x, y, 3.02, r))
    for x, y, a in ((9.6, 10.2, 20), (-11.6, 8.8, 70), (-13.2, -3.4, 110), (11.6, -1.0, 45), (4.6, 12.6, 10), (-5.6, -3.6, 60), (8.2, -10.6, 85), (3.2, -1.2, 30)): o += retourne(vis(x, y, 2.98, .68, fente=a))
    return joindre('mouvement', o+out)

def rotor():
    """masse oscillante en forme de bobine : trois ouvertures sur six sont pleines"""
    d = cercle(13.3, q=48)
    for k in range(6): d = d.difference(cercle(2.95, *pol(8.1, 2*pi*k/6+pi/6)))
    d = d.difference(cercle(1.0))
    o = [plaque('masse', d, -4.42, -3.9, 'pont_radial', None, .16, 'acier_poli', 2, pas=1.4)]
    o.append(plaque('jante', secteur(11.5, 13.3, radians(58), radians(242), 60), -3.9, -3.5, 'acier_satin', None, .08))
    for k in range(6):
        a = 2*pi*k/6+pi/6; x, y = pol(8.1, a)
        if radians(80) < a < radians(220):
            t = tour('tungstene', [(0, -4.5), (1.2, -4.49), (2.3, -4.42), (2.78, -4.3), (2.86, -4.15), (2.86, -3.62), (2.78, -3.54), (0, -3.5)], 'noir_poli', seg=64); t.location = (x, y, 0); o.append(t)
    m = [tour('moyeu', [(0, -4.62), (1.5, -4.6), (1.75, -4.5), (2.1, -4.5), (2.3, -4.42), (2.3, -4.3)], 'acier_poli', seg=96), tour('axe', [(0, -3.6), (.7, -3.62), (.94, -3.74), (.94, -4.4)], 'acier_poli', seg=64)]
    for k in range(3):
        x, y = pol(1.05, 2*pi*k/3)
        for q in vis(0, 0, 0, .3, fente=50*k): q.matrix_world = Matrix.Translation((x, y, -4.6)) @ Matrix.Rotation(pi, 4, 'Y'); m.append(q)
    # une seule gravure au dos : le nom, sur l'anneau du fond
    a = joindre('rotor_axe', m); r = joindre('rotor', o)
    for p in r.data.polygons: p.use_smooth = r.data.materials[p.material_index].name != 'pont_radial'      # le plat reste plan : aucun reflet ondulé près des bords
    return r, a

# ---------- bracelet pellicule, à l'échelle du 35 mm ----------
LB = 20.; HB = LB/2; E35 = LB/35; PERF = (2.79*E35, 1.98*E35); PASP = 4.75*E35; XPERF = HB-2.01*E35-PERF[0]/2; LI = 22.*E35; YB = 21.6
def bombe_film(x, y): return -.0068*x*x
def perforations(y0, n): return unary_union([rr(*PERF, .5*E35, s*XPERF, y0+PASP*k, q=4) for s in (-1, 1) for k in range(n)])
def maillon():
    """un maillon = une image à deux perforations. Origine : centre du maillon, dessus à z = 0"""
    P = 2*PASP; corps = rr(LB, P-.12, .32, q=4).difference(perforations(-PASP/2, 2))
    o = [plaque('corps', corps, -2.0, 0, 'bracelet_satin', None, .16, 'bracelet_poli', 1, pas=2.2, bombe=bombe_film),
         plaque('image', rr(LI, P-.95, .7), -.1, .24, 'bracelet_poli', None, .12, 'bracelet_poli', 2, pas=1.15, bombe=lambda x, y: bombe_film(x, y)-.034*y*y)]
    return joindre('maillon', o)

def attache(s=1):
    """premier maillon : il sort de la boîte"""
    n = 40; P = [(-HB+LB*i/n, sqrt(19.46**2-(-HB+LB*i/n)**2)-.6) for i in range(n+1)]
    c = Polygon(P+[(HB, YB), (-HB, YB)]).buffer(-.25).buffer(.25, quad_segs=4)
    c = c.difference(perforations(YB-PASP/2-.06, 1))
    def b(x, y): return bombe_film(x, y)-.034*max(0, y-16.6)**2
    o = [plaque('attache', c, -2.0, 0, 'bracelet_satin', None, .16, 'bracelet_poli', 1, pas=1.6, bombe=b)]
    im = box(-LI/2, 0, LI/2, YB-.48)
    im = im.difference(cercle(19.95, q=80)).buffer(-.55).buffer(.55, quad_segs=6)
    o.append(plaque('image', im, -.1, .14, 'bracelet_poli', None, .12, 'bracelet_poli', 2, pas=1.15, bombe=b))
    j = joindre('attache', o); return j

def fermoir():
    c = rr(16.4, 17.0, 1.0); o = [plaque('fermoir', c, -1.9, 0, 'bracelet_satin', None, .28, 'bracelet_poli', 2, pas=1.6, bombe=lambda x, y: -.0068*x*x-.006*y*y)]
    sys.path.insert(0, LAB+'signe'); import signe as SG
    for pts in SG.contours(4.2, 13):
        p = Polygon([(-x*3.0/50, y*3.0/50) for x, y in pts]).buffer(0); o.append(plaque('signe', p, -.02, .05, 'marque', None, .01))   # tête en haut quand on tient la montre midi vers le haut
    return joindre('fermoir', o)
