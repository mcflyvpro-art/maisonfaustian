import type { Metadata } from "next";
import Link from "next/link";
import Montre from "@/components/Montre";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { boites, bracelets, cadrans, euros, modeles, prixMontre } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Montres", description: "Les montres Maison Faustian : Garoupe, Estérel et Rade." };

const FOND = { garoupe: "clair", esterel: "noir", rade: "gris" };

const comparer: [string, (m: (typeof modeles)[number]) => string][] = [
  ["Cadran", (m) => cadrans[m.choix.cadran].nom],
  ["Secondes", (m) => (m.choix.cadran === "argent" ? "Compteur à six heures" : "Trotteuse au centre")],
  ["Boîte", (m) => boites[m.choix.boite].nom],
  ["Bracelet", (m) => bracelets[m.choix.bracelet].nom],
  ["Tailles", () => "36, 38 et 40 mm"],
  ["Mouvement", () => "Automatique, 42 heures"],
  ["Prix", (m) => euros(prixMontre(m.choix))],
];

export default function Montres() {
  return (
    <>
      <Pan className="ouverture">
        <div className="tete">
          <h1 className="titre grand">Montres</h1>
          <p>
            Nous n’en faisons que trois. Elles partagent la même boîte et le même mouvement. Le cadran, la couleur de l’acier et le
            cuir font le reste.
          </p>
        </div>
        <Vue src="/images/trio.webp" alt="La Garoupe, l’Estérel et la Rade posées côte à côte" ratio="22 / 11" ratioMobile="4 / 3" sizes="100vw" position="50% 50%" glisse preload />
      </Pan>

      <Pan className="rangees">
        <ul>
          {modeles.map((m) => (
            <li key={m.slug} data-fond={FOND[m.slug]}>
              <Link className="rangee-montre" href={`/montres/${m.slug}`} aria-label={`Voir la ${m.nom}`}>
                <Montre choix={m.choix} nom={`Montre ${m.nom}`} sizes="(max-width: 760px) 80vw, 36vw" />
              </Link>
              <div className="rangee-texte">
                <h2 className="titre">{m.nom}</h2>
                <p>{m.recit[0]}</p>
                <p>{m.porter}</p>
                <p className="prix">{euros(prixMontre(m.choix))}</p>
                <Link className="lien" href={`/montres/${m.slug}`}>Voir la montre</Link>
              </div>
            </li>
          ))}
        </ul>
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
        <p className="suite">Vous préférez un cadran noir dans une boîte claire ? <Link className="lien-texte" href="/composer">Composez votre montre</Link></p>
      </Pan>
    </>
  );
}
