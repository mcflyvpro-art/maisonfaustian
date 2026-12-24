"""mouvement automatique et fond de boite, vus de dos (face vers +z)"""
from watch import *

def geneva(name, val, rough, w=.17, ang=0):
    m = bsdf(name, val, 1, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Anisotropic'].default_value = .5
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, radians(ang))
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], sep.inputs[0])
    # chaque bande est un arc legerement creuse : la lumiere glisse d'un bord a l'autre
    md = nt.nodes.new('ShaderNodeMath'); md.operation = 'PINGPONG'; md.inputs[1].default_value = w; nt.links.new(sep.outputs[0], md.inputs[0])
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'MODULO'; ad = nt.nodes.new('ShaderNodeMath'); ad.inputs[1].default_value = 100*w
    nt.links.new(sep.outputs[0], ad.inputs[0]); nt.links.new(ad.outputs[0], fr.inputs[0]); fr.inputs[1].default_value = w
    dv = nt.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = w; nt.links.new(fr.outputs[0], dv.inputs[0])
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2; nt.links.new(dv.outputs[0], pw.inputs[0])
    ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 60; ns.inputs['Detail'].default_value = 4
    sc = nt.nodes.new('ShaderNodeMapping'); sc.inputs['Scale'].default_value = (.05, 1, 1); nt.links.new(mp.outputs[0], sc.inputs[0]); nt.links.new(sc.outputs[0], ns.inputs[0])
    ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY_ADD'; ml.inputs[1].default_value = .10; nt.links.new(ns.outputs[0], ml.inputs[0]); nt.links.new(pw.outputs[0], ml.inputs[2])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .035
    nt.links.new(ml.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m

def perlage(name, val, rough, p=.11):
    m = bsdf(name, val, 1, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 1/p; v.inputs['Randomness'].default_value = .0; v.voronoi_dimensions = '2D'
    nt.links.new(tc.outputs['Object'], v.inputs['Vector'])
    sn = nt.nodes.new('ShaderNodeMath'); sn.operation = 'MULTIPLY'; sn.inputs[1].default_value = 60; nt.links.new(v.outputs['Distance'], sn.inputs[0])
    si = nt.nodes.new('ShaderNodeMath'); si.operation = 'SINE'; nt.links.new(sn.outputs[0], si.inputs[0])
    ma = nt.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .06; nt.links.new(si.outputs[0], ma.inputs[0]); nt.links.new(v.outputs['Distance'], ma.inputs[2])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02
    nt.links.new(ma.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m

def plate(name, loops, z, h, mat, parent, bevel=.008):
    """tole decoupee : premier contour plein, les suivants sont des trous, aretes anglees"""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = h/2-bevel; c.bevel_depth = bevel; c.bevel_resolution = 2
    for pts in loops:
        s = c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
    c.materials.append(mat); o = bpy.data.objects.new(name, c); o.location.z = z+h/2; return link(o, parent)

def circ(x, y, r, n=64): return [(x+r*cos(2*pi*i/n), y+r*sin(2*pi*i/n)) for i in range(n)]
def arc(r, a0, a1, n=60, cx=0, cy=0): return [(cx+r*cos(radians(a0+(a1-a0)*i/n)), cy+r*sin(radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def gear(R, teeth, x=0, y=0, depth=.03):
    p = []
    for i in range(teeth):
        a = 2*pi*i/teeth
        for da, r in ((-.30, R-depth), (-.14, R), (.14, R), (.30, R-depth)): p.append((x+r*cos(a+da*2*pi/teeth), y+r*sin(a+da*2*pi/teeth)))
    return p

def movement(root, rotor_angle=-58):
    st = bsdf('acier_poli', .84, 1, .06); dark = bsdf('acier_noir', .10, 1, .12); sat = bsdf('satin', .6, 1, .25)
    brass = bsdf('roue', .74, 1, .16); jewel = bsdf('rubis', .05, 0, .04, Coat_Weight=1.0, Coat_Roughness=.0)
    br = geneva('cotes', .62, .20, .17, 28); per = perlage('perlage', .5, .22)
    def screw(x, y, z, r=.055, a=30):
        lathe('vis', [(0, .035), (r*.86, .035), (r, .026), (r, -.02)], st, root, seg=48).location = (x, y, z)
        o = mesh_obj('fente', [(-r, -.009, .0355), (r, -.009, .0355), (r, .009, .0355), (-r, .009, .0355)], [(0, 1, 2, 3)], bsdf('fente', .01, 0, .9), root, None); o.location = (x, y, z); o.rotation_euler.z = radians(a)
    def ruby(x, y, z, r=.062):
        lathe('chaton', [(r*1.0, .0), (r*1.0, .012), (r*1.18, .018), (r*1.36, .010), (r*1.40, -.01)], st, root, seg=64).location = (x, y, z)
        lathe('rubis', [(0, -.012), (r*.30, -.010), (r*.62, .002), (r*.9, .010), (r*1.02, .004)], jewel, root, seg=64).location = (x, y, z)
        lathe('pivot', [(0, .010), (r*.16, .008), (r*.17, -.02)], st, root, seg=24).location = (x, y, z)
    lathe('platine', [(0, 0), (1.30, 0), (1.325, .012), (1.325, .10), (1.31, .11)], per, root, seg=256); lathe('platine', [(0, .1101), (1.31, .11)], per, root, seg=256)
    for i in range(3): pass
    # rouage apparent
    for x, y, R, t, z in ((-.42, .52, .36, 72, .15), (.16, .78, .27, 54, .185), (-.80, .02, .25, 48, .16)):
        holes = [[(x+px*.0, y)] for px in ()]
        sp = []
        for k in range(5):
            a0 = 72*k+9; a1 = 72*k+63; sp.append(arc(R-.075, a0, a1, 16, x, y)+arc(.075, a1-14, a0+14, 8, x, y))
        plate('roue', [gear(R, t, x, y)]+sp, z, .028, brass, root, .004); ruby(x, y, z+.03, .042)
    # ponts, contours arrondis
    def rnd(P, r=.10, n=8):
        out = [P[0]]; N = len(P)
        for i in range(1, N-1):
            a, b, c = Vector((*P[i-1], 0)), Vector((*P[i], 0)), Vector((*P[(i+1) % N], 0)); u = (a-b).normalized(); w = (c-b).normalized(); q = min(r, (a-b).length*.45, (c-b).length*.45)
            p0, p2 = b+u*q, b+w*q
            for k in range(n+1): t = k/n; g = p0*(1-t)**2+b*2*t*(1-t)+p2*t*t; out.append((g.x, g.y))
        return out+[P[-1]]
    big = arc(1.285, -62, 78, 70)+rnd([(.05, 1.02), (.02, .52), (.36, .22), (.22, -.20), (.42, -.62)], .14)
    plate('pont', [big, circ(.16, .78, .0)[:0] or circ(.62, .42, .085), circ(.80, -.18, .07)], .20, .085, br, root, .014)
    mid_ = arc(1.285, 118, 196, 46)+rnd([(-.62, -.22), (-.22, .02), (-.30, .34), (-.62, .30), (-.74, .78)], .12)
    plate('pont', [mid_, circ(-.42, .16, .0)[:0] or circ(-.98, .30, .06)], .20, .075, br, root, .014)
    for x, y, a in ((1.05, .52, 20), (.98, -.52, 75), (.30, 1.05, 130), (.42, .02, 50), (-1.12, .18, 15), (-.42, -.02, 110), (-.88, .62, 60)): screw(x, y, .285, .052, a)
    ruby(.62, .42, .27, .066); ruby(.80, -.18, .27, .056); ruby(-.98, .30, .265, .05)
    # balancier, spiral et son coq
    bx, by = -.40, -.66
    lathe('serge', [(.335, .0), (.395, .0), (.40, .006), (.40, .040), (.395, .046), (.335, .046), (.33, .040), (.33, .006), (.335, 0)], brass, root, seg=160).location = (bx, by, .175)
    for k in range(2):
        a = pi*k/2+.5; o = mesh_obj('bras', [(-.335, -.022, 0), (.335, -.022, 0), (.335, .022, 0), (-.335, .022, 0), (-.335, -.022, .028), (.335, -.022, .028), (.335, .022, .028), (-.335, .022, .028)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6)], brass, root, None); o.location = (bx, by, .185); o.rotation_euler.z = a
    for k in range(12): lathe('masselotte', [(0, .022), (.018, .020), (.022, .012), (.022, -.01)], st, root, seg=20).location = (bx+.365*cos(pi*k/6+.26), by+.365*sin(pi*k/6+.26), .222)
    c = bpy.data.curves.new('spiral', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0036; s = c.splines.new('POLY'); n = 700; s.points.add(n-1)
    for i in range(n): t = i/(n-1); r = .05+.20*t; a = 2*pi*11*t; s.points[i].co = (bx+r*cos(a), by+r*sin(a), .245, 1)
    c.materials.append(dark); link(bpy.data.objects.new('spiral', c), root)
    plate('coq', [arc(.135, -110, 80, 24, -.40, -.66)+arc(.15, 110, 290, 24, -.90, -.80)], .262, .06, br, root, .012); ruby(bx, by, .322, .06); screw(-.86, -.82, .322, .05, 40)
    # masse oscillante sur roulement a billes
    rt = link(bpy.data.objects.new('masse', None), root); rt.rotation_euler.z = radians(rotor_angle)
    g2 = geneva('cotes_masse', .72, .17, .17, 0)
    body = arc(1.03, 7, 173, 90)+arc(.27, 196, 344, 40)
    def rein(a0, a1): return arc(.90, a0, a1, 40)+arc(.46, a1-7, a0+7, 24)
    plate('masse_corps', [body, circ(0, 0, .175), rein(22, 78), rein(102, 158)], .375, .05, g2, rt, .010)
    plate('masse_lest', [arc(1.27, 0, 180, 120)+arc(1.005, 180, 0, 110)], .335, .125, sat, rt, .016)
    lathe('bague', [(.178, .33), (.178, .438), (.168, .444), (.150, .440), (.146, .43), (.146, .33)], st, rt, seg=120)
    lathe('bague', [(.098, .33), (.098, .436), (.090, .444), (.074, .444)], st, rt, seg=120)
    for k in range(9):
        a = 2*pi*k/9; bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=.0225, location=(.122*cos(a), .122*sin(a), .425)); o = bpy.context.object; o.name = 'bille'; o.data.materials.append(st); o.parent = rt
        for p in o.data.polygons: p.use_smooth = True
    lathe('vis_centrale', [(0, .452), (.058, .452), (.070, .444), (.070, .36)], st, rt, seg=64)
    for k in range(3):
        o = mesh_obj('fente', [(.018, -.008, .4525), (.07, -.008, .4525), (.07, .008, .4525), (.018, .008, .4525)], [(0, 1, 2, 3)], bsdf('fente', .01, 0, .9), rt, None); o.rotation_euler.z = 2*pi*k/3
    # nom grave en arc sur le lest
    arctext('MAISON FAUSTIAN', 1.135, .462, .098, 90, rt, bsdf('grave', .02, .3, .6), False)
    return rt

def arctext(body, r, z, size, center, parent, mat, inward, spacing=1.0):
    f = bpy.data.fonts.load(ICI+'antic-didone.ttf', check_existing=True)
    objs = []; ws = []
    for ch in body:
        c = bpy.data.curves.new('g', 'FONT'); c.body = ch; c.size = size; c.font = f; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .0007; c.offset = .0008; c.materials.append(mat)
        o = link(bpy.data.objects.new('grave', c), parent); objs.append(o)
    bpy.context.view_layer.update()
    for ch, o in zip(body, objs): ws.append((o.dimensions.x if ch != ' ' else size*.32)+size*.20*spacing)
    tot = sum(ws); a = 0
    for o, w in zip(objs, ws):
        d = (a+w/2-tot/2)/r; a += w
        t = radians(center)-d if not inward else radians(center)+d
        o.location = (r*cos(t), r*sin(t), z); o.rotation_euler.z = t-pi/2 if not inward else t+pi/2

def caseback(root, engraving=None, rim='steel'):
    st = bsdf('fond', .82, 1, .06) if rim == 'steel' else bsdf('fond', .085, 1, .1); sat = bsdf('fond_satin', .60, 1, .28)
    lathe('carrure', catmull([(1.905, -.30), (1.90, -.16), (1.86, .02), (1.80, .10), (1.745, .125)], 8), st, root)
    N = 6
    pr = [(1.70, .10), (1.70, .16), (1.685, .178), (1.665, .184)]
    lathe('vis_fond', pr, st, root); lathe('vis_fond', [(1.665, .184), (1.375, .184)], sat, root, seg=300)
    lathe('vis_fond', [(1.375, .184), (1.355, .178), (1.345, .165), (1.335, .02)], st, root); lathe('creux', [(1.745, .125), (1.70, .10)], bsdf('ombre', .05, 1, .4), root)
    for k in range(N):
        a = 2*pi*k/N; o = lathe('encoche', [(0, .1845), (.062, .1845), (.066, .1846)], bsdf('encoche', .02, .6, .35), root, seg=48); o.location = (1.52*cos(a), 1.52*sin(a), .0004)
    ink = bsdf('grave', .03, .4, .55)
    arctext('MAISON FAUSTIAN', 1.52, .1848, .115, 90, root, ink, False)
    if engraving: arctext(engraving, 1.52, .1848, .115, -90, root, ink, True)
    cr = [(1.345*k/40, .150+.02*(1-(k/40)**2)) for k in range(41)]; lathe('verre', cr, crystal_mat(), root, seg=200)
    sm = bsdf('corne', .82, 1, .055) if rim == 'steel' else bsdf('corne', .085, 1, .1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            pts = [(0, 1.10, -.33), (0, 1.40, -.355), (0, 1.70, -.345), (0, 1.96, -.265), (0, 2.14, -.135), (0, 2.225, .005), (0, 2.235, .06)]
            pa = [((sx*(1.235-.10*(i/84)**1.4), sy*p[1], p[2]+.0), (0, sy*t[1], t[2])) for i, (p, t) in enumerate(path_from(pts))]
            def sec(t):
                k = 1 if t < .90 else sqrt(max(0.012, 1-((t-.90)/.1005)**2))
                return superell((.225-.105*t)*(.35+.65*k), (.125-.045*t)*k, 2.6)
            sweep('corne', pa, sec, sm, root)
