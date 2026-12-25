import { BOBINES, BOITES, CALANQUE, MER, PONT, PROJECTEUR, RADE, SALLE, TOURNEVIS } from "./photos";
import type { Rubrique } from "./rubriques";

/**
 * Un article du journal. Il paraît tout seul le jour de sa date, à l'heure de Paris : on peut en préparer d'avance.
 * Les faits cités sont vérifiés, et la source est donnée quand il y en a une.
 */
export type Article = {
  slug: string;
  /** jour de parution, année-mois-jour */
  date: string;
  rubrique: Rubrique;
  titre: string;
  resume: string;
  minutes: number;
  image: string;
  alt: string;
  position?: string;
  /** l'image est un dessin au crayon : on la montre entière, sur le papier */
  dessin?: boolean;
  corps: ({ h: string } | { p: string } | { image: string; alt: string; legende: string } | { croix: true })[];
  source?: { nom: string; href: string };
};

const articles: Article[] = [
  {
    slug: "remontage-automatique",
    date: "2026-12-24",
    rubrique: "Horlogerie",
    titre: "Comment une montre se remonte toute seule",
    resume: "Une demi-lune de métal, neuf billes et votre poignet.",
    minutes: 3,
    image: "/images/mouvement.webp",
    alt: "Le mouvement et sa masse oscillante, vus par le fond de la montre",
    corps: [
      { p: "Une montre mécanique ne contient ni pile ni électronique. Toute son énergie vient d’un ruban d’acier enroulé dans une petite boîte ronde, le barillet. En se détendant, ce ruban fait tourner les rouages, et les rouages poussent les aiguilles." },
      { p: "Il faut bien sûr retendre le ruban. Pendant des siècles, on l’a fait à la clé, puis à la couronne, chaque matin. Sur une montre automatique, c’est la masse oscillante qui s’en charge." },
      { h: "Une demi-lune qui tombe toujours" },
      { p: "La masse est une pièce de métal en demi-cercle, lourde sur son bord, montée au centre du mouvement sur un roulement à billes. Quand vous tournez le poignet, elle cherche le bas et se met à tourner. Un train d’engrenages transforme ce tour en tension du ressort." },
      { p: "Quand le ressort est plein, il glisse dans le barillet au lieu de forcer. On ne peut donc pas trop remonter une montre automatique, ni en la portant, ni à la main." },
      { h: "Une idée de poche, puis de poignet" },
      { p: "L’idée date de la fin des années 1770. On l’a longtemps attribuée au seul Abraham-Louis Perrelet. Les historiens citent aussi Hubert Sarton, un horloger de Liège, dont le mécanisme à masse centrale est présenté à l’Académie des sciences de Paris en 1778." },
      { p: "Dans une poche, une montre bouge peu, et l’invention reste une curiosité. Elle trouve sa place au poignet. En 1923, l’Anglais John Harwood dépose le brevet d’une montre-bracelet automatique." },
      { h: "Combien de temps faut-il la porter ?" },
      { p: "Une journée ordinaire suffit. Une montre pleine garde environ 42 heures d’avance : posée le vendredi soir, elle tourne encore le dimanche matin. Si vous la retrouvez arrêtée, donnez une vingtaine de tours de couronne avant de la remettre à l’heure." },
    ],
  },
  {
    slug: "dix-heures-dix",
    date: "2026-12-24",
    rubrique: "Horlogerie",
    titre: "Pourquoi les montres affichent dix heures dix",
    resume: "Les aiguilles sourient, et ce n’est pas un hasard.",
    minutes: 2,
    image: "/images/dix-heures-huit.webp",
    alt: "Un cadran blanc dont les aiguilles marquent dix heures huit",
    corps: [
      { p: "Ouvrez un magazine et regardez les publicités de montres. Il y est presque toujours dix heures dix, ou un peu avant. Les nôtres aussi, sur les photos de ce site : dix heures, huit minutes et trente-six secondes." },
      { h: "Une question de cadrage" },
      { p: "La première raison est pratique. À dix heures dix, les aiguilles s’ouvrent de chaque côté du nom, écrit sous midi, sans le toucher. Elles laissent libres la date à trois heures et le petit compteur à six heures. Elles ne se cachent pas l’une l’autre, et le cadran paraît équilibré." },
      { p: "Il reste à placer la trotteuse. Autour de trente-six secondes, elle descend dans le grand vide du bas." },
      { h: "Un sourire" },
      { p: "La seconde raison tient à notre œil. En 2017, une équipe de psychologues a montré à des volontaires des montres réglées sur dix heures dix, onze heures trente et huit heures vingt. Celles de dix heures dix étaient jugées plus agréables, et donnaient davantage envie d’acheter que celles de onze heures trente. L’explication proposée est simple : la forme rappelle un visage qui sourit." },
      { p: "Huit heures vingt dessine la moue inverse. Vous ne la verrez pas souvent en vitrine." },
      { h: "Et nous, pourquoi huit minutes ?" },
      { p: "Une minute et demie de moins, et l’aiguille s’arrête juste avant l’index du deux au lieu de le recouvrir. On voit la facette de l’une et celle de l’autre. C’est une petite chose, mais nous regardons nos cadrans de très près." },
    ],
    source: { nom: "Karim et al., Frontiers in Psychology, 2017 (en anglais)", href: "https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01410/full" },
  },
  {
    slug: "grains-de-riz",
    date: "2026-12-24",
    rubrique: "Horlogerie",
    titre: "Le bracelet grains de riz",
    resume: "Un bijou des années 1940, souple comme une étoffe.",
    minutes: 2,
    image: "/images/rade-riz-large.webp",
    alt: "La Rade sur son bracelet grains de riz",
    corps: [
      { p: "Il doit son nom à ses maillons : de petites perles d’acier allongées, rangées comme des grains. Entre deux files de maillons plus larges, elles se suivent en quinconce et plient dans presque tous les sens." },
      { h: "Des fabricants de chaînes" },
      { p: "On associe ce dessin à Gay Frères, une maison fondée à Genève en 1835, qui venait des chaînes de montres de poche et de la joaillerie. Quand la montre est passée au poignet, elle a mis ce savoir-faire dans les bracelets. Le grain de riz apparaît au début des années 1940, et de grandes maisons genevoises l’adoptent aussitôt." },
      { h: "Pourquoi il est si souple" },
      { p: "Un bracelet à gros maillons plie à chaque charnière, donc tous les centimètres environ. Ici, chaque grain bouge un peu. Le bracelet épouse le poignet au lieu de le contourner." },
      { p: "Il prend aussi la lumière autrement. Un maillon plat envoie un seul grand reflet. Des dizaines de grains bombés en envoient chacun un petit, et l’ensemble scintille dès que la main bouge." },
      { h: "Comment l’entretenir" },
      { p: "De l’eau tiède, un savon doux, une brosse à dents souple. On rince, on sèche avec un linge, et on laisse la nuit à l’air. Faites-le une fois par mois en été, et après chaque bain de mer." },
    ],
  },
  {
    slug: "le-temps-au-cinema",
    date: "2026-12-24",
    rubrique: "Cinéma",
    titre: "Le temps au cinéma",
    resume: "Trois films où l’horloge tient le premier rôle.",
    minutes: 3,
    image: PROJECTEUR,
    alt: "Un projecteur allumé dans une salle enfumée",
    corps: [
      { p: "Une montre et un film ont un point commun : tous deux découpent le temps en petits morceaux réguliers. Huit battements par seconde pour nos mouvements, vingt-quatre images pour la pellicule. Voici trois films où cela se voit." },
      { h: "Monte là-dessus !, 1923" },
      { p: "Harold Lloyd escalade la façade d’un immeuble et finit suspendu aux aiguilles d’une horloge géante, au-dessus de la rue. Même ceux qui n’ont pas vu le film connaissent cette image. Le cadran bascule, et l’on se surprend à retenir son souffle pour une horloge." },
      { h: "Le train sifflera trois fois, 1952" },
      { p: "Le shérif Kane apprend qu’un homme arrive par le train de midi pour le tuer. L’histoire commence vers dix heures et demie et dure à peu près aussi longtemps que le film. Fred Zinnemann montre les horloges de la ville, encore et encore. Personne ne court, et l’on n’a jamais autant regardé un cadran." },
      { h: "The Clock, 2010" },
      { p: "L’artiste Christian Marclay a monté bout à bout des milliers d’extraits de films où l’on voit ou entend l’heure. L’œuvre dure vingt-quatre heures et elle est réglée sur l’heure réelle : s’il est onze heures douze dans la salle, il est onze heures douze à l’écran. Elle a reçu un Lion d’or à la Biennale de Venise en 2011." },
      { p: "C’est un film, et c’est aussi une horloge qui fonctionne." },
    ],
  },
  {
    slug: "trois-lieux",
    date: "2026-12-24",
    rubrique: "Le Sud",
    titre: "Garoupe, Estérel, Rade",
    resume: "D’où viennent les noms de nos trois montres.",
    minutes: 3,
    image: RADE,
    alt: "La baie de Villefranche-sur-Mer et ses voiliers, en contre-jour",
    corps: [
      { p: "Nos montres portent le nom de trois endroits de la Côte d’Azur. Une journée suffit pour les voir tous les trois, en partant de Saint-Raphaël le matin et en suivant la mer jusqu’à Villefranche." },
      { h: "La Garoupe" },
      { p: "C’est une petite plage du cap d’Antibes. Au début des années 1920, elle est encore déserte et couverte d’algues. Un couple d’Américains, Gerald et Sara Murphy, la fait nettoyer et y passe ses étés. Picasso les y rejoint en 1923." },
      { p: "On vient alors sur la Côte en hiver. Eux y viennent en plein été, avec des parasols et des pique-niques. La montre a pris le blanc du sable et des façades à midi." },
      { image: MER, alt: "Un voilier au mouillage sur une mer calme", legende: "La Méditerranée, un matin sans vent." },
      { h: "L’Estérel" },
      { p: "Entre Saint-Raphaël et Mandelieu, la montagne tombe dans l’eau. Sa roche est volcanique et date d’environ 250 millions d’années. Le jour, elle est rouge. Au coucher du soleil, il ne reste qu’une découpe noire avec un filet de lumière sur les arêtes." },
      { p: "C’est cette heure-là que nous avons gardée : une boîte noire, un cadran noir, et seulement les bords qui brillent." },
      { image: "/images/esterel-macro.webp", alt: "L’Estérel noire dans la pénombre", legende: "L’Estérel, à la tombée du jour." },
      { h: "La Rade" },
      { p: "La rade de Villefranche-sur-Mer est l’une des plus profondes de la Méditerranée : cinquante mètres en son milieu, presque le double à l’entrée. Les collines la protègent du vent. Le matin, l’eau y est si calme qu’elle ressemble à du métal brossé." },
      { p: "Le cadran argenté vient de là. Le petit compteur des secondes, creusé dans le bas, tourne à part, comme un bateau autour de son ancre." },
      { image: "/images/rade-macro.webp", alt: "La Rade argentée, vue de trois quarts", legende: "La Rade et son compteur des secondes." },
    ],
  },
  {
    slug: "garder-une-montre-vingt-ans",
    date: "2026-12-24",
    rubrique: "Conseils",
    titre: "Garder une montre vingt ans",
    resume: "Quelques gestes simples, et une visite chez l’horloger de temps en temps.",
    minutes: 3,
    image: TOURNEVIS,
    alt: "Un mouvement sorti de sa boîte, entre un tournevis et des brucelles",
    corps: [
      { p: "Un mouvement mécanique bien entretenu se répare. Chaque pièce peut être nettoyée, ajustée ou remplacée. Ce qui use une montre, c’est surtout l’oubli." },
      { h: "L’eau" },
      { p: "Vérifiez que la couronne est bien repoussée avant de vous laver les mains : c’est par là que l’humidité entre. Évitez la douche chaude et le sauna, car la vapeur passe où l’eau ne passe pas. Les joints vieillissent, et un horloger peut contrôler l’étanchéité. Demandez-le une fois par an si vous vous baignez avec." },
      { h: "Les aimants" },
      { p: "Si votre montre se met à avancer de plusieurs minutes par jour, elle est sans doute aimantée. Les coupables habituels sont les fermoirs de sac, les enceintes et les étuis de téléphone. Ce n’est pas grave : un horloger la désaimante en quelques secondes." },
      { h: "Les chocs" },
      { p: "Le balancier tourne sur deux pivots plus fins qu’un cheveu. Un système antichoc les protège des petits coups, pas d’une chute sur le carrelage. Retirez la montre pour le tennis, le marteau et le vélo sur les pavés." },
      { h: "La révision" },
      { p: "Les huiles sèchent, même dans un tiroir. Comptez une révision tous les cinq ans environ. L’horloger démonte le mouvement, nettoie les pièces, remplace celles qui sont usées, huile, règle, puis surveille la montre plusieurs jours. Vous la récupérez avec une marche neuve, et ses rayures si vous y tenez." },
    ],
  },
  {
    slug: "croix-de-malte",
    date: "2026-12-25",
    rubrique: "Cinéma",
    titre: "La croix de Malte, de la montre au projecteur",
    resume: "La même petite pièce retenait un ressort et faisait avancer les films.",
    minutes: 3,
    image: "/images/dessin/malte.webp",
    alt: "Une croix de Malte et son doigt d’entraînement, dessinés au crayon",
    dessin: true,
    corps: [
      { p: "Dans une cabine de projection, la pellicule ne coule pas. Elle avance par à-coups, vingt-quatre fois par seconde. Chaque image doit s’arrêter devant la lampe, rester immobile un court instant, puis laisser sa place pendant qu’un volet cache la lumière. Sans cet arrêt, on ne verrait qu’un flou." },
      { p: "La pièce qui fait ce travail tient dans la paume. Elle a quatre branches et ressemble à une croix de Malte, d’où son nom." },
      { h: "Un quart de tour, un arrêt" },
      { p: "Un doigt tourne à côté d’elle, toujours à la même vitesse. À chaque tour, il entre dans une fente, pousse la croix d’un quart, et ressort. Le reste du temps, un disque épouse le creux de la croix et l’empêche de bouger. Le mouvement continu du moteur devient une suite d’arrêts très nets." },
      { croix: true },
      { p: "Poussez le réglage jusqu’au bout. Quelque part entre dix et vingt images par seconde, on cesse de voir des photos et l’on voit une trotteuse qui tourne." },
      { h: "Les horlogers la connaissaient déjà" },
      { p: "Le même dessin existait dans les montres, pour une autre raison. Un ressort que l’on remonte trop tire trop fort, et la montre avance. On plaçait donc une petite croix sur le barillet, la boîte ronde qui contient le ressort. Elle comptait les tours. L’une de ses branches n’était pas creusée comme les autres : quand le doigt arrivait dessus, il butait, et l’on ne pouvait plus remonter." },
      { p: "Les anglophones parlent d’ailleurs de Geneva drive, l’entraînement de Genève." },
      { h: "Et dans nos montres ?" },
      { p: "Elle n’y est plus. Dans un mouvement automatique, le ressort glisse dans son barillet quand il est plein, et il n’y a rien à bloquer. Nous l’avons gardée ici parce qu’elle dit mieux que nous pourquoi nous aimons ces deux métiers à la fois." },
    ],
    source: { nom: "Geneva drive, Wikipédia (en anglais)", href: "https://en.wikipedia.org/wiki/Geneva_drive" },
  },
  {
    slug: "un-train-a-la-ciotat",
    date: "2026-12-28",
    rubrique: "Le Sud",
    titre: "Un train entre en gare de La Ciotat",
    resume: "Cinquante secondes de film, à une demi-heure de Marseille.",
    minutes: 3,
    image: CALANQUE,
    alt: "Une calanque entre Marseille et La Ciotat, un voilier au mouillage",
    corps: [
      { p: "Le 28 décembre 1895, à Paris, quelques dizaines de personnes payent pour voir des images bouger dans le sous-sol d’un café. On fait souvent partir l’histoire du cinéma de ce soir-là. Une autre scène, tournée en Provence, est pourtant restée plus célèbre." },
      { h: "La diagonale du quai" },
      { p: "Louis Lumière pose sa caméra sur le quai de la gare de La Ciotat, où sa famille a une grande maison près de la mer. Un point noir apparaît au fond, grossit, devient une locomotive et sort du cadre par la gauche. Les voyageurs descendent. C’est tout, et cela dure moins d’une minute." },
      { p: "On raconte que les spectateurs ont eu peur et se sont levés. Les historiens n’en ont pas trouvé de preuve solide. Ce qui est sûr, c’est que personne n’avait encore filmé une profondeur pareille : le même plan va du très loin au très près, sans une coupe." },
      { h: "Une salle qui tourne encore" },
      { p: "À quelques rues de là, l’Eden-Théâtre ouvre en 1889. Le 21 mars 1899, on y projette des films devant plus de 250 personnes. La salle ferme en 1995, reste des années à l’abandon, puis rouvre en 2013, refaite à l’identique. En 2021, le Guinness la reconnaît comme le plus ancien cinéma du monde toujours en activité." },
      { h: "Ce que l’on en garde" },
      { p: "Une grande ligne oblique, un sujet qui vient vers vous, aucune décoration. Regardez une corne de montre de trois quarts : elle fait exactement cela." },
    ],
    source: { nom: "Zoom sur l’Eden-Théâtre, CNC", href: "https://www.cnc.fr/cinema/actualites/zoom-sur-le-cinema-edentheatre-le--plus-ancien-cinema-du-monde_962045" },
  },
  {
    slug: "vingt-quatre-images-huit-battements",
    date: "2027-01-04",
    rubrique: "Cinéma",
    titre: "Vingt-quatre images, huit battements",
    resume: "Le film et la montre partagent la même seconde, chacun à sa manière.",
    minutes: 2,
    image: BOBINES,
    alt: "Deux bobines de film dans la pénombre",
    corps: [
      { p: "Approchez une montre mécanique de votre oreille. Un mouvement comme le nôtre bat huit fois par seconde. Au cinéma, dans le même temps, vingt-quatre images sont passées devant la lampe. Cela fait trois images par battement." },
      { h: "Avant le son, chacun sa vitesse" },
      { p: "Au temps du muet, on filmait à la manivelle. L’opérateur tournait autour de seize images par seconde, un peu plus s’il se passait quelque chose, un peu moins si la pellicule coûtait trop cher. Le projectionniste faisait pareil de son côté." },
      { p: "Le son a mis tout le monde d’accord. Une voix qui change de vitesse change de hauteur, et l’oreille ne le pardonne pas. À la fin des années 1920, les deux procédés qui dominent le marché américain tournent à vingt-quatre images. C’était à peu près le minimum pour que le son reste propre sans gaspiller de film. On n’a presque plus bougé depuis." },
      { h: "Pourquoi huit" },
      { p: "Pour les montres, le raisonnement est le même. Plus le balancier bat vite, moins un choc le dérange, mais plus il use et plus il vide le ressort. À 28 800 alternances par heure, soit huit par seconde, on obtient une montre précise et une réserve confortable." },
      { p: "C’est aussi ce qui donne à la trotteuse sa démarche. Elle ne saute pas d’une seconde à l’autre. Elle fait huit petits pas, trop serrés pour qu’on les compte, et l’on croit qu’elle glisse. Le cinéma ne fait pas autre chose." },
    ],
    source: { nom: "Dreams Per Second, MUBI Notebook (en anglais)", href: "https://mubi.com/en/notebook/posts/dreams-per-second-a-history-of-the-frame-rate" },
  },
  {
    slug: "le-jacquemart-d-avignon",
    date: "2027-01-11",
    rubrique: "Le Sud",
    titre: "Le Jacquemart d’Avignon",
    resume: "Un couple de bois sonnait les heures au-dessus de la place.",
    minutes: 2,
    image: PONT,
    alt: "Avignon vue du Rhône : le pont Saint-Bénézet, le rocher des Doms et le palais des Papes",
    corps: [
      { p: "La place de l’Horloge porte bien son nom. Derrière la façade de l’hôtel de ville, une tour gothique dépasse des toits. On la remarque à peine en buvant un café. Elle est pourtant là depuis le quatorzième siècle, et l’on y sonne les heures depuis plus de cinq cents ans." },
      { h: "Une maison commune, puis une horloge" },
      { p: "En 1447, les consuls d’Avignon achètent une ancienne demeure de cardinal pour y installer la maison commune. Sa tour devient un beffroi. En 1471, on y pose une horloge et des jacquemarts, ces personnages qui frappent une cloche avec un marteau." },
      { p: "Ceux d’Avignon étaient en bois de figuier : un guerrier et sa femme. Ils ont été remplacés en 1838 et les anciens sont partis au musée." },
      { h: "Ce qui reste" },
      { p: "Au milieu du dix-neuvième siècle, la ville démolit la vieille maison commune pour bâtir l’hôtel de ville actuel. On hésite à garder la tour. Le naturaliste Esprit Requien et Prosper Mérimée, qui défend alors les monuments de France, prennent son parti, et elle est sauvée. Elle est classée monument historique en 1862." },
      { p: "Avant les montres, l’heure était un bruit que toute une ville partageait. Nous portons la nôtre sous une manche, et personne d’autre ne l’entend." },
    ],
    source: { nom: "Hôtel de ville d’Avignon, Structurae", href: "https://structurae.net/fr/ouvrages/hotel-de-ville-d-avignon" },
  },
  {
    slug: "arrete-toi-tu-es-si-beau",
    date: "2027-01-18",
    rubrique: "Cinéma",
    titre: "« Arrête-toi, tu es si beau »",
    resume: "Faust parie sur un instant. Murnau y met un sablier.",
    minutes: 3,
    image: SALLE,
    alt: "Une salle de cinéma vide, les marches éclairées",
    corps: [
      { p: "Dans la pièce de Goethe, publiée en 1808, Faust ne vend pas son âme contre de l’or. Il fait un pari. Méphisto peut lui montrer tout ce qu’il veut. Si un jour Faust dit à l’instant qui passe de s’arrêter parce qu’il est trop beau, il a perdu." },
      { p: "Il est sûr de lui. Aucun moment ne lui a jamais donné envie de rester." },
      { h: "Vingt-quatre heures d’essai" },
      { p: "Murnau tourne son Faust en 1926, à Berlin. Il change le marché : le vieux savant obtient d’abord un pacte à l’essai, pour une journée, et c’est un sablier qui la mesure. Quand le dernier grain tombe, le diable reprend ce qu’il a donné, au pire moment." },
      { p: "Le film est muet, en noir et blanc, et tout y passe par la lumière. Une grande ombre s’étend sur une ville. Un visage sort de la nuit parce qu’on a déplacé une lampe. Presque cent ans plus tard, on y apprend encore à éclairer." },
      { h: "Garder un instant" },
      { p: "Une caméra fait ce que Faust réclamait : elle garde un moment et le rend autant de fois qu’on veut. Une montre fait le contraire. Elle ne retient rien, elle dit seulement que cet instant-là est en train de passer." },
      { p: "Nous portons un nom qui lui ressemble. Nous aimons bien les deux façons de faire." },
    ],
    source: { nom: "Faust (1926), Wikipédia (en anglais)", href: "https://en.wikipedia.org/wiki/Faust_(1926_film)" },
  },
  {
    slug: "la-victorine",
    date: "2027-01-25",
    rubrique: "Le Sud",
    titre: "La Victorine, un studio sous les palmiers",
    resume: "Le Paris des Enfants du paradis se trouvait à Nice.",
    minutes: 2,
    image: BOITES,
    alt: "Des rouleaux de pellicule dans leur boîte en métal",
    corps: [
      { p: "Les premiers cinéastes ne descendaient pas sur la Côte pour la plage. Ils y venaient pour le ciel. Avant les gros projecteurs, il fallait du soleil pour impressionner la pellicule, et Nice en avait même en janvier." },
      { h: "1919" },
      { p: "Louis Nalpas et Serge Sandberg y ouvrent les studios de la Victorine en 1919. Les débuts sont pénibles. Il faut défricher, aplanir, amener l’eau et l’électricité. Quelques années plus tard, un réalisateur venu d’Hollywood, Rex Ingram, s’y installe et en fait l’un des lieux les plus convoités d’Europe." },
      { h: "Paris, sur une colline de Nice" },
      { p: "Pendant la guerre, Marcel Carné y tourne Les Visiteurs du soir, puis Les Enfants du paradis. Le boulevard parisien plein de monde que l’on voit au début du film a été construit là, à deux pas de la mer." },
      { h: "La nuit en plein jour" },
      { p: "Au début des années 1970, François Truffaut y tourne un film sur le tournage d’un film. Son titre, La Nuit américaine, désigne une vieille astuce : filmer en plein soleil avec un filtre, pour faire croire à la nuit. Le noir n’y est jamais tout à fait noir, et les bords des choses brillent un peu trop. C’est très exactement le cadran de l’Estérel." },
    ],
    source: { nom: "Studios de la Victorine, Encyclopædia Universalis", href: "https://www.universalis.fr/encyclopedie/studios-de-la-victorine/" },
  },
];

/** La date du jour à Paris, écrite année-mois-jour. */
const aujourdhui = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/** Les articles déjà parus, du plus récent au plus ancien. */
export const journal = () => {
  const jour = aujourdhui();
  return articles.filter((a) => a.date <= jour).sort((a, b) => b.date.localeCompare(a.date));
};

export const article = (slug: string) => journal().find((a) => a.slug === slug);
