# Maison Faustian

Boutique d'une marque de montres indépendante. Lire `README.md` pour l'organisation du code.

- Site en français. Monochrome, mais jamais froid : blanc cassé, gris pierre, noir chaud. Les couleurs viennent seulement des matières : le rubis et le spiral bleui du mécanisme, le cuir marron, la peau sur les photos portées, qui restent en couleurs.
- Une seule couleur d’interface, le rubis (`--rubis`) : ce qui s’achète et ce qui est choisi. Rien d’autre.
- Trois montres, trois noms. Un bracelet ne reçoit jamais de nom à lui : on dit « L’Instant, cuir marron ».
- Une montre, un métal : L’Instant est en acier, Le Noir en acier noir, La Séance en bronze. On ne choisit que le bracelet.
- Une seule taille, 39 mm (47 de corne à corne, 11,4 d’épaisseur, 20 entre les cornes). Les cotes sont dans `COTES`, nulle part ailleurs.
- Bracelets : acier (dans la couleur de la boîte, pour L’Instant et Le Noir seulement), cuir noir, cuir marron, cuir blanc. Ils tiennent par des barrettes. Le cuir est un veau bombé et cousu, un point par perforation du film. Pas de cuir gris, pas de cuir percé. L’intérieur est un veau naturel, jamais un aplat : grain, pores, teinte qui varie, couture visible.
- Sur la couronne, le signe est au milieu, en acier poli sur un fond noir, que la couronne soit en acier, en acier noir ou en bronze.
- Un bracelet en cuir ne s’appelle jamais « acier » : sa boucle est « argentée », « noire » ou « en bronze ».
- Au dos, une seule gravure : le nom de la maison. Pas de citation, pas de gravure personnelle.
- Textes courts et concrets. Pas de tiret long, pas de surtitre, pas de sous-titre décoratif, pas de slogan.
- Varier les mises en scène. Le pan qui monte par-dessus le précédent (`forme="colle"` puis `forme="vague"`) est réservé à deux endroits : l'ouverture de l'accueil et celle de « La maison ». Partout ailleurs, `<Pan>` défile normalement. Deux parties voisines ne doivent pas avoir la même composition.
- Fiche produit : pas de suite « photo, texte, photo ». Les images s’effacent dans la page là où le texte commence (`app/fiche.css`), les textes mordent sur les photos, et aucune ligne ne sépare deux parties.
- Pas de page vide : chaque page a de vrais textes utiles, au moins une image à elle, et une suite logique vers une autre page.
- Lumière de studio en haut à gauche. Arrondi de la maison en haut des images (`forme="voute"`), cercles pour les finitions et les duos.
- Les effets restent continus au pixel près : on ne pose que des `transform` et des `opacity` pendant le défilement.
- Titres en Antic Didone, textes en Jost. Pas d'autre police visible.
- Positionnement : des montres de deux passionnés d’horlogerie et de cinéma, l’élégance française avant tout. Trois montres, trois pièces d’un même projecteur : L’Instant (la croix de Malte au centre, le tour d’heures en boucle de pellicule), Le Noir (l’obturateur devant une plaque luminescente, la lunette moletée), La Séance (deux bobines, un film, un objectif, un faisceau gravé, vingt-quatre perforations sur la lunette). Toute nouvelle idée doit partir d’une vraie pièce de cinéma et tenir en une phrase.
- La montre est en 3D en direct (`lib/atelier/`), avec les mêmes formes que les fichiers d’impression (`outils/collection/`). L’image qui l’attend (`outils/banc/images.py`) doit avoir exactement la même vue.
- Fiche produit : la 3D d’abord, puis les trois photos portées, puis le studio (`components/Galerie.tsx`). Le grand portrait qui suit montre la pièce de cinéma seule (`piece-{id}.webp`). Une nouvelle photo doit exister pour chaque montre et chaque bracelet.
- L’en-tête ne bouge jamais au défilement : une seule position, deux états. Une scène collée en haut commence sous lui (`--tete`), rien ne passe derrière.
- Sur une pièce qui tourne, les vis, les rubis et le moyeu ne tournent pas : ils sont dans une forme à part (`…_axe`).
- Au téléphone, une image montre son sujet en entier. Si le cadrage large le coupe, faire une vraie image verticale (`mobile` dans `Vue`), pas un recadrage.
- La croix de Malte est la pièce de cinéma, jamais le logo : c’est l’emblème déposé de Vacheron Constantin.
- Le signe se prend dans `components/Signe.tsx`, jamais redessiné. Sur le cadran, le nom seul.
- Une image sert à un seul endroit, sauf les photos de produit. Quatre sortes d’images : les rendus de studio sur pierre claire ou sur nuit brune, les photos portées en couleurs, les photos du Sud, du cinéma et de l’atelier en noir et blanc réchauffé, les dessins au crayon.
- La montre au poignet (`outils/poignet/`, sur les photos relevées dans `outils/porte/`) : trois photos de poignets, dans leurs vraies couleurs, assez larges pour voir la personne. Les trois sont dans la galerie de chaque montre et de chaque bracelet, juste après la 3D, et nulle part ailleurs dans la page. Jamais un recadrage plus serré de la même photo. Une image par version.
- Au poignet, rien n’est agrandi ni réduit : la montre est calculée à sa vraie cote. Le bracelet suit la section du poignet relevée sur la photo (`poignets.py`), il touche la peau et passe derrière elle. Une même matière a la même couleur sur les trois photos (`outils/poignet/regle5.py`).
- Le signe du fermoir et le nom gravé au dos se lisent à l’endroit quand midi est en haut : noirs sur l’acier, blancs sur l’acier noir (matière `marque`).
- Sur téléphone, une image est toujours centrée : soit d’un bord à l’autre, soit dans les marges du texte.
- Les articles du journal ne citent que des faits vérifiés, y compris ceux que le site écrit seul (`lib/journal-auto.ts`). Rien d'inventé sur Charles et Samuel.
- Ne jamais inventer d'avis client, de certification, de partenaire réel ou de « fabriqué en France ».
- La Séance montre sa réserve de marche avec le film, elle n’a pas de trotteuse. Ne pas nommer le mouvement de base.
- Prix, cotes, caractéristiques et lieux sont provisoires : garder l'avis du pied de page (`AVIS_PROVISOIRE`) tant qu'ils ne sont pas confirmés.
- Vérifier chaque changement à 1440 px et à 390 px de large, en faisant défiler toute la page.
