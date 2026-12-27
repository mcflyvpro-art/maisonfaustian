import Image from "next/image";
import { COTES, METAL, mm, parId, type Modele } from "@/lib/catalogue";

/** Le plan de la montre : de face et de profil, avec ses cotes. Les deux vues sont à la même échelle. */
export default function Cotes({ montre }: { montre: Modele["id"] }) {
  const { nom } = parId(montre);
  return (
    <div className="cotes" data-metal={METAL[montre]}>
      <div className="cotes-vues">
        <div className="cotes-face">
          <Image src={`/images/5/plan-${montre}.webp`} alt={`${nom} vue de face`} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <p className="cote cote-diametre"><span>{mm(COTES.diametre)}</span></p>
          <p className="cote cote-corne"><span>{mm(COTES.longueur)}</span></p>
          <p className="cote cote-entre"><span>{mm(COTES.bracelet)}</span></p>
        </div>
        <div className="cotes-profil">
          <Image src={`/images/5/profil-${montre}.webp`} alt={`${nom} vue de profil`} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <p className="cote cote-epaisseur"><span>{mm(COTES.epaisseur)}</span></p>
        </div>
      </div>
    </div>
  );
}
