# Outils

Les montres sont dessinées en Python (Blender sans interface), puis servent à trois choses : la 3D du site, les photos et les dessins.

```bash
pip install bpy opencv-python numpy pillow shapely playwright
cd outils/montres && npm install          # gltfpack et esbuild
```

| Dossier | Ce qu'il fait |
| --- | --- |
| `montres/geo.py`, `montres.py`, `matieres.py`, `scene.py` | La géométrie des trois montres, au millimètre, et leurs matières |
| `montres/export_glb.py` | Les fichiers de `public/3d/`, avec les ombres de contact cuites dedans |
| `montres/photos.py 1 220 nom…` | Les photos en lancer de rayons, puis `montres/export.py` vers `public/images/` |
| `porte/porte.py tout`, puis `porte/export.py` | La montre au poignet, en 72 versions. `porte/base/net.png` est la photo sans montre, préparée par `porte/fond.py`. `porte.py essai seance acier cuir-noir 24 .6` fait un petit essai |
| `banc/images.py [filtre]` | Les images fixes faites avec le moteur du site : affiches de chargement, montres du panier, plans, finitions |
| `banc/bande.py` | La pellicule du téléphone, une vignette par pièce |
| `banc/film.py` | Les vingt-quatre images de la pellicule de la page Inspirations |
| `banc/banc.py sortie.jpg colonnes '{json}'…` | Voir une montre sous un angle donné sans lancer le site |
| `dessin/lieux.py`, `pieces2d.py`, `passe.py`, `crayon.py` | Les dessins au crayon |
| `signe/signe.py` | Le tracé du signe, seule source pour le site et les pièces |

Quand on change une vue dans un composant (`Ouverture`, `Mecanisme`, `Pieces`), changer aussi la même vue dans `banc/images.py` et refaire l'image : c'est elle que l'on voit pendant que la 3D se charge.
