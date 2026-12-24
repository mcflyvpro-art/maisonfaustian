"use client";

import { useEffect, useRef } from "react";

const IMAGES = 51;
// hauteur de chaque pièce dans l'image, une fois la montre ouverte
const PIECES: [string, number][] = [
  ["Verre saphir", 0.15],
  ["Aiguilles", 0.265],
  ["Cadran", 0.37],
  ["Boîte", 0.52],
  ["Mouvement", 0.68],
  ["Fond", 0.85],
];

/** La montre s'ouvre pièce par pièce pendant le défilement. */
export default function Eclate() {
  const piste = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const p = piste.current;
    const s = scene.current;
    const c = toile.current;
    const x = c?.getContext("2d");
    if (!p || !s || !c || !x) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const images = Array.from({ length: IMAGES }, () => new Image());
    let demande = 0;
    let lance = false;
    const pret = (i: number) => images[i].complete && images[i].naturalWidth > 0;
    const rendre = () => {
      demande = 0;
      const course = p.offsetHeight - innerHeight;
      const t = calme ? 1 : Math.min(1, Math.max(0, -p.getBoundingClientRect().top / course));
      const k = Math.min(1, t / 0.75);
      const n = k * (IMAGES - 1);
      let a = Math.floor(n);
      while (a > 0 && !pret(a)) a--;
      if (!pret(a)) return;
      const b = Math.ceil(n);
      x.globalAlpha = 1;
      x.drawImage(images[a], 0, 0, c.width, c.height);
      if (b > a && pret(b)) {
        x.globalAlpha = Math.min(1, (n - a) / (b - a));
        x.drawImage(images[b], 0, 0, c.width, c.height);
      }
      s.toggleAttribute("data-ouvert", k > 0.82);
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(rendre);
    };
    const vue = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || lance) return;
        lance = true;
        images.forEach((im, i) => {
          im.onload = planifier;
          im.src = `/images/film/e-${String(i).padStart(2, "0")}.webp`;
        });
      },
      { rootMargin: "150% 0px" },
    );
    vue.observe(p);
    addEventListener("scroll", planifier, { passive: true });
    return () => {
      vue.disconnect();
      cancelAnimationFrame(demande);
      removeEventListener("scroll", planifier);
    };
  }, []);

  return (
    <div className="eclate" ref={piste}>
      <div className="eclate-scene" ref={scene}>
        <div className="eclate-cadre">
          <canvas ref={toile} width={760} height={1400} role="img" aria-label="La montre ouverte : verre, aiguilles, cadran, boîte, mouvement et fond" />
          <ul>
            {PIECES.map(([nom, y]) => <li key={nom} style={{ top: `${y * 100}%` }}>{nom}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
