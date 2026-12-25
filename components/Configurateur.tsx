"use client";

import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { image } from "./Montre";
import Plateau from "./Plateau";
import type { Atelier, Vue } from "@/lib/atelier";
import {
  boites, bracelets, BRACELETS, euros, GRAVURE_MAX, modeles, nettoyerGravure, nommer, parId, PRIX_GRAVURE, prixMontre, tailles, TAILLES,
  type Boite, type Bracelet, type Choix, type Taille,
} from "@/lib/catalogue";
import { usePanier } from "@/lib/panier";

const VUES: Record<"face" | "biais" | "profil" | "dos", { nom: string; vue: Vue }> = {
  face: { nom: "Face", vue: { yaw: 0, pitch: 0, taille: 60, cible: [0, 0, 0] } },
  biais: { nom: "Biais", vue: { yaw: -32, pitch: 32, taille: 70, cible: [0, -1, -12] } },
  profil: { nom: "Profil", vue: { yaw: -82, pitch: 6, taille: 66, cible: [0, 0, -20] } },
  dos: { nom: "Dos", vue: { yaw: 180, pitch: 0, taille: 54, cible: [0, 0, -4] } },
};
type NomVue = keyof typeof VUES;

function Segments<V extends string | number>({ titre, note, valeur, options, change }: { titre: string; note?: string; valeur: V; options: { id: V; nom: string }[]; change: (v: V) => void }) {
  const nom = useId();
  return (
    <fieldset className="choix">
      <legend>{titre} {note && <span>{note}</span>}</legend>
      <div className="segments">
        {options.map((o) => (
          <label key={o.id}>
            <input type="radio" name={nom} checked={o.id === valeur} onChange={() => change(o.id)} />
            <span>{o.nom}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** La montre en 3D et ses options. Avec `libre`, on choisit aussi le modèle. */
export default function Configurateur({ depart, libre = false, texte }: { depart: Choix; libre?: boolean; texte?: ReactNode }) {
  const [c, setC] = useState(depart);
  const [vue, setVue] = useState<NomVue | null>("face");
  const [alheure, setAlheure] = useState(false);
  const atelier = useRef<Atelier | null>(null);
  const { ajouter } = usePanier();
  const idGravure = useId();
  const idBracelet = useId();
  const regler = (n: Partial<Choix>) => setC((x) => ({ ...x, ...n }));
  const plusBracelet = bracelets[c.bracelet].prix;

  const aller = (n: NomVue) => {
    const a = atelier.current;
    setVue(n);
    if (!a) return;
    a.raideur(13);
    a.derouler(n === "dos");
    a.viser(VUES[n].vue);
  };

  return (
    <div className="configurateur">
      <div className="vitrine">
        <Plateau
          className="vitrine-plateau" habit={c} vue={VUES.face.vue} preload sizes="(max-width: 760px) 100vw, 60vw"
          affiche={{ pc: image(depart) }} alt={`${nommer(c)}, en trois dimensions`}
          onAtelier={(a) => { atelier.current = a; }}
        />
        <div className="vitrine-vues" role="group" aria-label="Vues de la montre">
          {(Object.keys(VUES) as NomVue[]).map((n) => <button key={n} type="button" aria-pressed={vue === n} onClick={() => aller(n)}>{VUES[n].nom}</button>)}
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

        <fieldset className="choix">
          <legend>Bracelet <span>{bracelets[c.bracelet].nom}{plusBracelet ? `, + ${euros(plusBracelet)}` : ""}</span></legend>
          <div className="pastilles">
            {BRACELETS.map((b: Bracelet) => (
              <label key={b} title={bracelets[b].nom}>
                <input type="radio" name={idBracelet} checked={b === c.bracelet} onChange={() => { regler({ bracelet: b }); if (vue !== "biais") aller("biais"); }} aria-label={bracelets[b].nom} />
                <span className="pastille film" data-ton={b === "pellicule" ? c.boite : b.slice(5)} />
              </label>
            ))}
          </div>
        </fieldset>

        <Segments<Taille> titre="Taille" note={tailles[c.taille].texte} valeur={c.taille} options={TAILLES.map((t) => ({ id: t, nom: `${t}\u00a0mm` }))} change={(taille) => regler({ taille })} />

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
