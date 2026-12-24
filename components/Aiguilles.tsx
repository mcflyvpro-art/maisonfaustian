"use client";

import { useEffect, useRef } from "react";
import { clarte } from "@/lib/lumiere";
import { NOM } from "@/lib/nom";
import type { Lumiere } from "@/lib/montres";

type Props = {
  lumiere: Lumiere;
  petiteSeconde?: boolean;
  encre?: string;
  /** opacité de l'ombre portée des aiguilles sur le cadran */
  ombre?: number;
};

// Heure affichée avant que le navigateur ne donne la sienne : 10 h 08, la pose classique des montres.
const POSE = { h: 304, m: 48, s: 216 };

const f = (n: number) => n.toFixed(3);

/** Une aiguille dauphine : deux facettes séparées par une arête, pointe vers midi. */
function facettes(L: number, l: number, queue: number, base: number) {
  return {
    droite: `M0 ${f(queue)}L${f(l / 2)} ${f(-base)}L0 ${f(-L)}Z`,
    gauche: `M0 ${f(queue)}L${f(-l / 2)} ${f(-base)}L0 ${f(-L)}Z`,
    entiere: `M0 ${f(queue)}L${f(l / 2)} ${f(-base)}L0 ${f(-L)}L${f(-l / 2)} ${f(-base)}Z`,
  };
}

const HEURE = facettes(0.9, 0.165, 0.2, 0.13);
const MINUTE = facettes(1.36, 0.135, 0.22, 0.13);
const SECONDE = facettes(1.44, 0.022, 0.38, 0);
const PETITE = facettes(0.33, 0.032, 0.1, 0.02);

/** Les aiguilles et le nom, posés sur l'image du cadran. L'unité est celle du modèle 3D (rayon du cadran : 1.6). */
export default function Aiguilles({ lumiere, petiteSeconde = false, encre, ombre = 0.2 }: Props) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const q = (n: string) => el.querySelectorAll<SVGElement>(`[data-a="${n}"]`);
    const parts = (["h", "m", "s"] as const).map((n) => ({
      n,
      groupes: q(n),
      droite: el.querySelector<SVGElement>(`[data-f="${n}d"]`),
      gauche: el.querySelector<SVGElement>(`[data-f="${n}g"]`),
    }));
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const poser = () => {
      const d = new Date();
      // huit pas par seconde, comme une montre mécanique
      const s = d.getSeconds() + (calme ? 0 : Math.floor(d.getMilliseconds() / 125) / 8);
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      const angles = { h: h * 30, m: m * 6, s: s * 6 };
      for (const p of parts) {
        const a = angles[p.n];
        p.groupes.forEach((g) => g.setAttribute("transform", `rotate(${a.toFixed(2)})`));
        p.droite?.setAttribute("fill", clarte(lumiere, a + 90));
        p.gauche?.setAttribute("fill", clarte(lumiere, a - 90));
      }
    };

    let id: ReturnType<typeof setInterval> | undefined;
    const vue = new IntersectionObserver(([e]) => {
      clearInterval(id);
      id = undefined;
      if (e.isIntersecting) {
        poser();
        id = setInterval(poser, calme ? 1000 : 125);
      }
    });
    vue.observe(el);
    return () => {
      vue.disconnect();
      clearInterval(id);
    };
  }, [lumiere]);

  const main = (n: "h" | "m" | "s", forme: ReturnType<typeof facettes>, angle: number) => (
    <g data-a={n} transform={`rotate(${angle})`}>
      <path data-f={`${n}d`} d={forme.droite} fill={clarte(lumiere, angle + 90)} />
      <path data-f={`${n}g`} d={forme.gauche} fill={clarte(lumiere, angle - 90)} />
    </g>
  );
  const ombrer = (n: "h" | "m" | "s", forme: ReturnType<typeof facettes>, angle: number, haut: number) => (
    <g transform={`translate(${f(haut * 0.55)} ${f(haut * 0.45)})`}>
      <g data-a={n} transform={`rotate(${angle})`}>
        <path d={forme.entiere} />
      </g>
    </g>
  );

  return (
    <svg ref={svg} className="aiguilles" viewBox="-1.6 -1.6 3.2 3.2" aria-hidden="true">
      {encre && <path d={NOM} fill={encre} transform="translate(0 -.7)" />}
      {ombre > 0 && (
        <g fill="#000" opacity={ombre}>
          {petiteSeconde && <g transform="translate(0 .74)">{ombrer("s", PETITE, POSE.s, 0.02)}</g>}
          {ombrer("h", HEURE, POSE.h, 0.045)}
          {ombrer("m", MINUTE, POSE.m, 0.08)}
          {!petiteSeconde && ombrer("s", SECONDE, POSE.s, 0.11)}
        </g>
      )}
      {petiteSeconde && (
        <g transform="translate(0 .74)">
          {main("s", PETITE, POSE.s)}
          <circle r=".03" fill={clarte(lumiere, 315)} />
        </g>
      )}
      {main("h", HEURE, POSE.h)}
      {main("m", MINUTE, POSE.m)}
      {!petiteSeconde && main("s", SECONDE, POSE.s)}
      <circle r=".058" fill={clarte(lumiere, 135)} />
      <circle r=".045" fill={clarte(lumiere, 315)} />
    </svg>
  );
}
