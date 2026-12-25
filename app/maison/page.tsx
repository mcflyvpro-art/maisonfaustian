import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Edito } from "@/components/Blocs";
import Dessin from "@/components/Dessin";
import Iris from "@/components/Iris";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";
import SigneTrace from "@/components/SigneTrace";
import Vue from "@/components/Vue";
import { LOUPE, OBJECTIF, RUELLE, VILLAGE } from "@/lib/photos";

export const metadata: Metadata = { title: "La maison", description: "Charles et Samuel ont grandi dans le Luberon et se sont rencontrés à l’internat, à Avignon. Ils y ont regardé des films, parlé de montres, puis voulu faire les leurs." };

const valeurs: [string, string][] = [
  ["L’élégance", "À la française, donc sans élever la voix. Même quand la montre montre tout, on doit pouvoir lire l’heure d’un coup d’œil."],
  ["Le cinéma", "Chaque montre part d’une vraie pièce de projecteur et d’une idée de film. Si le lien ne tient pas en une phrase, nous ne la faisons pas."],
  ["La niche", "Nous ne cherchons pas à plaire à tout le monde. Nous écrivons pour ceux qui restent jusqu’à la fin du générique."],
  ["Le juste prix", "La meilleure qualité possible, au meilleur prix possible, avec de bons mouvements."],
  ["La franchise", "Nous disons ce qui est fait, et où. Nous disons aussi ce qui ne l’est pas encore."],
];

const refus: [string, string][] = [
  ["Coller notre nom sur une montre toute faite", "On en trouve par milliers sur les catalogues d’usine. Il suffirait de choisir et de facturer trois fois le prix."],
  ["Copier", "Nous aimons les Rolex, la Royal Oak, les montres de Venezianico. Raison de plus pour ne pas les refaire."],
  ["Changer d’idée pour vendre plus", "Une montre peut attendre, ou ne pas sortir. Elle ne sortira pas à moitié."],
];

export default function Maison() {
  return (
    <>
      <Pan ton="sombre" forme="colle" className="plein plein-milieu">
        <Photo src={RUELLE} alt="Les murs du palais des Papes, à Avignon, vus en levant la tête" position="50% 60%" positionMobile="52% 50%" preload />
        <div className="plein-texte"><h1>La maison</h1></div>
      </Pan>

      <Pan forme="vague" className="recit">
        <p>
          Nous sommes Charles et&nbsp;Samuel. Nous avons grandi dans le Luberon, chacun de son côté, et nous nous sommes rencontrés à
          l’internat, à Avignon.
        </p>
      </Pan>

      <Pan className="aere pan-fauteuils">
        <Dessin nom="fauteuils" alt="Deux fauteuils de cinéma vus de dos, au nom de Samuel et de Charles, dessinés au crayon" l={1700} h={1190} sizes="(max-width: 760px) 100vw, 1000px" legende="Les fauteuils sont encore vides. Nos portraits arrivent." />
        <div className="deux-colonnes">
          <p>
            Notre enfance tient sur une petite carte&nbsp;: Mérindol, Lacoste, Ménerbes, Cavaillon, L’Isle-sur-la-Sorgue. Pour sortir,
            il y avait Salon, Aix, Marseille, et les calanques du côté de Niolon. Samuel a une deuxième maison, en Corse, à San Martino
            di Lota, au-dessus de Bastia. Il y passe tous ses étés depuis qu’il est né.
          </p>
          <p>
            À l’internat, le soir, on sortait un projecteur et on regardait des films. Puis on en parlait. Puis on en venait à la montre que nous ferions un jour : un bon mouvement, et notre patte. On s’imaginait grands.
          </p>
        </div>
      </Pan>

      <Pan className="panorama">
        <Vue src={LOUPE} alt="Un horloger, la loupe sur les lunettes, au-dessus d’un mouvement" ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse position="38% 50%" />
        <p className="panorama-texte">
          Aucun de nous deux n’est horloger. Charles connaît mieux les montres, Samuel connaît mieux les films. Le reste, nous
          l’apprenons, et nous irons le demander à ceux qui savent.
        </p>
      </Pan>

      <Pan ton="sombre" className="pan-iris">
        <Iris image={<Image src={OBJECTIF} alt="L’objectif allumé d’un projecteur, dans le noir de la cabine" fill sizes="(max-width: 760px) 100vw, 100vw" style={{ objectPosition: "47% 39%" }} />}>
          <p>
            Ouvrez un projecteur : une croix de Malte, un disque, deux bobines. C’est déjà presque une
            montre.
          </p>
          <Link className="lien" href="/inspirations">Nos inspirations</Link>
        </Iris>
      </Pan>

      <Pan className="aere">
        <h2 className="titre">Ce à quoi nous tenons</h2>
        <dl className="valeurs">{valeurs.map(([t, p]) => <div key={t}><dt>{t}</dt><dd>{p}</dd></div>)}</dl>
      </Pan>

      <Pan ton="sombre" className="aere">
        <div className="pan-signe">
          <SigneTrace />
          <div>
            <h2 className="titre">Notre signe</h2>
            <p>
              Il se trace d’une seule ligne. Elle part de six heures, remonte la moitié d’un cadran, arrive à midi et se déroule comme
              une pellicule. Le trait épais et le petit trait sont les deux aiguilles. Au bout du compte, c’est un F.
            </p>
            <p>Il est en relief sur la couronne de toutes nos montres.</p>
          </div>
        </div>
      </Pan>

      <Pan className="aere">
        <div className="regles">
          <h2 className="titre">Notre nom</h2>
          <div className="regles-texte">
            <p>
              Faust fait un pari avec le diable. Il perdra son âme le jour où il dira à l’instant qui passe de s’arrêter, parce qu’il est
              trop beau.
            </p>
            <p>
              Un projecteur fait cela vingt-quatre fois par seconde. Il arrête l’instant, juste assez pour qu’on le voie, puis il le laisse
              filer. Nous avons trouvé que cela nous ressemblait.
            </p>
            <Link className="lien" href="/journal/arrete-toi-tu-es-si-beau">Le pari de Faust</Link>
          </div>
        </div>
      </Pan>

      <Pan ton="sombre" className="aere">
        <div className="regles">
          <h2 className="titre">Ce que nous ne ferons pas</h2>
          <dl>{refus.map(([t, p]) => <div key={t}><dt>{t}</dt><dd>{p}</dd></div>)}</dl>
        </div>
      </Pan>

      <Pan className="aere">
        <Edito sens="droite" image={<Vue src={VILLAGE} alt="Un escalier de pierre qui descend vers la mer" ratio="4 / 5" forme="voute" glisse position="50% 45%" />}>
          <p>
            Nous arrivons dans un métier où certaines maisons ont deux siècles d’avance. Nous y cherchons notre place avec nos moyens,
            nos films préférés et beaucoup de patience.
          </p>
          <p>
            Pour l’instant, nos trois montres existent en dessin et en trois dimensions. La prochaine étape est un prototype. Quand il
            sera là, vous le verrez ici en premier, avec ses défauts.
          </p>
          <p className="signature">Charles et Samuel</p>
          <Link className="bouton" href="/montres">Voir les montres</Link>
        </Edito>
      </Pan>
    </>
  );
}
