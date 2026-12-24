"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Donne à chaque pan son avancement : --q quand il arrive (0 à 1), --p quand le suivant le recouvre (0 à 1). */
export default function Defilement() {
  const chemin = usePathname();
  useEffect(() => {
    const pans = [...document.querySelectorAll<HTMLElement>(".pan")];
    let demande = 0;
    const borne = (n: number) => Math.min(1, Math.max(0, n));

    const caler = () => {
      const vh = innerHeight;
      for (const p of pans) p.style.setProperty("--haut", `${Math.min(0, vh - p.offsetHeight)}px`);
      lire();
    };
    const lire = () => {
      demande = 0;
      const vh = innerHeight;
      const hauts = pans.map((p) => p.getBoundingClientRect().top);
      pans.forEach((p, i) => {
        const q = i === 0 ? 1 : borne(1 - hauts[i] / vh);
        const couvert = i + 1 < pans.length ? borne(1 - hauts[i + 1] / vh) : 0;
        const v = `${q.toFixed(3)}|${couvert.toFixed(3)}`;
        if (p.dataset.v === v) return;
        p.dataset.v = v;
        p.style.setProperty("--q", q.toFixed(3));
        p.style.setProperty("--p", couvert.toFixed(3));
        p.toggleAttribute("data-arrive", q > 0 && q < 1);
        p.toggleAttribute("data-couvert", couvert > 0);
        p.toggleAttribute("data-dessous", couvert >= 1);
      });
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(lire);
    };
    caler();
    const mesure = new ResizeObserver(caler);
    pans.forEach((p) => mesure.observe(p));
    addEventListener("scroll", planifier, { passive: true });
    addEventListener("resize", caler);
    return () => {
      cancelAnimationFrame(demande);
      mesure.disconnect();
      removeEventListener("scroll", planifier);
      removeEventListener("resize", caler);
    };
  }, [chemin]);
  return null;
}
