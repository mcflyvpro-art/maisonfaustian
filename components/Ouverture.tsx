"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import Plateau from "./Plateau";
import type { Atelier, Vue } from "@/lib/atelier";

type Cle = Vue & { t: number; cible: [number, number, number] };

/** Le chemin de la caméra : au ras de la croix de Malte, puis on recule jusqu'à voir la montre entière. */
export const CHEMIN: Cle[] = [
  { t: 0, yaw: -28, pitch: 50, taille: 23, cible: [-1.2, -4.6, 0.6] },
  { t: 0.34, yaw: 16, pitch: 44, taille: 27, cible: [0.4, -2.4, 0.6] },
  { t: 0.68, yaw: 8, pitch: 22, taille: 42, cible: [0, -0.6, 0] },
  { t: 1, yaw: 0, pitch: 0, taille: 62, cible: [0, 0, 0] },
];
const lire = (k: Cle) => [k.yaw, k.pitch, Math.log(k.taille), ...k.cible];

/** Courbe lisse qui passe par chaque étape, sans arrêt entre elles. */
export function etape(t: number): Vue {
  const u = Math.min(1, Math.max(0, t));
  let i = 0;
  while (i < CHEMIN.length - 2 && u > CHEMIN[i + 1].t) i++;
  const a = CHEMIN[i], b = CHEMIN[i + 1], h = b.t - a.t, x = (u - a.t) / h;
  const pente = (j: number) => {
    if (!j || j === CHEMIN.length - 1) return lire(CHEMIN[j]).map(() => 0);
    const p = lire(CHEMIN[j - 1]), n = lire(CHEMIN[j + 1]), d = CHEMIN[j + 1].t - CHEMIN[j - 1].t;
    return p.map((v, k) => (n[k] - v) / d);
  };
  const A = lire(a), B = lire(b), ma = pente(i), mb = pente(i + 1), x2 = x * x, x3 = x2 * x;
  const v = A.map((_, k) => (2 * x3 - 3 * x2 + 1) * A[k] + (x3 - 2 * x2 + x) * h * ma[k] + (-2 * x3 + 3 * x2) * B[k] + (x3 - x2) * h * mb[k]);
  return { yaw: v[0], pitch: v[1], taille: Math.exp(v[2]), cible: [v[3], v[4], v[5]] };
}

/** L'ouverture de l'accueil. On recule en faisant défiler ; la montre marche pendant ce temps. */
export default function Ouverture({ debut, nom, href }: { debut: ReactNode; nom: string; href: string }) {
  const cadre = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const atelier = useRef<Atelier | null>(null);
  const suivre = useRef(() => {});

  useEffect(() => {
    let demande = 0;
    const lire = () => {
      demande = 0;
      const el = cadre.current, s = scene.current;
      if (!el || !s) return;
      const r = el.getBoundingClientRect(), course = r.height - s.offsetHeight;
      const u = Math.min(1, Math.max(0, -r.top / Math.max(1, course * 0.86)));
      const v = etape(u), a = s.clientWidth / s.clientHeight;
      // sur une tablette debout, on recule un peu plus pour laisser la place au nom
      if (a > 0.58 && a < 1) v.taille *= 1 + 0.3 * u;
      atelier.current?.viser(v);
      s.toggleAttribute("data-parti", u > 0.03);
      s.toggleAttribute("data-arrive", u > 0.985);
    };
    const planifier = () => { if (!demande) demande = requestAnimationFrame(lire); };
    suivre.current = lire;
    lire();
    addEventListener("scroll", planifier, { passive: true });
    addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(demande);
      removeEventListener("scroll", planifier);
      removeEventListener("resize", planifier);
    };
  }, []);

  return (
    <div className="ouverture3d" ref={cadre}>
      <div className="ouverture3d-scene" ref={scene}>
        <Plateau
          habit={HABIT} vue={CHEMIN[0]} tourner={false} preload
          affiche={{ pc: "/images/ouverture.webp", tel: "/images/ouverture-tel.webp" }}
          alt="La croix de Malte et le doigt qui la pousse, au cœur de la montre L’Instant"
          onAtelier={(a) => { atelier.current = a; a?.raideur(70); suivre.current(); }}
        />
        <div className="ouverture3d-debut">{debut}</div>
        <div className="ouverture3d-fin">
          <h2 className="titre">{nom}</h2>
          <Link className="lien" href={href}>Voir la montre</Link>
        </div>
      </div>
    </div>
  );
}
const HABIT = { modele: "instant", boite: "acier", bracelet: "pellicule", gravure: "" } as const;
