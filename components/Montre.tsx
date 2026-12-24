import Image from "next/image";
import Aiguilles from "./Aiguilles";
import type { Montre as M } from "@/lib/montres";

const OMBRE = { garoupe: 0.17, esterel: 0.45, rade: 0.24 };

/** La montre vue de face, à l'heure. */
export default function Montre({ montre, sizes, loupe = false, priority = false }: {
  montre: M;
  sizes: string;
  /** ajoute l'image haute définition de la boîte, pour les très gros plans */
  loupe?: boolean;
  priority?: boolean;
}) {
  return (
    <div className="montre">
      <Image src={`/images/${montre.slug}-face.webp`} alt={`Montre ${montre.nom} vue de face`} fill sizes={sizes} preload={priority} />
      {loupe && (
        <div className="montre-loupe">
          <Image src={`/images/${montre.slug}-loupe.webp`} alt="" fill sizes="(max-width: 760px) 260vw, 145vw" preload={priority} />
        </div>
      )}
      <Aiguilles lumiere={montre.slug} petiteSeconde={montre.petiteSeconde} encre={montre.encre} ombre={OMBRE[montre.slug]} />
    </div>
  );
}
