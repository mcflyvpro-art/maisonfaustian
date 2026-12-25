"use client";

import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { image } from "./Montre";
import { Pastilles, Segments } from "./Options";
import Plateau from "./Plateau";
import { Porte } from "./Porte";
import type { Atelier, Vue } from "@/lib/atelier";
import {
  boites, bracelets, euros, GRAVURE_MAX, modeles, nettoyerGravure, nommer, parId, PRIX_GRAVURE, prixMontre, tailles, TAILLES,
  type Boite, type Choix, type Taille,
} from "@/lib/catalogue";
import { useChoix } from "@/lib/choix";
import { usePanier } from "@/lib/panier";

const VUES: Record<"face" | "biais" | "profil" | "dos", { nom: string; vue: Vue }> = {
  face: { nom: "Face", vue: { yaw: 0, pitch: 0, taille: 60, cible: [0, 0, 0] } },
  biais: { nom: "Biais", vue: { yaw: -32, pitch: 32, taille: 70, cible: [0, -1, -12] } },
  profil: { nom: "Profil", vue: { yaw: -82, pitch: 6, taille: 66, cible: [0, 0, -20] } },
  dos: { nom: "Dos", vue: { yaw: 180, pitch: 0, taille: 54, cible: [0, 0, -4] } },
};
type NomVue = keyof typeof VUES | "poignet";
const NOMS = [...(Object.keys(VUES) as (keyof typeof VUES)[]).map((id) => ({ id: id as NomVue, nom: VUES[id].nom })), { id: "poignet" as NomVue, nom: "Poignet" }];

/** La montre en 3D et ses options. Avec `libre`, on choisit aussi le modèle. */
export default function Configurateur({ depart, libre = false, texte }: { depart: Choix; libre?: boolean; texte?: ReactNode }) {
  const [c, regler] = useChoix(depart);
  const [vue, setVue] = useState<NomVue | null>("face");
  const [porte, setPorte] = useState(false);
  const [alheure, setAlheure] = useState(false);
  const atelier = useRef<Atelier | null>(null);
  const { ajouter } = usePanier();
  const idGravure = useId();
  const plusBracelet = bracelets[c.bracelet].prix;

  const aller = (n: NomVue) => {
    const a = atelier.current;
    setVue(n);
    // la photo n'est chargée qu'à la première demande ; dessous, la 3D se repose
    if (n === "poignet") { setPorte(true); a?.montrer(false); return; }
    if (!a) return;
    a.montrer(true);
    a.raideur(13);
    a.derouler(n === "dos");
    a.viser(VUES[n].vue);
  };

  return (
    <div className="configurateur">
      <div className="vitrine" data-porte={vue === "poignet" || undefined}>
        <Plateau
          className="vitrine-plateau" habit={c} vue={VUES.face.vue} preload sizes="(max-width: 760px) 100vw, 60vw"
          affiche={{ pc: image(depart) }} alt={`${nommer(c)}, en trois dimensions`}
          onAtelier={(a) => { atelier.current = a; }}
        />
        {porte && <Porte choix={c} sizes="(max-width: 760px) 160vw, 70vw" className="vitrine-porte" />}
        <div className="vitrine-vues" role="group" aria-label="Vues de la montre">
          {NOMS.map((n) => <button key={n.id} type="button" aria-pressed={vue === n.id} onClick={() => aller(n.id)}>{n.nom}</button>)}
        </div>
        <button type="button" className="vitrine-heure" disabled={alheure} onClick={() => { atelier.current?.alheure(); setAlheure(true); if (vue === "dos") aller("face"); }}>
          {alheure ? "Elle est à votre heure" : "Mettre à l’heure"}
        </button>
      </div>

      <div className="options">
        <div className="options-tete">
          <h1>{nommer(c)}</h1>
          <p className="prix" aria-live="polite">{euros(prixMontre(c))}</p>
        </div>
        {libre ? <div className="options-texte"><p>{parId(c.modele).phrase}</p></div> : texte}

        {libre && <Segments titre="Modèle" valeur={c.modele} options={modeles.map((m) => ({ id: m.id, nom: m.nom }))} change={(modele) => regler({ modele })} />}

        <Segments<Boite> titre="Boîte" note={c.boite !== parId(c.modele).choix.boite && boites[c.boite].prix ? `+ ${euros(boites[c.boite].prix)}` : undefined}
          valeur={c.boite} options={(["acier", "noir"] as Boite[]).map((id) => ({ id, nom: boites[id].nom }))} change={(boite) => regler({ boite })} />

        <Pastilles valeur={c.bracelet} boite={c.boite} note={plusBracelet ? `, + ${euros(plusBracelet)}` : ""}
          change={(bracelet) => { regler({ bracelet }); if (vue !== "biais" && vue !== "poignet") aller("biais"); }} />

        <Segments<Taille> titre="Taille" note={tailles[c.taille].texte} valeur={c.taille} options={TAILLES.map((t) => ({ id: t, nom: `${t}\u00a0mm` }))} change={(taille) => { regler({ taille }); if (vue !== "poignet") aller("poignet"); }} />

        <div className="choix">
          <label className="legende" htmlFor={idGravure}>Gravure au dos <span>+ {euros(PRIX_GRAVURE)}, facultative</span></label>
          <input id={idGravure} className="champ" type="text" value={c.gravure} maxLength={GRAVURE_MAX} autoComplete="off" placeholder="Votre phrase à la place de la nôtre"
            onFocus={() => aller("dos")} onChange={(e) => regler({ gravure: nettoyerGravure(e.target.value) })} />
          <p className="aide">{c.gravure ? `${GRAVURE_MAX - c.gravure.length} signes restants. Une montre gravée n’est ni reprise ni échangée.` : `${GRAVURE_MAX} signes au plus. Elle s’écrit sur la montre pendant que vous tapez.`}</p>
        </div>

        <button type="button" className="bouton" onClick={() => ajouter({ type: "montre", choix: { ...c, gravure: c.gravure.trim() }, quantite: 1 })}>
          Ajouter au panier
        </button>
        <ul className="garanties">
          <li>Livraison offerte et assurée en France</li>
          <li>14 jours pour changer d’avis</li>
          <li><Link className="lien-texte" href="/guide-des-tailles">Voir la montre à sa taille réelle</Link></li>
        </ul>
      </div>
    </div>
  );
}
