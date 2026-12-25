import type { Metadata } from "next";
import Link from "next/link";
import Affiches from "@/components/Affiches";
import CroixDeMalte from "@/components/CroixDeMalte";
import Dessin from "@/components/Dessin";
import Pan from "@/components/Pan";
import Sequence from "@/components/Sequence";
import Vue from "@/components/Vue";
import { VICTOIRE } from "@/lib/photos";

export const metadata: Metadata = { title: "Nos inspirations", description: "Le cinéma, le Sud et l’horlogerie classique : d’où viennent les montres de Maison Faustian." };

const planches: [string, string, string, string][] = [
  ["cadre", "Le cadre", "Au cinéma, on choisit d’abord ce que l’on ne montre pas. Nous avons retiré la date, le logo en trop, la phrase en bas du cadran.", "Un cadran dessiné au crayon, coupé par le bord du cadre"],
  ["lumiere", "La lumière", "Un visage se dessine avec une lampe et une ombre. Une aiguille aussi : une moitié polie, une moitié satinée.", "Les aiguilles d’une montre dans une lumière rasante, au crayon"],
  ["duree", "La durée", "Un beau plan supporte qu’on le regarde longtemps. Un cadran, on le regarde pendant vingt ans.", "Le profil d’une montre, au crayon"],
];

const villes: [string, string, string, string][] = [
  ["avignon", "Avignon", "La pierre est claire, le vent est sec, et les ombres tombent droit. On y apprend vite à regarder un contraste.", "La place du palais des Papes, à Avignon, dessinée au crayon"],
  ["marseille", "Marseille et l’est", "La ville, puis les calanques jusqu’à La Ciotat, où Louis Lumière a filmé l’arrivée d’un train.", "Notre-Dame de la Garde, à Marseille, dessinée au crayon"],
  ["aix", "Aix-en-Provence", "Une fontaine, une façade qui se courbe, et rien de plus. La place d’Albertas tient en deux idées.", "La place d’Albertas, à Aix-en-Provence, dessinée au crayon"],
  ["cote", "La Côte d’Azur", "Nos trois montres y ont pris leur nom. Ici, une porte ouverte à Villefranche-sur-Mer.", "Une porte voûtée ouverte sur un jardin et la mer, dessinée au crayon"],
];

export default function Inspirations() {
  return (
    <>
      <Pan ton="sombre" className="generique">
        <Vue src="/images/bobine.webp" mobile="/images/bobine-mobile.webp" alt="Une montre posée sur une bobine de film ; sur la pellicule qui se déroule, chaque image montre la même montre" ratio="2200 / 920" ratioMobile="4 / 5" sizes="100vw" preload />
        <div className="generique-texte">
          <h1 className="titre grand">Nos inspirations</h1>
          <p>Trois choses reviennent dans tout ce que nous dessinons : le cinéma, les villes du Sud où nous avons grandi, et l’horlogerie classique.</p>
        </div>
      </Pan>

      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Le cinéma</h2>
          <p>C’est notre autre passion, et c’est elle qui rend nos montres différentes. Nous les préparons comme on prépare un film, avec un cadre, une lumière et une durée.</p>
        </div>
        <ol className="planches">
          {planches.map(([nom, titre, texte, alt]) => (
            <li key={nom}>
              <Dessin nom={nom} alt={alt} l={1500} h={628} sizes="(max-width: 760px) 100vw, 60vw" />
              <div><h3>{titre}</h3><p>{texte}</p></div>
            </li>
          ))}
        </ol>
      </Pan>

      <Pan ton="sombre" className="aere">
        <div className="tete">
          <h2 className="titre">La croix de Malte</h2>
          <p>Cette pièce existe dans les deux métiers. Dans une montre ancienne, elle limite le remontage du ressort. Dans un projecteur, elle fait avancer le film, image par image.</p>
        </div>
        <CroixDeMalte />
        <p className="suite"><Link className="lien" href="/journal/croix-de-malte">Son histoire</Link></p>
      </Pan>

      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Le Sud</h2>
          <p>Nous y avons grandi, entre Avignon, Aix, l’est de Marseille et la Côte d’Azur. C’est de là que viennent le noir, le blanc et les ombres nettes.</p>
        </div>
        <ul className="villes">
          {villes.map(([nom, titre, texte, alt]) => (
            <li key={nom}>
              <Dessin nom={nom} alt={alt} l={1200} h={1500} sizes="(max-width: 760px) 100vw, 44vw" />
              <h3>{titre}</h3>
              <p>{texte}</p>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan className="panorama">
        <Vue src={VICTOIRE} alt="La montagne Sainte-Victoire entre deux cyprès" ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse position="42% 60%" />
        <p className="panorama-texte">
          Cézanne a peint la Sainte-Victoire des dizaines de fois. Même montagne, autre heure. Un cadran, c’est un peu cela.
        </p>
      </Pan>

      <Pan ton="sombre" className="pan-sequence">
        <Sequence nom="cadran" alt="La caméra passe lentement au-dessus du cadran argenté de la Rade" ratioMobile="4 / 3" />
        <div className="sequence-texte">
          <h2 className="titre">L’horlogerie classique</h2>
          <div>
            <p>Une boîte fine, trois aiguilles, des index posés un par un. Ce vocabulaire a été fixé au milieu du vingtième siècle, et il n’a pas vieilli.</p>
            <p>Nous ne copions pas une montre ancienne. Nous gardons sa règle : enlever un détail plutôt que d’en ajouter un, et mieux faire celui qui reste.</p>
            <Link className="lien" href="/savoir-faire">Le savoir-faire</Link>
          </div>
        </div>
      </Pan>

      <Pan className="aere pan-affiches">
        <div className="tete">
          <h2 className="titre">À l’affiche</h2>
          <p>Dans un scénario, chaque scène commence par un lieu et un moment. Nos montres aussi.</p>
        </div>
        <Affiches />
      </Pan>
    </>
  );
}
