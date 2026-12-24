// Coordonnées et informations de la maison. Remplacer chaque « à compléter » avant l'ouverture.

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
    lieu: "Nice",
    textes: [
      "Chaque montre commence au crayon, puis en volume. La courbe des cornes et la largeur des index se règlent au dixième de millimètre.",
      "Un modèle en résine se porte ensuite pendant plusieurs jours. Une montre réussie à l’écran peut être trop haute sous une manche, et cela ne se voit qu’au poignet.",
    ],
    image: "/images/plan.webp",
    alt: "La montre vue de face, comme sur un plan",
    fond: true,
  },
  {
    nom: "La boîte",
    lieu: "Besançon",
    textes: [
      "L’acier 316L est usiné dans la masse, puis poli à la main. Une corne demande autant de passages que toute la carrure.",
      "Le satinage vient en dernier, toujours dans le même sens. L’arête entre le poli et le satiné doit rester nette : c’est elle que l’œil suit.",
    ],
    image: "/images/garoupe-corne.webp",
    alt: "La courbe d’une corne en acier poli",
  },
  {
    nom: "Le cadran et les aiguilles",
    lieu: "Besançon",
    textes: [
      "Le soleillage est brossé du centre vers le bord, sur un disque plus fin qu’une pièce de monnaie. Les index sont taillés à facettes et posés un par un.",
      "Les aiguilles sont pliées sur leur longueur. Un pli mal centré se voit tout de suite, car une moitié paraît plus large que l’autre.",
    ],
    image: "/images/aiguilles.webp",
    alt: "Les aiguilles dauphine, de très près",
  },
  {
    nom: "Le cuir",
    lieu: "Grasse",
    textes: [
      "Le veau est coupé, aminci sur les bords et cousu au point sellier, à deux aiguilles. Si un point lâche, les autres tiennent.",
      "Les tranches sont teintes puis lissées plusieurs fois, jusqu’à ce que l’on ne sente plus les couches de cuir sous le doigt.",
    ],
    image: "/images/cuir.webp",
    alt: "Les coutures d’un bracelet en cuir noir",
  },
  {
    nom: "L’assemblage et le réglage",
    lieu: "Nice",
    textes: [
      "Le mouvement est emboîté, réglé dans cinq positions, puis porté dix jours avant l’envoi. Une montre posée à plat ne marche pas comme une montre au poignet, et nous réglons pour le poignet.",
      "La gravure se fait à ce moment-là, sur l’anneau du fond, avant de le visser.",
    ],
    image: "HORLOGER",
    alt: "Les mains d’un horloger qui règle un mouvement",
  },
];

/** Ce que l'on contrôle avant l'envoi. */
export const controles: [string, string][] = [
  ["La marche", "Mesurée cadran en haut, cadran en bas, et dans trois positions verticales."],
  ["La réserve", "La montre est remontée à fond, puis laissée jusqu’à l’arrêt. Elle doit dépasser 42 heures."],
  ["L’étanchéité", "Sous pression, à l’équivalent de 50 mètres."],
  ["L’aspect", "À la loupe, sous une lampe rasante : cadran, aiguilles, dessous du verre."],
];
