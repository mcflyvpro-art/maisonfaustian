# Outils

Les montres sont dessinées en Python (Blender sans interface), puis servent à trois choses : la 3D du site, les photos et les dessins.

```bash
pip install bpy opencv-python numpy pillow shapely playwright
cd outils/montres && npm install          # gltfpack et esbuild
```

| Dossier | Ce qu'il fait |
| --- | --- |
| `collection/base3.py`, `montres3.py` | La géométrie des trois montres, au millimètre : boîte, cornes, lunettes, mécanismes, mouvement, attaches |
| `collection/deco.py` | Les reliefs gravés : perlage, côtes de Genève, faisceau |
| `collection/controle.py` | Cherche les pièces qui se touchent alors qu’elles ne devraient pas |
| `collection/trous.py`, `collection/envers.py` | À lancer après un changement de forme : cherchent un dessus incomplet ou une face à l’envers, qui se verraient au travers sur le site |
| `collection/export3.py instant noir seance commun` | Les fichiers de `public/3d/`, avec les ombres de contact cuites dedans |
| `collection/photos3.py tout` | Toutes les photos de studio : galerie de chaque montre et de chaque bracelet, macros, pièces seules, montre en l’air, affiches, finitions. `photos3.py essai seance-portrait` en fait une petite |
| `collection/versweb.py` | Le tirage de ces photos, puis `public/images/5/` |
| `montres/geo.py`, `matieres.py`, `scene.py`, `cuirs.py`, `export_glb.py` | Les outils communs : formes, matières, bracelet en cuir, cuisson des ombres |
| `poignet/porte5.py tout chemise costume soie` | Les montres portées. `porte5.py essai costume noir pellicule` en fait une petite |
| `poignet/ident5.py`, `mesure5.py`, `regle5.py` | Mesure chaque matière sur les trois photos et règle sa teinte pour qu’elle soit partout la même (`cal5.json`) |
| `poignet/export5.py` | Pose la montre sur la photo, sous la manche, et écrit `public/images/5/porte/` |
| `porte/poignets.py`, `sangle.py` | La forme de chaque poignet, relevée sur la photo, et le bracelet tendu dessus |
| `porte/fonds4.py`, `large.py`, `compose4.py` | La peau, le fond et la manche refaits, et la pose du rendu sur la photo |
| `porte/porte4.py`, `porte-lumiere/`, `porte-base/` | La lumière et les réglages d’origine de ces trois photos, repris par `porte5.py` |
| `montres/faisceau.py` | Le faisceau du projecteur, derrière et devant Le Noir |
| `tailles.mjs` | Toutes les images en six largeurs, à chaque construction du site |
| `banc/images.py [filtre]` | Les images fixes faites avec le moteur du site : affiches de chargement, montres du panier, plans |
| `banc/bande.py` | La pellicule du téléphone, une vignette par pièce |
| `banc/film.py` | Les vingt-quatre images de la pellicule de la page Inspirations |
| `banc/banc.py sortie.jpg colonnes '{json}'…` | Voir une montre sous un angle donné sans lancer le site |
| `dessin/lieux.py`, `pieces2d.py`, `passe.py`, `crayon.py` | Les dessins au crayon |
| `signe/signe.py` | Le tracé du signe, seule source pour le site et les pièces |

Quand on change une vue dans un composant (`Ouverture`, `Mecanisme`, `Pieces`), changer aussi la même vue dans `banc/images.py` et refaire l'image : c'est elle que l'on voit pendant que la 3D se charge.

Le dossier de fabrication (planches, STEP, nomenclature) n’est pas ici : ce dépôt est public.
