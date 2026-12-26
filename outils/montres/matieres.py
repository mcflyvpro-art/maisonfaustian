"""Réglages des matières pour Cycles. Le site a les siens, aux mêmes noms (lib/atelier/matieres.ts)."""
from geo import *
def base(nom, c, met, r, **kw):
    m = mat(nom); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (c, c, c, 1); b.inputs['Metallic'].default_value = met; b.inputs['Roughness'].default_value = r
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m, m.node_tree, b
def brosse(nom, c, r, genre, force=.12, aniso=.75, ech=1., met=1):
    """genre : y (lignes selon y), x, rond (cercles), rayon (soleil)"""
    m, nt, b = base(nom, c, met, r, Anisotropic=aniso); L = nt.links.new; N = nt.nodes.new
    tc = N('ShaderNodeTexCoord'); s = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], s.inputs[0]); v = N('ShaderNodeVectorMath'); v.operation = 'NORMALIZE'; co = N('ShaderNodeCombineXYZ')
    def math(op, a, b_=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, x in enumerate((a, b_)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L(x, n.inputs[i])
        return n.outputs[0]
    X, Y = s.outputs[0], s.outputs[1]
    if genre == 'rayon': w = math('MULTIPLY', math('ARCTAN2', Y, X), 9.); L(X, co.inputs[0]); L(Y, co.inputs[1])
    elif genre == 'rond': w = math('SQRT', math('ADD', math('MULTIPLY', X, X), math('MULTIPLY', Y, Y))); L(math('MULTIPLY', Y, -1.), co.inputs[0]); L(X, co.inputs[1])
    elif genre == 'x': w = Y; co.inputs[0].default_value = 1
    else: w = X; co.inputs[1].default_value = 1
    L(co.outputs[0], v.inputs[0]); L(v.outputs[0], b.inputs['Tangent'])
    n = N('ShaderNodeTexNoise'); n.noise_dimensions = '1D'; n.inputs['Scale'].default_value = 9*ech; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .75; L(w, n.inputs['W'])
    mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = r*.75; mr.inputs['To Max'].default_value = r*1.3; L(n.outputs[0], mr.inputs[0]); L(mr.outputs[0], b.inputs['Roughness'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = force; bp.inputs['Distance'].default_value = .02; L(n.outputs[0], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    return m, nt, b
def grene(nom, c, r, ech=22., force=.25, met=1):
    m, nt, b = base(nom, c, met, r); L = nt.links.new; N = nt.nodes.new
    tc = N('ShaderNodeTexCoord'); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = ech; n.inputs['Detail'].default_value = 3; L(tc.outputs['Object'], n.inputs['Vector'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = force; bp.inputs['Distance'].default_value = .02; L(n.outputs[0], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal']); return m, nt, b
def cotes(nom, c, r, pas=2.4, ang=28):
    """côtes de Genève : bandes larges, chacune brossée en biais"""
    m, nt, b = brosse(nom, c, r, 'y', .1); L = nt.links.new; N = nt.nodes.new
    tc = N('ShaderNodeTexCoord'); ro = N('ShaderNodeVectorRotate'); ro.inputs['Angle'].default_value = radians(ang); L(tc.outputs['Object'], ro.inputs[0]); s = N('ShaderNodeSeparateXYZ'); L(ro.outputs[0], s.inputs[0])
    d = N('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = pas; L(s.outputs[0], d.inputs[0]); fr = N('ShaderNodeMath'); fr.operation = 'FRACT'; L(d.outputs[0], fr.inputs[0])
    bp = [n for n in nt.nodes if n.type == 'BUMP'][0]; b2 = N('ShaderNodeBump'); b2.inputs['Strength'].default_value = .16; b2.inputs['Distance'].default_value = .5; L(fr.outputs[0], b2.inputs['Height']); L(b2.outputs[0], bp.inputs['Normal']); return m
def perle(nom, c, r, pas=.95):
    m, nt, b = base(nom, c, 1, r); L = nt.links.new; N = nt.nodes.new
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/pas, 1/pas, 0); L(tc.outputs['Object'], mp.inputs[0]); fr = N('ShaderNodeVectorMath'); fr.operation = 'FRACTION'; L(mp.outputs[0], fr.inputs[0])
    su = N('ShaderNodeVectorMath'); su.operation = 'SUBTRACT'; su.inputs[1].default_value = (.5, .5, 0); L(fr.outputs[0], su.inputs[0]); le = N('ShaderNodeVectorMath'); le.operation = 'LENGTH'; L(su.outputs[0], le.inputs[0])
    mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 40; L(le.outputs['Value'], mu.inputs[0]); si = N('ShaderNodeMath'); si.operation = 'SINE'; L(mu.outputs[0], si.inputs[0])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .03; L(si.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal']); return m
def verre():
    m = mat('verre'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    o = N('ShaderNodeOutputMaterial'); mix = N('ShaderNodeMixShader'); fr = N('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.26
    tr = N('ShaderNodeBsdfTransparent'); gl = N('ShaderNodeBsdfAnisotropic'); gl.inputs['Roughness'].default_value = 0; lp = N('ShaderNodeLightPath'); ge = N('ShaderNodeNewGeometry')
    ad = N('ShaderNodeMath'); ad.operation = 'MAXIMUM'; L(lp.outputs['Is Shadow Ray'], ad.inputs[0]); L(ge.outputs['Backfacing'], ad.inputs[1])
    su = N('ShaderNodeMath'); su.operation = 'SUBTRACT'; su.use_clamp = True; L(fr.outputs[0], su.inputs[0]); L(ad.outputs[0], su.inputs[1])
    L(su.outputs[0], mix.inputs[0]); L(tr.outputs[0], mix.inputs[1]); L(gl.outputs[0], mix.inputs[2]); L(mix.outputs[0], o.inputs[0])
def regler(boite='acier'):
    n = boite == 'noir'
    for q in ('boite', 'bracelet'):
        base(q+'_poli', .045 if n else .80, 1, .13 if n else .07); brosse(q+'_satin', .034 if n else .60, .36 if n else .29, 'rond' if q == 'boite' else 'y', .1 if q == 'boite' else .26, .78, 2. if q == 'boite' else 3.2)
    base('acier_poli', .82, 1, .06); brosse('acier_satin', .66, .27, 'y', .12, .7, 2.); base('acier_bleui', .22, 1, .2)[2].inputs['Base Color'].default_value = (.045, .095, .36, 1)
    base('noir_poli', .03, 1, .10); base('noir_miroir', .006, 0, .03, Specular_IOR_Level=.5); grene('noir_satin', .022, .42, 30, .12, .6); base('noir_mat', .008, 0, .8, Specular_IOR_Level=.15)
    grene('platine', .15, .36, 26, .5); perle('platine_perlee', .11, .36); brosse('platine_claire', .42, .33, 'y', .16, .75, 2.4)
    cotes('pont_cotes', .56, .3); brosse('pont_radial', .58, .28, 'rayon', .16, .8); base('argent_clair', .80, 0, .42, Coat_Weight=.2, Coat_Roughness=.15); base('argent_mat', .85, .0, .5)
    base('opalin', .86, 0, .38, Coat_Weight=.3, Coat_Roughness=.1); base('encre', .006, 0, .8, Specular_IOR_Level=.1); base('marque', .82 if n else .008, 0, .5 if n else .8, Specular_IOR_Level=.2); base('rubis', .02, 0, .05, Specular_IOR_Level=.8, Coat_Weight=.6)[2].inputs['Base Color'].default_value = (.42, .006, .022, 1); base('ruban', .07, 1, .2)
    verre()
