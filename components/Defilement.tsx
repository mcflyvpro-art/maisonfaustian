"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { lancement } from "@/lib/lancement";

/**
 * Le défilement du site, en un seul endroit.
 *
 * Le mouvement des pans est fait par le navigateur (position: sticky), rien n'est redessiné pendant qu'on défile.
 * Ici on ne règle que des opacités et des transformations, posées directement sur les quelques calques concernés,
 * à partir de mesures prises une fois pour toutes :
 *   q : de 0 à 1 quand un pan arrive (flou et ombre devant son bord, s'il en a un) ;
 *   p : de 0 à 1 quand le suivant recouvre un pan collé (il recule et s'assombrit) ;
 *   data-glisse : photo qui défile un peu moins vite que son cadre ;
 *   data-sombre et data-pose sur <html> : l'en-tête est transparent tout en haut de la page, puis se pose en barre claire.
 *   Il ne bouge plus jamais ensuite, quel que soit le sens ou la vitesse du défilement.
 */
type Pan = { el: HTMLElement; haut: number; colle: number; arc: number; fixe: boolean; sombre: boolean; q: number; p: number; proche: boolean; flou: HTMLElement | null; ombre: HTMLElement | null; fond: HTMLElement | null; voile: HTMLElement | null };
type Glisse = { el: HTMLElement; image: HTMLElement; haut: number; h: number; t: number };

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
  // le rideau du lancement ne sert qu'à l'arrivée sur le site
  useEffect(() => { lancement.passe = true; }, []);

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
    let glisses: Glisse[] = [];
    let ecran = innerHeight;
    let arc = 0;
    let demande = 0;
    let pose = false;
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
          el, haut: y, colle, arc: el.classList.contains("vague") && i ? arc : 0, fixe, sombre: el.dataset.ton === "sombre", q: -1, p: -1, proche: false,
          flou: el.querySelector(":scope > .pan-fusion"),
          ombre: el.querySelector(":scope > .pan-ombre"),
          fond: el.querySelector(":scope > .pan-corps > .pan-fond"),
          voile: el.querySelector(":scope > .pan-corps > .pan-voile"),
        };
        y += h;
        if (fixe) el.style.setProperty("--haut", `${colle}px`);
        return pan;
      });
      glisses = calme ? [] : [...document.querySelectorAll<HTMLElement>("[data-glisse]")].flatMap((el) => {
        const image = el.firstElementChild as HTMLElement | null;
        const r = el.getBoundingClientRect();
        return image ? [{ el, image, haut: r.top + scrollY, h: r.height, t: NaN }] : [];
      });
      lire();
    };

    const lire = () => {
      demande = 0;
      const y = Math.max(0, scrollY);
      dernier.current = y;
      let courant = 0;
      const hauts = pans.map((p) => (p.fixe ? Math.max(p.haut - y, p.colle) : p.haut - y));
      pans.forEach((_, i) => {
        if (hauts[i] <= ecran * 0.5) courant = i;
      });
      pans.forEach((pan, i) => {
        const s = pans[i + 1];
        const q = i ? borne((ecran - hauts[i]) / (ecran + arc)) : 1;
        const p = s && pan.fixe ? borne((ecran - hauts[i + 1]) / (ecran + arc)) : 0;
        const proche = Math.abs(i - courant) < 2;
        if (Math.abs(q - pan.q) > 0.0004 || (q !== pan.q && (q === 0 || q === 1))) {
          pan.q = q;
          if (pan.flou) pan.flou.style.opacity = Math.min(1, q * 4).toFixed(4);
          if (pan.ombre) pan.ombre.style.opacity = Math.min(1, q * 5).toFixed(4);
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
      for (const g of glisses) {
        const t = borne((y + ecran - g.haut) / (ecran + g.h));
        if (t === g.t) continue;
        g.t = t;
        // l'image dépasse son cadre de 7 % en haut et en bas : elle ne laisse jamais de vide
        g.image.style.transform = `translate3d(0, ${((t - 0.5) * 12).toFixed(3)}%, 0)`;
      }
      // deux seuils différents : autour du haut de la page, la barre ne peut pas clignoter
      const suite = pose ? y > 6 : y > 32;
      if (suite !== pose || !racine.hasAttribute("data-lu")) {
        pose = suite;
        racine.toggleAttribute("data-pose", pose);
      }
      racine.toggleAttribute("data-lu", true);
      racine.toggleAttribute("data-sombre", !!pans[0]?.sombre);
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
