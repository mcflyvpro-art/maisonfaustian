import Image from "next/image";
import type { ReactNode } from "react";
import type { Modele } from "@/lib/catalogue";
import { SCENES } from "@/lib/galerie";

/** La pièce de cinéma de la montre, seule et en grand. La photo s'efface dans la page là où commence le texte. */
export function Portrait({ modele: m, children }: { modele: Pick<Modele, "id" | "seule">; children: ReactNode }) {
  const D = `/images/3/piece-${m.id}`;
  return (
    <div className="portrait" data-texte={SCENES[m.id].texte}>
      <div className="portrait-photo portrait-pc"><Image src={`${D}.webp`} alt={m.seule} fill sizes="80vw" /></div>
      <div className="portrait-photo portrait-tel"><Image src={`${D}-tel.webp`} alt={m.seule} fill sizes="100vw" /></div>
      <div className="portrait-texte">{children}</div>
    </div>
  );
}

/** La montre en l'air, entre deux parties de la page. Elle bouge à peine. */
export function Envol({ modele: m }: { modele: Pick<Modele, "id" | "envol"> }) {
  return (
    <div className="envol" data-montre={m.id}>
      {m.id === "noir" && <Image className="envol-lumiere" src="/images/3/faisceau.webp" alt="" fill sizes="100vw" />}
      <div className="envol-montre"><Image src={m.envol.src} alt={m.envol.alt} width={1200} height={1520} sizes="(max-width: 760px) 100vw, 50vw" /></div>
      {m.id === "noir" && <Image className="envol-lumiere devant" src="/images/3/faisceau-devant.webp" alt="" fill sizes="100vw" />}
      <p>{m.envol.texte}</p>
    </div>
  );
}
