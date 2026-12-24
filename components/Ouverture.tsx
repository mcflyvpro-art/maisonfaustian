"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Écran d'ouverture : on commence au ras du cadran, le défilement recule jusqu'à la montre entière. */
export default function Ouverture({ children, legende }: { children: ReactNode; legende: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null);
  const objet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = piste.current;
    const o = objet.current;
    if (!p || !o) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let demande = 0;
    const rendre = () => {
      demande = 0;
      const vh = window.innerHeight;
      const course = p.offsetHeight - vh;
      const t = Math.min(1, Math.max(0, window.scrollY / course));
      // unité du modèle en pixels : au départ (mise en page) et à l'arrivée (montre entière dans l'écran)
      const u0 = o.offsetWidth / 7.04;
      const u1 = Math.min(vh / 6.2, window.innerWidth / 4.7);
      // recul régulier à l'œil : on interpole l'échelle en exponentielle, avec un départ et une arrivée doux
      const e = t * t * (3 - 2 * t);
      o.style.transform = `translate(-50%, -50%) scale(${Math.pow(u1 / u0, e).toFixed(4)})`;
      p.toggleAttribute("data-fini", t > 0.86);
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(rendre);
    };
    rendre();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(demande);
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
    };
  }, []);

  return (
    <div className="ouverture" ref={piste} data-ton="clair">
      <div className="ouverture-scene">
        <div className="ouverture-objet" ref={objet}>{children}</div>
        <div className="ouverture-legende">{legende}</div>
      </div>
    </div>
  );
}
