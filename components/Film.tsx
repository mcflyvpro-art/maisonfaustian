"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const IMAGES = 99;
const portrait = () => matchMedia("(max-width: 760px), (max-aspect-ratio: 10/11)").matches;

/**
 * Ouverture filmée : la caméra part de travers, au ras du cadran, et recule jusqu'à la montre entière.
 * Le défilement fait avancer le film. À la fin, la vraie montre prend le relais et se met à l'heure.
 */
export default function Film({ montre, legende }: { montre: (fini: boolean) => ReactNode; legende: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [fini, setFini] = useState(false);

  useEffect(() => {
    const p = piste.current;
    const s = scene.current;
    const c = toile.current;
    const x = c?.getContext("2d");
    if (!p || !s || !c || !x) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFini(true);
      return;
    }

    let format = "";
    let images: HTMLImageElement[] = [];
    let demande = 0;
    let vu = -1;
    let tete = 0;
    let affiche = "";
    let mort = false;

    const charger = () => {
      const f = portrait() ? "p" : "l";
      if (f === format) return;
      format = f;
      const lot: HTMLImageElement[] = Array.from({ length: IMAGES }, () => new Image());
      images = lot;
      // d'abord une image sur quatorze, puis on comble : le film est lisible tout de suite, même en 4G faible
      const ordre: number[] = [];
      for (const pas of [14, 7, 3, 1]) for (let i = 0; i < IMAGES; i += pas) if (!ordre.includes(i)) ordre.push(i);
      let suivant = 0;
      const prendre = () => {
        if (mort || images !== lot || suivant >= ordre.length) return;
        const i = ordre[suivant++];
        lot[i].onload = lot[i].onerror = () => {
          planifier();
          prendre();
        };
        lot[i].src = `/images/film/${f}-${String(i).padStart(2, "0")}.webp`;
      };
      for (let k = 0; k < 5; k++) prendre();
    };

    const pret = (i: number) => images[i]?.complete && images[i].naturalWidth > 0;
    const proche = (i: number, sens: number) => {
      for (let k = i; k >= 0 && k < IMAGES; k += sens) if (pret(k)) return k;
      return -1;
    };

    const rendre = () => {
      demande = 0;
      const course = p.offsetHeight - innerHeight;
      const t = Math.min(1, Math.max(0, -p.getBoundingClientRect().top / course));
      // la tête de lecture suit le doigt avec un peu d'inertie, comme une caméra sur rail
      const cible = Math.min(1, t / 0.8) * (IMAGES - 1);
      tete += (cible - tete) * 0.22;
      if (Math.abs(cible - tete) > 0.3) planifier();
      else tete = cible;
      const n = Math.round(tete);
      const avant = proche(n, -1);
      const apres = proche(n, 1);
      const a = avant < 0 ? apres : apres < 0 || n - avant <= apres - n ? avant : apres;
      if (a < 0) return;
      const L = c.width;
      const H = c.height;
      const im = images[a];
      const e = Math.max(L / im.naturalWidth, H / im.naturalHeight);
      const l = im.naturalWidth * e;
      const h = im.naturalHeight * e;
      const dessin = `${format}${a}|${L}|${H}`;
      if (dessin !== affiche) {
        affiche = dessin;
        x.clearRect(0, 0, L, H);
        // sur un écran haut, l'image se cale en bas : la place du nom reste libre sous la montre
        x.drawImage(im, (L - l) / 2, format === "p" ? H - h : (H - h) / 2, l, h);
      }
      // la montre vivante doit tomber exactement sur la dernière image du film
      const dpr = L / c.clientWidth;
      const unite = (format === "p" ? h / 11.4 : h / 6.2) / dpr;
      s.style.setProperty("--u", `${(unite * 1.004).toFixed(3)}px`);
      s.style.setProperty("--dy", `${(format === "p" ? -0.9 * unite - (h - H) / 2 / dpr : 0).toFixed(2)}px`);
      s.toggleAttribute("data-parti", t > 0.03);
      const f = a === IMAGES - 1;
      if (Number(f) !== vu) {
        vu = Number(f);
        setFini(f);
      }
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(rendre);
    };
    const tailler = () => {
      charger();
      const d = Math.min(2, devicePixelRatio || 1);
      c.width = Math.round(c.clientWidth * d);
      c.height = Math.round(c.clientHeight * d);
      planifier();
    };
    tailler();
    addEventListener("scroll", planifier, { passive: true });
    addEventListener("resize", tailler);
    return () => {
      mort = true;
      cancelAnimationFrame(demande);
      removeEventListener("scroll", planifier);
      removeEventListener("resize", tailler);
    };
  }, []);

  return (
    <div className="film" ref={piste}>
      <div className="film-scene" ref={scene} data-fini={fini || undefined}>
        <picture className="film-affiche">
          <source media="(max-width: 760px), (max-aspect-ratio: 10/11)" srcSet="/images/film/p-00.webp" />
          <img src="/images/film/l-00.webp" alt="" fetchPriority="high" />
        </picture>
        <canvas ref={toile} className="film-toile" aria-hidden="true" />
        <div className="film-montre">{montre(fini)}</div>
        <div className="film-legende">{legende}</div>
      </div>
    </div>
  );
}
