Images 3D des montres (Blender en Python, sans interface).

```bash
pip install bpy opencv-python numpy pillow
python3 prod.py corps bra      # boîtes, cadrans et bracelets superposables, sous trois lumières
python3 film.py p 0 50 1 14 1.6 n  # film d'ouverture, téléphone (l pour ordinateur)
python3 prod.py eclate mv mvp fond gr er rr rrl cuir cuirl seul
python3 prod.py en             # vue éclatée, images intercalées
python3 mouvement.py e         # vue éclatée et carte de mouvement (p 60 et l 70 pour l'ouverture)
python3 export2.py             # courbe photo noir et blanc, puis export dans public/images
```

## La marque

- `signe.py` : le tracé du signe, en contours pleins. C'est la seule source, pour le site comme pour les pièces.
- `marque3d.py` : la couronne, la boucle, la bobine de film et les deux plans filmés (`cb`, `cc`).
- `macros.py` : les gros plans et les trois affiches. `dessins3d.py` : les maquettes à dessiner (fauteuils, croix de Malte, montre).
- `export4.py` : tons, grain, vidéos étiquetées bt709 et dessins au crayon, vers `public/`.
