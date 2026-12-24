"""sequence d'ouverture : macro oblique -> face. python3 film.py p|l n0 n1 pas spp echelle"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from watch import *; import shots
NF=50
STUDIO=[(140,46,20,26,14,3.2),(-30,24,6,50,8,2.6),(205,20,8,40,8,1.6),(80,14,40,6,8,.7)]
def ease(t): return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def llerp(a,b,t): return math.exp(lerp(math.log(a),math.log(b),t))
def setup(mode,k):
    reset(); build(dial='white',strap='black',hands=(10,8,36),crystal=True)
    env(STUDIO,base=.04); sun((.55,-.45,-1),2.7,1.2)
    w=bpy.context.scene.world.node_tree; tx=[n for n in w.nodes if n.type=='TEX_ENVIRONMENT'][0]
    tc=w.nodes.new('ShaderNodeTexCoord'); mp=w.nodes.new('ShaderNodeMapping'); w.links.new(tc.outputs['Generated'],mp.inputs[0]); w.links.new(mp.outputs[0],tx.inputs[0])
    cam=camera((0,0,40),(0,0,0),lens=100); s=bpy.context.scene
    W,H=(640,1280) if mode=='p' else (1280,720)
    c=s.cycles; s.render.engine='CYCLES'; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=4; c.transmission_bounces=2; c.transparent_max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.use_persistent_data=True; s.render.film_transparent=True; s.view_settings.view_transform='AgX'
    s.render.resolution_x=int(W*k); s.render.resolution_y=int(H*k); s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; s.render.image_settings.compression=20
    return cam,mp
def pose(cam,mp,mode,u):
    """u : 0 -> 1"""
    e=ease(u); a=ease(min(1,u*1.12))
    # portrait : cadre final large de 4.7 unites ; paysage : haut de 6.2
    az=radians(lerp(-131,-90,e)); el=radians(lerp(23,90,a**.92)); dist=llerp(4.0,40 if mode=='p' else 160,e)
    endw=11.4 if mode=='p' else 6.2*1280/720          # grande dimension du cadre
    startw=3.5 if mode=='p' else 3.7
    fw=llerp(startw,endw,e); lens=36*dist/fw
    tgt=Vector((lerp(.10,0,e),lerp(.30,-.9,e) if mode=='p' else lerp(.10,0,e),lerp(.52,.3,e)))
    d=Vector((cos(el)*cos(az),cos(el)*sin(az),sin(el))); loc=tgt+d*dist
    f=-d; up=Vector((0,1,0)); up=(up-f*up.dot(f)).normalized(); r=f.cross(up).normalized()
    cam.matrix_world=Matrix(((r.x,up.x,-f.x,loc.x),(r.y,up.y,-f.y,loc.y),(r.z,up.z,-f.z,loc.z),(0,0,0,1)))
    cd=cam.data; cd.lens=lens; cd.sensor_fit='AUTO'; cd.clip_end=500
    cd.dof.use_dof=u<.97; D=llerp(.062,.012,e); cd.dof.aperture_fstop=max(.1,lens/1000/D); foc=Vector((0,.42,.5)).lerp(Vector((0,0,.5)),e); cd.dof.focus_distance=(foc-loc).dot(f)
    mp.inputs['Rotation'].default_value=(0,0,radians(lerp(64,0,ease(min(1,u*1.05)))))
def go(mode,frames,spp,k,tag=''):
    cam,mp=setup(mode,k); s=bpy.context.scene; s.cycles.samples=spp
    os.makedirs('out/film',exist_ok=True)
    for i in frames:
        p=ICI+f'out/film/{mode}{tag}_{i:02d}.png'
        if os.path.exists(p) and not tag: continue
        pose(cam,mp,mode,i/(NF-1)); s.render.filepath=p; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',mode,i,round(time.time()-t,1),flush=True)
if __name__=='__main__':
    m,a,b,st,spp,k=sys.argv[1],*map(int,sys.argv[2:6]),float(sys.argv[6]); go(m,range(a,b,st),spp,k,sys.argv[7] if len(sys.argv)>7 else '')
