import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix
from math import sin, cos, pi, radians, sqrt, hypot

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def mesh_obj(name, verts, faces, mat, parent=None, smooth=35):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth is not None:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=radians(smooth))
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), parent)

def catmull(pts, n):
    P = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(P)-2):
        p0, p1, p2, p3 = P[i-1:i+3]
        for k in range(n):
            t = k/n
            out.append(tuple(0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3) for a, b, c, d in zip(p0, p1, p2, p3)))
    out.append(tuple(pts[-1])); return out

def lathe(name, prof, mat, parent=None, seg=360, smooth=35, axis='z', mod=None):
    v, f = [], []; n = len(prof)
    for s in range(seg):
        a = 2*pi*s/seg
        for i, (r, z) in enumerate(prof):
            rr = r if mod is None else mod(r, z, a)
            v.append((rr*cos(a), rr*sin(a), z) if axis == 'z' else (z, rr*cos(a), rr*sin(a)))
    for s in range(seg):
        t = (s+1) % seg
        for i in range(n-1): f.append((s*n+i, t*n+i, t*n+i+1, s*n+i+1))
    return mesh_obj(name, v, f, mat, parent, smooth)

# ---------- materials ----------
def bsdf(name, color, metallic=0, rough=.5, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (color, color, color, 1)
    b.inputs['Metallic'].default_value = metallic; b.inputs['Roughness'].default_value = rough
    for k, val in kw.items(): b.inputs[k.replace('_', ' ')].default_value = val
    return m

def add_bump(m, scale, strength, dist=.002, kind='noise', detail=6):
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    t = nt.nodes.new('ShaderNodeTexNoise' if kind == 'noise' else 'ShaderNodeTexVoronoi')
    t.inputs['Scale'].default_value = scale
    if kind == 'noise': t.inputs['Detail'].default_value = detail
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = dist
    nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
    nt.links.new(t.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def leather(name, color, rough=.5):
    m = bsdf(name, color, 0, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = .3
    tc = nt.nodes.new('ShaderNodeTexCoord')
    v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 26; v.feature = 'SMOOTH_F1'
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 8
    b1 = nt.nodes.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .35; b1.inputs['Distance'].default_value = .006
    b2 = nt.nodes.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .3; b2.inputs['Distance'].default_value = .02
    for t in (v, n): nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
    nt.links.new(v.outputs[0], b1.inputs['Height']); nt.links.new(n.outputs[0], b2.inputs['Height'])
    nt.links.new(b2.outputs['Normal'], b1.inputs['Normal']); nt.links.new(b1.outputs['Normal'], b.inputs['Normal'])
    return m

def sunray(name, color, rough=.32):
    m = bsdf(name, color, 1, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Anisotropic'].default_value = .85
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    comb = nt.nodes.new('ShaderNodeCombineXYZ')
    # radial brushing: tangent follows the radius
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    nrm = nt.nodes.new('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'
    nt.links.new(sep.outputs[0], comb.inputs[0]); nt.links.new(sep.outputs[1], comb.inputs[1])
    nt.links.new(comb.outputs[0], nrm.inputs[0]); nt.links.new(nrm.outputs[0], b.inputs['Tangent'])
    at = nt.nodes.new('ShaderNodeMath'); at.operation = 'ARCTAN2'
    nt.links.new(sep.outputs[1], at.inputs[0]); nt.links.new(sep.outputs[0], at.inputs[1])
    ns = nt.nodes.new('ShaderNodeTexNoise'); ns.noise_dimensions = '1D'; ns.inputs['Scale'].default_value = 120; ns.inputs['Detail'].default_value = 8
    nt.links.new(at.outputs[0], ns.inputs['W'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rough*.75; mr.inputs['To Max'].default_value = rough*1.3
    nt.links.new(ns.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .002
    nt.links.new(ns.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def crystal_mat():
    m = bpy.data.materials.new('crystal'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader')
    fr = nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.32
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfAnisotropic')
    gl.inputs['Roughness'].default_value = 0
    lp = nt.nodes.new('ShaderNodeLightPath'); ge = nt.nodes.new('ShaderNodeNewGeometry')
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MAXIMUM'; nt.links.new(lp.outputs['Is Shadow Ray'], ad.inputs[0]); nt.links.new(ge.outputs['Backfacing'], ad.inputs[1])
    su = nt.nodes.new('ShaderNodeMath'); su.operation = 'SUBTRACT'; su.use_clamp = True; nt.links.new(fr.outputs[0], su.inputs[0]); nt.links.new(ad.outputs[0], su.inputs[1])
    nt.links.new(su.outputs[0], mix.inputs[0]); nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(gl.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], o.inputs[0]); return m

# ---------- parts ----------
def baton(name, r0, r1, w, h, z, ang, mat, parent, off=0):
    """roof-shaped applied index"""
    hw = w/2; e = w*.5
    v = [(-hw, r0, 0), (hw, r0, 0), (hw, r1, 0), (-hw, r1, 0),
         (-hw, r0, h*.45), (hw, r0, h*.45), (hw, r1, h*.45), (-hw, r1, h*.45), (0, r0+e, h), (0, r1-e, h)]
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 9, 8), (6, 7, 9), (7, 4, 8, 9)]
    R = Matrix.Rotation(-ang, 4, 'Z')
    v = [tuple(R @ Vector((x+off, y, zz+z))) for x, y, zz in v]
    return mesh_obj(name, v, f, mat, parent, None)

def dauphine(name, L, W, tail, base, h, z, ang, mat, parent):
    """two facets, widest near the axis"""
    v = [(0, -tail, z), (W/2, base, z), (0, L, z), (-W/2, base, z), (0, -tail, z+h*.55), (W/2, base, z+h*.3), (0, L, z+h*.45), (-W/2, base, z+h*.3), (0, base, z+h)]
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8), (0, 3, 2, 1)]
    R = Matrix.Rotation(-ang, 4, 'Z'); v = [tuple(R @ Vector(p)) for p in v]
    return mesh_obj(name, v, f, mat, parent, None)

def sweep(name, path, sect, mat, parent, smooth=40, cap=True):
    """path: list of (pos, tangent) in YZ with x offset; sect(t)-> list of (u,w) : u along x, w along normal"""
    v, f = [], []; n = None; N = len(path)
    for i, (p, t) in enumerate(path):
        t = Vector(t).normalized(); nr = Vector((0, -t.z, t.y)); s = sect(i/(N-1)); n = len(s)
        for u, w in s: v.append((p[0]+u, p[1]+nr.y*w, p[2]+nr.z*w))
    for i in range(N-1):
        for k in range(n):
            l = (k+1) % n; f.append((i*n+k, i*n+l, (i+1)*n+l, (i+1)*n+k))
    if cap: f.append(tuple(range(n))); f.append(tuple((N-1)*n+k for k in range(n)))
    return mesh_obj(name, v, f, mat, parent, smooth)

def path_from(pts, n=14):
    c = catmull(pts, n); out = []
    for i, p in enumerate(c):
        a = c[max(0, i-1)]; b = c[min(len(c)-1, i+1)]
        out.append((p, (0, b[1]-a[1], b[2]-a[2])))
    return out

def superell(a, b, e=3.2, n=56):
    r = []
    for k in range(n):
        t = 2*pi*k/n; c, s = cos(t), sin(t)
        r.append((a*abs(c)**(2/e)*(1 if c >= 0 else -1), b*abs(s)**(2/e)*(1 if s >= 0 else -1)))
    return r

def text(body, size, y, z, mat, parent, spacing=1.12):
    c = bpy.data.curves.new('t', 'FONT'); c.body = body; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    c.font = bpy.data.fonts.load(LAB+'rendu/antic.ttf', check_existing=True); c.space_character = spacing
    c.extrude = .0008; c.offset = .0019; o = bpy.data.objects.new('text', c); o.location = (0, y, z); c.materials.append(mat); return link(o, parent)

def build(dial='white', strap='black', small_seconds=False, hands=(10, 8, 36), crystal=True, with_text=True, strap_mode='worn', stitch=None, case='steel', open_case=False):
    root = link(bpy.data.objects.new('watch', None))
    steel = bsdf('steel', .82, 1, .055) if case == 'steel' else bsdf('dlc', .085, 1, .10); steel2 = bsdf('steel_satin', .7, 1, .26) if case == 'steel' else bsdf('dlc2', .06, 1, .3)
    hand_m = bsdf('hand', .86, 1, .08) if dial != 'white' else bsdf('hand', .10, 1, .09)
    idx_m = bsdf('index', .86, 1, .07) if dial != 'white' else bsdf('index', .10, 1, .08)
    ink = bsdf('ink', .004 if dial != 'black' else .85, 0, .9, Specular_IOR_Level=.0 if dial != 'black' else .5)
    if dial == 'white': dm = add_bump(bsdf('dial', .86, 0, .42, Coat_Weight=.25, Coat_Roughness=.12), 180, .05, .001)
    elif dial == 'black': dm = sunray('dial', .035, .34)
    else: dm = sunray('dial', .42, .36)
    st = leather('strap', {'black': .012, 'grey': .16, 'white': .66}.get(strap, .1), .46 if strap == 'black' else .6)
    stm = bsdf('stitch', stitch if stitch is not None else {'black': .03, 'grey': .3, 'white': .8}.get(strap, .1), 0, .7)
    # case
    mid = catmull([(1.50, 0), (1.62, .03), (1.76, .10), (1.87, .20), (1.905, .31), (1.88, .42), (1.835, .465)], 8)
    lathe('mid', ([(1.62, .47), (1.62, .10), (1.50, .10), (1.50, 0)] if open_case else [(0, 0), (1.45, 0)]) + mid + [(1.835, .48)], steel, root)
    bez = catmull([(1.85, .482), (1.872, .505), (1.862, .545), (1.815, .60), (1.745, .64), (1.685, .652)], 8)
    lathe('bezel', [(1.80, .478)] + bez + [(1.655, .640), (1.65, .60)], steel, root)
    lathe('rehaut', [(1.652, .632), (1.575, .478)], steel2 if dial != 'white' else bsdf('rehaut', .8, .2, .35), root)
    # crown
    N = 34
    def fl(r, x, a):
        if .03 < x-1.93 < .25 and r > .2: return r - .022*(0.5+0.5*cos(N*a))**2
        return r
    cp = [(.0, 1.80), (.11, 1.80), (.11, 1.925), (.225, 1.925), (.25, 1.94), (.262, 1.97), (.264, 2.05), (.262, 2.14), (.25, 2.175), (.225, 2.195), (.16, 2.215), (.08, 2.225), (0, 2.228)]
    o = lathe('crown', cp, steel, root, seg=612, smooth=38, axis='x', mod=fl); o.location.z = .305
    # lugs
    for sx in (-1, 1):
        for sy in (-1, 1):
            pts = [(0, 1.10, .33), (0, 1.40, .355), (0, 1.70, .345), (0, 1.96, .265), (0, 2.14, .135), (0, 2.225, -.005), (0, 2.235, -.06)]
            pa = [((sx*(1.235 - .10*(i/84)**1.4), sy*p[1], p[2]), (0, sy*t[1], t[2])) for i, (p, t) in enumerate(path_from(pts))]
            def sec(t):
                k = 1 if t < .90 else sqrt(max(0.012, 1-((t-.90)/.1005)**2))
                return superell((.225-.105*t)*(.35+.65*k), (.125-.045*t)*k, 2.6)
            sweep('lug', pa, sec, steel, root)
            lathe('bar', [(0, sx*1.0), (.045, sx*1.0), (.045, sx*1.1)], steel, root, seg=24, axis='x').location = (0, sy*2.07, .06)
    # dial
    ss = (0, -.74); sr = .43
    if small_seconds:
        seg = 256; v, f = [], []
        # annulus between subdial circle and dial edge, matched by angle around the subdial centre
        for i in range(seg):
            a = 2*pi*i/seg; dx, dy = cos(a), sin(a); cx, cy = ss
            B = cx*dx+cy*dy; C = cx*cx+cy*cy-1.60**2; far = -B+sqrt(B*B-C)
            for k in range(13):
                r = sr+(far-sr)*k/12; v.append((cx+r*dx, cy+r*dy, .478))
        for i in range(seg):
            j = (i+1) % seg
            for k in range(12): f.append((i*13+k, j*13+k, j*13+k+1, i*13+k+1))
        mesh_obj('dial', v, f, dm, root)
        az = bsdf('azur', .30 if dial != 'white' else .8, 1 if dial != 'white' else 0, .3)
        lathe('sub', [(sr, .478), (sr-.012, .466)] + [(sr-.014-(sr-.014)*k/80, .466+(.0016 if k % 2 else 0)) for k in range(81)], az, root, seg=200, smooth=5).location = (ss[0], ss[1], 0)
        for i in range(60):
            a = 2*pi*i/60; L = .05 if i % 5 == 0 else .025
            t = baton('st', sr-.03-L, sr-.03, .006 if i % 5 else .009, .0006, .4685, a, ink, root); t.location = (ss[0], ss[1], 0)
    else:
        lathe('dial', [(0, .478)] + [(1.60*k/24, .478) for k in range(1, 25)], dm, root)
    zt = .4785
    for i in range(60):
        a = 2*pi*i/60
        baton('tick', 1.500, 1.555, .0065 if i % 5 else .012, .0006, zt, a, ink, root)
    for h in range(12):
        a = 2*pi*h/12
        if h == 0:
            for o in (-.048, .048): baton('idx', 1.02, 1.44, .062, .05, zt, a, idx_m, root, o)
        elif small_seconds and h == 6: baton('idx', 1.27, 1.44, .062, .05, zt, a, idx_m, root)
        else: baton('idx', 1.10 if h % 3 else 1.02, 1.44, .062, .05, zt, a, idx_m, root)
    if with_text: text('MAISON FAUSTIAN', .142, .70, zt+.001, ink, root)
    # hands
    if hands:
        H, M, S = hands; am = 2*pi*(M+S/60)/60; ah = 2*pi*((H % 12)+M/60)/12; as_ = 2*pi*S/60
        dauphine('hour', .90, .165, .20, .13, .03, .515, ah, hand_m, root)
        dauphine('minute', 1.36, .135, .22, .13, .03, .550, am, hand_m, root)
        if small_seconds:
            o = dauphine('sec', .33, .028, .10, .02, .008, .482, as_, hand_m, root); o.location = (ss[0], ss[1], 0)
            lathe('scap', [(0, .497), (.028, .496), (.032, .49), (.032, .48)], hand_m, root, seg=48).location = (ss[0], ss[1], 0)
            top = .592
        else:
            dauphine('sec', 1.44, .020, .38, .0, .008, .586, as_, hand_m, root); top = .604
        lathe('cap', [(0, top), (.045, top-.003), (.058, top-.012), (.058, .50)], hand_m, root, seg=64)
    if crystal:
        cr = [(1.652*k/40, .655+.085*(1-(k/40)**2.6)) for k in range(41)]
        lathe('crystal', cr, crystal_mat(), root, seg=256)
    # strap
    if strap is None: return root
    if strap.startswith('riz'):
        rice(root, 'dlc' if strap == 'riz-noir' else 'steel', strap_mode); return root
    for sy in (-1, 1):
        if strap_mode == 'worn': pts = [(0, 1.935, .05), (0, 2.25, .06), (0, 2.80, -.10), (0, 3.45, -.55), (0, 3.95, -1.25), (0, 4.25, -2.1), (0, 4.32, -3.0), (0, 4.2, -4.0)]
        else: pts = [(0, 1.935, .07), (0, 2.28, .08), (0, 2.8, .02), (0, 3.4, -.03), (0, 4.6, -.03), (0, 6.2, -.03), (0, 8.2, -.03), (0, 10.5, -.03)]
        n = 26; pa = [((0, sy*p[1], p[2]), (0, sy*t[1], t[2])) for p, t in path_from(pts, n)]
        def wid(t): return .995-.17*min(1, t*1.25)
        def thick(t): return .145-.075*min(1, t*1.9)
        def sec(t):
            a = wid(t); b = thick(t); r = []
            m = 40
            for k in range(m+1):
                u = -1+2*k/m; e = abs(u)
                top = b*(.52+.48*(1-e**3.2)) if e < .985 else b*.42
                r.append((u*a, top if sy > 0 else -top))
            r += [(a*1.004, 0)] + [(a*(1-2*k/8), (-.05 if sy > 0 else .05)) for k in range(9)] + [(-a*1.004, 0)]
            return r
        sweep('strap', pa, sec, st, root, 50)
        # stitches
        L = [0]
        for i in range(1, len(pa)): L.append(L[-1]+(Vector(pa[i][0])-Vector(pa[i-1][0])).length)
        d = .16
        vs, fs = [], []
        while d < L[-1]-.1:
            i = next(k for k in range(len(L)) if L[k] >= d); t = i/(len(pa)-1)
            q = (d-L[i-1])/(L[i]-L[i-1]); p = Vector(pa[i-1][0]).lerp(Vector(pa[i][0]), q); tg = Vector(pa[i][1]).normalized()
            nr = Vector((0, -tg.z, tg.y))*(1 if sy > 0 else -1)
            for sx in (-1, 1):
                a = wid(t)-.115; e = a/wid(t); hgt = thick(t)*(.52+.48*(1-e**3.2))
                c0 = p+Vector((sx*a, 0, 0))+nr*(hgt+.001); base = len(vs)
                ax = (tg+Vector((sx*.12, 0, 0))).normalized(); sd = ax.cross(nr).normalized()
                for g in range(9):
                    w = -1+2*g/8; rr = .0165*sqrt(max(.02, 1-abs(w)**3)); cc = c0+ax*(w*.068)-nr*(.012*w*w)
                    for h in range(8):
                        an = 2*pi*h/8; vs.append(tuple(cc+sd*(rr*cos(an))+nr*(rr*.8*sin(an))))
                for g in range(8):
                    for h in range(8):
                        l = (h+1) % 8; fs.append((base+g*8+h, base+g*8+l, base+g*8+8+l, base+g*8+8+h))
            d += .20
        mesh_obj('stitches', vs, fs, stm, root, 60)
    return root

def rice(root, finish, mode):
    """bracelet grains de riz : sept rangs de perles allongees entre deux maillons lisses"""
    m = bsdf('riz', .82, 1, .06) if finish == 'steel' else bsdf('riz', .085, 1, .10)
    m2 = bsdf('riz_satin', .62, 1, .24) if finish == 'steel' else bsdf('riz_satin', .05, 1, .28)
    def bead(a, b, c, e, nu=20, nv=14):
        v, f = [], []
        for i in range(nv+1):
            p = -pi/2+pi*i/nv
            for j in range(nu):
                t = 2*pi*j/nu; g = lambda x, k: abs(x)**(2/k)*(1 if x >= 0 else -1)
                v.append((a*g(cos(p), 2.2)*g(cos(t), 2.2), b*g(sin(p), e), c*g(cos(p), 2.2)*g(sin(t), 2.2)))
        for i in range(nv):
            for j in range(nu): f.append((i*nu+j, i*nu+(j+1) % nu, (i+1)*nu+(j+1) % nu, (i+1)*nu+j))
        o = mesh_obj('riz', v, f, m, root, 60); me = o.data; bpy.data.objects.remove(o); return me
    n = 9; L = .30; gap = .018; r = .072
    grain = bead(r*1.0, L/2, r*1.02, 3.0); lat = bead(.118, L/2, .088, 4.0); lat.materials[0] = m2
    for sy in (-1, 1):
        if mode == 'worn': pts = [(0, 1.99, .10), (0, 2.32, .06), (0, 2.80, -.10), (0, 3.45, -.55), (0, 3.95, -1.25), (0, 4.25, -2.1), (0, 4.32, -3.0), (0, 4.2, -4.0)]
        else: pts = [(0, 1.99, .10), (0, 2.32, .07), (0, 2.8, .0), (0, 3.4, -.06), (0, 4.6, -.06), (0, 6.2, -.06), (0, 8.2, -.06), (0, 10.5, -.06)]
        pa = path_from([(0, sy*y, z) for _, y, z in pts], 40); Ls = [0]
        for i in range(1, len(pa)): Ls.append(Ls[-1]+(Vector(pa[i][0])-Vector(pa[i-1][0])).length)
        def at(d):
            i = next((k for k in range(1, len(Ls)) if Ls[k] >= d), len(Ls)-1); q = (d-Ls[i-1])/max(1e-6, Ls[i]-Ls[i-1])
            return Vector(pa[i-1][0]).lerp(Vector(pa[i][0]), q), Vector(pa[i][1]).normalized()
        k = 0; d = .335
        while d < Ls[-1]-.2:
            w = 1-.15*min(1, d/3.6)
            for c in range(n+2):
                off = (L+gap)/2 if (c % 2 == 0 and 0 < c < n+1) else 0
                p, t = at(d+off); nr = Vector((0, -t.z, t.y))*(1 if sy > 0 else -1); X = Vector((1, 0, 0))
                if c in (0, n+1): x = (.862 if c else -.862)*w; me = lat; sc = w
                else: x = (c-(n+1)/2)*.1475*w; me = grain; sc = w
                o = bpy.data.objects.new('riz', me); o.parent = root; link(o)
                o.matrix_local = Matrix((( sc, t.x, nr.x, p.x+x), (0, t.y, nr.y, p.y), (0, t.z, nr.z, p.z), (0, 0, 0, 1)))
            d += L+gap; k += 1
        # maillon d'extremite, ajuste a la boite
        v, f = [], []; nu, nv = 60, 14; W = .975
        for side in (1, -1):
            for i in range(nu+1):
                x = -W+2*W*i/nu; y0 = sqrt(max(0, 1.895**2-x*x))
                for j in range(nv+1):
                    q = j/nv; y1 = 2.325; y = y0+(y1-y0)*q; ed = min(1, (1-abs(x)/W)*14)**.5; eq = min(1, (1-q)*9)**.5
                    z = (.035+.135*ed*eq) if side > 0 else -.02
                    v.append((x, sy*y, z+.055*(1-q)-(.0 if side > 0 else .06)))
        N = (nu+1)*(nv+1)
        for b in (0, N):
            for i in range(nu):
                for j in range(nv): a = b+i*(nv+1)+j; f.append((a, a+nv+1, a+nv+2, a+1))
        for i in range(nu): f.append((i*(nv+1)+nv, (i+1)*(nv+1)+nv, N+(i+1)*(nv+1)+nv, N+i*(nv+1)+nv))
        for i in (0, nu):
            for j in range(nv): a = i*(nv+1)+j; f.append((a, a+1, N+a+1, N+a))
        mesh_obj('riz', v, f, m2, root, 40)

# ---------- scene helpers ----------
def area(loc, target, size, power, size_y=None, name='key', vis_cam=False, color=1):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = link(bpy.data.objects.new(name, l)); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = vis_cam; return o

def card(loc, target, sx, sy, val=0.0, emit=0):
    me = bpy.data.meshes.new('card'); me.from_pydata([(-sx/2, -sy/2, 0), (sx/2, -sy/2, 0), (sx/2, sy/2, 0), (-sx/2, sy/2, 0)], [], [(0, 1, 2, 3)])
    m = bpy.data.materials.new('card'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, 1, 1, 1); e.inputs[1].default_value = emit if emit else val
    nt.links.new(e.outputs[0], out.inputs[0]); me.materials.append(m)
    o = link(bpy.data.objects.new('card', me)); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; o.visible_shadow = False; o.visible_diffuse = False; return o

def world(v):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = v

def env(lobes, base=.2, w=1024, h=512, rot=0):
    """soft studio: lobes = (azimuth deg, elevation deg, half width, half height, softness, intensity)"""
    import numpy as np
    az = (np.arange(w)+.5)/w*360-180; el = (np.arange(h)+.5)/h*180-90
    A, E_ = np.meshgrid(az, el); a, e = np.radians(A), np.radians(E_)
    D = np.stack([np.cos(e)*np.cos(a), np.cos(e)*np.sin(a), np.sin(e)], -1)
    img = np.full((h, w), float(base), np.float32)
    ss = lambda x: 1/(1+np.exp(-np.clip(x, -40, 40)))
    for la, le, hw, hh, soft, I in lobes:
        ra, re = radians(la), radians(le)
        n = np.array([cos(re)*cos(ra), cos(re)*sin(ra), sin(re)]); up = np.array([-sin(re)*cos(ra), -sin(re)*sin(ra), cos(re)]); rt = np.array([-sin(ra), cos(ra), 0])
        z = D@n; x = np.degrees(np.arctan2(D@rt, z)); y = np.degrees(np.arctan2(D@up, z))
        m = ss((hw-np.abs(x))/soft*4)*ss((hh-np.abs(y))/soft*4)*(z > 0)
        img = img*(1-m)+I*m if I < base else img+m*I
    im = bpy.data.images.new('env', w, h, float_buffer=True); px = np.ones((h, w, 4), np.float32); px[..., :3] = img[..., None]
    # Blender's equirectangular layout: u=0.5 looks to -Y, u grows clockwise
    u = (np.arange(w)+.5)/w; azb = -((u-.5)*360)-90+rot
    idx = np.clip((((azb+180) % 360)/360*w).astype(int), 0, w-1); px = px[:, idx]
    im.pixels.foreach_set(px.ravel()); im.update()
    # un fichier par processus : partage, un rendu lance a cote changeait l'eclairage en cours de route
    f = LAB+'rendu/out/env.exr'[:-4] + f'-{os.getpid()}.exr'
    im.filepath_raw = f; im.file_format = 'OPEN_EXR'; im.save()
    bpy.data.images.remove(im); im = bpy.data.images.load(f, check_existing=False)
    wd = bpy.data.worlds.new('w'); bpy.context.scene.world = wd; wd.use_nodes = True; nt = wd.node_tree
    t = nt.nodes.new('ShaderNodeTexEnvironment'); t.image = im; t.image.colorspace_settings.name = 'Non-Color'
    nt.links.new(t.outputs[0], nt.nodes['Background'].inputs[0]); return wd

def sun(direction, strength, angle=.8):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = strength; l.angle = radians(angle)
    o = link(bpy.data.objects.new('sun', l)); o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler(); return o

def ground(mat, z=-.18, size=200, catcher=False):
    o = mesh_obj('ground', [(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [(0, 1, 2, 3)], mat, None, None)
    o.is_shadow_catcher = catcher; return o

def camera(loc, target, lens=85, ortho=None, fstop=None, focus=None, roll=0, shift=(0, 0)):
    c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); o.location = loc
    q = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q @ Matrix.Rotation(radians(roll), 3, 'Z').to_quaternion()).to_euler()
    c.lens = lens; c.clip_start = .01; c.shift_x, c.shift_y = shift
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus)-Vector(loc)).length
        c.dof.aperture_blades = 0
    bpy.context.scene.camera = o; return o

SEUIL = .015
def render(path, w, h, spp=64, transparent=False, exposure=0, look='None', view='AgX', gamma=1):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = SEUIL
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 10; c.glossy_bounces = 6; c.transparent_max_bounces = 12
    c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.render.film_transparent = transparent
    s.view_settings.view_transform = view; s.view_settings.look = look; s.view_settings.exposure = exposure; s.view_settings.gamma = gamma
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'; s.render.image_settings.color_depth = '16'
    s.render.filepath = path; import time; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', path, round(time.time()-t, 1), 's', flush=True)
