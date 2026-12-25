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

export const metadata: Metadata = { title: "La maison", description: "Charles et Samuel ont grandi dans le Sud. Ils se sont rencontrés à l’internat, ont parlé de montres et de films pendant trois ans, puis ils ont voulu faire leurs montres." };

const valeurs: [string, string][] = [
  ["L’élégance", "À la française, donc sans élever la voix. Rien sur le cadran qui ne serve à lire l’heure."],
  ["La lumière", "Le cinéma nous l’a apprise. Nous dessinons les reflets d’une montre avant de dessiner ses contours."],
  ["La durée", "Un dessin qui ne suit pas la mode, un mouvement qui se répare. Une montre se garde."],
  ["Le juste prix", "La meilleure qualité possible, au meilleur prix possible. S’il faut choisir, nous enlevons une fonction, jamais une finition."],
  ["La franchise", "Nous disons ce qui est fait, et où. Nous disons aussi ce qui ne l’est pas encore."],
];

const choix: [string, string][] = [
  ["Pas de date", "Un guichet coupe un index et déséquilibre le cadran. Votre téléphone connaît la date."],
  ["Trois tailles", "36, 38 et 40 mm, pour les hommes et pour les femmes, au même prix."],
  ["Un seul mouvement", "Le même pour les trois montres. Nous préférons en connaître un très bien."],
  ["Un fond ouvert", "Le mouvement est ce qu’il y a de plus beau dans une montre. Il se voit au dos, derrière un verre."],
  ["Un bracelet qui se change à la main", "Deux petits leviers, dix secondes, et la montre du bureau devient celle du soir."],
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
          Nous sommes Charles et&nbsp;Samuel. Nous avons grandi dans le Sud, nous nous sommes rencontrés à l’internat, et nous sommes
          devenus amis en parlant de montres.
        </p>
      </Pan>

      <Pan className="aere pan-fauteuils">
        <Dessin nom="fauteuils" alt="Deux fauteuils de cinéma vus de dos, au nom de Samuel et de Charles, dessinés au crayon" l={1700} h={1190} sizes="(max-width: 760px) 100vw, 1000px" legende="Les fauteuils sont encore vides. Nos portraits arrivent." />
        <div className="deux-colonnes">
          <p>
            Cela a duré trois ans. Le soir, l’un trouvait une montre et l’autre la démontait en paroles&nbsp;: la boîte, le cadran, la
            forme des aiguilles, ce que nous aurions fait autrement.
          </p>
          <p>
            Nous avons appris en regardant et en lisant, jusqu’à comprendre comment un échappement découpe le temps, et pourquoi une
            simple facette suffit à faire vivre une aiguille. À force d’en parler, nous avons fini par vouloir le faire.
          </p>
        </div>
      </Pan>

      <Pan className="panorama">
        <Vue src={LOUPE} alt="Un horloger, la loupe sur les lunettes, au-dessus d’un mouvement" ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse position="38% 50%" />
        <p className="panorama-texte">
          Pour nous, l’horlogerie est l’art suprême. Il y a de la sculpture dans une corne, de l’architecture dans un mouvement, et
          tout cela tient sous une manche de chemise.
        </p>
      </Pan>

      <Pan ton="sombre" className="pan-iris">
        <Iris image={<Image src={OBJECTIF} alt="L’objectif allumé d’un projecteur, dans le noir de la cabine" fill sizes="(max-width: 760px) 100vw, 100vw" style={{ objectPosition: "47% 39%" }} />}>
          <p>
            L’autre passion, c’est le cinéma. Certains films nous ont appris autant qu’un cadran&nbsp;: où placer la lumière, et combien de
            temps la laisser.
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
            <p>Il est en relief sur la couronne et gravé sur la boucle.</p>
          </div>
        </div>
      </Pan>

      <Pan className="aere">
        <div className="regles">
          <h2 className="titre">Ce que nous avons décidé</h2>
          <dl>{choix.map(([t, p]) => <div key={t}><dt>{t}</dt><dd>{p}</dd></div>)}</dl>
        </div>
      </Pan>

      <Pan className="aere">
        <Edito sens="droite" image={<Vue src={VILLAGE} alt="Un escalier de pierre qui descend vers la mer" ratio="4 / 5" forme="voute" glisse position="50% 45%" />}>
          <p>
            Nous arrivons dans un métier où certaines maisons ont deux siècles d’avance. Nous y cherchons notre place avec nos moyens,
            nos films préférés et beaucoup de patience.
          </p>
          <p>
            Le reste ne se promet pas, nous pouvons seulement l’espérer. Qu’un matin, en attachant votre montre, vous ressentiez un
            peu de ce que nous ressentions à l’internat, quand l’un de nous disait à l’autre&nbsp;: <span className="bloc">«&nbsp;Regarde celle-ci.&nbsp;»</span>
          </p>
          <p className="signature">Charles et Samuel</p>
          <Link className="bouton" href="/montres">Voir les montres</Link>
        </Edito>
      </Pan>
    </>
  );
}
