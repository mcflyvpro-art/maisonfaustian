# Maison Faustian

Boutique de la marque. Next.js, déployée sur Vercel à chaque envoi sur `main`.

```bash
npm install
npm run dev
```

## Changer le contenu

| Quoi | Où |
| --- | --- |
| Modèles, prix, bracelets, tailles, caractéristiques | `lib/catalogue.ts` |
| E-mail, téléphone, adresse, ateliers, avis provisoire | `lib/maison.ts` |
| Accueil | `app/page.tsx` et `components/Accueil.tsx` |
| Histoire de la marque | `app/maison/page.tsx` |
| Articles du carnet | `lib/carnet.ts` |
| Lexique | `lib/lexique.ts` |
| Photos provisoires (Unsplash) | `lib/photos.ts` |
| Autres pages | un dossier par page dans `app/` |
| Images | `public/images/` : garder le même nom de fichier |
| Couleurs, tailles, en-tête, configurateur, panier | `app/globals.css` |
| Mise en page des parties | `app/mise-en-page.css` |

## À faire avant d'ouvrir la boutique

1. Remplacer les modèles, prix, caractéristiques et lieux provisoires, puis vider `AVIS_PROVISOIRE`.
2. Compléter `lib/maison.ts`, les mentions légales et le médiateur de la consommation.
3. Faire relire les conditions de vente et insérer l'encadré officiel des garanties (article D211-2 du Code de la consommation).
4. Brancher le paiement (`components/Commande.tsx`) et la rétractation en ligne (`components/Retractation.tsx`), obligatoire depuis le 19 juin 2026 (article L221-21).
5. Retirer la ligne `robots` de `app/layout.tsx` pour apparaître dans Google.

## Comment c'est fait

- `components/Pan.tsx` : une partie de page, avec trois formes. `plat` défile normalement, `colle` reste en place et `vague` monte dessus. `components/Defilement.tsx` pilote le mouvement et la couleur de l'en-tête.
- `components/Blocs.tsx` : les mises en scène partagées (texte et image, tuiles, calibre, écrin, étapes). `components/Vue.tsx` : une image encadrée.
- `components/Lumiere.tsx` : l'Estérel dans le noir, 21 éclairages fondus selon la position de la lampe.
- `components/Balancier.tsx` : la vidéo du balancier. `components/Cotes.tsx` : le plan coté. `components/Iris.tsx` : l'ouverture à l'iris.
- `components/Film.tsx` : l'ouverture, pilotée par le défilement. À la fin, la montre et son nom se placent selon la hauteur réellement visible.
- `lib/pellicule.ts` et `public/decodeur.js` : les images des films, décodées en avance hors de la page.
- `lib/camera.ts` : la trajectoire exacte de la caméra du film. Elle doit rester identique à celle de `outils/montre-3d/film.py`.
- `lib/projecteur.ts` : recompose l'image exacte entre deux prises, pour que le mouvement soit continu même en défilant très doucement.
- Pour rester fluide : pendant le défilement on ne change que `opacity` et `transform`, jamais une ombre, un arrondi ou un flou.
- Sur iPhone, la barre du navigateur change la hauteur de l'écran : `svh` (barre visible) et `lvh` (barre repliée) diffèrent d'environ 100 px. Ne pas mélanger les deux dans un même calcul de position.
- `components/Montre.tsx` : la montre de face. Bracelet, boîte et cadran sont trois images superposées, sous trois lumières.
- `lib/aiguilles-gl.ts` : les aiguilles, calculées en direct avec la même lumière que les images.
- `components/Configurateur.tsx` et `lib/panier.tsx` : la personnalisation et le panier, gardé dans le navigateur.
- `outils/montre-3d/` : les scripts Blender qui fabriquent les images.
