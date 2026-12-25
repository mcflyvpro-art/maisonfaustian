import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.argv=[sys.argv[0]]
from banc import *
os.makedirs(LAB+'montres/out/images',exist_ok=True)
with sync_playwright() as p:
    b=ouvrir(p); g=b.new_page(viewport={'width':800,'height':600}); g.goto(U); g.wait_for_timeout(400)
    for i in range(26):
        o=dict(m='instant',w=704,h=512,vue={'yaw':-20+i*1.6,'pitch':30-i*.8,'taille':42,'cible':[0,0,0]},heure=36573+i*2.4,fond='radial-gradient(90% 90% at 40% 30%,#cfcfcf,#6a6a6a)'); g.evaluate(JS,o); 
        if not i: g.evaluate(JS,o)
        g.locator('#c').screenshot(path=LAB+f'montres/out/images/{i:02d}.png')
    b.close()
