"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/** Une photo dans son cadre. Quand elle change, la nouvelle paraît sur l'ancienne, une fois chargée. */
export default function Fondu({ src, alt, sizes, preload = false, position }: { src: string; alt: string; sizes: string; preload?: boolean; position?: string }) {
  const [pile, setPile] = useState([src]);
  const [pret, setPret] = useState(src);
  useEffect(() => setPile((p) => (p.at(-1) === src ? p : [...p.filter((s) => s !== src).slice(-1), src])), [src]);
  return (
    <div className="fondu" role="img" aria-label={alt}>
      {pile.map((s) => (
        <Image key={s} src={s} alt="" fill sizes={sizes} quality={82} preload={preload && s === pile[0]} style={{ objectPosition: position }} draggable={false}
          data-cachee={(pile.length > 1 && s === src && s !== pret) || undefined} onLoad={() => s === src && setPret(s)} />
      ))}
    </div>
  );
}
