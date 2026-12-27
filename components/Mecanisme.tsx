"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Plateau from "./Plateau";
import type { Atelier, Vue } from "@/lib/atelier";
import { habiller, RESERVE, type Modele } from "@/lib/catalogue";

const nombre = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: n < 10 ? 1 : 0 }).format(n);

const JEUX: Record<Modele["id"], { vue: Vue; nom: string; depart: number; dire: (v: number) => string; agir: (a: Atelier, v: number) => void }> = {
  instant: {
    vue: { yaw: -16, pitch: 40, taille: 45, cible: [0, 0, 0] },
    nom: "Vitesse de la croix",
    depart: 0,
    dire: (v) => { const s = 1440 ** v; return s < 1.02 ? "Une image par minute" : s < 60 ? `${nombre(s)} images par minute` : s < 90 ? "Une image par seconde" : `${nombre(s / 60)} images par seconde`; },
    agir: (a, v) => a.accelerer(1440 ** v),
  },
  noir: {
    vue: { yaw: 18, pitch: 38, taille: 45, cible: [0, 0, 0] },
    nom: "Vitesse de l’obturateur",
    depart: 0,
    dire: (v) => { const s = 300 ** v; return s < 1.02 ? "Un tour par minute" : s < 60 ? `${nombre(s)} tours par minute` : s < 90 ? "Un tour par seconde" : `${nombre(s / 60)} tours par seconde`; },
    agir: (a, v) => a.accelerer(300 ** v),
  },
  seance: {
    vue: { yaw: -18, pitch: 40, taille: 45, cible: [0, 0, 0] },
    nom: "Film restant sur la bobine du haut",
    depart: 0.21,
    dire: (v) => { const h = Math.round(RESERVE * (1 - v)); return h > RESERVE - 1 ? "La montre vient d’être remontée" : h < 1 ? "Tout le film est passé en bas" : `Il reste ${h} heure${h > 1 ? "s" : ""}`; },
    agir: (a, v) => a.remplir(1 - v),
  },
};

/** Le mécanisme de chaque montre, avec une commande pour jouer avec lui. */
export default function Mecanisme({ modele, children }: { modele: Modele; children: ReactNode }) {
  const jeu = JEUX[modele.id];
  const [v, setV] = useState(jeu.depart);
  const atelier = useRef<Atelier | null>(null);
  const valeur = useRef(v);
  const id = useId();
  return (
    <div className="mecanisme">
      <Plateau lance="mecanisme"
        className="mecanisme-plateau" habit={habiller(modele.choix)} vue={jeu.vue} borne={70}
        affiche={{ pc: `/images/5/mecanisme-${modele.id}.webp`, tel: `/images/5/mecanisme-${modele.id}-tel.webp` }}
        alt={`Le mécanisme de la montre ${modele.nom}`}
        onAtelier={(a) => { atelier.current = a; if (a) jeu.agir(a, valeur.current); }}
      />
      <div className="mecanisme-texte">{children}</div>
      <div className="mecanisme-commande">
        <label htmlFor={id} aria-live="polite">{jeu.dire(v)}</label>
        <input id={id} type="range" min={0} max={1} step={0.005} value={v} aria-label={jeu.nom} aria-valuetext={jeu.dire(v)}
          onChange={(e) => { const n = Number(e.target.value); setV(n); valeur.current = n; if (atelier.current) jeu.agir(atelier.current, n); }} />
      </div>
    </div>
  );
}
