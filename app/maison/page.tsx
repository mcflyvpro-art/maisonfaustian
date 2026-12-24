import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Edito } from "@/components/Blocs";
import Iris from "@/components/Iris";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";
import Vue from "@/components/Vue";
import { AVIGNON, ECUME, MER, PROJECTEUR, ROUAGE, VILLAGE } from "@/lib/photos";

export const metadata: Metadata = { title: "La maison", description: "Charles et Samuel, deux Avignonnais, se sont rencontrés à l’internat et ont parlé de montres pendant trois ans. Puis ils ont voulu faire les leurs." };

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
      <Pan forme="colle" className="plein plein-milieu">
        <Photo src={MER} alt="Un voilier au mouillage sur une mer calme" position="70% 100%" positionMobile="82% 100%" preload />
        <div className="plein-texte"><h1>La maison</h1></div>
      </Pan>

      <Pan forme="vague" className="recit">
        <p>
          Nous sommes d’Avignon tous les&nbsp;deux. Nous nous sommes rencontrés au lycée, à l’internat, et nous sommes devenus
          amis en parlant de montres.
        </p>
      </Pan>

      <Pan className="aere">
        <Edito image={<Vue src={AVIGNON} alt="Le pont Saint-Bénézet, à Avignon" ratio="4 / 5" forme="voute" glisse position="50% 82%" />}>
          <p>
            Cela a duré trois ans. Le soir, l’un trouvait une montre et l’autre la démontait en paroles&nbsp;: la boîte, le cadran, la
            forme des aiguilles, ce que nous aurions fait autrement.
          </p>
          <p>
            Nous avons appris en regardant et en lisant, jusqu’à comprendre comment un échappement découpe le temps, et pourquoi une
            simple facette suffit à faire vivre une aiguille.
          </p>
          <p>À force de dire ce que nous aurions fait autrement, nous avons fini par vouloir le faire.</p>
        </Edito>
      </Pan>

      <Pan className="panorama">
        <Vue src={ROUAGE} alt="Un mouvement ouvert et un tournevis d’horloger" ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse position="40% 50%" />
        <p className="panorama-texte">
          Pour nous, l’horlogerie est l’art suprême. Il y a de la sculpture dans une corne, de l’architecture dans un mouvement, et
          tout cela tient sous une manche de chemise.
        </p>
      </Pan>

      <Pan ton="sombre" className="pan-iris">
        <Iris image={<Image src={PROJECTEUR} alt="Un projecteur de cinéma allumé dans la fumée" fill sizes="(max-width: 760px) 140vh, 100vw" />}>
          <p>
            Nous aimons aussi le cinéma, l’art, et la vie en général. Certains films nous ont appris autant qu’un cadran&nbsp;: où
            placer la lumière, et combien de temps la laisser.
          </p>
          <Link className="lien" href="/carnet/le-temps-au-cinema">Le temps au cinéma</Link>
        </Iris>
      </Pan>

      <Pan className="aere">
        <div className="regles">
          <h2 className="titre">Ce que nous avons décidé</h2>
          <dl>{choix.map(([t, p]) => <div key={t}><dt>{t}</dt><dd>{p}</dd></div>)}</dl>
        </div>
      </Pan>

      <Pan className="recit duo-pan">
        <div className="duo">
          <div className="rond"><Image src={ECUME} alt="L’écume qui se retire sur la plage" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
          <div className="rond"><Image src="/images/garoupe-corne.webp" alt="La courbe d’une corne en acier poli" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
        </div>
      </Pan>

      <Pan className="aere">
        <Edito sens="droite" image={<Vue src={VILLAGE} alt="Un escalier de pierre qui descend vers la mer" ratio="4 / 5" forme="voute" glisse position="50% 45%" />}>
          <p>
            Nous arrivons dans un métier où certaines maisons ont deux siècles d’avance. Nous y cherchons notre place, avec une
            promesse faite au tout début&nbsp;: la meilleure qualité possible, au meilleur prix possible.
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
