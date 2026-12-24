"use client";

import Link from "next/link";
import Film from "./Film";
import Montre from "./Montre";
import { modeles } from "@/lib/catalogue";

export default function Accueil() {
  const g = modeles[0];
  return (
    <Film
      montre={(fini) => <Montre choix={g.choix} nom="Montre Garoupe" sizes="(max-width: 760px) 150vw, 80vw" preload lancer={fini} ombre={false} />}
      legende={
        <>
          <h2>{g.nom}</h2>
          <Link className="lien" href={`/montres/${g.slug}`}>Voir la montre</Link>
        </>
      }
    />
  );
}
