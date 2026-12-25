"use client";

import Image from "next/image";
import { useId } from "react";
import { LARGEUR_BRACELET, parId, tailles, TAILLES, type Modele, type Taille } from "@/lib/catalogue";
import { useChoix } from "@/lib/choix";

const mm = (n: number) => `${String(n).replace(".", ",")} mm`;

/** Le plan de la montre : de face et de profil, avec ses cotes. Les deux vues sont à la même échelle. */
export default function Cotes({ depart = 39, montre = "instant" }: { depart?: Taille; montre?: Modele["id"] }) {
  const [{ taille: t }, regler] = useChoix({ ...parId(montre).choix, taille: depart });
  const nom = useId();
  const c = tailles[t];
  return (
    <div className="cotes">
      <div className="cotes-vues" style={{ "--echelle": t / 41 } as React.CSSProperties}>
        <div className="cotes-face">
          <Image src={`/images/2/plan-${montre}.webp`} alt={`La montre de ${t} mm vue de face`} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <p className="cote cote-diametre"><span>{mm(t)}</span></p>
          <p className="cote cote-corne"><span>{mm(c.longueur)}</span></p>
          <p className="cote cote-entre"><span>{mm(LARGEUR_BRACELET)}</span></p>
        </div>
        <div className="cotes-profil">
          <Image src={`/images/2/profil-${parId(montre).choix.boite}.webp`} alt={`La montre de ${t} mm vue de profil`} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <p className="cote cote-epaisseur"><span>{mm(c.epaisseur)}</span></p>
        </div>
      </div>
      <div className="cotes-choix">
        <div className="segments" role="radiogroup" aria-label="Taille affichée">
          {TAILLES.map((x) => (
            <label key={x}>
              <input type="radio" name={nom} checked={x === t} onChange={() => regler({ taille: x })} />
              <span>{x}&nbsp;mm</span>
            </label>
          ))}
        </div>
        <p aria-live="polite">{c.texte}.</p>
      </div>
    </div>
  );
}
