import sys; A=sys.argv[1:]; sys.argv=['porte5']
import porte5 as P5; from porte5 import *; import json
def poser(p):
    s=bpy.context.scene; n={}
    for i,m in enumerate(sorted(bpy.data.materials,key=lambda m:m.name)):
        m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); v=(i+1)/128.
        if m.name.startswith('verre'): e=nt.nodes.new('ShaderNodeBsdfTransparent')
        else: e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(v,v,v,1)
        nt.links.new(e.outputs[0],o.inputs[0]); n[i+1]=m.name
    json.dump(n,open(f'{ICI}essai/ident-{NOM}.json','w')); s.world.node_tree.nodes.clear()
    for l in [o for o in bpy.data.objects if o.type=='LIGHT']: l.hide_render=True
o_=P4.appareil
def app(w,ech,spp): r=o_(w,ech,4); y=bpy.context.scene.cycles; y.use_denoising=False; y.use_adaptive_sampling=False; bpy.context.scene.camera.data.dof.use_dof=False; y.pixel_filter_type='BOX'; y.filter_width=.01; return r
for p in ('chemise','costume','soie'):
    for n,br in (('instant','cuir-marron'),('noir','cuir-noir'),('seance','cuir-blanc'),('instant','pellicule'),('noir','pellicule'),('seance','pellicule')):
        NOM=f'{p}-{n}-{br}'; T=tete5(n); P4.appareil=o_; T=cliche4(p,n,BO[n],br,39,8,.6,f'{ICI}essai/m-{NOM}',T); P4.appareil=app; cliche4(p,n,BO[n],br,39,4,.6,f'{ICI}essai/ident-{NOM}',T,poser)
