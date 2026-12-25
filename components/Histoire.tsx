"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import Fondu from "./Fondu";
import { nommer, type Choix, type Modele } from "@/lib/catalogue";
import { useChoix } from "@/lib/choix";
import { habit, large, plan, SCENES } from "@/lib/galerie";

/** La montre portée, en grand. La photo s'efface dans la page là où commence le texte, et suit les choix du visiteur. */
export function Portrait({ depart, children }: { depart: Choix; children: ReactNode }) {
  const [c] = useChoix(depart);
  const s = SCENES[c.modele], alt = `${nommer(c)} au poignet, ${habit(c)}`;
  return (
    <div className="portrait" data-poignet={s.poignet} data-texte={s.texte}>
      <div className="portrait-photo portrait-pc"><Fondu src={plan(s.poignet, c)} alt={alt} sizes="80vw" /></div>
      <div className="portrait-photo portrait-tel"><Fondu src={large(s.poignet, c)} alt={alt} sizes="100vw" /></div>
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
