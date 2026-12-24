"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * L'ouverture à l'iris du cinéma muet : l'image paraît dans un cercle qui s'ouvre jusqu'à remplir l'écran.
 * Le cercle grandit et l'image rétrécit d'autant : elle ne bouge pas, et rien n'est redessiné.
 */
export default function Iris({ image, children }: { image: ReactNode; children: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null);
  const cercle = useRef<HTMLDivElement>(null);
  const contenu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = piste.current;
    const c = cercle.current;
    const i = contenu.current;
    if (!p || !c || !i || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scene = c.parentElement!;
    let demande = 0;
    let haut = 0;
    let course = 1;
    let mini = 0.2;
    const mesurer = () => {
      haut = p.getBoundingClientRect().top + scrollY;
      course = Math.max(1, p.offsetHeight - scene.offsetHeight);
      mini = (Math.min(scene.offsetWidth, scene.offsetHeight) * 0.62) / c.offsetWidth;
      rendre();
    };
    const rendre = () => {
      demande = 0;
      const t = Math.min(1, Math.max(0, (scrollY - haut) / (course * 0.72)));
      const e = t * t * (3 - 2 * t);
      const s = mini + (1 - mini) * e;
      c.style.transform = `translate(-50%, -50%) scale(${s.toFixed(5)})`;
      i.style.transform = `translate(-50%, -50%) scale(${(1 / s).toFixed(5)})`;
      p.toggleAttribute("data-ouvert", t > 0.86);
    };
    const suivre = () => {
      if (!demande) demande = requestAnimationFrame(rendre);
    };
    mesurer();
    const mesure = new ResizeObserver(mesurer);
    mesure.observe(p);
    mesure.observe(document.body);
    addEventListener("scroll", suivre, { passive: true });
    return () => {
      cancelAnimationFrame(demande);
      mesure.disconnect();
      removeEventListener("scroll", suivre);
    };
  }, []);

  return (
    <div className="iris" ref={piste}>
      <div className="iris-scene">
        <div className="iris-cercle" ref={cercle}>
          <div className="iris-contenu" ref={contenu}>{image}</div>
        </div>
        <div className="iris-texte">{children}</div>
      </div>
    </div>
  );
}
