"use client";

import { useEffect, useRef } from "react";
import { Pellicule } from "@/lib/pellicule";
import { Projecteur } from "@/lib/projecteur";

const IMAGES = 51;
/** déplacement maximal d'une pièce entre deux images, en fraction de la hauteur (outils/montre-3d/mouvement.py) */
const FORCE = 0.04;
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
    if (!p || !s || !c) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let projecteur: Projecteur | null = null;
    let film: Pellicule | null = null;
    let demande = 0;
    let instant = 0;
    let tete = -1;
    let vue = "";
    const rendre = (t: number) => {
      demande = 0;
      const dt = Math.min(64, t - instant || 16);
      instant = t;
      const course = Math.max(1, p.offsetHeight - s.offsetHeight);
      const avance = calme ? 1 : Math.min(1, Math.max(0, -p.getBoundingClientRect().top / course));
      const k = Math.min(1, avance / 0.75);
      const cible = k * (IMAGES - 1);
      tete = tete < 0 ? cible : tete + (cible - tete) * (1 - Math.exp(-dt / 95));
      if (Math.abs(cible - tete) > 0.002) planifier();
      else tete = cible;
      const paire = film?.avancer(tete);
      if (paire && projecteur) {
        const signe = `${paire.a}|${paire.b}|${paire.t.toFixed(4)}`;
        if (signe !== vue && projecteur.pieces(paire.a, paire.b, paire.t)) vue = signe;
        else if (projecteur.perdu) film?.oublier();
        if (paire.encore) planifier();
      }
      s.toggleAttribute("data-ouvert", k > 0.82);
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(rendre);
    };
    let pres = false;
    const commencer = () => {
      projecteur = Projecteur.creer(c, "pieces");
      if (!projecteur) return;
      film = new Pellicule(IMAGES, (i) => `/images/film/e-${String(i).padStart(2, "0")}.webp`, projecteur, planifier);
      const carte = new Image();
      carte.onload = () => {
        projecteur?.cartographier({ image: carte, colonnes: 10, lignes: 5, force: FORCE });
        planifier();
      };
      carte.src = "/images/film/e-mouvement.webp";
    };
    const approche = new IntersectionObserver(
      ([e]) => {
        pres = e.isIntersecting;
        if (pres && !projecteur) commencer();
        if (pres) planifier();
      },
      { rootMargin: "150% 0px" },
    );
    approche.observe(p);
    const suivre = () => pres && planifier();
    c.addEventListener("webglcontextrestored", suivre);
    addEventListener("scroll", suivre, { passive: true });
    return () => {
      film?.fermer();
      approche.disconnect();
      cancelAnimationFrame(demande);
      c.removeEventListener("webglcontextrestored", suivre);
      removeEventListener("scroll", suivre);
    };
  }, []);

  return (
    <div className="eclate" ref={piste}>
      <div className="eclate-scene" ref={scene}>
        <div className="eclate-cadre">
          <canvas ref={toile} width={760} height={1400} role="img" aria-label="La montre ouverte : verre, aiguilles, cadran, boîte, mouvement et fond" />
          <ul>
            {PIECES.map(([nom, y]) => <li key={nom} style={{ top: `${y * 100}%` }}>{nom}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
