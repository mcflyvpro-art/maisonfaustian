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
| Autres pages | un dossier par page dans `app/` |
| Images | `public/images/` : garder le même nom de fichier |
| Couleurs, tailles, espacements, relief | `app/globals.css` |

## À faire avant d'ouvrir la boutique

1. Remplacer les modèles, prix, caractéristiques et lieux provisoires, puis vider `AVIS_PROVISOIRE`.
2. Compléter `lib/maison.ts`, les mentions légales et le médiateur de la consommation.
3. Faire relire les conditions de vente et insérer l'encadré officiel des garanties (article D211-2 du Code de la consommation).
4. Brancher le paiement (`components/Commande.tsx`) et la rétractation en ligne (`components/Retractation.tsx`), obligatoire depuis le 19 juin 2026 (article L221-21).
5. Retirer la ligne `robots` de `app/layout.tsx` pour apparaître dans Google.

## Comment c'est fait

- `components/Pan.tsx` et `components/Defilement.tsx` : les écrans qui se montent dessus.
- `components/Film.tsx` : l'ouverture, 50 images calculées, pilotées par le défilement.
- `components/Montre.tsx` : la montre de face. Bracelet, boîte et cadran sont trois images superposées, sous trois lumières.
- `lib/aiguilles-gl.ts` : les aiguilles, calculées en direct avec la même lumière que les images.
- `components/Configurateur.tsx` et `lib/panier.tsx` : la personnalisation et le panier, gardé dans le navigateur.
- `outils/montre-3d/` : les scripts Blender qui fabriquent les images.
