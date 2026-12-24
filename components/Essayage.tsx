"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Montre from "./Montre";
import { bracelets, type Bracelet, type Cadran, type Boite } from "@/lib/catalogue";

const TENUES: { cadran: Cadran; boite: Boite; bracelet: Bracelet }[] = [
  { cadran: "blanc", boite: "acier", bracelet: "riz-acier" },
  { cadran: "noir", boite: "acier", bracelet: "cuir-gris" },
  { cadran: "argent", boite: "noir", bracelet: "riz-noir" },
  { cadran: "blanc", boite: "noir", bracelet: "cuir-noir" },
  { cadran: "argent", boite: "acier", bracelet: "cuir-blanc" },
];

/** L'essai rapide de l'accueil : une touche, une tenue. */
export default function Essayage() {
  const [i, setI] = useState(0);
  return (
    <div className="essayage">
      <h2>Composez la vôtre</h2>
      <Montre choix={TENUES[i]} nom="Montre composée" sizes="(max-width: 760px) 90vw, 45vw" />
      <div className="essayage-bas">
        <div className="pastilles" role="group" aria-label="Essayer une tenue">
          {TENUES.map((t, j) => (
            <button key={j} type="button" aria-pressed={i === j} aria-label={`Bracelet ${bracelets[t.bracelet].nom.toLowerCase()}`} onClick={() => setI(j)}>
              <span className="pastille"><Image src={`/images/c/pastille-${t.bracelet}.webp`} alt="" width={128} height={128} /></span>
            </button>
          ))}
        </div>
        <Link className="bouton" href="/composer">Composer ma montre</Link>
      </div>
    </div>
  );
}
