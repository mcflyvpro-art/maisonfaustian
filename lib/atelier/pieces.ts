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

const verre: Piece = { id: "verre", nom: "Le verre", texte: "Du saphir bombé, traité contre les reflets. Après le diamant, c’est l’une des matières les plus difficiles à rayer.", cinema: "Au cinéma, c’est la lentille : on doit oublier qu’elle est là.", matiere: "Saphir, antireflet", formes: ["verre"], z: 70, vue: { yaw: -24, pitch: 52, taille: 46 } };
const lunette: Piece = { id: "lunette", nom: "La lunette", texte: "Elle tient le verre. Ses vingt-quatre crans sont fraisés un par un, comme ceux d’une bague de mise au point.", cinema: "Vingt-quatre crans, pour les vingt-quatre images d’une seconde de film.", matiere: "Acier 316L, satiné et poli", formes: ["lunette"], z: 58, vue: { yaw: -26, pitch: 50, taille: 48 } };
const rehaut: Piece = { id: "rehaut", nom: "Les gradins", texte: "Six marches noires descendent du verre jusqu’au mécanisme. Elles arrêtent la lumière qui viendrait de côté.", cinema: "L’intérieur d’un objectif est strié de la même façon, pour garder une image nette.", matiere: "Laiton noirci, mat", formes: ["rehaut"], z: 46, vue: { yaw: -20, pitch: 40, taille: 42 } };
const boite = (noir = false): Piece => ({ id: "boite", nom: "La boîte", texte: "Un simple tambour, sans cornes. Le bracelet entre directement dedans par deux fentes, et ressort de l’autre côté.", cinema: "C’est ainsi que la pellicule traverse un projecteur.", matiere: noir ? "Acier 316L noirci sous vide" : "Acier 316L, flanc satiné, arêtes polies", formes: ["boite"], z: -22, vue: { yaw: -32, pitch: 58, taille: 50 } });
const couronne: Piece = { id: "couronne", nom: "La couronne", texte: "Vingt-quatre cannelures, assez profondes pour les doigts. On la tire pour régler l’heure, on la tourne pour remonter la montre.", cinema: "Les premières caméras se tournaient à la main, avec une manivelle.", matiere: "Acier 316L, signe de la maison en relief", formes: ["couronne"], z: -22, vue: { yaw: 58, pitch: 18, taille: 11, cible: [21.5, 0, -0.7] } };
const mouvement: Piece = { id: "mouvement", nom: "Le mouvement", texte: "C’est le moteur : un ressort, des roues, et un balancier qui bat huit fois par seconde. Aucune pile.", matiere: "Automatique, ponts décorés de côtes de Genève", formes: ["mouvement"], z: -38, vue: { yaw: 180 - 26, pitch: 40, taille: 38 } };
const rotor: Piece = { id: "rotor", nom: "La masse", texte: "Elle a la forme d’une bobine. Trois de ses six ouvertures sont pleines, en tungstène : plus lourd d’un côté, le disque tourne quand vous bougez le bras, et remonte le ressort.", cinema: "Une bobine de cabine, à l’échelle du poignet.", matiere: "Acier brossé en rayons, tungstène", formes: ["rotor", "rotor_axe"], z: -52, vue: { yaw: 180 - 22, pitch: 36, taille: 33 } };
const fond: Piece = { id: "fond", nom: "Le fond", texte: "Six vis et un second verre saphir, pour voir le mouvement travailler. La phrase gravée en bas peut devenir la vôtre.", matiere: "Acier 316L, verre saphir", formes: ["fond", "verre_fond", "gravure"], z: -68, vue: { yaw: 180 - 20, pitch: 34, taille: 42 } };
const bracelet: Piece = { id: "bracelet", nom: "Le bracelet", texte: "Le dessin exact du film 35 mm, ramené à 20 mm. Chaque maillon est une image : un cadre poli, deux perforations de chaque côté, percées de part en part.", cinema: "Deux perforations par image, c’est le Techniscope, le format des westerns de Sergio Leone.", matiere: "Acier 316L satiné, cadres polis, fermoir papillon", cuir: { texte: "Un cuir percé aux dimensions du film 35 mm, ramené à 20 mm. Les images y sont marquées en creux, avec deux perforations de chaque côté.", matiere: "Cuir perforé, boucle en acier 316L" }, formes: ["bracelet"], z: -22, vue: { yaw: -30, pitch: 58, taille: 30, cible: [0, -36, -24] } };

export const PIECES: Record<Slug, Piece[]> = {
  instant: [
    verre, lunette, rehaut,
    { id: "aiguilles", nom: "Les aiguilles", texte: "L’aiguille des minutes ne glisse pas. Elle attend, puis elle avance d’un cran quand la croix tourne.", cinema: "Une image par minute, au lieu de vingt-quatre par seconde.", matiere: "Acier noirci, deux facettes", formes: ["heure", "minute"], z: 36, vue: { yaw: -18, pitch: 44, taille: 15, cible: [0, 8, 3] } },
    { id: "ecran", nom: "L’écran", texte: "Un petit cadran blanc, posé au-dessus de tout le reste. On y lit l’heure et rien d’autre.", cinema: "La salle est en haut, la cabine est en bas. D’habitude, le public ne voit que l’écran.", matiere: "Laiton opalin, cercle poli", formes: ["ecran"], z: 28, vue: { yaw: -18, pitch: 42, taille: 19, cible: [0, 8, 2.4] } },
    { id: "doigt", nom: "Le doigt", texte: "C’est la trotteuse. Il fait un tour par minute et porte à son bout une goupille en rubis. Quand elle entre dans la croix, elle la pousse d’un quart de tour.", cinema: "Dans un projecteur, le même doigt fait vingt-quatre tours par seconde.", matiere: "Acier poli noir, goupille en rubis", formes: ["doigt", "doigt_axe"], z: 18, vue: { yaw: -26, pitch: 46, taille: 24, cible: [-3.6, -3.6, 0.8] }, avec: ["croix"], vitesse: 14 },
    { id: "croix", nom: "La croix de Malte", texte: "Elle reste immobile quarante-cinq secondes, puis tourne pendant quinze. C’est elle qui fait avancer les minutes, et c’est pour elle que la montre existe.", cinema: "Au cinéma, elle arrête chaque image devant la lampe. Sans cet arrêt, on ne verrait qu’un flou.", matiere: "Acier satiné, arêtes polies à la main", formes: ["croix", "renvoi", "croix_axe"], z: 9, vue: { yaw: -24, pitch: 44, taille: 24, cible: [-2.4, -4.8, 0.5] }, avec: ["doigt"], vitesse: 14 },
    { id: "balancier", nom: "Le balancier", texte: "Il va et vient quatre fois par seconde, retenu par un ressort plus fin qu’un cheveu. C’est lui qui donne la mesure à toute la montre.", matiere: "Serge à douze masselottes, spiral, pont anglé", formes: ["balancier", "coq"], z: 0, vue: { yaw: -26, pitch: 48, taille: 17, cible: [8, 0.6, 0.9] } },
    { id: "platine", nom: "La platine", texte: "Le socle de tout le mécanisme. Quatre cercles y sont creusés, un par fonction. Les traits blancs, à gauche, comptent les secondes.", cinema: "Quatre ouvertures rondes, comme sur une bobine de film.", matiere: "Maillechort ruthénié, fond perlé", formes: ["platine"], z: -10, vue: { yaw: -26, pitch: 48, taille: 37 } },
    boite(), couronne, bracelet, mouvement, rotor, fond,
  ],
  noir: [
    verre, lunette, rehaut,
    { id: "aiguilles", nom: "Les aiguilles", texte: "Longues, polies, avec un trait blanc au milieu. On les lit sur le noir comme sur le clair.", matiere: "Acier poli, matière luminescente", formes: ["heure", "minute"], z: 36, vue: { yaw: -18, pitch: 44, taille: 28 } },
    { id: "tour", nom: "Le tour d’heures", texte: "Les heures sont sur un anneau à part, au bord. Le centre reste libre pour le mécanisme.", matiere: "Laiton noirci, index opalins", formes: ["tour"], z: 28, vue: { yaw: -20, pitch: 44, taille: 36 } },
    { id: "obturateur", nom: "L’obturateur", texte: "Un demi-disque noir fait le tour du cadran en une minute. Son bord blanc montre les secondes. Il cache la moitié du mécanisme, jamais la même.", cinema: "Dans un projecteur, un disque coupe la lumière pendant que le film avance. La salle est dans le noir une bonne partie de la séance, et personne ne le remarque.", matiere: "Laque noire sur aluminium, 0,25 mm", formes: ["obturateur"], z: 18, vue: { yaw: -24, pitch: 44, taille: 30 }, vitesse: 12 },
    { id: "rouage", nom: "Le rouage", texte: "Six roues, du barillet à l’échappement. Chacune tourne plus vite que la précédente.", matiere: "Acier satiné, pignons polis", formes: ["roue0", "roue1", "roue2", "roue3", "roue4", "roue5"], z: 8, vue: { yaw: -24, pitch: 46, taille: 32 } },
    { id: "balancier", nom: "Le balancier", texte: "Il va et vient quatre fois par seconde. Une demi-minute sur deux, l’obturateur passe devant lui.", matiere: "Serge à douze masselottes, spiral, pont anglé", formes: ["balancier", "coq"], z: 0, vue: { yaw: -26, pitch: 48, taille: 16, cible: [-2, -9, 0.6] } },
    { id: "platine", nom: "Le pont en faisceau", texte: "Six rayons partent du centre et s’élargissent vers le bord. Ils tiennent les roues en place.", cinema: "C’est la forme de la lumière quand elle sort de la cabine.", matiere: "Maillechort brossé en rayons, arêtes polies", formes: ["platine"], z: -10, vue: { yaw: -26, pitch: 48, taille: 37 } },
    boite(true), couronne, bracelet, mouvement, rotor, fond,
  ],
  seance: [
    verre, lunette, rehaut,
    { id: "aiguilles", nom: "Les aiguilles", texte: "Noires et fines, pour laisser voir les bobines. La trotteuse porte un petit cercle à son contrepoids.", matiere: "Acier noirci, trotteuse polie", formes: ["heure", "minute", "seconde"], z: 36, vue: { yaw: -18, pitch: 44, taille: 30 } },
    { id: "tour", nom: "Le tour d’heures", texte: "Un anneau blanc, des index noirs. Il encadre les deux bobines comme un passe-partout.", matiere: "Laiton opalin, index noirs", formes: ["tour"], z: 28, vue: { yaw: -20, pitch: 44, taille: 36 } },
    { id: "bobine1", nom: "La bobine du haut", texte: "Elle porte le ressort plein. En se déroulant, il donne sa force à la montre.", cinema: "C’est la bobine débitrice : le film qui reste à voir.", matiere: "Acier satiné, cinq ouvertures", formes: ["bobine1", "bobine1_axe"], z: 18, vue: { yaw: -24, pitch: 46, taille: 17, cible: [0, 7.35, 1] } },
    { id: "bobine2", nom: "La bobine du bas", texte: "Elle reçoit ce que l’autre a donné. Quand elle est pleine, il est temps de remonter la montre.", cinema: "C’est la bobine réceptrice : le film que l’on a déjà vu.", matiere: "Acier satiné, cinq ouvertures", formes: ["bobine2", "bobine2_axe"], z: 18, vue: { yaw: -24, pitch: 46, taille: 17, cible: [0, -7.35, 1] } },
    { id: "ruban", nom: "Le ruban", texte: "Le ressort lui-même : une longue lame d’acier qui passe d’une bobine à l’autre. Sa force reste presque égale du début à la fin.", cinema: "Un ressort est un ruban enroulé. Un film aussi.", matiere: "Lame d’acier noirci, 1,1 mm de haut", formes: ["ruban", "fenetre"], z: 8, vue: { yaw: -30, pitch: 44, taille: 26, cible: [3, 0, 1] } },
    { id: "balancier", nom: "Le balancier", texte: "Entre les deux bobines, à gauche. Il va et vient quatre fois par seconde et règle la vitesse du ruban.", matiere: "Serge à douze masselottes, spiral, pont anglé", formes: ["balancier", "coq"], z: 0, vue: { yaw: -26, pitch: 48, taille: 14, cible: [-10, 1.4, 0.6] } },
    { id: "platine", nom: "La platine", texte: "Brossée de haut en bas, dans le sens où passe le ruban. Ses ouvertures dessinent un sablier.", matiere: "Maillechort satiné, arêtes polies", formes: ["platine"], z: -10, vue: { yaw: -26, pitch: 48, taille: 37 } },
    boite(), couronne, bracelet, mouvement, rotor, fond,
  ],
};
