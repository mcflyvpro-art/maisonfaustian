import type { Metadata } from "next";
import Link from "next/link";
import { Calibre, Edito } from "@/components/Blocs";
import Chapitres from "@/components/Chapitres";
import Eclate from "@/components/Eclate";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { TOUR } from "@/lib/photos";

export const metadata: Metadata = { title: "Savoir-faire", description: "Le mouvement, les finitions, l’acier, le verre et le cuir des montres Maison Faustian." };

const V = ({ src, alt }: { src: string; alt: string }) => <Vue src={src} alt={alt} ratio="1" ratioMobile="1" sizes="(max-width: 760px) 100vw, 50vw" />;

const chapitres = [
  {
    id: "aiguilles",
    image: <V src="/images/rade-main.webp" alt="Les aiguilles de la Rade au-dessus du petit compteur" />,
    texte: (
      <>
        <h2 className="titre">Les aiguilles</h2>
        <p>Leur forme s’appelle dauphine : un losange très étiré, plié dans la longueur. Un côté est poli, l’autre satiné.</p>
        <p>Quand vous bougez, l’un s’éteint et l’autre s’allume. C’est ce qui permet de lire l’heure d’un coup d’œil, même dans une salle sombre.</p>
      </>
    ),
  },
  {
    id: "cadran",
    image: <V src="/images/index.webp" alt="Les index à facettes autour de midi" />,
    texte: (
      <>
        <h2 className="titre">Le cadran</h2>
        <p>Les index ne sont pas imprimés. Ce sont douze petites barres de métal, taillées, polies et fixées une par une. Celle de midi est double, pour que l’on sache toujours où est le haut.</p>
        <p>Le tour des minutes est imprimé, lui, en traits plus fins qu’un cheveu. L’aiguille s’arrête exactement à son bord.</p>
      </>
    ),
  },
  {
    id: "boite",
    image: <V src="/images/garoupe-carrure.webp" alt="La boîte vue de profil, et la corne qui descend" />,
    texte: (
      <>
        <h2 className="titre">La boîte</h2>
        <p>Elle est en acier 316L, un acier qui résiste à la mer et à la transpiration. Les cornes descendent vers le poignet. Vue de profil, la montre a la forme d’un galet.</p>
        <p>Le verre est en saphir, bombé, traité contre les reflets. Une clé dans la poche ne le raye pas. Un choc franc sur un carrelage peut encore le casser.</p>
      </>
    ),
  },
  {
    id: "bracelet",
    image: <V src="/images/boucle.webp" alt="La boucle en acier et le signe de la maison" />,
    texte: (
      <>
        <h2 className="titre">Le cuir et la boucle</h2>
        <p>Du veau pleine fleur : la surface de la peau est gardée telle quelle, avec son grain. Il est aminci sur les bords et doublé d’un cuir naturel, plus doux contre la peau.</p>
        <p>La couture est faite au point sellier, à deux aiguilles. La boucle est en acier poli, et notre signe y est gravé.</p>
        <Link className="lien" href="/bracelets">Voir les bracelets</Link>
      </>
    ),
  },
];

const finitions: [string, string, string][] = [
  ["Côtes de Genève", "Des bandes parallèles, un peu creuses, brossées sur les ponts et sur la masse.", "fin-cotes"],
  ["Perlage", "Des cercles qui se chevauchent, faits un par un sur la platine.", "fin-perlage"],
  ["Anglage", "L’arête du pont est coupée à 45 degrés, puis polie. Elle dessine un filet clair.", "fin-anglage"],
  ["Soleillage", "Un brossage en rayons, du centre du cadran vers le bord.", "fin-soleillage"],
  ["Azurage", "Des sillons en cercles, au fond du compteur des secondes.", "fin-azurage"],
  ["Poli et satiné", "Les grains brillent, les maillons du bord restent mats.", "fin-satin"],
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
          <p>Voici comment la nôtre est faite, de l’intérieur vers l’extérieur.</p>
        </Edito>
      </Pan>

      <Pan ton="sombre" className="nuit"><Calibre lien={false} /></Pan>

      <Pan className="aere finitions-pan">
        <div className="tete">
          <h2 className="titre">Les finitions</h2>
          <p>Elles servent d’abord à enlever les traces d’outil et à retenir la poussière. Elles sont aussi là pour le plaisir : la plupart ne se voient qu’en retournant la montre.</p>
        </div>
        <ul className="finitions">
          {finitions.map(([nom, texte, image]) => (
            <li key={nom}>
              <Vue src={`/images/${image}.webp`} alt={`${nom}, de très près`} ratio="1" forme="rond" sizes="(max-width: 760px) 34vw, 28vw" />
              <div><h3>{nom}</h3><p>{texte}</p></div>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan className="pan-eclate">
        <div className="tete"><h2 className="titre">De haut en bas</h2><p>Faites défiler : la montre s’ouvre.</p></div>
        <Eclate />
      </Pan>

      <Pan className="aere"><Chapitres chapitres={chapitres} /></Pan>

      <Pan ton="sombre" className="aere renvois">
        <ul>
          <li><Link href="/ateliers"><h2 className="titre">Les ateliers</h2><p>Les cinq étapes d’une montre, et les contrôles avant l’envoi.</p></Link></li>
          <li><Link href="/lexique"><h2 className="titre">Le lexique</h2><p>Quarante mots pour parler montres, d’aiguille à trotteuse.</p></Link></li>
        </ul>
      </Pan>
    </>
  );
}
