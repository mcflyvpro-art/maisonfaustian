"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Choix } from "@/lib/catalogue";

export const image = (c: Pick<Choix, "modele" | "boite" | "bracelet">) => `/images/3/m/${c.modele}-${c.boite}-${c.bracelet}.webp`;

/** Une montre de face, sur fond transparent. Quand un choix change, la nouvelle paraît sur l'ancienne, une fois chargée. */
export default function Montre({ choix, nom, sizes, preload = false }: { choix: Pick<Choix, "modele" | "boite" | "bracelet">; nom: string; sizes: string; preload?: boolean }) {
  const src = image(choix);
  const [pile, setPile] = useState([src]);
  const [pret, setPret] = useState(src);
  useEffect(() => setPile((p) => (p.at(-1) === src ? p : [...p.slice(-1), src])), [src]);
  return (
    <div className="montre" role="img" aria-label={nom}>
      {pile.map((s) => (
        <Image key={s} src={s} alt="" fill sizes={sizes} preload={preload} data-cachee={(s !== pret && pile.length > 1 && s === src) || undefined} onLoad={() => s === src && setPret(s)} />
      ))}
    </div>
  );
}
