"""banc d'essai de la 3D du site : banc.py sortie.jpg colonnes 'json' ... ; chaque json = {m,b,s,g,w,h,vue,ouvert,choisie,heure,plat,fond}"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys,json,subprocess,threading,http.server,functools,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.abspath(LAB+'..')
subprocess.run([LAB+'montres/node_modules/.bin/esbuild','entree.ts','--bundle','--outfile=banc.js','--log-level=error','--alias:three='+R+'/node_modules/three'],check=True,cwd=LAB+'banc',env={**os.environ,'NODE_PATH':R+'/node_modules'})
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]
        if p.startswith('/3d/'): return R+'/public'+p
        if p=='/antic.ttf': return LAB+'rendu/antic.ttf'
        return LAB+'banc'+('/index.html' if p=='/' else p)
    def log_message(*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=S.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{S.server_port}/'
def ouvrir(p): return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
JS='''async(o)=>{ const c=document.getElementById('c'); const H={modele:o.m||'instant',boite:o.b||({noir:'noir',seance:'bronze'}[o.m]||'acier'),bracelet:o.s||'cuir-noir'};
 if(!window.A||window.A.net!==(o.net||1)){ window.A?.jeter?.(); const n=document.createElement('canvas'); c.replaceWith(n); n.id='c'; window.A=new Atelier(n,H,{net:o.net||1,garder:true}); window.A.net=o.net||1; A.animer(false);} 
 document.body.style.background=o.fond||''; A.montrer(false); A.taillePlace(o.w||700,o.h||700); c.style&&0; document.getElementById('c').style.cssText=`width:${o.w||700}px;height:${o.h||700}px`; await A.charger(H); await new Promise(r=>setTimeout(r,60)); A.heureFixe=o.heure??PHOTO[H.modele]; A.ouvrir(!!o.ouvert,true,!!o.haut); A.choisie=o.choisie||null; A.placer(true); if(o.plein!=null)A.plein.poser(o.plein); A.derouler(!!o.plat,true); if(o.cadre) A.viserPiece(o.choisie,o.cadre,true); else A.viser(o.course!=null?etape(o.course,o.w/o.h):typeof o.vue=='string'?VUES[o.vue]:o.vue||VUES.face,true); if(o.tour)A.yaw.poser(A.yaw.x+o.tour); if(o.tangue!=null)A.pitch.poser(o.tangue); if(o.exp)A.rendu.toneMappingExposure=o.exp; const t=performance.now(); A.dessiner(0); A.rendu.getContext().finish(); return [Math.round(performance.now()-t),A.rendu.info.render.triangles,A.rendu.info.render.calls]}'''
def main():
    out,n,*L=sys.argv[1:]; n=int(n); ims=[]
    with sync_playwright() as p:
        b=ouvrir(p); g=b.new_page(viewport={'width':1600,'height':1600}); E=[]
        g.on('console',lambda e:E.append(e.text[:900]) if e.type in('error','warning') and 'GPU stall' not in e.text else None); g.on('pageerror',lambda e:E.append(str(e)[:600])); g.goto(U); g.wait_for_timeout(400)
        for j in L:
            o=json.loads(j); r=g.evaluate(JS,o); g.wait_for_timeout(100); d=g.locator('#c').screenshot(); ims.append(Image.open(io.BytesIO(d)).convert('RGB')); print(r)
        print(E[:4]); b.close()
    W=max(i.width for i in ims); hh=max(i.height for i in ims); q=-(-len(ims)//n); s=Image.new('RGB',(n*(W+6),q*(hh+6)),(255,0,90))
    for i,im in enumerate(ims): s.paste(im,((i%n)*(W+6),(i//n)*(hh+6)))
    s.save(out,quality=90)
if __name__=='__main__': main()
