# Maison Faustian

Site de la marque. Next.js, déployé sur Vercel à chaque envoi sur `main`.

```bash
npm install
npm run dev
```

## Changer le contenu

| Quoi | Où |
| --- | --- |
| Noms, textes et caractéristiques des montres | `lib/montres.ts` |
| Textes de l'accueil | `app/page.tsx` |
| Histoire de la marque | `app/maison/page.tsx` |
| Images | `public/images/` : garder le même nom de fichier |
| Couleurs, tailles, espacements | `app/globals.css` |

## Provisoire

- Les montres sont des images 3D (scripts Blender dans `outils/montre-3d/`), pas des photos de vrais produits.
- Les trois modèles, leurs noms et leurs caractéristiques sont inventés.
- Le voilier et l'écume viennent d'Unsplash (David Vives, Igor Sporynin), libres de droits.
- `app/layout.tsx` demande à Google de ne pas référencer le site : retirer la ligne `robots` au lancement.
- Il manque les mentions légales et un moyen de contact, obligatoires pour un site de marque.

## Les aiguilles

Sur les vues de face, l'image ne contient pas les aiguilles : elles sont dessinées par `components/Aiguilles.tsx`
et donnent l'heure du visiteur. Une nouvelle photo de face doit donc être prise sans aiguilles,
ou bien la montre concernée doit être affichée sans ce composant.
