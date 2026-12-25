"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const IMAGES = 25;

/**
 * Le balancier qui bat, au ralenti. Vingt-cinq photos d'une demi-oscillation, rejouées dans un sens puis dans l'autre.
 * Ce sont des images et non une vidéo : les gris sont exactement ceux de l'image fixe, dans tous les navigateurs.
 */
export default function Balancier() {
  const toile = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = toile.current;
    const x = c?.getContext("2d");
    if (!c || !x || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    let visible = false;
    let montre = -1;
    let photos: HTMLImageElement[] = [];
    let pretes = false;
    const charger = async () => {
      if (photos.length) return;
      photos = Array.from({ length: IMAGES }, (_, i) => {
        const p = new window.Image();
        p.src = `/images/balancier/${String(i).padStart(2, "0")}.webp`;
        return p;
      });
      await Promise.all(photos.map((p) => p.decode().catch(() => {})));
      pretes = photos.every((p) => p.naturalWidth > 0);
      if (visible && pretes && !id) id = requestAnimationFrame(image);
    };
    const image = (t: number) => {
      id = visible ? requestAnimationFrame(image) : 0;
      const n = Math.floor((t / 1000) * 26) % (2 * (IMAGES - 1));
      const i = n < IMAGES ? n : 2 * (IMAGES - 1) - n;
      if (i === montre) return;
      montre = i;
      x.drawImage(photos[i], 0, 0, c.width, c.height);
      c.dataset.marche = "";
    };
    const vue = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        charger();
        if (pretes && !id) id = requestAnimationFrame(image);
      }
    }, { rootMargin: "30% 0px" });
    vue.observe(c);
    return () => {
      cancelAnimationFrame(id);
      visible = false;
      vue.disconnect();
    };
  }, []);
  return (
    <div className="vue rond balancier" style={{ "--ratio": "1" } as React.CSSProperties}>
      <Image src="/images/balancier/08.webp" alt="Le balancier de la montre qui oscille, au ralenti" fill sizes="(max-width: 760px) 88vw, 45vw" unoptimized />
      <canvas ref={toile} width={760} height={760} aria-hidden="true" />
    </div>
  );
}
