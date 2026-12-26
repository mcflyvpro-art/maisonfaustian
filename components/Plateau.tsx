"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { Atelier, Habit, Vue } from "@/lib/atelier";

/**
 * Un plateau de studio avec la montre en 3D dessus.
 *
 * Une image faite avec la même lumière et le même cadrage est là dès le départ ; la montre en direct paraît dessus quand
 * elle est prête. Si l'appareil ne sait pas dessiner en 3D, l'image reste. Rien n'est chargé avant d'approcher de l'écran,
 * et rien n'est dessiné quand on ne la voit pas.
 */
export default function Plateau({ habit, vue, affiche, alt, className = "", tourner = true, borne, onAtelier, sizes = "100vw", preload = false, dessous, children }: {
  habit: Habit;
  /** vue de départ, avant toute commande */
  vue: Vue;
  affiche?: { pc: string; tel?: string };
  /** à la place de l'affiche : ce que l'on voit tant que la 3D n'est pas prête */
  dessous?: ReactNode;
  alt: string;
  className?: string;
  tourner?: boolean;
  /** inclinaison la plus forte, en degrés */
  borne?: number;
  onAtelier?: (a: Atelier | null) => void;
  sizes?: string;
  preload?: boolean;
  children?: ReactNode;
}) {
  const cadre = useRef<HTMLDivElement>(null);
  const atelier = useRef<Atelier | null>(null);
  const { modele, boite, bracelet } = habit;
  const cours = useRef({ habit, vue, onAtelier });
  cours.current = { habit, vue, onAtelier };

  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    let vivant = true, enRoute = false, pres = false, vu = false, essais = 0;
    let attente: ReturnType<typeof setTimeout> | undefined;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fermer = () => {
      el.removeAttribute("data-pret");
      cours.current.onAtelier?.(null);
      atelier.current?.jeter();
      atelier.current = null;
    };
    const ouvrir = async () => {
      if (enRoute || atelier.current || !pres || !vivant) return;
      // une page en arrière-plan n'a pas droit à la 3D : on attend son retour
      if (document.hidden) return document.addEventListener("visibilitychange", ouvrir, { once: true });
      enRoute = true;
      let a: Atelier | null = null;
      try {
        const { Atelier } = await import("@/lib/atelier");
        if (!vivant) return;
        const toile = document.createElement("canvas");
        toile.setAttribute("aria-hidden", "true");
        a = new Atelier(toile, cours.current.habit);
        a.calme = calme;
        // le téléphone peut couper la 3D à tout moment : l'image revient, et on rouvre
        a.moteur.adieu.add(() => { if (!vivant) return; if (atelier.current) fermer(); attente = setTimeout(ouvrir, 400); });
        a.montrer(false);
        a.taillePlace(el.clientWidth, el.clientHeight);
        a.viser(cours.current.vue, true);
        await a.charger(cours.current.habit);
        if (!vivant || a.moteur.mort) throw new Error("trop tard");
        el.querySelector(".plateau-toile")!.replaceChildren(toile);
        atelier.current = a;
        a.taillePlace(el.clientWidth, el.clientHeight);
        a.animer(!calme);
        cours.current.onAtelier?.(a);
        a.dessiner(0);
        a.montrer(vu);
        el.toggleAttribute("data-pret", true);
        essais = 0;
      } catch {
        a?.jeter();
        // réseau coupé ou 3D refusée : deux autres essais, puis l'image reste
        if (vivant && essais++ < 2) attente = setTimeout(ouvrir, 1500 * essais);
      } finally {
        enRoute = false;
      }
    };
    const approche = new IntersectionObserver(([e]) => { pres = e.isIntersecting; if (pres) ouvrir(); }, { rootMargin: "120% 0px" });
    const regard = new IntersectionObserver(([e]) => { vu = e.isIntersecting; atelier.current?.montrer(vu); });
    const taille = new ResizeObserver(() => atelier.current?.taillePlace(el.clientWidth, el.clientHeight));
    approche.observe(el);
    regard.observe(el);
    taille.observe(el);
    return () => {
      vivant = false;
      clearTimeout(attente);
      document.removeEventListener("visibilitychange", ouvrir);
      approche.disconnect();
      regard.disconnect();
      taille.disconnect();
      fermer();
    };
  }, []);

  useEffect(() => {
    const a = atelier.current;
    if (!a) return;
    const h = { modele, boite, bracelet };
    if (a.habit.modele !== modele) a.charger(h).catch(() => {});
    else a.vetir(h);
  }, [modele, boite, bracelet]);

  // tourner : à la souris dans tous les sens ; au doigt de gauche à droite, pour laisser la page défiler
  const geste = useRef<{ id: number; x: number; y: number; vx: number; vy: number; t: number; bouge: boolean } | null>(null);
  const main = tourner && {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button) return;
      geste.current = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: e.timeStamp, bouge: false };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const g = geste.current, a = atelier.current;
      if (!g || !a || g.id !== e.pointerId) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.bouge) {
        if (Math.hypot(dx, dy) < 4) return;
        g.bouge = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        a.raideur(160);
        cadre.current?.toggleAttribute("data-tenu", true);
      }
      const dt = Math.max(1, e.timeStamp - g.t);
      g.vx = 0.7 * g.vx + (0.3 * dx) / dt; g.vy = 0.7 * g.vy + (0.3 * dy) / dt;
      Object.assign(g, { x: e.clientX, y: e.clientY, t: e.timeStamp });
      a.tourner(-dx * 0.42, e.pointerType === "touch" ? 0 : -dy * 0.36, borne);
    },
    onPointerUp: (e: React.PointerEvent) => {
      const g = geste.current, a = atelier.current;
      geste.current = null;
      if (!g || !a || !g.bouge) return;
      cadre.current?.removeAttribute("data-tenu");
      a.raideur(14);
      if (e.timeStamp - g.t < 80) a.tourner(-g.vx * 120, e.pointerType === "touch" ? 0 : -g.vy * 60, borne);
    },
    onPointerCancel: () => { geste.current = null; cadre.current?.removeAttribute("data-tenu"); atelier.current?.raideur(14); },
    onKeyDown: (e: React.KeyboardEvent) => {
      const p = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
      if (!p || e.target !== e.currentTarget) return;
      e.preventDefault();
      atelier.current?.tourner(p[0], p[1], borne);
    },
    tabIndex: 0,
    role: "group",
    "aria-label": `${alt}. Les flèches du clavier la font tourner.`,
  };

  return (
    <div className={`plateau ${className}`} ref={cadre} data-tourne={tourner || undefined} {...(main || {})}>
      <div className="plateau-affiche">
        {dessous}
        {affiche?.tel && <Image className="vue-tel" src={affiche.tel} alt={alt} fill sizes={sizes} preload={preload} />}
        {affiche && <Image className={affiche.tel ? "vue-pc" : undefined} src={affiche.pc} alt={alt} fill sizes={sizes} preload={preload} />}
      </div>
      <div className="plateau-toile" />
      {children}
    </div>
  );
}
