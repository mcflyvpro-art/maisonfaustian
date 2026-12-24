import { ETABLI, MER, PROJECTEUR, ROUAGE } from "./photos";

/** Un article du carnet. Les faits cités sont vérifiés ; la source est donnée quand il y en a une. */
export type Article = {
  slug: string;
  titre: string;
  resume: string;
  minutes: number;
  image: string;
  alt: string;
  position?: string;
  corps: ({ h: string } | { p: string } | { image: string; alt: string; legende: string })[];
  source?: { nom: string; href: string };
};

export const carnet: Article[] = [
  {
    slug: "remontage-automatique",
    titre: "Comment une montre se remonte toute seule",
    resume: "Une demi-lune de métal, neuf billes et votre poignet.",
    minutes: 3,
    image: "/images/balancier.webp",
    alt: "Le balancier et sa platine perlée",
    corps: [
      { p: "Une montre mécanique ne contient ni pile ni électronique. Toute son énergie vient d’un ruban d’acier enroulé dans une petite boîte ronde, le barillet. En se détendant, ce ruban fait tourner les rouages, et les rouages poussent les aiguilles." },
      { p: "Il faut bien sûr retendre le ruban. Pendant des siècles, on l’a fait à la clé, puis à la couronne, chaque matin. Sur une montre automatique, c’est la masse oscillante qui s’en charge." },
      { h: "Une demi-lune qui tombe toujours" },
      { p: "La masse est une pièce de métal en demi-cercle, lourde sur son bord, montée au centre du mouvement sur un roulement à billes. Quand vous tournez le poignet, elle cherche le bas et se met à tourner. Un train d’engrenages transforme ce tour en tension du ressort." },
      { p: "Quand le ressort est plein, il glisse dans le barillet au lieu de forcer. On ne peut donc pas trop remonter une montre automatique, ni en la portant, ni à la main." },
      { image: "/images/mouvement.webp", alt: "Le mouvement et sa masse oscillante", legende: "La masse et son roulement, vus par le fond." },
      { h: "Une idée de poche, puis de poignet" },
      { p: "L’idée date de la fin des années 1770. On l’a longtemps attribuée au seul Abraham-Louis Perrelet. Les historiens citent aussi Hubert Sarton, un horloger de Liège, dont le mécanisme à masse centrale est présenté à l’Académie des sciences de Paris en 1778." },
      { p: "Dans une poche, une montre bouge peu, et l’invention reste une curiosité. Elle trouve sa place au poignet. En 1923, l’Anglais John Harwood dépose le brevet d’une montre-bracelet automatique." },
      { h: "Combien de temps faut-il la porter ?" },
      { p: "Une journée ordinaire suffit. Une montre pleine garde environ 42 heures d’avance : posée le vendredi soir, elle tourne encore le dimanche matin. Si vous la retrouvez arrêtée, donnez une vingtaine de tours de couronne avant de la remettre à l’heure." },
    ],
  },
  {
    slug: "dix-heures-dix",
    titre: "Pourquoi les montres affichent dix heures dix",
    resume: "Les aiguilles sourient, et ce n’est pas un hasard.",
    minutes: 2,
    image: "/images/aiguilles.webp",
    alt: "Les aiguilles dauphine d’une montre, réglées sur dix heures huit",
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
    titre: "Le bracelet grains de riz",
    resume: "Un bijou des années 1940, souple comme une étoffe.",
    minutes: 2,
    image: "/images/fin-satin.webp",
    alt: "Les grains polis et les maillons satinés du bracelet, de très près",
    corps: [
      { p: "Il doit son nom à ses maillons : de petites perles d’acier allongées, rangées comme des grains. Entre deux files de maillons plus larges, elles se suivent en quinconce et plient dans presque tous les sens." },
      { h: "Des fabricants de chaînes" },
      { p: "On associe ce dessin à Gay Frères, une maison fondée à Genève en 1835, qui venait des chaînes de montres de poche et de la joaillerie. Quand la montre est passée au poignet, elle a mis ce savoir-faire dans les bracelets. Le grain de riz apparaît au début des années 1940, et de grandes maisons genevoises l’adoptent aussitôt." },
      { image: "/images/rade-riz-large.webp", alt: "La Rade sur son bracelet grains de riz", legende: "Neuf rangs de grains polis entre deux maillons satinés." },
      { h: "Pourquoi il est si souple" },
      { p: "Un bracelet à gros maillons plie à chaque charnière, donc tous les centimètres environ. Ici, chaque grain bouge un peu. Le bracelet épouse le poignet au lieu de le contourner." },
      { p: "Il prend aussi la lumière autrement. Un maillon plat envoie un seul grand reflet. Des dizaines de grains bombés en envoient chacun un petit, et l’ensemble scintille dès que la main bouge." },
      { h: "Comment l’entretenir" },
      { p: "De l’eau tiède, un savon doux, une brosse à dents souple. On rince, on sèche avec un linge, et on laisse la nuit à l’air. Faites-le une fois par mois en été, et après chaque bain de mer." },
    ],
  },
  {
    slug: "le-temps-au-cinema",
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
    titre: "Garoupe, Estérel, Rade",
    resume: "D’où viennent les noms de nos trois montres.",
    minutes: 3,
    image: MER,
    alt: "Un voilier au mouillage sur une mer calme",
    position: "70% 100%",
    corps: [
      { p: "Nos montres portent le nom de trois endroits de la Côte d’Azur. Une journée suffit pour les voir tous les trois, en partant de Saint-Raphaël le matin et en suivant la mer jusqu’à Villefranche." },
      { h: "La Garoupe" },
      { p: "C’est une petite plage du cap d’Antibes. Au début des années 1920, elle est encore déserte et couverte d’algues. Un couple d’Américains, Gerald et Sara Murphy, la fait nettoyer et y passe ses étés. Picasso les y rejoint en 1923." },
      { p: "On vient alors sur la Côte en hiver. Eux y viennent en plein été, avec des parasols et des pique-niques. La montre a pris le blanc du sable et des façades à midi." },
      { image: "/images/persiennes.webp", alt: "La Garoupe sous la lumière des persiennes", legende: "La Garoupe, à l’heure des volets mi-clos." },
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
    titre: "Garder une montre vingt ans",
    resume: "Quelques gestes simples, et une visite chez l’horloger de temps en temps.",
    minutes: 3,
    image: ETABLI,
    alt: "Les mains d’un artisan au travail sous la lampe",
    corps: [
      { p: "Un mouvement mécanique bien entretenu se répare. Chaque pièce peut être nettoyée, ajustée ou remplacée. Ce qui use une montre, c’est surtout l’oubli." },
      { h: "L’eau" },
      { p: "Vérifiez que la couronne est bien repoussée avant de vous laver les mains : c’est par là que l’humidité entre. Évitez la douche chaude et le sauna, car la vapeur passe où l’eau ne passe pas. Les joints vieillissent, et un horloger peut contrôler l’étanchéité. Demandez-le une fois par an si vous vous baignez avec." },
      { h: "Les aimants" },
      { p: "Si votre montre se met à avancer de plusieurs minutes par jour, elle est sans doute aimantée. Les coupables habituels sont les fermoirs de sac, les enceintes et les étuis de téléphone. Ce n’est pas grave : un horloger la désaimante en quelques secondes." },
      { h: "Les chocs" },
      { p: "Le balancier tourne sur deux pivots plus fins qu’un cheveu. Un système antichoc les protège des petits coups, pas d’une chute sur le carrelage. Retirez la montre pour le tennis, le marteau et le vélo sur les pavés." },
      { image: ROUAGE, alt: "Un mouvement ouvert pendant sa révision", legende: "Pendant une révision, le mouvement est entièrement démonté." },
      { h: "La révision" },
      { p: "Les huiles sèchent, même dans un tiroir. Comptez une révision tous les cinq ans environ. L’horloger démonte le mouvement, nettoie les pièces, remplace celles qui sont usées, huile, règle, puis surveille la montre plusieurs jours. Vous la récupérez avec une marche neuve, et ses rayures si vous y tenez." },
    ],
  },
];

export const article = (slug: string) => carnet.find((a) => a.slug === slug);
