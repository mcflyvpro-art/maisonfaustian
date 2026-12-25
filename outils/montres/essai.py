import os; LAB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,LAB+'montres'); from scene import *; import time
nom=sys.argv[1]; vue=sys.argv[2]; k=float(sys.argv[3]); spp=int(sys.argv[4]); t=time.time()
o=montre(nom,'noir' if nom=='noir' else 'acier','porte' if vue!='fond' else None); print('construit',round(time.time()-t,1)); T=tris(); print(sum(T.values()),T)
W.env(STUDIO,base=.10); W.sun((.55,-.45,-1),2.4,1.5)
if vue=='face':
    c=W.camera((0,0,600),(0,0,0),lens=360); c.rotation_euler=(0,0,0); wh=(1000,1000)
if vue=='tq': W.camera((-70,-120,130),(0,-2,-3),lens=95); wh=(1100,1000)
if vue=='macro': W.camera((-16,-46,38),(-1,-3,1),lens=62); wh=(1200,900)
if vue=='fond': W.camera((30,-60,-170),(0,0,-4),lens=140); wh=(1000,1000)
if vue=='profil': W.camera((230,-40,30),(0,0,-20),lens=95); wh=(1100,1000)
W.render(LAB+f'montres/out/e_{nom}_{vue}.png',int(wh[0]*k),int(wh[1]*k),spp,exposure=0)
