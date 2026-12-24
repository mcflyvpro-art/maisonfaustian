"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CADRAN, CADRE, SOL, camera, enCss, produit, projeter, type Format, type M3 } from "@/lib/camera";
import { Pellicule } from "@/lib/pellicule";
import { Projecteur } from "@/lib/projecteur";

const IMAGES = 50;
const PORTRAIT = "(max-width: 760px), (max-aspect-ratio: 10/11)";
/** demi-hauteur et demi-largeur de la montre et de ses bracelets, en unités du modèle 3D */
const DEMI = 4.4;
const LARGE = 3.52;
/** part du défilement consacrée au film ; le reste laisse la montre prendre sa place */
const FIN = 0.74;

const borne = (n: number) => Math.min(1, Math.max(0, n));
const doux = (n: number) => n * n * (3 - 2 * n);
const rampe = (n: number, a: number, b: number) => doux(borne((n - a) / (b - a)));

/**
 * Ouverture filmée : la caméra part de travers, au ras du cadran, et recule jusqu'à la montre entière.
 * Le défilement fait avancer la caméra de façon continue : chaque position a son image, recomposée entre deux prises.
 * L'ombre et la vraie montre sont posées dans la même scène et apparaissent peu à peu, sans raccord visible.
 */
export default function Film({ montre, legende }: { montre: (fini: boolean) => ReactNode; legende: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const affiche = useRef<HTMLPictureElement>(null);
  const plateau = useRef<HTMLDivElement>(null);
  const ombre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const vraie = useRef<HTMLDivElement>(null);
  const nom = useRef<HTMLDivElement>(null);
  const [fini, setFini] = useState(false);

  useEffect(() => {
    const [p, s, af, pl, o, c, v, l] = [piste, scene, affiche, plateau, ombre, toile, vraie, nom].map((r) => r.current as HTMLElement);
    const ecran = c as HTMLCanvasElement;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const projecteur = calme ? null : Projecteur.creer(ecran, "camera");

    let format: Format | "" = "";
    let film: Pellicule | null = null;
    let demande = 0;
    let instant = 0;
    let avance = -1;
    let dessin = "";
    let finie = false;
    // mesures, reprises seulement quand la taille change
    let L = 0;
    let H = 0;
    let course = 1;
    let grand = 1; // grand côté du film à l'écran
    let milieu = 0; // centre du film à l'écran, en hauteur
    let unite = 60;
    let texte = 100;
    let visible = innerHeight;

    const mesurer = () => {
      const f: Format = matchMedia(PORTRAIT).matches ? "p" : "l";
      if (f !== format) {
        format = f;
        dessin = "";
        film?.fermer();
        film = projecteur && new Pellicule(IMAGES, (i) => `/images/film/${f}-${String(i).padStart(2, "0")}.webp`, projecteur, planifier);
      }
      L = s.clientWidth;
      H = s.clientHeight;
      course = Math.max(1, p.offsetHeight - H);
      const d = Math.min(2.5, devicePixelRatio || 1);
      if (ecran.width !== Math.round(L * d) || ecran.height !== Math.round(H * d)) {
        ecran.width = Math.round(L * d);
        ecran.height = Math.round(H * d);
        dessin = "";
      }
      // le film couvre l'écran ; sur un écran haut il se cale en bas, sur un écran large au centre
      const haut = Math.max(H, L * (f === "p" ? 2 : 720 / 1280));
      grand = f === "p" ? haut : (haut * 1280) / 720;
      milieu = f === "p" ? H - haut / 2 : H / 2;
      unite = grand / CADRE[f];
      texte = l.offsetHeight;
      s.style.setProperty("--u", `${unite.toFixed(3)}px`);
      planifier();
    };

    /** Pose un élément à plat dans la scène, à la hauteur voulue. */
    const poser = (e: HTMLElement, m: M3) => {
      const vers: M3 = [grand, 0, L / 2, 0, -grand, milieu, 0, 0, 1];
      const depuis: M3 = [1 / unite, 0, -LARGE, 0, -1 / unite, DEMI, 0, 0, 1];
      e.style.transform = enCss(produit(produit(vers, m), depuis));
    };

    const rendre = (t: number) => {
      demande = 0;
      const dt = Math.min(64, t - instant || 16);
      instant = t;
      let encore = false;

      // la caméra suit le doigt avec un peu d'inertie, comme sur un rail : même très lent, le mouvement reste continu
      const cible = calme ? 1 : borne(scrollY / course);
      avance = avance < 0 ? cible : avance + (cible - avance) * (1 - Math.exp(-dt / 95));
      if (Math.abs(cible - avance) * course > 0.04) encore = true;
      else avance = cible;
      // la barre du navigateur se replie ou se déplie : la composition s'adapte en douceur
      visible += (innerHeight - visible) * (1 - Math.exp(-dt / 110));
      if (Math.abs(innerHeight - visible) > 0.3) encore = true;
      else visible = innerHeight;

      const f = format as Format;
      const u = borne(avance / FIN);
      const vue = camera(f, u);
      const cadran = projeter(vue, CADRAN);

      const paire = film?.avancer(u * (IMAGES - 1));
      if (paire && projecteur) {
        const { a, b, t: k } = paire;
        if (paire.encore) encore = true;
        const loin = Math.abs(a - u * (IMAGES - 1)) > 1.5;
        const signe = `${f}${a}|${b}|${u.toFixed(6)}|${ecran.width}|${ecran.height}`;
        if (signe !== dessin) {
          // les bouts recourbés du bracelet, vus en perspective, sont un peu courts : ils rejoignent peu à peu la vraie montre
          const e = rampe(u, 0.55, 0.96);
          const bouts: [number, number] = [1 - 0.0563 * e, 1 - 0.04 * e];
          const ok = projecteur.camera(a, b, k, loin ? camera(f, a / (IMAGES - 1)) : vue, camera(f, a / (IMAGES - 1)), camera(f, b / (IMAGES - 1)), bouts, [L / 2 / grand, H / 2 / grand, 0, (milieu - H / 2) / grand], f === "p" ? [2, 1] : [1, 1280 / 720]);
          if (ok) {
            dessin = signe;
            s.toggleAttribute("data-parti", true);
          } else if (projecteur.perdu) film?.oublier();
        }
      }

      // l'ombre se lève avec la caméra, puis la vraie montre se substitue au film pendant qu'il recule encore
      const relais = projecteur ? rampe(u, 0.86, 1) : calme ? 1 : rampe(u, 0, 0.5);
      if (u > 0.3) poser(o, projeter(vue, SOL));
      o.style.opacity = rampe(u, 0.34, 0.97).toFixed(4);
      if (u > 0.8 || !projecteur) poser(v, cadran);
      v.style.opacity = relais.toFixed(4);
      v.style.visibility = relais > 0 ? "visible" : "hidden";
      c.style.opacity = relais < 1 ? "1" : "0";
      if (!projecteur) af.style.opacity = (1 - relais).toFixed(4);

      // enfin, la montre et son nom se placent dans la partie réellement visible de l'écran
      const k = calme ? 1 : rampe(avance, FIN - 0.12, 0.88);
      const centre = milieu - (grand * cadran[5]) / cadran[8];
      if (f === "p") {
        const marge = Math.max(14, visible * 0.022);
        const bas = Math.max(26, visible * 0.045);
        const ecart = 20;
        const place = visible - marge - bas - ecart - texte;
        const finale = Math.min(1.08, place / (2 * DEMI * unite), (L * 0.94) / (5.3 * unite));
        const reste = Math.max(0, place - 2 * DEMI * unite * finale) / 2;
        const haut = marge + reste;
        const echelle = 1 + (finale - 1) * k;
        const y = (haut + DEMI * unite * finale - centre) * k;
        pl.style.transform = k > 0 ? `translate3d(0, ${(centre + y - centre * echelle).toFixed(3)}px, 0) translateX(${((L / 2) * (1 - echelle)).toFixed(3)}px) scale(${echelle.toFixed(5)})` : "";
        l.style.transform = `translate3d(0, ${(haut + 2 * DEMI * unite * finale + ecart).toFixed(1)}px, 0)`;
      } else {
        pl.style.transform = "";
        l.style.transform = "";
      }

      s.toggleAttribute("data-nom", avance > 0.81);
      const fin = calme || avance > FIN + 0.03;
      if (fin !== finie) {
        finie = fin;
        setFini(fin);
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
    const reprise = () => planifier();
    ecran.addEventListener("webglcontextrestored", reprise);
    addEventListener("scroll", planifier, { passive: true });
    addEventListener("resize", planifier);
    return () => {
      film?.fermer();
      cancelAnimationFrame(demande);
      mesure.disconnect();
      ecran.removeEventListener("webglcontextrestored", reprise);
      removeEventListener("scroll", planifier);
      removeEventListener("resize", planifier);
    };
  }, []);

  return (
    <div className="film" ref={piste}>
      <div className="film-scene" ref={scene}>
        <picture className="film-affiche" ref={affiche}>
          <source media={PORTRAIT} srcSet="/images/film/affiche-p.webp" />
          <img src="/images/film/affiche-l.webp" alt="" fetchPriority="high" />
        </picture>
        <div className="film-plateau" ref={plateau}>
          <div className="film-pose film-ombre" ref={ombre}>
            <div className="montre-ombre"><Image src="/images/c/ombre.webp" alt="" fill sizes="(max-width: 760px) 150vw, 80vw" loading="eager" /></div>
          </div>
          <canvas ref={toile} className="film-toile" aria-hidden="true" />
          <div className="film-pose film-montre" ref={vraie}>{montre(fini)}</div>
        </div>
        <div className="film-legende" ref={nom}><div>{legende}</div></div>
      </div>
    </div>
  );
}
