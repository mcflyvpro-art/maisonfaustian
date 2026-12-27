// Catalogue de la boutique. Tout est provisoire : prix, cotes et caractéristiques se changent ici.
import type { Slug } from "./atelier/pieces";

export type Boite = "acier" | "noir" | "bronze";
export type Bracelet = "pellicule" | "cuir-noir" | "cuir-marron" | "cuir-blanc";
/** `plus` : les bracelets ajoutés à celui de la montre. La boîte ne se choisit pas : chaque montre a son métal. */
export type Choix = { modele: Slug; bracelet: Bracelet; plus: Bracelet[] };

export const boites: Record<Boite, string> = { acier: "Acier", noir: "Acier noir", bronze: "Bronze" };
export const BOITES = Object.keys(boites) as Boite[];
/** La boucle des bracelets en cuir, dans la couleur de la boîte. */
export const boucles: Record<Boite, string> = { acier: "Argentée", noir: "Noire", bronze: "Bronze" };

/** `prix` : en plus du prix de la montre ; `avec` : un de plus, pris avec une montre ; `seul` : acheté à part. */
export const bracelets: Record<Bracelet, { nom: string; prix: number; avec: number; seul: number; texte: string; matiere: string }> = {
  pellicule: {
    nom: "Métal",
    prix: 180,
    avec: 190,
    seul: 290,
    texte: "Un maillon par image, deux perforations de chaque côté : le dessin exact du film 35 mm, ramené à 20 mm. Le premier maillon épouse la boîte. En acier pour L’Instant, en acier noir pour Le Noir, en bronze pour La Séance.",
    matiere: "Maillons satinés, cadres polis, fermoir papillon",
  },
  "cuir-noir": {
    nom: "Cuir noir",
    prix: 0,
    avec: 70,
    seul: 110,
    texte: "Un veau à grain fin, bombé au milieu, mince au bord. Il va avec tout, et il se patine peu.",
    matiere: "Cuir de veau pleine fleur, doublé de veau naturel",
  },
  "cuir-marron": {
    nom: "Cuir marron",
    prix: 0,
    avec: 70,
    seul: 110,
    texte: "Le plus chaud des trois. La couleur fonce aux plis et aux bords avec les années, et le fil clair se voit davantage.",
    matiere: "Cuir de veau pleine fleur, doublé de veau naturel",
  },
  "cuir-blanc": {
    nom: "Cuir blanc",
    prix: 0,
    avec: 70,
    seul: 110,
    texte: "Pour l’été, sur une peau bronzée. Le grain est plus lisse, il se nettoie avec un chiffon humide.",
    matiere: "Cuir de veau pleine fleur, doublé de veau naturel",
  },
};
export const BRACELETS = Object.keys(bracelets) as Bracelet[];
/** Le métal de chaque montre. */
export const METAL: Record<Slug, Boite> = { instant: "acier", noir: "noir", seance: "bronze" };
/** Le nom d'un bracelet sur une montre : celui de métal prend le métal de la boîte. */
export const nomBracelet = (b: Bracelet, boite: Boite) => (b === "pellicule" ? boites[boite] : bracelets[b].nom);
export const matiereBracelet = (b: Bracelet, boite: Boite) =>
  b === "pellicule" ? `${{ acier: "Acier 316L satiné", noir: "Acier 316L noirci, satiné", bronze: "Bronze satiné" }[boite]}, cadres polis, fermoir papillon` : bracelets[b].matiere;
/** ce que l'on enlève quand on prend tous les bracelets avec la montre */
export const REMISE = 40;

/** La montre telle que la 3D l'habille. */
export const habiller = (c: Pick<Choix, "modele" | "bracelet">) => ({ modele: c.modele, boite: METAL[c.modele], bracelet: c.bracelet });

/** Les bracelets ajoutés, dans l'ordre du catalogue et sans celui que la montre porte déjà. */
export const plus = (c: Choix) => BRACELETS.filter((b) => b !== c.bracelet && c.plus.includes(b));
export const prixPlus = (c: Choix) => {
  const l = plus(c);
  return l.reduce((n, b) => n + bracelets[b].avec, 0) - (l.length === BRACELETS.length - 1 ? REMISE : 0);
};

/** Les pièces que l'on achète à part. La couronne se pose à l'atelier, la boucle se change chez soi. */
export type Piece = "couronne" | "boucle";
export const pieces: Record<Piece, { nom: string; de: string; prix: number; texte: string; detail: string }> = {
  couronne: {
    nom: "Couronne",
    de: "La couronne",
    prix: 60,
    texte: "Vingt-quatre cannelures, et notre signe en relief sur un fond noir. En acier pour L’Instant, en acier noir pour Le Noir, en bronze pour La Séance.",
    detail: "Elle est vissée sur la tige du mouvement : nous la posons à l’atelier et nous contrôlons l’étanchéité. La pose est comprise.",
  },
  boucle: {
    nom: "Boucle",
    de: "La boucle",
    prix: 35,
    texte: "Un arceau rond et un ardillon poli. À prendre dans la couleur de votre boîte, ou dans une autre.",
    detail: "Pour nos trois cuirs. Elle est livrée avec son axe et se change en une minute.",
  },
};
export const PIECES_SEULES = Object.keys(pieces) as Piece[];

/** Cotes en millimètres, les mêmes pour les trois montres. `longueur` : de la pointe d'une corne à l'autre. */
export const COTES = { diametre: 39, longueur: 47, epaisseur: 11.4, bracelet: 20 };
export const mm = (n: number) => `${String(n).replace(".", ",")}\u00a0mm`;

export type Modele = {
  id: Slug;
  slug: string;
  nom: string;
  /** « de L'Instant », « du Noir » */
  de: string;
  phrase: string;
  prix: number;
  choix: Choix;
  /** la pièce de projecteur d'où vient la montre */
  piece: string;
  /** l'idée, en paragraphes courts */
  recit: string[];
  /** la pièce de cinéma, photographiée seule : /images/5/piece-{id}.webp et sa version téléphone */
  seule: string;
  portrait: { src: string; alt: string };
  /** la montre en l'air, sur fond transparent */
  envol: { src: string; alt: string; texte: string };
  /** ce que l'on fait avec le mécanisme, sous les yeux du visiteur */
  jeu: { titre: string; textes: string[] };
  panorama: { src: string; mobile?: string; alt: string; texte: string };
  details: { titre: string; texte: string; src: string; /** proportions au téléphone, quand le cadre commun couperait l’image */ tel?: string; alt: string }[];
  fiche: { matiere: string; lunette: string; cadran: string; aiguilles: string; secondes: string; mouvement: string; etat: string };
};

export const modeles: Modele[] = [
  {
    id: "instant",
    slug: "l-instant",
    nom: "L’Instant",
    de: "de L’Instant",
    phrase: "Une croix de Malte, la pièce qui fait avancer les films, y fait avancer les minutes.",
    prix: 1890,
    piece: "La croix de Malte",
    choix: { modele: "instant", bracelet: "cuir-noir", plus: [] },
    recit: [
      "Dans un projecteur, le film ne coule pas. Une petite croix d’acier le retient devant la lampe, le lâche, puis le retient encore, vingt-quatre fois par seconde. C’est parce que l’image s’arrête que l’on voit quelque chose.",
      "Nous avons mis cette croix au centre d’une montre, sous les aiguilles. Un doigt fait le tour en une minute, comme une trotteuse. À la fin du tour, il pousse la croix, et l’aiguille des minutes avance d’un cran. Entre deux crans, elle attend.",
      "Faust promet son âme au diable le jour où il dira à l’instant qui passe : « Arrête-toi, tu es si beau. » Dans cette montre, l’instant s’arrête pour de bon, quarante-cinq secondes par minute.",
    ],
    seule: "La croix de Malte et le doigt qui la pousse, posés sur la pierre",
    portrait: { src: "/images/5/instant-croix.webp", alt: "Le centre de L’Instant : la croix de Malte sous les aiguilles noires, le doigt à gauche, le balancier à droite" },
    envol: { src: "/images/5/envol-instant.webp", alt: "L’Instant suspendue, son bracelet en cuir noir ouvert", texte: "Dehors, un veau noir. Dedans, un veau naturel, et la même couture qui traverse les deux." },
    jeu: {
      titre: "Passez de la montre au film",
      textes: [
        "Au centre, la croix avance d’une image par minute. Poussez la commande : elle accélère jusqu’à vingt-quatre images par seconde, la vitesse du cinéma.",
        "Regardez l’aiguille des minutes. Au début, elle saute. À la fin, elle glisse. Rien n’a changé dans le mécanisme, c’est votre œil qui fait le reste.",
      ],
    },
    panorama: { src: "/images/5/instant-fenetre.webp", mobile: "/images/5/instant-fenetre-tel.webp", alt: "L’Instant sur son bracelet en acier, posée au soleil, dans l’ombre d’une pellicule", texte: "Fin de matinée. Le soleil passe à travers une bande de film et dessine les images sur la table." },
    details: [
      { titre: "Le doigt", texte: "Il porte une goupille dorée, comme la croix. Elle entre dans une fente, pousse d’un quart de tour, et ressort sans bruit.", src: "/images/5/instant-doigt.webp", tel: "4 / 3", alt: "Le doigt de L’Instant au moment où sa goupille dorée entre dans la croix" },
      { titre: "Le bracelet", texte: "En acier, il reprend les proportions du film 35 mm. Deux perforations par image : le format dans lequel Sergio Leone a tourné ses westerns.", src: "/images/5/pellicule.webp", tel: "4 / 5", alt: "Le bracelet en acier, vu en enfilade" },
      { titre: "La bobine", texte: "Au dos, la masse qui remonte la montre est une bobine à cinq bras. Sa moitié basse est pleine, et c’est ce poids qui la fait tourner.", src: "/images/5/masse.webp", tel: "1", alt: "Le dos de L’Instant et sa masse grise en forme de bobine" },
    ],
    fiche: { matiere: "Acier 316L", lunette: "Polie, à gradin", cadran: "Mécanisme ouvert, croix dorée à l’or rose, tour d’heures en boucle de pellicule", aiguilles: "Heures et minutes sautantes, au centre", secondes: "Le doigt", mouvement: "Automatique, module à croix de Malte", etat: "Dessin et modèle 3D terminés, prototype à venir" },
  },
  {
    id: "noir",
    slug: "le-noir",
    nom: "Le Noir",
    de: "du Noir",
    phrase: "Un obturateur fait le tour du cadran en une minute et cache la moitié du mécanisme.",
    prix: 990,
    piece: "L’obturateur",
    choix: { modele: "noir", bracelet: "pellicule", plus: [] },
    recit: [
      "Pendant un film, la salle est plongée dans le noir une bonne partie du temps. Un disque tourne devant la lampe et coupe la lumière chaque fois que la pellicule avance. Personne ne s’en aperçoit.",
      "Le Noir porte ce disque sur son cadran. Une moitié de cercle, laquée, fait le tour en une minute. D’un côté, on voit les roues tourner. De l’autre, rien. Trente secondes plus tard, c’est l’inverse.",
      "Derrière les roues, une plaque claire joue le rôle de la lampe. Le jour, le rouage s’y découpe en noir. La nuit, c’est elle qui éclaire.",
    ],
    seule: "L’obturateur debout devant une lampe, qui en cache la moitié",
    portrait: { src: "/images/5/noir-macro.webp", alt: "Le Noir de près, l’obturateur d’un côté, le rouage devant sa plaque claire de l’autre" },
    envol: { src: "/images/5/envol-noir.webp", alt: "Le Noir suspendu dans le faisceau d’un projecteur", texte: "Le faisceau d’un projecteur, et rien d’autre autour." },
    jeu: {
      titre: "Faites tourner la nuit",
      textes: [
        "Au poignet, l’obturateur met une minute à faire le tour. Poussez la commande pour l’amener à la vitesse d’une cabine.",
        "À quelques tours par seconde, le noir et le clair se mélangent, et l’on se met à voir à travers.",
      ],
    },
    panorama: { src: "/images/5/noir-ouvert.webp", mobile: "/images/5/noir-ouvert-tel.webp", alt: "Le Noir couché sur le flanc, le bracelet en acier noir grand ouvert", texte: "La boucle est un papillon. Deux lames se déplient, et la main passe sans que le bracelet se sépare." },
    details: [
      { titre: "Le rouage", texte: "Six roues noires, tenues par des bras très fins. On les a vidées autant que possible, pour que la lumière passe.", src: "/images/5/noir-rouage.webp", tel: "4 / 3", alt: "Les roues noires du Noir et son balancier, devant la plaque claire" },
      { titre: "La nuit", texte: "La plaque et les aiguilles se chargent à la lumière, puis brillent dans le noir. L’obturateur continue de passer devant.", src: "/images/5/noir-nuit.webp", tel: "4 / 5", alt: "Le Noir dans l’obscurité, la moitié visible du cadran allumée" },
      { titre: "La couronne", texte: "Vingt-quatre cannelures, et notre signe en acier poli au milieu. Au-dessus, la lunette en a quatre-vingt-seize, comme une bague de mise au point.", src: "/images/5/couronne.webp", tel: "4 / 3", alt: "La couronne noire, le signe de la maison et la lunette moletée" },
    ],
    fiche: { matiere: "Acier 316L noirci", lunette: "Moletée, quatre-vingt-seize cannelures", cadran: "Rouage ouvert devant une plaque luminescente, obturateur laqué", aiguilles: "Heures et minutes luminescentes, au centre", secondes: "Le bord de l’obturateur", mouvement: "Automatique, rouage ajouré", etat: "Dessin et modèle 3D terminés, prototype à venir" },
  },
  {
    id: "seance",
    slug: "la-seance",
    nom: "La Séance",
    de: "de La Séance",
    phrase: "Deux bobines, un film d’acier noir. Il passe de l’une à l’autre pendant que la montre marche.",
    prix: 2450,
    piece: "Les deux bobines",
    choix: { modele: "seance", bracelet: "cuir-marron", plus: [] },
    recit: [
      "Vu de côté, un projecteur tient en peu de choses : deux bobines, un film, un objectif, un faisceau. La Séance les a tous sur son cadran.",
      "Le film est sur la bobine du haut quand la montre vient d’être remontée. Il descend, passe sur deux galets, et s’enroule en bas. On voit d’un coup d’œil ce qui reste et ce qui est passé, comme dans un sablier.",
      "En cabine, on appelle ces bobines la débitrice et la réceptrice. L’une donne, l’autre reçoit. Quand celle du bas est pleine, il faut remonter la montre, ou changer de film.",
    ],
    seule: "Les deux bobines de La Séance, le film et l’objectif, posés sur la pierre",
    portrait: { src: "/images/5/seance-portrait.webp", alt: "La Séance debout, sa boîte en bronze sur un bracelet en cuir marron" },
    envol: { src: "/images/5/envol-seance.webp", alt: "La Séance suspendue, son bracelet en cuir marron ouvert", texte: "Le cuir marron fonce avec les années. Le bronze aussi." },
    jeu: {
      titre: "Déroulez la séance",
      textes: [
        "Faites passer le film du haut vers le bas. En vrai, il met quarante-deux heures.",
        "C’est la réserve de marche de la montre. Quand la bobine du haut est vide, il est temps de la remonter, ou simplement de la porter.",
      ],
    },
    panorama: { src: "/images/5/seance-bobines.webp", mobile: "/images/5/seance-bobines-tel.webp", alt: "Les deux bobines de La Séance, vues de près", texte: "En haut, ce qui reste. En bas, ce qui est passé." },
    details: [
      { titre: "L’objectif", texte: "Un petit tube cannelé, couché entre les bobines, avec un saphir fumé pour lentille. Il vise le balancier.", src: "/images/5/seance-objectif.webp", tel: "4 / 3", alt: "L’objectif en laiton de La Séance, entre ses deux bobines" },
      { titre: "Le bronze", texte: "La lunette porte vingt-quatre perforations, une seconde de film. Le métal fonce au contact de l’air et de la peau, et aucune montre ne vieillit comme une autre.", src: "/images/5/seance-lunette.webp", tel: "4 / 5", alt: "La lunette en bronze, ses perforations et une corne de la boîte" },
      { titre: "Le faisceau", texte: "Des rayons gravés partent de l’objectif. Le balancier est au bout, comme une image sur un écran.", src: "/images/5/seance-balancier.webp", tel: "4 / 3", alt: "Le balancier de La Séance, au bout des rayons gravés" },
    ],
    fiche: { matiere: "Bronze", lunette: "Vingt-quatre perforations", cadran: "Deux bobines, film et objectif, tour d’heures ivoire", aiguilles: "Heures et minutes au centre", secondes: "Sans trotteuse", mouvement: "Automatique, réserve de marche à deux bobines", etat: "Dessin et modèle 3D terminés, prototype à venir" },
  },
];

export const RESERVE = 42;
export const modele = (slug: string) => modeles.find((m) => m.slug === slug);
export const parId = (id: Slug) => modeles.find((m) => m.id === id) ?? modeles[0];
export const nommer = (c: Pick<Choix, "modele">) => parId(c.modele).nom;

export const prixMontre = (c: Choix) => parId(c.modele).prix + bracelets[c.bracelet].prix + prixPlus(c);

export const euros = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

/** La fiche technique, par parties de la montre. */
export const fiche = (c: Choix): [string, [string, string][]][] => {
  const f = parId(c.modele).fiche;
  return [
    ["Boîte", [
      ["Matière", f.matiere],
      ["Diamètre", mm(COTES.diametre)],
      ["Épaisseur", `${mm(COTES.epaisseur)}, verre compris`],
      ["De corne à corne", mm(COTES.longueur)],
      ["Lunette", f.lunette],
      ["Verre", "Saphir bombé, antireflet"],
      ["Fond", "Six vis, verre saphir"],
      ["Étanchéité", "50 mètres"],
    ]],
    ["Affichage", [["Cadran", f.cadran], ["Aiguilles", f.aiguilles], ["Secondes", f.secondes]]],
    ["Mouvement", [["Type", f.mouvement], ["Fréquence", "28 800 alternances par heure"], ["Réserve de marche", `${RESERVE} heures`], ["Masse", "En forme de bobine, laiton et tungstène"]]],
    ["Bracelet", [["Matière", matiereBracelet(c.bracelet, METAL[c.modele])], ["Largeur", mm(COTES.bracelet)], ["Attache", "Barrettes, à changer soi-même"]]],
    ["Où en est cette montre", [["Avancement", f.etat]]],
  ];
};
