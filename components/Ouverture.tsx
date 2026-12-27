"use client";

import { fichier3d } from "@/lib/version3d";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { preload } from "react-dom";
import Plateau from "./Plateau";
import type { Atelier } from "@/lib/atelier";
import { CHEMIN, etape } from "@/lib/atelier/course";
import { dodo, lancement } from "@/lib/lancement";

// le moteur 3D part avec la page : il est là avant même que React ait fini de la réveiller
if (typeof window !== "undefined" && location.pathname === "/") import("@/lib/atelier").catch(() => {});

/** Images de la même course, une tous les quarts : elles suivent le doigt si la 3D ne vient pas (connexion lente, appareil trop ancien). */
const REPERES = [0, 0.25, 0.5, 0.75, 1];
/** D'où part la montre quand le rideau se lève : un peu plus près et un peu plus penchée. */
const DEPART = { ...CHEMIN[0], yaw: -46, pitch: 57, taille: 16.5 };

/** L'ouverture de l'accueil. On recule en faisant défiler ; la montre marche pendant ce temps. */
export default function Ouverture({ debut, nom, href }: { debut: ReactNode; nom: string; href: string }) {
  const cadre = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const atelier = useRef<Atelier | null>(null);
  const suivre = useRef(() => {});
  const [images, setImages] = useState(false);
  const bouge = useRef(0);
  // les fichiers de la montre partent avec la page, sans attendre le reste
  preload(fichier3d("commun"), { as: "fetch", crossOrigin: "anonymous" });
  preload(fichier3d("instant"), { as: "fetch", crossOrigin: "anonymous" });
  preload(fichier3d("dos"), { as: "fetch", crossOrigin: "anonymous" });

  useEffect(() => {
    let demande = 0, dernier = -1, doux = false;
    const lire = () => {
      demande = 0;
      const el = cadre.current, s = scene.current;
      if (!el || !s) return;
      const r = el.getBoundingClientRect(), course = r.height - s.offsetHeight - parseFloat(getComputedStyle(el).paddingTop);
      const u = Math.min(1, Math.max(0, -r.top / Math.max(1, course * 0.86)));
      s.toggleAttribute("data-parti", u > 0.03);
      s.toggleAttribute("data-arrive", u > 0.97);
      const a = s.clientWidth / s.clientHeight, v = etape(u, a);
      if (atelier.current) {
        if (lancement.devant && u < 0.02 && !atelier.current.calme) return atelier.current.viser({ ...DEPART, taille: DEPART.taille * (v.taille / CHEMIN[0].taille) }, true);
        // au premier geste, la montre cesse d'arriver et suit le doigt
        if (doux && u > 0.004) { doux = false; atelier.current.raideur(26); setTimeout(() => atelier.current?.raideur(70), 420); }
        return atelier.current.viser(v);
      }
      if (u === dernier) return;
      dernier = u;
      s.querySelectorAll<HTMLElement>(".ouverture3d-repere").forEach((o, k) => {
        const x = u * (REPERES.length - 1) - k + 1, vu = Math.min(1, Math.max(0, x));
        o.style.opacity = String(k ? vu * vu * (3 - 2 * vu) : 1);
        o.style.transform = `scale(${Math.max(1, etape(REPERES[k], a).taille / v.taille).toFixed(4)})`;
      });
    };
    const planifier = () => { bouge.current = performance.now(); if (!demande) demande = requestAnimationFrame(lire); };
    suivre.current = () => { dernier = -1; lire(); };
    lire();
    let avant = lancement.etat;
    const rideau = () => {
      const e = lancement.etat;
      if (e === avant) return;
      avant = e;
      // la montre n'est pas venue à temps : les images prennent sa place
      if (e === "plein" && !atelier.current) return setImages(true);
      if (e !== "leve" || !atelier.current) return;
      doux = true;
      atelier.current.raideur(3.2);
      lire();
    };
    const taire = lancement.ecouter(rideau);
    if (!lancement.devant) setImages(true);
    addEventListener("scroll", planifier, { passive: true });
    addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(demande);
      taire();
      removeEventListener("scroll", planifier);
      removeEventListener("resize", planifier);
    };
  }, []);

  return (
    <div className="ouverture3d" ref={cadre}>
      <div className="ouverture3d-scene" ref={scene}>
        <Plateau
          habit={HABIT} vue={CHEMIN[0]} tourner={false}
          alt="La croix de Malte et le doigt qui la pousse, au cœur de la montre L’Instant"
          lance="ouverture" chauffe={CHEMIN}
          // jamais d'échange pendant que l'on défile
          moment={async () => { while (performance.now() - bouge.current < 450) await dodo(120); }}
          dessous={!images ? <noscript><picture className="ouverture3d-repere"><source media="(max-width: 760px), (max-aspect-ratio: 10/11)" srcSet="/images/5/ouverture/tel-0.webp" /><img src="/images/5/ouverture/pc-0.webp" alt="La croix de Malte et le doigt qui la pousse, au cœur de la montre L’Instant" /></picture></noscript> : REPERES.map((_, k) => (
            <picture key={k} className="ouverture3d-repere">
              <source media="(max-width: 760px), (max-aspect-ratio: 10/11)" srcSet={`/images/5/ouverture/tel-${k}.webp`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/5/ouverture/pc-${k}.webp`} alt={k ? "" : "La croix de Malte et le doigt qui la pousse, au cœur de la montre L’Instant"} fetchPriority={k ? "low" : "high"} decoding="async" onLoad={() => { suivre.current(); if (!k) lancement.pret("images"); }} />
            </picture>
          ))}
          onAtelier={(a) => {
            atelier.current = a;
            if (!a) return suivre.current();
            // la montre arrive exactement là où en est la page, puis suit le doigt
            a.raideur(70); suivre.current(); a.sauter();
          }}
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
const HABIT = { modele: "instant", boite: "acier", bracelet: "cuir-noir" } as const;
