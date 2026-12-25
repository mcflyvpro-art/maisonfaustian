"use client";

import Image from "next/image";
import { useFondu } from "@/lib/fondu";

/** Une photo dans son cadre. Quand elle change, la nouvelle paraît sur l'ancienne, une fois chargée. */
export default function Fondu({ src, alt, sizes, preload = false, position }: { src: string; alt: string; sizes: string; preload?: boolean; position?: string }) {
  const { pile, vue, prete } = useFondu(src);
  return (
    <div className="fondu" role="img" aria-label={alt}>
      {pile.map((s) => (
        <Image key={s} src={s} alt="" fill sizes={sizes} preload={preload && s === pile[0]} loading={pile.length > 1 ? "eager" : undefined} style={{ objectPosition: position }} draggable={false}
          data-vue={s === vue || undefined} onLoad={() => prete(s)} onError={() => prete(s)} />
      ))}
    </div>
  );
}
