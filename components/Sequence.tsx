"use client";

import { useEffect, useRef } from "react";
import Vue from "./Vue";

/**
 * Un plan de cinéma, en boucle et sans son. L'image fixe est là d'abord, le film paraît dessus en fondu une fois lancé :
 * les navigateurs ne rendent pas une vidéo et une photo avec les mêmes gris, et le passage se verrait.
 */
export default function Sequence({ nom, alt, ratio = "2.39", ratioMobile = "5 / 4", position }: { nom: string; alt: string; ratio?: string; ratioMobile?: string; position?: string }) {
  const cadre = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = film.current;
    const c = cadre.current;
    if (!v || !c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lancee = () => c.toggleAttribute("data-marche", true);
    v.addEventListener("playing", lancee);
    const vue = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {}); // en économie d'énergie, l'image reste fixe
      else v.pause();
    }, { rootMargin: "15% 0px" });
    vue.observe(c);
    return () => {
      vue.disconnect();
      v.removeEventListener("playing", lancee);
    };
  }, []);
  return (
    <div className="sequence" ref={cadre}>
      <Vue src={`/images/${nom}.webp`} alt={alt} ratio={ratio} ratioMobile={ratioMobile} sizes="100vw" position={position} />
      <video ref={film} src={`/video/${nom}.mp4`} muted loop playsInline preload="none" aria-hidden="true" style={{ objectPosition: position }} />
    </div>
  );
}
