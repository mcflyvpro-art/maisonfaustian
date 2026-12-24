import type { Metadata } from "next";
import Link from "next/link";
import Montre from "@/components/Montre";
import Pan from "@/components/Pan";
import { euros, modeles, prixMontre } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Montres", description: "Les montres Maison Faustian : Garoupe, Estérel et Rade." };

export default function Montres() {
  return (
    <Pan className="collection studio">
      <h1>Montres</h1>
      <ul>
        {modeles.map((m, i) => (
          <li key={m.slug}>
            <Link href={`/montres/${m.slug}`}>
              <Montre choix={m.choix} nom={`Montre ${m.nom}`} sizes="(max-width: 760px) 90vw, 33vw" preload={i === 0} />
              <h2>{m.nom}</h2>
              <p>{m.phrase}</p>
              <p className="prix">{euros(prixMontre(m.choix))}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="collection-fin">
        <Link className="bouton" href="/composer">Composer ma montre</Link>
      </p>
    </Pan>
  );
}
