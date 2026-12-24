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
  macro: string;
  macroMobile: string;
  macroAlt: string;
  ton: "clair" | "sombre";
  galerie: { src: string; alt: string }[];
};

const base = { taille: 38 as Taille, gravure: "" };

export const modeles: Modele[] = [
  {
    slug: "garoupe",
    nom: "Garoupe",
    phrase: "Cadran blanc, index noirs. La plus claire des trois.",
    origine: "La Garoupe est une plage du cap d’Antibes.",
    choix: { ...base, cadran: "blanc", boite: "acier", bracelet: "cuir-noir" },
    macro: "/images/persiennes.webp",
    macroMobile: "/images/persiennes-mobile.webp",
    macroAlt: "La Garoupe sous la lumière des persiennes",
    ton: "clair",
    galerie: [
      { src: "/images/garoupe-riz.webp", alt: "La Garoupe sur bracelet grains de riz" },
      { src: "/images/cuir.webp", alt: "Le bracelet en cuir noir et ses coutures" },
      { src: "/images/garoupe-corne.webp", alt: "La corne polie de la boîte" },
    ],
  },
  {
    slug: "esterel",
    nom: "Estérel",
    phrase: "Boîte noire, cadran noir. Seuls les index prennent la\u00a0lumière.",
    origine: "L’Estérel est le massif qui tombe dans la mer entre Cannes et Saint-Raphaël.",
    choix: { ...base, cadran: "noir", boite: "noir", bracelet: "cuir-noir" },
    macro: "/images/esterel-macro.webp",
    macroMobile: "/images/esterel-mobile.webp",
    macroAlt: "L’Estérel noire dans la pénombre",
    ton: "sombre",
    galerie: [
      { src: "/images/esterel-riz.webp", alt: "L’Estérel sur bracelet grains de riz noirci" },
      { src: "/images/esterel-couronne.webp", alt: "La couronne cannelée de l’Estérel" },
      { src: "/images/cuir.webp", alt: "Le bracelet en cuir noir et ses coutures" },
    ],
  },
  {
    slug: "rade",
    nom: "Rade",
    phrase: "Cadran argenté. Les secondes tournent à part, à\u00a0six\u00a0heures.",
    origine: "C’est la rade de Villefranche-sur-Mer.",
    choix: { ...base, cadran: "argent", boite: "acier", bracelet: "cuir-gris" },
    macro: "/images/rade-macro.webp",
    macroMobile: "/images/rade-mobile.webp",
    macroAlt: "La Rade argentée, vue de trois quarts",
    ton: "sombre",
    galerie: [
      { src: "/images/rade-riz.webp", alt: "La Rade sur bracelet grains de riz" },
      { src: "/images/rade-secondes.webp", alt: "Le compteur des secondes de la Rade" },
      { src: "/images/cuir.webp", alt: "Les coutures du bracelet en cuir" },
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

export const fiche = (c: Choix): [string, string][] => {
  const t = tailles[c.taille];
  return [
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
};
