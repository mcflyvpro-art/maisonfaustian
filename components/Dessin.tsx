"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/** Un dessin au crayon, sans cadre, posé sur le papier. Il se couvre de traits, une fois, en arrivant à l'écran. */
export default function Dessin({ nom, alt, l, h, sizes, legende }: { nom: string; alt: string; l: number; h: number; sizes: string; legende?: string }) {
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const vue = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.vu = "";
      vue.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    vue.observe(el);
    return () => vue.disconnect();
  }, []);
  const image = <div className="dessin" ref={boite}><Image src={`/images/3/dessin/${nom}.webp`} alt={alt} width={l} height={h} sizes={sizes} /></div>;
  return legende ? <figure>{image}<figcaption>{legende}</figcaption></figure> : image;
}
