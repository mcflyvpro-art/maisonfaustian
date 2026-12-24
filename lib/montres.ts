export type Lumiere = "garoupe" | "esterel" | "rade" | "eclipse";

export type Montre = {
  slug: "garoupe" | "esterel" | "rade";
  nom: string;
  texte: string;
  origine: string;
  petiteSeconde: boolean;
  encre: string;
  macro: string;
  macroMobile: string;
  macroAlt: string;
  /** true quand l'image macro est sombre : le texte posé dessus passe en blanc */
  macroSombre: boolean;
  detail: string;
  detailAlt: string;
  fiche: [string, string][];
};

// Noms, textes et caractéristiques provisoires, à remplacer par ceux des vrais modèles.
export const montres: Montre[] = [
  {
    slug: "garoupe",
    nom: "Garoupe",
    texte: "Cadran blanc, index noirs, cuir noir. La plus claire des trois.",
    origine: "La Garoupe est une plage du cap d’Antibes.",
    petiteSeconde: false,
    encre: "#0a0a0a",
    macro: "/images/garoupe-macro.webp",
    macroMobile: "/images/persiennes-mobile.webp",
    macroAlt: "Le cadran blanc de la Garoupe, vu de près",
    macroSombre: false,
    detail: "/images/garoupe-corne.webp",
    detailAlt: "La corne de la boîte Garoupe et le début du bracelet",
    fiche: [
      ["Boîte", "Ronde, acier poli"],
      ["Cadran", "Blanc opalin"],
      ["Index", "Appliqués, facettés, noirs"],
      ["Aiguilles", "Dauphine, trotteuse centrale"],
      ["Bracelet", "Cuir noir, coutures ton sur ton"],
    ],
  },
  {
    slug: "esterel",
    nom: "Estérel",
    texte: "Boîte noire, cadran noir, cuir noir. Seuls les index prennent la lumière.",
    origine: "L’Estérel est le massif qui tombe dans la mer entre Cannes et Saint-Raphaël.",
    petiteSeconde: false,
    encre: "#e9e9e9",
    macro: "/images/esterel-macro.webp",
    macroMobile: "/images/esterel-mobile.webp",
    macroAlt: "L’Estérel noire, vue de trois quarts dans la pénombre",
    macroSombre: true,
    detail: "/images/esterel-couronne.webp",
    detailAlt: "La couronne cannelée de l’Estérel",
    fiche: [
      ["Boîte", "Ronde, acier noir poli"],
      ["Cadran", "Noir soleillé"],
      ["Index", "Appliqués, facettés, argentés"],
      ["Aiguilles", "Dauphine, trotteuse centrale"],
      ["Bracelet", "Cuir noir, coutures ton sur ton"],
    ],
  },
  {
    slug: "rade",
    nom: "Rade",
    texte: "Cadran argenté soleillé. Les secondes tournent à part, à six heures.",
    origine: "C’est la rade de Villefranche-sur-Mer.",
    petiteSeconde: true,
    encre: "#0a0a0a",
    macro: "/images/rade-macro.webp",
    macroMobile: "/images/rade-mobile.webp",
    macroAlt: "La Rade argentée, vue de trois quarts",
    macroSombre: true,
    detail: "/images/rade-secondes.webp",
    detailAlt: "Le compteur des secondes de la Rade",
    fiche: [
      ["Boîte", "Ronde, acier poli"],
      ["Cadran", "Argenté soleillé"],
      ["Index", "Appliqués, facettés, argentés"],
      ["Aiguilles", "Dauphine, petite seconde à six heures"],
      ["Bracelet", "Cuir gris, coutures claires"],
    ],
  },
];

export const montre = (slug: string) => montres.find((m) => m.slug === slug);
