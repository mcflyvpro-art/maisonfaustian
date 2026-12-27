import type { Metadata } from "next";
import Link from "next/link";
import { Edito } from "@/components/Blocs";
import Chapitres from "@/components/Chapitres";
import Pan from "@/components/Pan";
import Pieces from "@/components/Pieces";
import Vue from "@/components/Vue";
import { modeles } from "@/lib/catalogue";
import { TOUR } from "@/lib/photos";

export const metadata: Metadata = { title: "Savoir-faire", description: "Le mécanisme, les finitions, l’acier, le bronze et le cuir des montres Maison Faustian." };

const V = ({ src, alt }: { src: string; alt: string }) => <Vue src={src} alt={alt} ratio="1" ratioMobile="1" sizes="(max-width: 760px) 100vw, 50vw" />;

const chapitres = [
  {
    id: "croix",
    image: <V src="/images/5/croix-angle.webp" alt="Une branche de la croix de Malte, son arête polie, à côté du balancier" />,
    texte: (
      <>
        <h2 className="titre">La croix et le doigt</h2>
        <p>La goupille du doigt est en acier, dorée comme la croix. Elle entre dans une fente à peine plus large qu’elle, de quelques centièmes. Trop large, la minute tremble. Trop serrée, la montre s’arrête.</p>
        <p>L’arête de la croix est coupée à 45 degrés, puis polie. Elle dessine un filet clair qui change de place quand la croix tourne.</p>
      </>
    ),
  },
  {
    id: "lunette",
    image: <V src="/images/5/lunette-noir.webp" alt="La lunette moletée du Noir, de très près" />,
    texte: (
      <>
        <h2 className="titre">Trois lunettes</h2>
        <p>Celle de L’Instant est polie et creusée d’une gorge. Celle du Noir porte quatre-vingt-seize cannelures, comme la bague de mise au point d’un objectif. Celle de La Séance a vingt-quatre perforations.</p>
        <p>Dessous, le verre est en saphir, bombé, traité contre les reflets. Une clé dans la poche ne le raye pas. Un choc franc sur un carrelage peut encore le casser.</p>
      </>
    ),
  },
  {
    id: "boite",
    image: <V src="/images/5/cornes.webp" alt="Une corne de L’Instant, son biseau poli et son flanc satiné" />,
    texte: (
      <>
        <h2 className="titre">Quatre cornes</h2>
        <p>Elles descendent vers le poignet et tiennent le bracelet entre deux barrettes. Un biseau commence étroit contre la boîte et s’élargit jusqu’à la pointe.</p>
        <p>Le flanc est satiné, le biseau est poli. Tout le travail est dans la ligne qui les sépare : elle doit rester nette.</p>
      </>
    ),
  },
  {
    id: "bracelet",
    image: <V src="/images/5/couture.webp" alt="Le cuir marron et sa couture claire, de très près" />,
    texte: (
      <>
        <h2 className="titre">La couture</h2>
        <p>Le film 35&nbsp;mm est notre patron. Sur le bracelet en acier, chaque maillon porte deux perforations de chaque côté, à la bonne distance l’une de l’autre.</p>
        <p>Sur le cuir, chaque trou devient un point de couture. Le veau est bombé au milieu, aminci au bord, et la tranche est peinte en trois couches.</p>
        <Link className="lien" href="/bracelets">Voir les bracelets</Link>
      </>
    ),
  },
];

const finitions: [string, string, string][] = [
  ["Côtes de Genève", "Des bandes parallèles, un peu creuses, brossées sur les ponts du mouvement.", "finition-cotes"],
  ["Perlage", "Des cercles qui se chevauchent, faits un par un au fond de la platine.", "finition-perlage"],
  ["Anglage", "L’arête est coupée à 45 degrés, puis polie jusqu’à devenir un miroir.", "finition-anglage"],
  ["Soleillage", "Un brossage en rayons, du centre de la masse vers son bord.", "finition-soleillage"],
  ["Poli noir", "Une surface si plane qu’elle paraît noire ou blanche, selon l’endroit d’où on la regarde. Le croissant du doigt la porte.", "finition-poli"],
  ["Satinage", "Des traits très fins, toujours dans le même sens, sur le flanc de la boîte.", "finition-satin"],
];

export default function SavoirFaire() {
  return (
    <>
      <Pan className="ouverture">
        <Edito titre="Savoir-faire" niveau={1} sens="droite" image={<Vue src={TOUR} alt="Un horloger, la loupe sur les lunettes, penché sur son tour" ratio="4 / 5" forme="voute" position="50% 40%" preload />}>
          <p>
            Une montre mécanique est une petite machine que l’on porte sur la peau. Elle doit être exacte, supporter vos gestes, et
            rester agréable à regarder pendant vingt ans.
          </p>
          <p>Nous ne sommes pas horlogers. Nous dessinons, nous modélisons, et nous cherchons les bonnes mains pour fabriquer. Voici ce que nous leur demanderons.</p>
        </Edito>
      </Pan>

      <Pan className="pan-pieces">
        <div className="tete"><h2 className="titre">Le Noir, ouvert</h2><p>Chacune de nos montres s’ouvre ainsi, sur sa page. Touchez une pièce.</p></div>
        <Pieces modele={modeles[1]} />
      </Pan>

      <Pan className="aere finitions-pan">
        <div className="tete">
          <h2 className="titre">Les finitions</h2>
          <p>Elles servent d’abord à enlever les traces d’outil et à retenir la poussière. Elles sont aussi là pour le plaisir.</p>
        </div>
        <ul className="finitions">
          {finitions.map(([nom, texte, image]) => (
            <li key={nom}>
              <Vue src={`/images/5/${image}.webp`} alt={`${nom}, de très près`} ratio="1" forme="rond" sizes="(max-width: 760px) 34vw, 28vw" />
              <div><h3>{nom}</h3><p>{texte}</p></div>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan className="aere"><Chapitres chapitres={chapitres} /></Pan>

      <Pan ton="sombre" className="aere renvois">
        <ul>
          <li><Link href="/ateliers"><h2 className="titre">Les ateliers</h2><p>Les cinq étapes d’une montre, et les contrôles avant l’envoi.</p></Link></li>
          <li><Link href="/lexique"><h2 className="titre">Le lexique</h2><p>Les mots pour parler montres, d’aiguille à trotteuse.</p></Link></li>
        </ul>
      </Pan>
    </>
  );
}
