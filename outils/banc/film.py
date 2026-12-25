"""24 images d'une minute de L'Instant, pour la pellicule de la page inspirations"""
import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.argv=['x']; from banc import *; import base64
S=380; pl=Image.new('RGBA',(S*6,S*4),(0,0,0,0))
with sync_playwright() as pw:
    b=ouvrir(pw); g=b.new_page(viewport={'width':900,'height':900}); g.goto(U); g.wait_for_timeout(400)
    for k in range(24):
        o=dict(m='instant',s='cuir-marron',vue={'yaw':0,'pitch':0,'taille':46,'cible':[0,0,0]},w=S*2,h=S*2,heure=36540+k*2.5); 
        for _ in range(2 if k==0 else 1): g.evaluate(JS,o); g.wait_for_timeout(60)
        g.evaluate(JS,o); u=g.evaluate("()=>{A.formes.get('bracelet').visible=false;A.dessiner(0);return document.getElementById('c').toDataURL('image/png')}"); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((S,S),Image.LANCZOS); pl.paste(im,((k%6)*S,(k//6)*S))
    b.close()
d=LAB+'../public/images/3/minute.webp'; pl.save(d,quality=78,method=6); print(os.path.getsize(d)//1024,'Ko')
f=Image.new('RGB',pl.size,(238,238,238)); f.paste(pl,(0,0),pl); f.resize((1140,760)).save('/tmp/v.jpg')
