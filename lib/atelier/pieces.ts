/** Les pièces que l'on peut ouvrir et toucher. Les textes affichés sont ici ; les formes viennent des fichiers de public/3d. */
export type Slug = "instant" | "noir" | "seance";

export type Piece = {
  id: string;
  nom: string;
  texte: string;
  /** ce que cette pièce fait au cinéma */
  cinema?: string;
  matiere: string;
  /** ce que l’on dit à la place quand la montre porte un bracelet en cuir */
  cuir?: { texte: string; matiere: string };
  /** noms des formes dans les fichiers 3D */
  formes: string[];
  /** place sur l'axe quand la montre est ouverte, en millimètres */
  z: number;
  /** d'où on la regarde, en degrés, et quelle largeur on cadre, en millimètres */
  vue: { yaw: number; pitch: number; taille: number; cible?: [number, number, number] };
  /** pièces qui restent avec elle quand on la sort, et vitesse à laquelle on la fait tourner */
  avec?: string[];
  vitesse?: number;
};

/** Le balancier du mouvement, au même endroit sur les trois montres. */
const COEUR: [number, number, number] = [7.4, -4.7, -0.6];

const METAL: Record<Slug, { boite: string; couronne: string; fond: string }> = {
  instant: { boite: "Acier 316L, flanc satiné, arêtes polies", couronne: "Acier 316L, signe de la maison en relief", fond: "Acier 316L, verre saphir" },
  noir: { boite: "Acier 316L noirci sous vide", couronne: "Acier 316L noirci, signe de la maison en relief", fond: "Acier 316L noirci, verre saphir" },
  seance: { boite: "Bronze, flanc satiné, arêtes polies", couronne: "Bronze, signe de la maison en relief", fond: "Bronze, verre saphir" },
};

const verre: Piece = { id: "verre", nom: "Le verre", texte: "Du saphir bombé, traité contre les reflets. Après le diamant, c’est l’une des matières les plus difficiles à rayer.", cinema: "Au cinéma, c’est la lentille : on doit oublier qu’elle est là.", matiere: "Saphir, antireflet", formes: ["verre"], z: 72, vue: { yaw: -24, pitch: 52, taille: 46 } };
const LUNETTE: Record<Slug, [string, string | undefined, string]> = {
  instant: ["Un gradin étroit, puis une pente polie jusqu’au verre. La lumière s’arrête sur le gradin et trace une ligne nette tout autour.", undefined, "Acier 316L poli"],
  noir: ["Quatre-vingt-seize cannelures droites, fines et serrées. Elle ne tourne pas, mais la main la reconnaît.", "C’est la bague de mise au point, celle que l’on cherche dans le noir quand l’image est floue.", "Acier 316L noirci, moleté"],
  seance: ["Vingt-quatre perforations, creusées une par une dans la pente.", "Vingt-quatre images font une seconde de film.", "Bronze satiné, fond des perforations plus sombre"],
};
const lunette = (m: Slug): Piece => ({ id: "lunette", nom: "La lunette", texte: LUNETTE[m][0], cinema: LUNETTE[m][1], matiere: LUNETTE[m][2], formes: ["lunette"], z: 60, vue: { yaw: -26, pitch: 50, taille: 48 } });
const rehaut = (matiere: string): Piece => ({ id: "rehaut", nom: "Le rehaut", texte: "Un anneau en pente, entre le verre et le cadran. Il donne sa profondeur à la montre et cache le bord du mécanisme.", matiere, formes: ["rehaut"], z: 50, vue: { yaw: -20, pitch: 44, taille: 42 } });
const boite = (m: Slug): Piece => ({ id: "boite", nom: "La boîte", texte: "Un anneau étroit, et quatre cornes qui descendent vers le poignet. Un large biseau s’ouvre jusqu’à leur pointe. La couronne est exactement au milieu du flanc.", matiere: METAL[m].boite, formes: ["boite"], z: -24, vue: { yaw: -32, pitch: 52, taille: 56 } });
const couronne = (m: Slug): Piece => ({ id: "couronne", nom: "La couronne", texte: "Vingt-quatre cannelures, assez profondes pour les doigts. On la tire pour régler l’heure, on la tourne pour remonter la montre.", cinema: "Les premières caméras se tournaient à la main, avec une manivelle.", matiere: METAL[m].couronne, formes: ["couronne"], z: -24, vue: { yaw: 58, pitch: 18, taille: 11, cible: [21.5, 0, -2.75] } });
const CUIR = { texte: "Un veau à grain fin, bombé au milieu et mince au bord. La couture suit le film : un point par perforation, de chaque côté. Il tient sur deux barrettes et se change chez soi.", matiere: "Veau pleine fleur, tranche peinte" };
const bracelet = (metal: string, boucle: string): Piece => ({ id: "bracelet", nom: "Le bracelet", texte: "Le dessin exact du film 35 mm, ramené à 20 mm. Chaque maillon est une image : un cadre poli, deux perforations de chaque côté, percées de part en part. Le premier épouse le flanc de la boîte.", cinema: "Deux perforations par image, c’est le Techniscope, le format des westerns de Sergio Leone.", matiere: `${metal}, cadres polis, fermoir papillon`, cuir: { ...CUIR, matiere: `${CUIR.matiere}, boucle ${boucle}` }, formes: ["bracelet"], z: -24, vue: { yaw: -30, pitch: 58, taille: 30, cible: [0, -36, -24] } });
const mouvement: Piece = { id: "mouvement", nom: "Le mouvement", texte: "C’est le moteur : un ressort, des roues, et un balancier qui bat huit fois par seconde. Aucune pile.", matiere: "Automatique, ponts décorés de côtes de Genève", formes: ["mouvement"], z: -40, vue: { yaw: 180 - 26, pitch: 40, taille: 38 } };
const rotor = (ton: string): Piece => ({ id: "rotor", nom: "La masse", texte: "Une bobine à cinq bras. Sa moitié basse est pleine, et percée de neuf trous. Plus lourde de ce côté, elle tourne quand vous bougez le bras, et remonte le ressort.", cinema: "Une bobine de cabine, à l’échelle du poignet.", matiere: `Laiton ${ton}, brossé en rayons, tungstène`, formes: ["rotor", "rotor_axe"], z: -54, vue: { yaw: 180 - 22, pitch: 36, taille: 33 } });
const fond = (m: Slug): Piece => ({ id: "fond", nom: "Le fond", texte: "Six vis et un second verre saphir, pour voir le mouvement travailler. Une seule gravure, notre nom, sur l’anneau.", matiere: METAL[m].fond, formes: ["fond", "verre_fond"], z: -70, vue: { yaw: 180 - 20, pitch: 34, taille: 42 } });
const balancier = (texte: string, serge = "Serge rhodiée"): Piece => ({ id: "balancier", nom: "Le balancier", texte, matiere: `${serge}, six vis, spiral gris`, formes: ["balancier", "spiral"], z: -5, vue: { yaw: -26, pitch: 48, taille: 13, cible: COEUR } });

export const PIECES: Record<Slug, Piece[]> = {
  instant: [
    verre, lunette("instant"), rehaut("Acier satiné"),
    { id: "aiguilles", nom: "Les aiguilles", texte: "Noires et polies, en forme de feuille, avec une pointe très fine. Celle des minutes ne glisse pas. Elle attend, puis elle avance d’un cran quand la croix tourne.", cinema: "Une image par minute, au lieu de vingt-quatre par seconde.", matiere: "Acier noirci, poli", formes: ["heure", "minute"], z: 41, vue: { yaw: -18, pitch: 44, taille: 28 } },
    { id: "tour", nom: "Le tour d’heures", texte: "Une boucle de pellicule. Elle a soixante perforations, une par minute. Les index noirs donnent les heures.", cinema: "On appelle boucle une bande de film collée bout à bout. Elle passe et repasse sans fin.", matiere: "Laiton opalin, soixante perforations", formes: ["tour"], z: 33, vue: { yaw: -20, pitch: 44, taille: 36 } },
    { id: "secondes", nom: "Le compteur", texte: "Un arc blanc autour du doigt, gradué seconde par seconde. Il s’arrête là où commence la croix.", matiere: "Laiton opalin, bord poli", formes: ["secondes"], z: 26, vue: { yaw: -22, pitch: 44, taille: 19, cible: [-6.4, 4.1, 2] } },
    { id: "doigt", nom: "Le doigt", texte: "Une roue grise, un croissant d’acier poli, une goupille dorée. Il fait un tour par minute. Quand la goupille entre dans la croix, elle la pousse d’un quart de tour.", cinema: "Dans un projecteur, le même doigt fait vingt-quatre tours par seconde.", matiere: "Laiton rhodié, acier poli, goupille dorée à l’or rose", formes: ["doigt"], z: 18, vue: { yaw: -26, pitch: 46, taille: 24, cible: [-3.6, 2.3, 1.4] }, avec: ["croix"], vitesse: 14 },
    { id: "croix", nom: "La croix de Malte", texte: "Elle est au centre, sous les aiguilles. Elle reste immobile quarante-cinq secondes, puis tourne pendant quinze et fait avancer la minute. C’est pour elle que la montre existe, et c’est la seule pièce dorée, avec la goupille qui la pousse.", cinema: "Au cinéma, elle arrête chaque image devant la lampe. Sans cet arrêt, on ne verrait qu’un flou.", matiere: "Acier doré à l’or rose, arêtes polies à 45 degrés", formes: ["croix"], z: 11, vue: { yaw: -24, pitch: 44, taille: 24, cible: [-3.2, 2, 1.4] }, avec: ["doigt"], vitesse: 14 },
    { id: "ponts", nom: "Les ponts", texte: "Deux ponts, un de chaque côté de la ligne qui va du doigt au balancier. Leurs ouvertures suivent les roues qu’ils tiennent. Notre nom est gravé sur celui de droite.", matiere: "Maillechort rhodié, côtes de Genève, arêtes polies", formes: ["ponts"], z: 5, vue: { yaw: -24, pitch: 46, taille: 34 } },
    { id: "rouage", nom: "Le rouage", texte: "Quatre roues grises et un ressort. Celui-ci doit se tendre pendant que la croix attend, puis l’aider au moment du saut.", matiere: "Laiton rhodié, cerclé, ressort en acier", formes: ["roue1", "roue2", "roue3", "ressort", "renvoi"], z: 0, vue: { yaw: -24, pitch: 46, taille: 32 }, vitesse: 8 },
    balancier("C’est celui du mouvement, vu par une ouverture de la platine. Il va et vient quatre fois par seconde, et donne la mesure à toute la montre."),
    { id: "platine", nom: "La platine", texte: "Le socle de tout le mécanisme. Des cercles y sont perlés un par un, et une fenêtre ronde laisse passer le balancier.", matiere: "Maillechort gris, perlé", formes: ["platine"], z: -12, vue: { yaw: -26, pitch: 48, taille: 37 } },
    boite("instant"), couronne("instant"), bracelet("Acier 316L satiné", "argentée"), mouvement, rotor("rhodié"), fond("instant"),
  ],
  noir: [
    verre, lunette("noir"), rehaut("Laiton noirci, mat"),
    { id: "aiguilles", nom: "Les aiguilles", texte: "Longues, polies, avec une matière claire au milieu qui brille la nuit. On les lit sur le noir comme sur la lampe.", matiere: "Acier poli, matière luminescente", formes: ["heure", "minute"], z: 41, vue: { yaw: -18, pitch: 44, taille: 28 } },
    { id: "tour", nom: "Le tour d’heures", texte: "Les heures sont sur un anneau à part, au bord. Le centre reste libre pour le mécanisme.", matiere: "Laiton noirci, index polis et luminescents", formes: ["tour"], z: 32, vue: { yaw: -20, pitch: 44, taille: 36 } },
    { id: "obturateur", nom: "L’obturateur", texte: "Un demi-disque noir fait le tour du cadran en une minute. Son bord blanc montre les secondes. Il cache la moitié du mécanisme, jamais la même.", cinema: "Dans un projecteur, un disque coupe la lumière pendant que le film avance. La salle est dans le noir une bonne partie de la séance, et personne ne le remarque.", matiere: "Laque noire sur aluminium, 0,24 mm", formes: ["obturateur"], z: 22, vue: { yaw: -24, pitch: 44, taille: 30 }, vitesse: 12 },
    { id: "ponts", nom: "Les ponts", texte: "Des bras fins partent du centre. Chacun va tenir une roue, et rien de plus : il fallait laisser passer la lumière.", matiere: "Maillechort noirci, arêtes polies", formes: ["ponts"], z: 13, vue: { yaw: -24, pitch: 46, taille: 32 } },
    { id: "rouage", nom: "Le rouage", texte: "Six roues noires. Celle du centre fait un tour par minute et entraîne les autres.", cinema: "Devant la lampe, on n’en voit que la silhouette. C’est un théâtre d’ombres.", matiere: "Acier noirci, arêtes polies", formes: ["roue0", "roue1", "roue2", "roue3", "roue4", "roue5"], z: 5, vue: { yaw: -24, pitch: 46, taille: 32 }, vitesse: 8 },
    balancier("Il va et vient quatre fois par seconde. Une demi-minute sur deux, l’obturateur passe devant lui.", "Serge noircie"),
    { id: "platine", nom: "La lampe", texte: "Une plaque claire, couverte de matière luminescente. Le jour, le rouage s’y découpe en noir. La nuit, c’est elle qui éclaire.", cinema: "Les cercles et la croix viennent de l’amorce, la bande que l’on projette avant le film pour régler l’image.", matiere: "Laiton, matière luminescente, mire imprimée", formes: ["platine"], z: -12, vue: { yaw: -26, pitch: 48, taille: 37 } },
    boite("noir"), couronne("noir"), bracelet("Acier 316L noirci, satiné", "noire"), mouvement, rotor("noirci"), fond("noir"),
  ],
  seance: [
    verre, lunette("seance"), rehaut("Laiton ton bronze"),
    { id: "aiguilles", nom: "Les aiguilles", texte: "D’un brun presque noir, polies, en forme de feuille. On les lit sur les bobines comme sur l’anneau clair.", matiere: "Acier bruni, poli", formes: ["heure", "minute"], z: 41, vue: { yaw: -18, pitch: 44, taille: 28 } },
    { id: "tour", nom: "Le tour d’heures", texte: "Un anneau ivoire. Les minutes y sont imprimées comme des perforations, au bord, sur soixante images.", matiere: "Laiton opalin, index bruns", formes: ["tour"], z: 32, vue: { yaw: -20, pitch: 44, taille: 36 } },
    { id: "bobine1", nom: "La bobine du haut", texte: "Elle porte le film. Quand la montre vient d’être remontée, elle est pleine.", cinema: "C’est la bobine débitrice : le film qui reste à voir.", matiere: "Acier soleillé, cinq ouvertures, moyeu en laiton", formes: ["bobine1"], z: 20, vue: { yaw: -24, pitch: 46, taille: 18, cible: [0, 8.7, 1] } },
    { id: "bobine2", nom: "La bobine du bas", texte: "Elle reçoit ce que l’autre a donné. Quand elle est pleine, il est temps de remonter la montre.", cinema: "C’est la bobine réceptrice : le film que l’on a déjà vu.", matiere: "Acier soleillé, cinq ouvertures, moyeu en laiton", formes: ["bobine2"], z: 20, vue: { yaw: -24, pitch: 46, taille: 18, cible: [-7.5, -4.4, 1] } },
    { id: "ruban", nom: "Le film", texte: "Une lame noire et mince, qui passe d’une bobine à l’autre par deux galets. Elle montre la réserve de marche : en haut, ce qui reste ; en bas, ce qui est passé.", cinema: "Sur une bobine aussi, on voit d’un coup d’œil si la fin approche.", matiere: "Lame d’acier noirci, 0,7 mm de haut", formes: ["ruban", "galets"], z: 11, vue: { yaw: -30, pitch: 44, taille: 26, cible: [-5, 2, 1] } },
    { id: "objectif", nom: "L’objectif", texte: "Un tube cannelé, couché entre les bobines, avec un saphir fumé pour lentille. Il est tourné vers le balancier.", cinema: "Vu de côté, le cadran est un projecteur : deux bobines, un film, un objectif, un faisceau.", matiere: "Laiton poli, saphir fumé", formes: ["objectif"], z: 4, vue: { yaw: -30, pitch: 40, taille: 9, cible: [-7.8, 4.5, 0.8] } },
    { id: "cartouche", nom: "Le carton", texte: "Notre nom, clair sur un fond sombre, entre la bobine et le balancier.", cinema: "Dans un film muet, les dialogues s’écrivent ainsi, en clair sur un carton noir.", matiere: "Laiton bruni, bord poli", formes: ["cartouche"], z: 0, vue: { yaw: -22, pitch: 42, taille: 9, cible: [9.55, 5.05, 0.4] } },
    balancier("Le faisceau s’arrête sur lui. Il va et vient quatre fois par seconde, et règle toute la montre."),
    { id: "platine", nom: "Le faisceau", texte: "Des rayons gravés partent tous de l’objectif. Entre eux, un cône clair traverse le cadran et vient toucher le cadre du balancier.", cinema: "C’est la lumière que l’on voit au-dessus des têtes, quand on se retourne dans la salle.", matiere: "Maillechort brun, guilloché", formes: ["platine"], z: -12, vue: { yaw: -26, pitch: 48, taille: 37 } },
    boite("seance"), couronne("seance"), bracelet("Bronze satiné", "en bronze"), mouvement, rotor("ton bronze"), fond("seance"),
  ],
};
