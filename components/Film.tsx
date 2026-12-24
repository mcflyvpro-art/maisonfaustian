"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pellicule } from "@/lib/pellicule";

const IMAGES = 99;
const PORTRAIT = "(max-width: 760px), (max-aspect-ratio: 10/11)";
/** demi-hauteur de la montre et de ses bracelets, en unités du modèle 3D */
const DEMI = 4.4;

const borne = (n: number) => Math.min(1, Math.max(0, n));
const doux = (n: number) => n * n * (3 - 2 * n);

/**
 * Ouverture filmée : la caméra part de travers, au ras du cadran, et recule jusqu'à la montre entière.
 * Le défilement fait avancer le film. À la fin, la vraie montre prend le relais, se met à l'heure,
 * et se place pour laisser la place au nom, quelle que soit la hauteur réellement visible de l'écran.
 */
export default function Film({ montre, legende }: { montre: (fini: boolean) => ReactNode; legende: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const vraie = useRef<HTMLDivElement>(null);
  const nom = useRef<HTMLDivElement>(null);
  const [fini, setFini] = useState(false);

  useEffect(() => {
    const p = piste.current;
    const s = scene.current;
    const c = toile.current;
    const v = vraie.current;
    const l = nom.current;
    const x = c?.getContext("2d");
    if (!p || !s || !c || !v || !l || !x) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let format = "";
    let film: Pellicule | null = null;
    let demande = 0;
    let instant = 0;
    let tete = -1;
    let dessin = "";
    let finie = false;
    // mesures, reprises seulement quand la taille change
    let L = 0;
    let H = 0;
    let course = 1;
    let unite = 60;
    let centre = 0;
    let texte = 100;
    let visible = innerHeight;

    const mesurer = () => {
      const f = matchMedia(PORTRAIT).matches ? "p" : "l";
      if (f !== format) {
        format = f;
        film?.fermer();
        film = calme ? null : new Pellicule(IMAGES, (i) => `/images/film/${f}-${String(i).padStart(2, "0")}.webp`, planifier);
      }
      L = s.clientWidth;
      H = s.clientHeight;
      course = Math.max(1, p.offsetHeight - H);
      const d = Math.min(2, devicePixelRatio || 1);
      if (c.width !== Math.round(L * d) || c.height !== Math.round(H * d)) {
        c.width = Math.round(L * d);
        c.height = Math.round(H * d);
        dessin = "";
      }
      const rapport = f === "p" ? 2 : 720 / 1280;
      const h = Math.max(H, L * rapport);
      unite = (h / (f === "p" ? 11.4 : 6.2)) * 1.004;
      // où se trouve le centre de la montre sur la dernière image du film
      centre = f === "p" ? H / 2 - 0.9 * unite - (h - H) / 2 : H / 2;
      texte = l.offsetHeight;
      s.style.setProperty("--u", `${unite.toFixed(3)}px`);
      planifier();
    };

    const rendre = (t: number) => {
      demande = 0;
      const dt = Math.min(64, t - instant || 16);
      instant = t;
      const avance = calme ? 1 : borne(scrollY / course);
      let encore = false;

      // la tête de lecture suit le doigt avec un peu d'inertie, comme une caméra sur rail
      const cible = borne(avance / 0.72) * (IMAGES - 1);
      tete = tete < 0 ? cible : tete + (cible - tete) * (1 - Math.exp(-dt / 70));
      if (Math.abs(cible - tete) > 0.3) encore = true;
      else tete = cible;
      const n = Math.round(tete);

      // la barre du navigateur se replie ou se déplie : la composition s'adapte en douceur
      visible += (innerHeight - visible) * (1 - Math.exp(-dt / 110));
      if (Math.abs(innerHeight - visible) > 0.5) encore = true;
      else visible = innerHeight;

      if (film && n > 0) {
        const image = film.prendre(n);
        if (image) {
          const [i, im] = image;
          const e = Math.max(c.width / im.width, c.height / im.height);
          const signe = `${format}${i}|${c.width}|${c.height}`;
          if (signe !== dessin) {
            dessin = signe;
            x.clearRect(0, 0, c.width, c.height);
            // sur un écran haut, l'image se cale en bas ; sur un écran large, au centre
            const reste = c.height - im.height * e;
            x.drawImage(im, (c.width - im.width * e) / 2, format === "p" ? reste : reste / 2, im.width * e, im.height * e);
          }
          s.toggleAttribute("data-parti", true);
        }
      } else if (n === 0) s.toggleAttribute("data-parti", false);

      // après la dernière image, la caméra recule encore un peu : la montre et son nom tiennent dans la partie visible
      const k = calme ? 1 : doux(borne((avance - 0.72) / 0.12));
      let echelle = 1;
      let y = centre;
      if (format === "p") {
        const marge = Math.max(14, visible * 0.022);
        const bas = Math.max(26, visible * 0.045);
        const ecart = 20;
        const place = visible - marge - bas - ecart - texte;
        const finale = Math.min(1.08, place / (2 * DEMI * unite), (L * 0.94) / (5.3 * unite));
        const reste = Math.max(0, place - 2 * DEMI * unite * finale) / 2;
        const haut = marge + reste;
        echelle += (finale - 1) * k;
        y += (haut + DEMI * unite * finale - centre) * k;
        l.style.transform = `translate3d(0, ${(haut + 2 * DEMI * unite * finale + ecart).toFixed(1)}px, 0)`;
      } else l.style.transform = "";
      v.style.transform = `translate3d(-50%, ${(y - DEMI * unite).toFixed(2)}px, 0) scale(${echelle.toFixed(4)})`;
      c.style.transformOrigin = `50% ${centre.toFixed(1)}px`;
      c.style.transform = k > 0 ? `translate3d(0, ${(y - centre).toFixed(2)}px, 0) scale(${echelle.toFixed(4)})` : "";

      s.toggleAttribute("data-nom", avance > 0.79);
      const f = calme || (n === IMAGES - 1 && dessin.startsWith(`${format}${n}|`));
      if (f !== finie) {
        finie = f;
        setFini(f);
      }
      if (encore) planifier();
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(rendre);
    };
    mesurer();
    const mesure = new ResizeObserver(mesurer);
    mesure.observe(s);
    mesure.observe(l);
    addEventListener("scroll", planifier, { passive: true });
    addEventListener("resize", planifier);
    return () => {
      film?.fermer();
      cancelAnimationFrame(demande);
      mesure.disconnect();
      removeEventListener("scroll", planifier);
      removeEventListener("resize", planifier);
    };
  }, []);

  return (
    <div className="film" ref={piste}>
      <div className="film-scene" ref={scene} data-fini={fini || undefined}>
        <picture className="film-affiche">
          <source media={PORTRAIT} srcSet="/images/film/affiche-p.webp" />
          <img src="/images/film/affiche-l.webp" alt="" fetchPriority="high" />
        </picture>
        <canvas ref={toile} className="film-toile" aria-hidden="true" />
        <div className="film-montre" ref={vraie}>{montre(fini)}</div>
        <div className="film-legende" ref={nom}><div>{legende}</div></div>
      </div>
    </div>
  );
}
