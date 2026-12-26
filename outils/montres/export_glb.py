"""pièces -> glb, avec l'ombre de contact cuite dans la couleur des sommets"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys, os, subprocess, time; sys.path.insert(0,LAB+'montres')
from scene import *; import geo
S=LAB+'montres/out/glb/'; os.makedirs(S,exist_ok=True)
def cuire(objs, dist=5., spp=48):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=False
    w=bpy.data.worlds.new('w'); s.world=w; w.light_settings.distance=dist; s.render.bake.target='VERTEX_COLORS'
    for o in objs:
        me=o.data; a=me.color_attributes.new('ao','BYTE_COLOR','POINT') if 'ao' not in me.color_attributes else me.color_attributes['ao']; me.color_attributes.active_color=a; me.color_attributes.render_color_index=0
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
def lisser(o):
    # un sommet caché sous une autre pièce prend la valeur de ses voisins visibles : pas de tache autour des pièces posées
    import numpy as np
    me=o.data; a=me.color_attributes['ao']; n=len(me.vertices); c=np.empty(n*4,np.float32); a.data.foreach_get('color',c); c=c.reshape(-1,4); v=c[:,0].copy()
    e=np.empty(len(me.edges)*2,np.int32); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); ok=v>.13
    for _ in range(12):
        if ok.all(): break
        s=np.zeros(n); k=np.zeros(n)
        for i,j in ((0,1),(1,0)): q=ok[e[:,j]]; np.add.at(s,e[q,i],v[e[q,j]]); np.add.at(k,e[q,i],1)
        f=(~ok)&(k>0); v[f]=s[f]/k[f]; ok=ok|f
    # quelques passages de lissage : on ne doit pas deviner le quadrillage
    for _ in range(4):
        s=v.copy()*2; k=np.full(n,2.)
        for i,j in ((0,1),(1,0)): np.add.at(s,e[:,i],v[e[:,j]]); np.add.at(k,e[:,i],1)
        v=s/k
    c[:,:3]=v[:,None]; a.data.foreach_set('color',c.ravel())
def ecrire(nom, objs):
    for o in objs:
        if 'ao' in o.data.color_attributes: lisser(o)
        # les faces planes gardent une normale bien droite : le dégradé reste dans l'arête, sans bavure sur le plat
        w=o.modifiers.new('plat','WEIGHTED_NORMAL'); w.mode='FACE_AREA'; w.weight=100; w.thresh=.01; w.keep_sharp=True
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    f=S+nom+'-brut.glb'
    bpy.ops.export_scene.gltf(filepath=f,use_selection=True,export_yup=False,export_apply=True,export_texcoords=False,export_normals=True,export_vertex_color='ACTIVE',export_materials='EXPORT',export_animations=False,export_cameras=False,export_lights=False)
    subprocess.run(['node',LAB+'montres/node_modules/gltfpack/cli.js','-i',f,'-o',S+nom+'.glb','-kn','-km','-cc','-vp','15','-vn','12','-vc','6'],check=True); print(nom,os.path.getsize(f)//1024,os.path.getsize(S+nom+'.glb')//1024,'Ko')
def objets(o): return [x for x in (o.values() if isinstance(o,dict) else o) if x.type=='MESH']
if __name__=='__main__':
    quoi=sys.argv[1:]
    for nom in ('instant','noir','seance'):
        if quoi and nom not in quoi: continue
        t=time.time(); geo.reset(); o=FACES[nom](); com=[boite(),lunette()]; mats=[m for m in bpy.data.materials]
        for m in mats: m.use_nodes=True
        for k in ('ruban1','ruban2','ruban'):      # le ruban enroulé est refait en direct sur le site
            if k in o: bpy.data.objects.remove(o.pop(k))
        L=objets(o); cacher=[x for x in L if x.name.split('.')[0] in ('heure','minute','seconde')]
        for x in cacher: x.hide_render=True
        ob=o.get('obturateur'); dg=o.get('doigt')
        if ob: ob.hide_render=True
        cuire([x for x in L if x not in cacher and x is not ob]); 
        for x in cacher+([ob] if ob else []): x.hide_render=False
        cuire(cacher+([ob] if ob else []),dist=1.2)
        for k,x in o.items(): x.name=k; x.data.name=k
        print(nom,sum(tris().values()),{k:len(x.data.loop_triangles) for k,x in o.items()},round(time.time()-t)); ecrire(nom,L)
    if not quoi or 'commun' in quoi:
        geo.reset(); o={'boite':boite(),'lunette':lunette(),'couronne':couronne_remontoir(),'fond':fond(),'mouvement':mouvement(),}; o['rotor'],o['rotor_axe']=rotor()
        for m in bpy.data.materials: m.use_nodes=True
        L=objets(o); cuire(L)
        o['verre']=geo.verre(True); a={'maillon':maillon(),'attache':attache(),'fermoir':fermoir()}
        for x in L: x.hide_render=True
        for m in bpy.data.materials: m.use_nodes=True
        for k,x in a.items():
            for y in a.values(): y.hide_render=y is not x
            cuire([x],dist=2.)
        for v in [x for x in bpy.data.objects if x.name.startswith('verre_fond')]: o['verre_fond']=v; v.parent=None
        o.update(a)
        for k,x in o.items(): x.name=k; x.data.name=k
        print('commun',{k:len(x.data.loop_triangles) for k,x in o.items() if x.data.calc_loop_triangles() is None}); ecrire('commun',[o[k] for k in ('boite','lunette','couronne','verre','maillon','attache','fermoir')]); ecrire('dos',[o[k] for k in ('fond','mouvement','rotor','rotor_axe','verre_fond')])
