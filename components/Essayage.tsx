"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Montre from "./Montre";
import { boites, bracelets, cadrans, euros, prixMontre, type Bracelet, type Cadran, type Boite } from "@/lib/catalogue";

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
  const t = TENUES[i];
  return (
    <div className="essayage">
      <Montre choix={t} nom="Montre composée" sizes="(max-width: 760px) 90vw, 45vw" />
      <div className="essayage-texte">
        <h2 className="titre">Composez la vôtre</h2>
        <p>Trois cadrans, deux boîtes, cinq bracelets. Quelques essais pour commencer :</p>
        <div className="pastilles" role="group" aria-label="Essayer une tenue">
          {TENUES.map((x, j) => (
            <button key={j} type="button" aria-pressed={i === j} aria-label={`Bracelet ${bracelets[x.bracelet].nom.toLowerCase()}`} onClick={() => setI(j)}>
              <span className="pastille"><Image src={`/images/c/pastille-${x.bracelet}.webp`} alt="" width={128} height={128} /></span>
            </button>
          ))}
        </div>
        <dl aria-live="polite">
          <div><dt>Cadran</dt><dd>{cadrans[t.cadran].nom}</dd></div>
          <div><dt>Boîte</dt><dd>{boites[t.boite].nom}</dd></div>
          <div><dt>Bracelet</dt><dd>{bracelets[t.bracelet].nom}</dd></div>
          <div><dt>Prix</dt><dd>{euros(prixMontre({ ...t, taille: 38, gravure: "" }))}</dd></div>
        </dl>
        <Link className="bouton" href="/composer">Composer ma montre</Link>
      </div>
    </div>
  );
}
