import type { Metadata } from "next";
import Link from "next/link";
import Montre from "@/components/Montre";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { boites, COTES, euros, METAL, mm, modeles, nomBracelet, prixMontre, RESERVE, type Modele } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Montres", description: "L’Instant, Le Noir et La Séance : trois montres tirées d’un projecteur de cinéma." };

const FOND: Record<Modele["id"], string> = { instant: "clair", noir: "noir", seance: "gris" };

const comparer: [string, (m: Modele) => string][] = [
  ["Pièce de cinéma", (m) => m.piece],
  ["Affichage", (m) => m.fiche.cadran],
  ["Secondes", (m) => m.fiche.secondes],
  ["Mouvement", (m) => m.fiche.mouvement],
  ["Réserve", () => `${RESERVE} heures`],
  ["Boîte", (m) => `${boites[METAL[m.id]]}, ${mm(COTES.diametre)}`],
  ["Bracelet", (m) => nomBracelet(m.choix.bracelet, METAL[m.id])],
  ["Prix", (m) => euros(prixMontre(m.choix))],
];

export default function Montres() {
  return (
    <>
      <Pan className="ouverture">
        <div className="tete">
          <h1 className="titre grand">Montres</h1>
          <p>Un projecteur tient en trois pièces. La croix arrête l’image, l’obturateur coupe la lumière, les bobines portent le film. Chacune a sa montre.</p>
        </div>
      </Pan>

      <Pan className="rangees">
        <ul>
          {modeles.map((m) => (
            <li key={m.slug} data-fond={FOND[m.id]}>
              <Link className="rangee-montre" href={`/montres/${m.slug}`} aria-label={`Voir ${m.nom}`}>
                <Montre choix={m.choix} nom={`Montre ${m.nom}`} sizes="(max-width: 760px) 90vw, 44vw" />
              </Link>
              <div className="rangee-texte">
                <h2 className="titre">{m.nom}</h2>
                <p>{m.recit[0]}</p>
                <p>{m.phrase}</p>
                <p className="prix">{euros(prixMontre(m.choix))}</p>
                <Link className="lien" href={`/montres/${m.slug}`}>Voir la montre</Link>
              </div>
            </li>
          ))}
        </ul>
      </Pan>

      <Pan className="panorama">
        <Vue src="/images/5/porte/costume-plan.webp" mobile="/images/5/porte/costume-plan-tel.webp" alt="L’Instant en acier, sous la manchette d’une chemise blanche, avec un costume bleu" ratio="21 / 11" position="50% 18%" ratioMobile="4 / 5" sizes="100vw" />
        <p className="panorama-texte">Toutes partagent la même boîte : 39 mm, quatre cornes biseautées, et la même épaisseur sous la manche. Seul le métal change.</p>
      </Pan>

      <Pan className="aere">
        <h2 className="titre">Laquelle choisir</h2>
        <div className="tableau comparatif">
          <table>
            <thead><tr><td />{modeles.map((m) => <th key={m.slug} scope="col">{m.nom}</th>)}</tr></thead>
            <tbody>
              {comparer.map(([nom, valeur]) => (
                <tr key={nom}><th scope="row">{nom}</th>{modeles.map((m) => <td key={m.slug} data-nom={m.nom}>{valeur(m)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="suite">Vous la voulez sur un autre bracelet ? <Link className="lien-texte" href="/composer">Composez votre montre</Link></p>
      </Pan>
    </>
  );
}
