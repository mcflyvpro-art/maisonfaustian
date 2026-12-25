// Catalogue de la boutique. Tout est provisoire : prix, noms, tailles et caractéristiques se changent ici.

export type Cadran = "blanc" | "noir" | "argent";
export type Boite = "acier" | "noir";
export type Bracelet = "cuir-noir" | "cuir-gris" | "cuir-blanc" | "riz-acier" | "riz-noir";
export type Taille = 36 | 38 | 40;

export type Choix = { cadran: Cadran; boite: Boite; bracelet: Bracelet; taille: Taille; gravure: string };

export const cadrans: Record<Cadran, { nom: string; prix: number; texte: string }> = {
  blanc: { nom: "Blanc opalin", prix: 690, texte: "Index et aiguilles noirs" },
  noir: { nom: "Noir soleillé", prix: 690, texte: "Index et aiguilles argentés" },
  argent: { nom: "Argent soleillé", prix: 790, texte: "Petite seconde à six heures" },
};

export const boites: Record<Boite, { nom: string; prix: number }> = {
  acier: { nom: "Acier poli", prix: 0 },
  noir: { nom: "Acier noir", prix: 60 },
};

export const bracelets: Record<Bracelet, { nom: string; court: string; prix: number; seul: number; texte: string; matiere: string }> = {
  "cuir-noir": {
    nom: "Cuir noir",
    court: "Cuir noir",
    prix: 0,
    seul: 90,
    texte: "Veau pleine fleur, coutures ton sur ton. Il se patine avec le temps.",
    matiere: "Veau pleine fleur, doublure cuir, boucle ardillon en acier 316L",
  },
  "cuir-gris": {
    nom: "Cuir gris",
    court: "Cuir gris",
    prix: 0,
    seul: 90,
    texte: "Veau velouté, coutures claires. Le plus souple des trois cuirs.",
    matiere: "Veau velouté, doublure cuir, boucle ardillon en acier 316L",
  },
  "cuir-blanc": {
    nom: "Cuir blanc",
    court: "Cuir blanc",
    prix: 0,
    seul: 90,
    texte: "Veau lisse, coutures blanches. Pour l’été et la lumière.",
    matiere: "Veau lisse, doublure cuir, boucle ardillon en acier 316L",
  },
  "riz-acier": {
    nom: "Grains de riz, acier",
    court: "Acier",
    prix: 120,
    seul: 190,
    texte: "Neuf rangs de grains polis entre deux maillons satinés. Il coule sur le poignet.",
    matiere: "Acier 316L poli et satiné, fermoir papillon",
  },
  "riz-noir": {
    nom: "Grains de riz, acier noir",
    court: "Acier noir",
    prix: 120,
    seul: 190,
    texte: "Le même dessin, en acier noirci.",
    matiere: "Acier 316L noirci, fermoir papillon",
  },
};

/** Cotes en millimètres. */
export const tailles: Record<Taille, { corne: number; epaisseur: number; bracelet: number; texte: string }> = {
  36: { corne: 42, epaisseur: 8.9, bracelet: 18, texte: "Poignets jusqu’à 16 cm" },
  38: { corne: 44.5, epaisseur: 8.9, bracelet: 20, texte: "Poignets de 15 à 18 cm" },
  40: { corne: 47, epaisseur: 9.1, bracelet: 20, texte: "Poignets de plus de 17 cm" },
};
export const TAILLES: Taille[] = [36, 38, 40];

export const GRAVURE_MAX = 16;
export const PRIX_GRAVURE = 30;

export type Modele = {
  slug: "garoupe" | "esterel" | "rade";
  nom: string;
  phrase: string;
  origine: string;
  choix: Choix;
  /** l'histoire de la montre, en paragraphes courts */
  recit: string[];
  /** comment et quand la porter */
  porter: string;
  /** la photo qui accompagne le récit */
  portrait: { src: string; alt: string };
  details: { titre: string; texte: string; src: string; alt: string }[];
};

const base = { taille: 38 as Taille, gravure: "" };

export const modeles: Modele[] = [
  {
    slug: "garoupe",
    nom: "Garoupe",
    phrase: "Cadran blanc, index noirs. La plus claire des trois.",
    origine: "La Garoupe est une plage du cap d’Antibes.",
    choix: { ...base, cadran: "blanc", boite: "acier", bracelet: "cuir-noir" },
    recit: [
      "La Garoupe est la plus simple des trois, donc celle qui pardonne le moins. Sur un cadran blanc, la moindre maladresse se voit.",
      "Le blanc est opalin, un peu laiteux : mat sous une lampe, presque lumineux en plein soleil. Les index et les aiguilles sont noirs et taillés à facettes. Même à l’ombre, un bord accroche toujours un reflet.",
      "Il n’y a pas de date, et rien d’écrit en bas du cadran. Le nom, les heures, et beaucoup de place autour.",
    ],
    porter: "Sur cuir noir avec une veste, sur grains de riz avec une chemise ouverte.",
    portrait: { src: "/images/garoupe-riz.webp", alt: "La Garoupe sur bracelet grains de riz, au soleil" },
    details: [
      { titre: "Des index à facettes", texte: "Chaque bâton est taillé sur quatre faces, poli, puis fixé sur le cadran. À midi, ils sont deux.", src: "/images/garoupe-heures.webp", alt: "Les index noirs de la Garoupe, au ras de la lunette" },
      { titre: "Des cornes courbes", texte: "Elles descendent vers le poignet au lieu de dépasser. La montre paraît plus petite et tient mieux en place.", src: "/images/garoupe-corne.webp", alt: "La courbe d’une corne en acier poli" },
      { titre: "Un cuir qui vieillit bien", texte: "Du veau pleine fleur, cousu ton sur ton. Il fonce et s’assouplit pendant les premières semaines.", src: "/images/cuir.webp", alt: "Les coutures du bracelet en cuir noir" },
    ],
  },
  {
    slug: "esterel",
    nom: "Estérel",
    phrase: "Boîte noire, cadran noir. Seuls les index prennent la\u00a0lumière.",
    origine: "L’Estérel est le massif qui tombe dans la mer entre Cannes et Saint-Raphaël.",
    choix: { ...base, cadran: "noir", boite: "noir", bracelet: "cuir-noir" },
    recit: [
      "Tout est noir : la boîte, le cadran, le cuir. Pour lire l’heure, il reste les index et les aiguilles, argentés et polis.",
      "Le cadran est brossé en rayons, du centre vers le bord. De face, il paraît uni. Penchez le poignet, et un éventail de lumière fait le tour.",
      "La boîte est en acier noirci. La couleur est déposée sous vide, en une couche très fine et bien plus dure que l’acier.",
    ],
    porter: "Le soir, surtout. Elle disparaît sous une manche et réapparaît quand on lève son verre.",
    portrait: { src: "/images/esterel-riz.webp", alt: "L’Estérel sur bracelet grains de riz noirci" },
    details: [
      { titre: "Des aiguilles à deux faces", texte: "Un côté poli, un côté satiné. Quand l’un s’éteint, l’autre s’allume : on lit l’heure avec très peu de lumière.", src: "/images/aiguilles.webp", alt: "Les aiguilles dauphine de l’Estérel, de très près" },
      { titre: "Une couronne cannelée", texte: "Trente-quatre cannelures, assez profondes pour être saisies du bout des doigts.", src: "/images/esterel-couronne.webp", alt: "La couronne cannelée de l’Estérel" },
      { titre: "Un soleillage noir", texte: "Un brossage en rayons, du centre vers le bord. C’est lui qui fait tourner la lumière.", src: "/images/esterel-soleil.webp", alt: "Le cadran noir de l’Estérel, une moitié dans la lumière" },
    ],
  },
  {
    slug: "rade",
    nom: "Rade",
    phrase: "Cadran argenté. Les secondes tournent à part, à\u00a0six\u00a0heures.",
    origine: "C’est la rade de Villefranche-sur-Mer.",
    choix: { ...base, cadran: "argent", boite: "acier", bracelet: "cuir-gris" },
    recit: [
      "Sur la Rade, les secondes ont leur propre cadran. Il est creusé à six heures, gravé de sillons très fins, et une petite aiguille en fait le tour chaque minute.",
      "L’argent du grand cadran change avec le ciel : presque blanc à midi, gris de plomb quand il pleut. Il est brossé en rayons, comme celui de l’Estérel, et la différence est surprenante.",
      "La petite seconde vient des montres de poche. Elle donne à la Rade un air plus ancien, et laisse le centre du cadran aux heures et aux minutes.",
    ],
    porter: "Tous les jours, avec tout. Le cuir gris suit le cadran, les grains de riz en font une montre de fête.",
    portrait: { src: "/images/rade-riz.webp", alt: "La Rade sur bracelet grains de riz" },
    details: [
      { titre: "Un compteur creusé", texte: "Il est plus bas que le cadran, et son fond est azuré : des cercles serrés, où la lumière dessine une croix.", src: "/images/rade-compteur.webp", alt: "Le compteur des secondes et ses sillons, vus de près" },
      { titre: "Un cuir velouté", texte: "Du veau gris, ouvert en surface, aux coutures claires. C’est le plus souple de nos trois cuirs.", src: "/images/bracelet-cuir-gris.webp", alt: "Le bracelet en cuir gris" },
      { titre: "Neuf rangs de grains", texte: "Le bracelet en acier se change sans outil. Il coule sur le poignet et ne pince pas.", src: "/images/rade-maille.webp", alt: "Les grains du bracelet en acier, sous les cornes de la Rade" },
    ],
  },
];

export const modele = (slug: string) => modeles.find((m) => m.slug === slug);

/** Le nom du modèle quand le cadran et la boîte correspondent, sinon une composition libre. */
export const nommer = (c: Pick<Choix, "cadran" | "boite">) =>
  modeles.find((m) => m.choix.cadran === c.cadran && m.choix.boite === c.boite)?.nom ?? "Composition";

export const prixMontre = (c: Choix) =>
  cadrans[c.cadran].prix + boites[c.boite].prix + bracelets[c.bracelet].prix + (c.gravure.trim() ? PRIX_GRAVURE : 0);

export const euros = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

/** Lettres que l'on sait graver. */
export const nettoyerGravure = (t: string) =>
  t
    .toLocaleUpperCase("fr-FR")
    .replace(/[^A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŒ0-9 .&'’-]/g, "")
    .slice(0, GRAVURE_MAX);

/** La fiche technique, par parties de la montre. */
export const fiche = (c: Choix): [string, [string, string][]][] => {
  const t = tailles[c.taille];
  const f: [string, string][] = [
    ["Boîte", `${boites[c.boite].nom} 316L, ${c.taille} mm`],
    ["Épaisseur", `${String(t.epaisseur).replace(".", ",")} mm`],
    ["Corne à corne", `${String(t.corne).replace(".", ",")} mm`],
    ["Verre", "Saphir bombé, traitement antireflet"],
    ["Cadran", `${cadrans[c.cadran].nom}, index appliqués à facettes`],
    ["Aiguilles", "Dauphine, une facette polie, une facette satinée"],
    ["Mouvement", "Mécanique à remontage automatique"],
    ["Fréquence", "28 800 alternances par heure"],
    ["Rubis", "26"],
    ["Réserve de marche", "42 heures"],
    ["Fond", "Vissé, verre saphir"],
    ["Étanchéité", "50 mètres"],
    ["Bracelet", bracelets[c.bracelet].matiere],
    ["Entre-cornes", `${t.bracelet} mm`],
  ];
  const prendre = (...noms: string[]) => noms.map((n) => f.find(([x]) => x === n)!);
  return [
    ["Boîte", prendre("Boîte", "Épaisseur", "Corne à corne", "Verre", "Fond", "Étanchéité")],
    ["Cadran", prendre("Cadran", "Aiguilles")],
    ["Mouvement", prendre("Mouvement", "Fréquence", "Rubis", "Réserve de marche")],
    ["Bracelet", prendre("Bracelet", "Entre-cornes")],
  ];
};
