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
| `montres/galerie.py tout` | Les photos de studio de la fiche produit, pour chaque version. `galerie.py essai trois-quarts instant acier cuir-marron` en fait une petite |
| `montres/edito.py` | Les images des pages : macros, cuirs, couronnes, boucles, les trois montres ensemble |
| `montres/cuirs.py` | Le bracelet en cuir : grain, couture, tranche, boucle, passants |
| `montres/exporter.py` | Le tirage de toutes ces photos, en couleurs, vers `public/images/3/` |
| `montres/teinter.py` | La pointe de chaleur donnée aux anciennes images en noir et blanc |
| `porte-large/porte3.py tout chemise 39` | La montre sur trois poignets (`chemise`, `costume`, `soie`), avec la lumière et les couleurs de chaque photo. `porte3.py essai costume seance acier cuir-noir` fait un petit essai. `compose3.py` pose le rendu sur la photo, sous la manche. `fond_chemise.py` et `fond_costume.py` effacent l’ancienne montre. La géométrie du poignet et des bracelets vient de `porte/porte2.py` |
| `montres/vol.py tout` | La montre en l’air (fond transparent) et le bracelet en acier ouvert sur sa boucle |
| `montres/faisceau.py` | Le faisceau du projecteur, derrière et devant Le Noir |
| `montres/exporter2.py` | Le tirage de ces photos vers `public/images/3/` |
| `tailles.mjs` | Toutes les images en six largeurs, à chaque construction du site |
| `banc/images.py [filtre]` | Les images fixes faites avec le moteur du site : affiches de chargement, montres du panier, plans, finitions |
| `banc/bande.py` | La pellicule du téléphone, une vignette par pièce |
| `banc/film.py` | Les vingt-quatre images de la pellicule de la page Inspirations |
| `banc/banc.py sortie.jpg colonnes '{json}'…` | Voir une montre sous un angle donné sans lancer le site |
| `dessin/lieux.py`, `pieces2d.py`, `passe.py`, `crayon.py` | Les dessins au crayon |
| `signe/signe.py` | Le tracé du signe, seule source pour le site et les pièces |

Quand on change une vue dans un composant (`Ouverture`, `Mecanisme`, `Pieces`), changer aussi la même vue dans `banc/images.py` et refaire l'image : c'est elle que l'on voit pendant que la 3D se charge.

Le dossier de fabrication (planches, STEP, nomenclature) n’est pas ici : ce dépôt est public.
