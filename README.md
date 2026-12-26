# Maison Faustian

Boutique de la marque. Next.js, déployée sur Vercel à chaque envoi sur `main`.

```bash
npm install
npm run dev
```

## Changer le contenu

| Quoi | Où |
| --- | --- |
| Modèles, prix, bracelets, couronnes, boucles, offres, tailles, caractéristiques | `lib/catalogue.ts` |
| Liste et légendes des photos d’une montre | `lib/galerie.ts` |
| E-mail, téléphone, adresse, ateliers, avis provisoire | `lib/maison.ts` |
| Pièces des montres, textes et vues | `lib/atelier/pieces.ts` |
| Accueil | `app/page.tsx` |
| Histoire, valeurs et signe | `app/maison/page.tsx` |
| Cinéma, Sud, horlogerie classique | `app/inspirations/page.tsx` |
| Articles écrits à la main | `lib/journal.ts` |
| Sujets des articles automatiques | `lib/journal-auto.ts` |
| Lexique | `lib/lexique.ts` |
| Photos provisoires (Unsplash) | `lib/photos.ts` |
| Autres pages | un dossier par page dans `app/` |
| Images | `public/images/` |
| Couleurs, tailles, en-tête, options, panier | `app/globals.css` |
| Galerie de la fiche, montre en 3D, mécanisme, pièces | `app/atelier.css` |
| Fiche d’une montre, du portrait aux détails | `app/fiche.css` |
| Mise en page des parties | `app/mise-en-page.css` |

## Le journal

Chaque article a une `date`. Il paraît tout seul ce jour-là, à l’heure de Paris : les pages sont refaites toutes les heures (`revalidate`). On peut donc écrire plusieurs articles d’avance. Les anciennes adresses en `/carnet` renvoient vers `/journal`.

Quand aucun article écrit à la main n’est prévu dans la semaine, le site en écrit un, le lundi matin :

1. Vercel appelle `app/api/journal/route.ts` (horaire dans `vercel.json`).
2. `lib/journal-auto.ts` prend le prochain sujet de sa liste, lit les pages Wikipédia indiquées, puis demande l’article à un modèle par l’AI Gateway de Vercel.
3. Une seconde lecture compare chaque phrase aux sources. Au moindre doute, rien n’est publié.
4. L’article est rangé dans un espace Vercel Blob (`lib/journal-magasin.ts`) et signé comme écrit par le site.

Il faut deux réglages dans Vercel. D’abord une carte bancaire dans l’onglet AI Gateway, exigée même pour utiliser le crédit offert : sans elle, le modèle refuse de répondre (erreur 403). Ensuite un espace de rangement : dans le projet `maisonfaustian`, onglet Storage, créer un Blob privé et le relier au projet. Sans lui, le journal ne montre que les articles écrits à la main. Pour retirer un article automatique, supprimer son fichier dans cet espace. Pour essayer sans publier : `/api/journal?essai` sur une version de prévisualisation.

## À faire avant d'ouvrir la boutique

1. Remplacer les modèles, prix, caractéristiques et lieux provisoires, puis vider `AVIS_PROVISOIRE`.
2. Compléter `lib/maison.ts`, les mentions légales et le médiateur de la consommation.
3. Faire relire les conditions de vente et insérer l'encadré officiel des garanties (article D211-2 du Code de la consommation).
4. Brancher le paiement (`components/Commande.tsx`) et la rétractation en ligne (`components/Retractation.tsx`), obligatoire depuis le 19 juin 2026 (article L221-21).
5. Retirer la ligne `robots` de `app/layout.tsx` pour apparaître dans Google.

## Comment c'est fait

- `lib/atelier/` : la montre en 3D (three.js). `index.ts` pose la lumière, la caméra et les commandes ; `temps.ts` fait marcher le mécanisme à la bonne vitesse, avec le tracé exact de la croix de Malte ; `matieres.ts` fait l’acier, le laiton et le cuir ; `bracelet.ts` articule les maillons ; `ruban.ts` déroule le ressort de La Séance ; `pieces.ts` contient les textes et l’angle de chaque pièce ; `course.ts` est le chemin de la caméra sur l’accueil ; `moteur.ts` est le seul moteur 3D de la page, partagé par toutes les scènes (un téléphone en coupe un quand il y en a plusieurs).
- `public/3d/` : les pièces des montres. `commun` et `dos` servent aux trois.
- `components/Plateau.tsx` : la scène. Une image est là tout de suite, la 3D paraît dessus quand elle est prête, et rien n’est dessiné quand on ne la voit pas. Si le téléphone coupe la 3D, l’image revient et la scène se rouvre seule. Sans 3D sur l’appareil, l’image reste.
- `components/Ouverture.tsx` : la caméra qui recule sur l’accueil. Tant que la 3D n’est pas là, cinq images suivent le défilement (`public/images/3/ouverture/`). `Mecanisme.tsx` : la commande de chaque montre. `Pieces.tsx` : la montre qui s’ouvre, pièce par pièce. À l’ordinateur on touche la pièce ou son nom ; au téléphone on fait glisser une pellicule (`public/images/3/bande-*.webp`). La distance de la caméra se calcule sur la vraie taille de la pièce (`viserPiece`).
- `components/Montre.tsx` : la montre de face en image, pour les listes et le panier.
- `components/Pan.tsx` : une partie de page, avec trois formes. `plat` défile normalement, `colle` reste en place et `vague` monte dessus. `components/Defilement.tsx` pilote ce mouvement.
- L’en-tête ne bouge jamais. Il a deux états : transparent tout en haut de la page, blanc ensuite. Sur l’accueil il est toujours blanc.
- `components/Blocs.tsx` : les mises en scène partagées. `components/Vue.tsx` : une image encadrée.
- `components/CroixDeMalte.tsx` : l’entraînement d’un projecteur, au tracé exact, avec sa vitesse réglable.
- `components/Signe.tsx` et `SigneTrace.tsx` : le signe de la maison, fixe ou dessiné d’une ligne. `fort` pour les petites tailles.
- `components/Dessin.tsx` : les dessins au crayon. `components/Cotes.tsx` : le plan coté. `components/Iris.tsx` : l'ouverture à l'iris.
- `components/Configurateur.tsx` et `lib/panier.tsx` : la personnalisation et le panier, gardé dans le navigateur. Une montre peut partir avec d’autres bracelets (`plus` dans `Choix`), moins chers que vendus seuls (`avec` et `seul` dans le catalogue). `components/Seuls.tsx` vend les bracelets, les couronnes et les boucles à l’unité.
- `components/Galerie.tsx` : la 3D, puis les photos, sur un même ruban. Toutes les photos existent pour chaque boîte et chaque bracelet, et changent avec les choix. Leur nom suit une règle : `studio/{vue}-{modèle}-{boîte}-{bracelet}.webp`, `porte/{poignet}-large-{modèle}-{boîte}-{bracelet}-{taille}.webp`. Le bracelet en acier ajoute la photo `studio/ouvert-…`.
- `components/Histoire.tsx` : sur la fiche, la pièce de cinéma photographiée seule, en grand (`Portrait`, images `piece-{id}.webp`) et la montre en l’air (`Envol`), qui fait passer la page du jour à la nuit.
- `lib/fondu.ts` : changer d’image sans jamais montrer la mauvaise. Les images déjà vues restent prêtes, l’ancienne reste en place tant que la nouvelle n’est pas chargée.
- `outils/tailles.mjs` prépare chaque image en six largeurs au moment de la construction (`npm run build`), dans `public/i/`. `lib/chargeur.ts` donne la bonne adresse à `next/image`. Rien n’est calculé à la demande.
- Pour rester fluide : pendant le défilement on ne change que `opacity` et `transform`, jamais une ombre, un arrondi ou un flou.
- Sur iPhone, la barre du navigateur change la hauteur de l'écran : `svh` (barre visible) et `lvh` (barre repliée) diffèrent d'environ 100 px. Ne pas mélanger les deux dans un même calcul de position.
- Quand on remplace une image, lui donner un nouveau nom : les navigateurs gardent l’ancienne un moment. Le dossier `images/3/` est la troisième série.
- `public/images/3/porte/` : la montre sur trois poignets photographiés : chemise d’été, costume bleu, chemisier en soie, dans les trois tailles. Les trois sont dans la galerie de chaque montre, pour chaque version. Le cadrage est `large`, en hauteur ; `plan`, en largeur, ne sert qu’à l’image de la page Montres. Dans `outils/porte/` : `poignets.py` relève la section de chaque poignet, `sangle.py` y serre le bracelet, `fonds4.py` refait la peau et le tissu sans l’ancienne montre, `porte4.py` calcule la montre, `calibre.py` garde les mêmes couleurs d’une photo à l’autre, `compose4.py` pose le tout, `export4.py` écrit les images. `lib/choix.tsx` partage les choix entre la galerie, la 3D et les cotes.
- `outils/` : les scripts qui fabriquent les montres, les images et les dessins. Voir `outils/LISEZMOI.md`.
