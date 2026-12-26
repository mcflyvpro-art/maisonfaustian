import type { Metadata } from "next";
import Link from "next/link";
import Affiches from "@/components/Affiches";
import CroixDeMalte from "@/components/CroixDeMalte";
import Dessin from "@/components/Dessin";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { VICTOIRE } from "@/lib/photos";

export const metadata: Metadata = { title: "Nos inspirations", description: "Le cinéma, le Luberon, la Corse et l’horlogerie : d’où viennent les montres de Maison Faustian." };

const planches: [string, string, string, string][] = [
  ["planche-boucle", "La boucle", "Une bande de film collée bout à bout passe et repasse sans fin. Le tour d’heures de L’Instant est cette boucle : soixante perforations, une par minute.", "Le tour d’heures de L’Instant et ses perforations, dessinés au crayon et coupés par le bord du cadre"],
  ["planche-ombre", "L’ombre", "Les films noirs ont appris à montrer peu. Une moitié de visage suffit, l’autre se devine. Le Noir fait cela toute la journée.", "Le Noir, une moitié du mécanisme cachée par l’obturateur, au crayon"],
  ["planche-duree", "La durée", "Au début, tout le film est d’un côté. À la fin, il est passé de l’autre. C’est ce que raconte La Séance.", "Les deux bobines de La Séance, au crayon"],
];

const lieux: [string, string, string, string][] = [
  ["luberon", "Le Luberon", "Mérindol, Lacoste, Ménerbes, Cavaillon. Nous avons grandi là tous les deux, sans nous connaître. Des villages de pierre, beaucoup de ciel, et peu de monde l’hiver.", "Un village perché du Luberon, dessiné au crayon"],
  ["sorgue", "L’Isle-sur-la-Sorgue", "De grandes roues à aubes tournent dans la rivière, couvertes de mousse. Ce sont les premiers engrenages que l’on voit, enfant, par ici.", "Une roue à aubes dans la rivière, dessinée au crayon"],
  ["avignon", "Avignon", "L’internat. La pierre est claire, le vent est sec, et les ombres tombent droit.", "La place du palais des Papes, à Avignon, dessinée au crayon"],
  ["niolon", "Niolon", "On descendait à Marseille, puis dans les calanques. À Niolon, le train passe sur un viaduc au-dessus des barques.", "Le viaduc au-dessus de la calanque de Niolon, dessiné au crayon"],
  ["aix", "Aix-en-Provence", "Une fontaine, une façade qui se courbe, et rien de plus. La place d’Albertas tient en deux idées.", "La place d’Albertas, à Aix-en-Provence, dessinée au crayon"],
  ["corse", "San Martino di Lota", "Le village de la mère de Samuel, au-dessus de Bastia. Il y passe tous ses étés depuis sa naissance. En bas, une tour ronde regarde la mer.", "Une tour génoise au bord de l’eau, au nord de Bastia, dessinée au crayon"],
];

const generique: [string, string][] = [
  ["Réalisation", "Charlie Chaplin, Akira Kurosawa, Jean Cocteau, Jacques Tati, Agnès Varda, Sergio Leone, Martin Scorsese, Quentin Tarantino, Christopher Nolan, Paul Thomas Anderson, Park Chan-wook, Bong Joon-ho, Damien Chazelle"],
  ["Interprétation", "Al Pacino, Denzel Washington, Daniel Day-Lewis"],
  ["Et pour la France", "La Haine, Un prophète, Anatomie d’une chute, Portrait de la jeune fille en feu"],
];

export default function Inspirations() {
  return (
    <>
      <Pan ton="sombre" className="generique">
        <Vue src="/images/4/bobine-instant.webp" mobile="/images/4/bobine-instant-tel.webp" alt="L’Instant posée sur une bobine de film ; sur la pellicule qui se déroule, chaque image montre la montre" ratio="2200 / 920" ratioMobile="4 / 5" sizes="100vw" preload />
        <div className="generique-texte">
          <h1 className="titre grand">Nos inspirations</h1>
          <p>Le cinéma d’abord. Puis les villages où nous avons grandi, et quelques montres que nous regardons depuis longtemps.</p>
        </div>
      </Pan>

      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">Le cinéma</h2>
          <p>C’est ce qui rend nos montres différentes. Chacune vient d’une pièce de projecteur, et d’une idée de film.</p>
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
          <p>Le Vaucluse pour nous deux, la Corse pour Samuel, et la mer au bout de la route.</p>
        </div>
        <ul className="villes">
          {lieux.map(([nom, titre, texte, alt]) => (
            <li key={nom}>
              <Dessin nom={nom} alt={alt} l={1200} h={1500} sizes="(max-width: 760px) 100vw, 44vw" />
              <h3>{titre}</h3>
              <p>{texte}</p>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan ton="sombre" className="aere">
        <div className="credits">
          <h2 className="titre">Au générique</h2>
          {generique.map(([role, noms]) => <div key={role}><h3>{role}</h3><p>{noms}</p></div>)}
          <p className="credits-note">Et des centaines d’autres. Aucun de ces artistes n’est lié à la maison. Ce sont simplement les gens que nous citons quand la conversation dure trop tard.</p>
        </div>
      </Pan>

      <Pan className="panorama">
        <Vue src={VICTOIRE} alt="La montagne Sainte-Victoire entre deux cyprès" ratio="21 / 10" ratioMobile="4 / 5" sizes="100vw" glisse position="42% 60%" />
        <p className="panorama-texte">
          Cézanne a peint la Sainte-Victoire des dizaines de fois. Même montagne, autre heure. Un cadran, c’est un peu cela.
        </p>
      </Pan>

      <Pan className="aere">
        <div className="tete">
          <h2 className="titre">L’horlogerie</h2>
          <p>Nous sommes venus aux montres par leurs histoires. Celle du dessinateur qui trace une montre en acier en une nuit, celle des plongeurs, celle des petites maisons italiennes qui osent.</p>
        </div>
        <Affiches />
      </Pan>
    </>
  );
}
