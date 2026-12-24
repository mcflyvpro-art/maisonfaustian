import Image from "next/image";
import type { Choix } from "@/lib/catalogue";

/** Le dos de la montre, avec la gravure sur l'anneau du fond. */
export default function Fond({ choix, sizes }: { choix: Choix; sizes: string }) {
  const noir = choix.boite === "noir";
  return (
    <div className="montre" role="img" aria-label={choix.gravure ? `Fond gravé « ${choix.gravure} »` : "Fond de la montre, mouvement visible"}>
      <div className="montre-ombre"><Image src="/images/c/ombre.webp" alt="" fill sizes="40vw" /></div>
      <div className="montre-bracelet"><Image src={`/images/c/bracelet-${choix.bracelet}-0.webp`} alt="" fill sizes={sizes} /></div>
      <div className="montre-corps"><Image src={`/images/c/fond-${choix.boite}.webp`} alt="" fill sizes={sizes} /></div>
      <svg className="gravure" viewBox="-3.52 -4.4 7.04 8.8" aria-hidden="true">
        <path id="arc-gravure" d="M-1.562 0A1.562 1.562 0 0 0 1.562 0" fill="none" />
        <text dy=".006" fill={noir ? "#000" : "#fff"} opacity=".55">
          <textPath href="#arc-gravure" startOffset="50%" textAnchor="middle">{choix.gravure}</textPath>
        </text>
        <text fill={noir ? "#c9c9c9" : "#1a1a1a"}>
          <textPath href="#arc-gravure" startOffset="50%" textAnchor="middle">{choix.gravure}</textPath>
        </text>
      </svg>
    </div>
  );
}
