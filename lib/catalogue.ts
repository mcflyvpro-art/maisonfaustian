// Catalogue de la boutique. Tout est provisoire : prix, tailles et caractéristiques se changent ici.
import type { Slug } from "./atelier/pieces";

export type Boite = "acier" | "noir";
export type Bracelet = "pellicule" | "cuir-noir" | "cuir-gris" | "cuir-blanc";
export type Taille = 37 | 39 | 41;
export type Choix = { modele: Slug; boite: Boite; bracelet: Bracelet; taille: Taille; gravure: string };

export const boites: Record<Boite, { nom: string; prix: number }> = {
  acier: { nom: "Acier", prix: 0 },
  noir: { nom: "Acier noir", prix: 80 },
};

export const bracelets: Record<Bracelet, { nom: string; court: string; prix: number; seul: number; texte: string; matiere: string }> = {
  pellicule: {
    nom: "Pellicule, en acier",
    court: "Pellicule",
    prix: 180,
    seul: 290,
    texte: "Un maillon par image, deux perforations de chaque côté. C’est le dessin exact du film 35 mm, ramené à 20 mm de large.",
    matiere: "Acier 316L satiné, cadres polis, fermoir papillon",
  },
  "cuir-noir": {
    nom: "Cuir noir perforé",
    court: "Cuir noir",
    prix: 0,
    seul: 110,
    texte: "Le même film, en veau pleine fleur. Les images sont marquées à chaud, les perforations sont percées dans le cuir.",
    matiere: "Veau pleine fleur, doublure cuir, boucle ardillon en acier 316L",
  },
  "cuir-gris": {
    nom: "Cuir gris perforé",
    court: "Cuir gris",
    prix: 0,
    seul: 110,
    texte: "Un veau velouté, le plus souple des trois. Il prend des ombres quand on passe la main dessus.",
    matiere: "Veau velouté, doublure cuir, boucle ardillon en acier 316L",
  },
  "cuir-blanc": {
    nom: "Cuir blanc perforé",
    court: "Cuir blanc",
    prix: 0,
    seul: 110,
    texte: "Pour l’été. Sur la peau, les perforations se voient mieux que sur les deux autres.",
    matiere: "Veau lisse, doublure cuir, boucle ardillon en acier 316L",
  },
};
export const BRACELETS = Object.keys(bracelets) as Bracelet[];

/** Cotes en millimètres. `longueur` : d'un bout à l'autre de la partie rigide, à plat sur le poignet. */
export const tailles: Record<Taille, { longueur: number; epaisseur: number; texte: string }> = {
  37: { longueur: 41, epaisseur: 10.3, texte: "Poignets jusqu’à 16 cm" },
  39: { longueur: 43.2, epaisseur: 10.8, texte: "Poignets de 15 à 18 cm" },
  41: { longueur: 45.4, epaisseur: 11.3, texte: "Poignets de plus de 17 cm" },
};
export const TAILLES: Taille[] = [37, 39, 41];
export const LARGEUR_BRACELET = 20;

export const GRAVURE_MAX = 26;
export const PRIX_GRAVURE = 40;

export type Modele = {
  id: Slug;
  slug: string;
  nom: string;
  /** « de L'Instant », « du Noir » */
  de: string;
  phrase: string;
  prix: number;
  choix: Choix;
  /** la pièce de projecteur d'où vient la montre */
  piece: string;
  /** l'idée, en paragraphes courts */
  recit: string[];
  portrait: { src: string; alt: string };
  /** ce que l'on fait avec le mécanisme, sous les yeux du visiteur */
  jeu: { titre: string; textes: string[] };
  panorama: { src: string; mobile?: string; alt: string; texte: string };
  details: { titre: string; texte: string; src: string; /** proportions au téléphone, quand le cadre commun couperait l’image */ tel?: string; alt: string }[];
  fiche: { cadran: string; aiguilles: string; mouvement: string; reserve: string; etat: string };
};

const base = { taille: 39 as Taille, gravure: "" };

export const modeles: Modele[] = [
  {
    id: "instant",
    slug: "l-instant",
    nom: "L’Instant",
    de: "de L’Instant",
    phrase: "Une croix de Malte, la pièce qui fait avancer les films, y fait avancer les minutes.",
    prix: 1890,
    piece: "La croix de Malte",
    choix: { ...base, modele: "instant", boite: "acier", bracelet: "pellicule" },
    recit: [
      "Dans un projecteur, le film ne coule pas. Une petite croix d’acier le retient devant la lampe, le lâche, puis le retient encore, vingt-quatre fois par seconde. C’est parce que l’image s’arrête que l’on voit quelque chose.",
      "Nous avons mis cette croix dans une montre. Un doigt fait le tour en une minute, comme une trotteuse. À la fin du tour, il pousse la croix, et l’aiguille des minutes avance d’un cran. Entre deux crans, elle attend.",
      "Faust promet son âme au diable le jour où il dira à l’instant qui passe : « Arrête-toi, tu es si beau. » La phrase est gravée au dos. Ici, l’instant s’arrête pour de bon, quarante-cinq secondes par minute.",
    ],
    portrait: { src: "/images/instant-croix.webp", alt: "La croix de Malte de L’Instant, son doigt et le petit écran blanc, vus de près" },
    jeu: {
      titre: "Passez de la montre au film",
      textes: [
        "À gauche, la croix avance d’une image par minute. Poussez la commande : elle accélère jusqu’à vingt-quatre images par seconde, la vitesse du cinéma.",
        "Regardez l’aiguille des minutes. Au début, elle saute. À la fin, elle glisse. Rien n’a changé dans le mécanisme, c’est votre œil qui fait le reste.",
      ],
    },
    panorama: { src: "/images/instant-fenetre.webp", mobile: "/images/instant-fenetre-tel.webp", alt: "L’Instant posée au soleil, dans l’ombre d’une pellicule", texte: "Fin de matinée. Le soleil passe à travers une bande de film et dessine les images sur la table." },
    details: [
      { titre: "Le doigt", texte: "Il porte une goupille en rubis. Elle entre dans une fente de la croix, la pousse d’un quart de tour, et ressort sans bruit.", src: "/images/instant-doigt.webp", tel: "4 / 3", alt: "Le doigt de L’Instant au moment où il entre dans la croix" },
      { titre: "La pellicule", texte: "Le bracelet reprend les proportions du film 35 mm. Deux perforations par image : le format dans lequel Sergio Leone a tourné ses westerns.", src: "/images/pellicule.webp", tel: "4 / 5", alt: "Le bracelet pellicule en acier, vu en enfilade" },
      { titre: "La bobine", texte: "Au dos, la masse qui remonte la montre est une bobine. Trois ouvertures sur six sont pleines, et c’est leur poids qui la fait tourner.", src: "/images/masse.webp", tel: "1", alt: "Le dos de la montre et sa masse en forme de bobine" },
    ],
    fiche: { cadran: "Écran opalin de 14 mm, au-dessus du mécanisme", aiguilles: "Heures et minutes sautantes, secondes au doigt", mouvement: "Automatique, module à croix de Malte", reserve: "42 heures", etat: "Dessin et modèle 3D terminés, prototype à venir" },
  },
  {
    id: "noir",
    slug: "le-noir",
    nom: "Le Noir",
    de: "du Noir",
    phrase: "Un obturateur fait le tour du cadran en une minute et cache la moitié du mécanisme.",
    prix: 990,
    piece: "L’obturateur",
    choix: { ...base, modele: "noir", boite: "noir", bracelet: "pellicule" },
    recit: [
      "Pendant un film, la salle est plongée dans le noir une bonne partie du temps. Un disque tourne devant la lampe et coupe la lumière chaque fois que la pellicule avance. Personne ne s’en aperçoit.",
      "Le Noir porte ce disque sur son cadran. Une moitié de cercle, laquée, fait le tour en une minute. D’un côté, on voit les roues tourner. De l’autre, rien. Trente secondes plus tard, c’est l’inverse.",
      "Le bord blanc du disque donne les secondes. Les heures sont autour, sur un anneau, et les deux aiguilles passent au-dessus de tout.",
    ],
    portrait: { src: "/images/noir-macro.webp", alt: "Le Noir de près, le rouage d’un côté, l’obturateur de l’autre" },
    jeu: {
      titre: "Faites tourner la nuit",
      textes: [
        "Au poignet, l’obturateur met une minute à faire le tour. Poussez la commande pour l’amener à la vitesse d’une cabine.",
        "À quelques tours par seconde, le noir et le clair se mélangent, et l’on se met à voir à travers.",
      ],
    },
    panorama: { src: "/images/noir-ecran.webp", mobile: "/images/noir-ecran-tel.webp", alt: "Le Noir devant un écran de cinéma allumé", texte: "La salle est vide, l’écran est allumé. La séance n’a pas commencé." },
    details: [
      { titre: "Le bord blanc", texte: "Un trait fin sur l’arête du disque. C’est la trotteuse de la montre, et on la lit d’un bout à l’autre du poignet.", src: "/images/noir-rouage.webp", alt: "L’arête de l’obturateur et l’aiguille des heures du Noir" },
      { titre: "La couronne", texte: "Vingt-quatre cannelures et notre signe en relief. Elle est noircie comme le reste, dans la masse de la couche.", src: "/images/couronne.webp", alt: "La couronne noire et le signe de la maison en relief" },
    ],
    fiche: { cadran: "Rouage ouvert, obturateur laqué, tour d’heures noir", aiguilles: "Heures et minutes au centre, secondes à l’obturateur", mouvement: "Automatique, ponts ajourés en faisceau", reserve: "42 heures", etat: "Dessin et modèle 3D terminés, prototype à venir" },
  },
  {
    id: "seance",
    slug: "la-seance",
    nom: "La Séance",
    de: "de La Séance",
    phrase: "Deux bobines, un ruban d’acier. Il passe de l’une à l’autre pendant que la montre marche.",
    prix: 2450,
    piece: "Les deux bobines",
    choix: { ...base, modele: "seance", boite: "acier", bracelet: "cuir-noir" },
    recit: [
      "Un ressort de montre est un ruban enroulé sur lui-même. Un film aussi. La Séance part de cette ressemblance.",
      "Le ruban est sur la bobine du haut quand la montre vient d’être remontée. Il descend, passe devant une petite fenêtre, et s’enroule en bas. On voit d’un coup d’œil ce qui reste et ce qui est passé, comme dans un sablier.",
      "En cabine, on appelle ces bobines la débitrice et la réceptrice. L’une donne, l’autre reçoit. Quand celle du bas est pleine, il faut remonter la montre, ou changer de film.",
    ],
    portrait: { src: "/images/seance-cuir.webp", alt: "La Séance sur son bracelet en cuir noir perforé" },
    jeu: {
      titre: "Déroulez la séance",
      textes: [
        "Faites passer le ruban du haut vers le bas. En vrai, il met quarante-huit heures.",
        "Les ingénieurs se servent de ces ressorts à deux tambours quand ils veulent une force qui ne faiblit pas. La montre garderait la même allure du premier au dernier tour. C’est ce que le prototype devra prouver.",
      ],
    },
    panorama: { src: "/images/seance-macro.webp", mobile: "/images/seance-macro.webp", alt: "Les deux bobines de La Séance, vues de près", texte: "En haut, ce qui reste. En bas, ce qui est passé." },
    details: [
      { titre: "La fenêtre", texte: "Le ruban y passe droit, tenu par deux galets. Dans un projecteur, cet endroit s’appelle le couloir.", src: "/images/seance-ruban.webp", alt: "La petite fenêtre où passe le ruban, entre deux galets" },
      { titre: "Le cuir perforé", texte: "Trois couleurs, percées aux dimensions du film. Les images y sont marquées en creux.", src: "/images/cuirs.webp", alt: "Les trois bracelets en cuir perforé, noir, gris et blanc" },
    ],
    fiche: { cadran: "Deux bobines ajourées, tour d’heures opalin", aiguilles: "Heures, minutes et trotteuse au centre", mouvement: "Automatique, ressort en ruban entre deux bobines", reserve: "48 heures", etat: "Dessin et modèle 3D terminés, étude du ressort en cours" },
  },
];

export const modele = (slug: string) => modeles.find((m) => m.slug === slug);
export const parId = (id: Slug) => modeles.find((m) => m.id === id) ?? modeles[0];
export const nommer = (c: Pick<Choix, "modele">) => parId(c.modele).nom;

export const prixMontre = (c: Choix) =>
  parId(c.modele).prix + (c.boite === parId(c.modele).choix.boite ? 0 : boites[c.boite].prix) + bracelets[c.bracelet].prix + (c.gravure.trim() ? PRIX_GRAVURE : 0);

export const euros = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

/** Lettres que l'on sait graver. */
export const nettoyerGravure = (t: string) =>
  t.toLocaleUpperCase("fr-FR").replace(/[^A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŒ0-9 .,&'’-]/g, "").slice(0, GRAVURE_MAX);

const virgule = (n: number) => String(n).replace(".", ",");

/** La fiche technique, par parties de la montre. */
export const fiche = (c: Choix): [string, [string, string][]][] => {
  const t = tailles[c.taille], f = parId(c.modele).fiche;
  return [
    ["Boîte", [
      ["Matière", `${boites[c.boite].nom} 316L`],
      ["Diamètre", `${c.taille} mm, sans cornes`],
      ["Épaisseur", `${virgule(t.epaisseur)} mm`],
      ["Longueur au poignet", `${virgule(t.longueur)} mm`],
      ["Lunette", "Vingt-quatre crans"],
      ["Verre", "Saphir bombé, antireflet"],
      ["Fond", "Vissé, verre saphir"],
      ["Étanchéité", "50 mètres"],
    ]],
    ["Affichage", [["Cadran", f.cadran], ["Aiguilles", f.aiguilles]]],
    ["Mouvement", [["Type", f.mouvement], ["Fréquence", "28 800 alternances par heure"], ["Réserve de marche", f.reserve], ["Masse", "En forme de bobine, tungstène"]]],
    ["Bracelet", [["Matière", bracelets[c.bracelet].matiere], ["Largeur", `${LARGEUR_BRACELET} mm`]]],
    ["Où en est cette montre", [["Avancement", f.etat]]],
  ];
};
