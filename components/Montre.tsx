"use client";

import Image from "next/image";
import { useFondu } from "@/lib/fondu";
import type { Choix } from "@/lib/catalogue";

export const image = (c: Pick<Choix, "modele" | "boite" | "bracelet">) => `/images/3/m/${c.modele}-${c.boite}-${c.bracelet}.webp`;

/** Une montre de face, sur fond transparent. Quand un choix change, la nouvelle prend la place de l'ancienne, une fois chargée. */
export default function Montre({ choix, nom, sizes, preload = false }: { choix: Pick<Choix, "modele" | "boite" | "bracelet">; nom: string; sizes: string; preload?: boolean }) {
  const { pile, vue, prete } = useFondu(image(choix));
  return (
    <div className="montre" role="img" aria-label={nom}>
      {pile.map((s) => (
        <Image key={s} src={s} alt="" fill sizes={sizes} preload={preload && s === pile[0]} loading={pile.length > 1 ? "eager" : undefined} data-vue={s === vue || undefined} onLoad={() => prete(s)} onError={() => prete(s)} />
      ))}
    </div>
  );
}
