"""carte des matières d'un cliché : ident.py poignet modele boite bracelet taille -> essai/ident-*.npy (indice) + noms"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,json; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,LAB+'porte')
import porte4 as P4; from porte4 import *
def poser(p):
    s=bpy.context.scene; n={}
    for i,m in enumerate(sorted(bpy.data.materials,key=lambda m:m.name)):
        nt=m.node_tree if m.use_nodes else None
        if nt is None: m.use_nodes=True; nt=m.node_tree
        nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); v=(i+1)/64.
        if m.name.startswith('verre'): e=nt.nodes.new('ShaderNodeBsdfTransparent')
        else: e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(v,v,v,1)
        nt.links.new(e.outputs[0],o.inputs[0]); n[i+1]=m.name
    json.dump(n,open(f'{ICI}essai/ident-{"-".join(A)}.json','w')); s.world.node_tree.nodes.clear()
    for l in [o for o in bpy.data.objects if o.type=='LIGHT']: l.hide_render=True
o_=P4.appareil
def app(w,ech,spp): r=o_(w,ech,4); y=bpy.context.scene.cycles; y.use_denoising=False; y.use_adaptive_sampling=False; bpy.context.scene.camera.data.dof.use_dof=False; y.pixel_filter_type='BOX'; y.filter_width=.01; return r
P4.appareil=app
P4.cliche4(*A[:4],int(A[4]),4,.6,f'{ICI}essai/ident-{"-".join(A)}',None,poser)
