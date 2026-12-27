// Coordonnées et informations de la maison. Remplacer chaque « à compléter » avant l'ouverture.

export const AVIS_PROVISOIRE =
  "Boutique en préparation. Les modèles, les caractéristiques, les lieux et les prix sont provisoires, aucune commande n’est encore possible.";

export const maison = {
  nom: "Maison Faustian",
  email: "Adresse e-mail à compléter",
  telephone: "Numéro à compléter",
  adresse: "Adresse à compléter",
  horaires: "Horaires à compléter",
};

/** Le trajet d'une montre. Lieux envisagés, à confirmer avec de vrais partenaires. */
export const ateliers = [
  {
    nom: "Le dessin",
    lieu: "Avignon",
    textes: [
      "Chaque montre commence au crayon, puis en volume. Les dents de la croix, l’écart des perforations, tout se règle au centième de millimètre.",
      "Un modèle en résine se porte ensuite pendant plusieurs jours. Une montre réussie à l’écran peut être trop haute sous une manche, et cela ne se voit qu’au poignet.",
    ],
    image: "/images/5/dessin/croquis-instant.webp",
    alt: "Une montre dessinée au crayon",
    fond: true,
  },
  {
    nom: "La boîte",
    lieu: "Besançon",
    textes: [
      "L’acier et le bronze sont usinés dans la masse, puis polis à la main. Les quatre cornes demandent autant de soin que tout le reste.",
      "Le satinage vient en dernier, toujours dans le même sens. L’arête entre le poli et le satiné doit rester nette : c’est elle que l’œil suit.",
    ],
    image: "/images/5/boite-vide.webp",
    alt: "La boîte vide de L’Instant : un anneau d’acier, quatre cornes et leurs barrettes",
  },
  {
    nom: "La croix, le disque, les bobines",
    lieu: "Besançon",
    textes: [
      "Ces pièces n’existent dans aucun catalogue. Elles sont découpées au fil dans le métal, puis reprises à la main : on coupe l’arête à 45 degrés, on la polit, on recommence.",
      "L’obturateur du Noir est en aluminium, si mince qu’il pèse moins qu’une aiguille ordinaire. Il est laqué, puis équilibré pour ne pas freiner la montre.",
    ],
    image: "/images/5/trois-pieces.webp",
    alt: "La croix de Malte, l’obturateur et une bobine, sortis des trois montres",
  },
  {
    nom: "Le cuir",
    lieu: "Grasse",
    textes: [
      "Le veau est coupé, aminci sur les bords, puis collé sur une âme bombée. La couture se fait à deux aiguilles, un point par perforation du film.",
      "Les tranches sont peintes puis lissées plusieurs fois, jusqu’à ce que l’on ne sente plus les couches de cuir sous le doigt.",
    ],
    image: "/images/5/cuir-atelier.webp",
    alt: "Un bracelet en cuir marron, sa couture et sa tranche vues de près",
  },
  {
    nom: "L’assemblage et le réglage",
    lieu: "Avignon",
    textes: [
      "Le mouvement est emboîté, réglé dans cinq positions, puis porté dix jours avant l’envoi. Une montre posée à plat ne marche pas comme une montre au poignet, et nous réglons pour le poignet.",
      "Elle quitte l’atelier avec sa feuille de réglage, signée par celui qui l’a faite.",
    ],
    image: "HORLOGER",
    alt: "Les mains d’un horloger qui règle un mouvement",
  },
];

/** Ce que l'on contrôle avant l'envoi. */
export const controles: [string, string][] = [
  ["La marche", "Mesurée cadran en haut, cadran en bas, et dans trois positions verticales."],
  ["La réserve", "La montre est remontée à fond, puis laissée jusqu’à l’arrêt. Elle doit dépasser 42 heures."],
  ["L’étanchéité", "Sous pression, à l’équivalent de 50 mètres."],
  ["L’aspect", "À la loupe, sous une lampe rasante : cadran, aiguilles, dessous du verre."],
];
