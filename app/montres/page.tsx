import type { Metadata } from "next";
import Link from "next/link";
import Montre from "@/components/Montre";
import { montres } from "@/lib/montres";

export const metadata: Metadata = { title: "Montres", description: "Les montres Maison Faustian : Garoupe, Estérel et Rade." };

export default function Montres() {
  return (
    <section className="collection" data-ton="clair">
      <h1>Montres</h1>
      <ul>
        {montres.map((m, i) => (
          <li key={m.slug}>
            <Link href={`/montres/${m.slug}`}>
              <Montre montre={m} sizes="(max-width: 760px) 80vw, 33vw" priority={i === 0} />
              <h2>{m.nom}</h2>
              <p>{m.texte}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
