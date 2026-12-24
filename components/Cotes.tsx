"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { tailles, TAILLES, type Taille } from "@/lib/catalogue";

const mm = (n: number) => `${String(n).replace(".", ",")} mm`;

/** Le plan de la montre : de face et de profil, avec ses cotes. Les deux vues sont à la même échelle. */
export default function Cotes({ depart = 38, montre = "garoupe" }: { depart?: Taille; montre?: "garoupe" | "esterel" | "rade" }) {
  const [t, setT] = useState<Taille>(depart);
  const nom = useId();
  const c = tailles[t];
  return (
    <div className="cotes">
      <div className="cotes-vues" style={{ "--echelle": t / 40 } as React.CSSProperties}>
        <div className="cotes-face">
          <Image src={montre === "garoupe" ? "/images/plan.webp" : `/images/plan-${montre}.webp`} alt={`La montre de ${t} mm vue de face`} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <p className="cote cote-diametre"><span>{mm(t)}</span></p>
          <p className="cote cote-corne"><span>{mm(c.corne)}</span></p>
          <p className="cote cote-entre"><span>{mm(c.bracelet)}</span></p>
        </div>
        <div className="cotes-profil">
          <Image src={montre === "esterel" ? "/images/profil-esterel.webp" : "/images/profil.webp"} alt={`La montre de ${t} mm vue de profil`} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <p className="cote cote-epaisseur"><span>{mm(c.epaisseur)}</span></p>
        </div>
      </div>
      <div className="cotes-choix">
        <div className="segments" role="radiogroup" aria-label="Taille affichée">
          {TAILLES.map((x) => (
            <label key={x}>
              <input type="radio" name={nom} checked={x === t} onChange={() => setT(x)} />
              <span>{x}&nbsp;mm</span>
            </label>
          ))}
        </div>
        <p aria-live="polite">{c.texte}.</p>
      </div>
    </div>
  );
}
