"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Le défilement du site, en un seul endroit.
 *
 * Le mouvement des pans est fait par le navigateur (position: sticky), rien n'est redessiné pendant qu'on défile.
 * Ici on ne règle que des opacités et des transformations, posées directement sur les quelques calques concernés,
 * à partir de mesures prises une fois pour toutes :
 *   q : de 0 à 1 quand un pan arrive (flou devant son bord, photo qui monte moins vite que son cadre) ;
 *   p : de 0 à 1 quand le suivant le recouvre (il recule et s'assombrit) ;
 *   data-sombre, data-cache et data-pose sur <html> : couleur et présence de l'en-tête.
 */
type Pan = { el: HTMLElement; haut: number; colle: number; fixe: boolean; seul: boolean; sombre: boolean; q: number; p: number; proche: boolean; flou: HTMLElement | null; ombre: HTMLElement | null; fond: HTMLElement | null; voile: HTMLElement | null; photo: HTMLElement | null };

const borne = (n: number) => Math.min(1, Math.max(0, n));

export default function Defilement() {
  const chemin = usePathname();
  const sonde = useRef<HTMLDivElement>(null);
  const actuel = useRef(chemin);
  const positions = useRef(new Map<string, number>());
  const retour = useRef(false);
  const dernier = useRef(0);

  // Les pans collés font croire à Next qu'on est déjà en haut : on remet nous-mêmes la page au début,
  // et à l'endroit quitté quand on revient en arrière.
  useEffect(() => {
    const garder = () => positions.current.set(actuel.current, dernier.current);
    const reculer = () => {
      garder();
      retour.current = true;
    };
    const cliquer = () => {
      garder();
      retour.current = false;
    };
    const manuel = () => {
      history.scrollRestoration = "manual";
    };
    const rendre = () => {
      history.scrollRestoration = "auto";
    };
    manuel();
    addEventListener("popstate", reculer);
    addEventListener("click", cliquer, true);
    addEventListener("pageshow", manuel);
    addEventListener("pagehide", rendre);
    return () => {
      rendre();
      removeEventListener("popstate", reculer);
      removeEventListener("click", cliquer, true);
      removeEventListener("pageshow", manuel);
      removeEventListener("pagehide", rendre);
    };
  }, []);

  useLayoutEffect(() => {
    if (actuel.current === chemin) return;
    actuel.current = chemin;
    const y = retour.current ? (positions.current.get(chemin) ?? 0) : 0;
    retour.current = false;
    scrollTo({ top: y, behavior: "instant" });
  }, [chemin]);

  useLayoutEffect(() => {
    const racine = document.documentElement;
    const elements = [...document.querySelectorAll<HTMLElement>(".pan")];
    let pans: Pan[] = [];
    let ecran = innerHeight;
    let arc = 0;
    let demande = 0;
    let avant = scrollY;
    let cache = false;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mesurer = () => {
      // la grande hauteur d'écran : elle ne bouge pas quand la barre du navigateur se replie
      ecran = sonde.current?.offsetHeight || innerHeight;
      arc = sonde.current?.offsetWidth ?? 0;
      let y = 0;
      pans = elements.map((el, i) => {
        const h = el.offsetHeight;
        const style = getComputedStyle(el);
        const fixe = style.position === "sticky";
        y += parseFloat(style.marginTop) || 0;
        const colle = Math.min(i ? -arc : 0, ecran - h);
        const pan: Pan = {
          el, haut: y, colle, fixe, seul: el.classList.contains("page"), sombre: el.dataset.ton === "sombre", q: -1, p: -1, proche: false,
          flou: el.querySelector(":scope > .pan-fusion"),
          ombre: el.querySelector(":scope > .pan-ombre"),
          fond: el.querySelector(":scope > .pan-corps > .pan-fond"),
          voile: el.querySelector(":scope > .pan-corps > .pan-voile"),
          photo: el.querySelector(".photo > picture"),
        };
        y += h;
        if (fixe) el.style.setProperty("--haut", `${colle}px`);
        return pan;
      });
      lire();
    };

    const lire = () => {
      demande = 0;
      const y = Math.max(0, scrollY);
      dernier.current = y;
      let courant = 0;
      let sombre = false;
      const hauts = pans.map((p) => (p.fixe ? Math.max(p.haut - y, p.colle) : p.haut - y));
      pans.forEach((p, i) => {
        if (hauts[i] <= ecran * 0.5) courant = i;
        if (hauts[i] + (i ? arc * 0.35 : 0) <= 34) sombre = p.sombre;
      });
      pans.forEach((pan, i) => {
        const s = pans[i + 1];
        const q = i ? borne((ecran - hauts[i]) / (ecran + arc)) : 1;
        const p = s && !pan.seul ? borne((ecran - hauts[i + 1]) / (ecran + arc)) : 0;
        const proche = Math.abs(i - courant) < 2;
        if (Math.abs(q - pan.q) > 0.0004 || (q !== pan.q && (q === 0 || q === 1))) {
          pan.q = q;
          if (pan.flou) pan.flou.style.opacity = Math.min(1, q * 4).toFixed(4);
          if (pan.ombre) pan.ombre.style.opacity = Math.min(1, q * 5).toFixed(4);
          if (pan.photo && !calme) pan.photo.style.transform = q < 1 ? `translate3d(0, ${((q - 1) * 13).toFixed(4)}%, 0)` : "";
        }
        if (Math.abs(p - pan.p) > 0.0004 || (p !== pan.p && (p === 0 || p === 1))) {
          pan.p = p;
          if (pan.voile) pan.voile.style.opacity = (p * 0.46).toFixed(4);
          if (pan.fond && !calme) pan.fond.style.transform = p > 0 ? `translate3d(0, ${(p * -0.025 * ecran).toFixed(3)}px, 0) scale(${(1 + p * 0.06).toFixed(5)})` : "";
          pan.el.toggleAttribute("data-loin", p > 0.4);
          pan.el.toggleAttribute("data-dessous", p >= 1);
        }
        if (proche !== pan.proche) {
          pan.proche = proche;
          pan.el.toggleAttribute("data-proche", proche);
        }
      });
      if (Math.abs(y - avant) > 6) {
        cache = y > avant && y > 60;
        avant = y;
      }
      if (y <= 10) cache = false;
      racine.toggleAttribute("data-lu", true);
      racine.toggleAttribute("data-sombre", sombre);
      racine.toggleAttribute("data-cache", cache);
      racine.toggleAttribute("data-pose", y > 10);
    };

    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(lire);
    };
    mesurer();
    const mesure = new ResizeObserver(mesurer);
    elements.forEach((p) => mesure.observe(p));
    if (sonde.current) mesure.observe(sonde.current);
    addEventListener("scroll", planifier, { passive: true });
    return () => {
      cancelAnimationFrame(demande);
      mesure.disconnect();
      removeEventListener("scroll", planifier);
    };
  }, [chemin]);

  return <div className="sonde" ref={sonde} aria-hidden="true" />;
}
