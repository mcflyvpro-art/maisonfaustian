"use client";

import { useId } from "react";
import { bracelets, BRACELETS, euros, METAL, nomBracelet, plus, prixPlus, REMISE, type Boite, type Bracelet, type Choix } from "@/lib/catalogue";

export function Segments<V extends string | number>({ titre, note, valeur, options, change }: { titre: string; note?: string; valeur: V; options: { id: V; nom: string }[]; change: (v: V) => void }) {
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

/** La matière d'un bracelet, photographiée de près. */
export const Matiere = ({ bracelet, boite, className = "" }: { bracelet: Bracelet; boite: Boite; className?: string }) => (
  <span className={`matiere ${className}`} data-ton={bracelet === "pellicule" ? boite : bracelet} />
);

/** Les matières, pour choisir le bracelet. */
export function Pastilles({ note, choix: { modele, bracelet: valeur }, change }: { note?: string; choix: Choix; change: (b: Bracelet) => void }) {
  const nom = useId();
  return (
    <fieldset className="choix">
      <legend>Bracelet <span>{nomBracelet(valeur, METAL[modele])}{note}</span></legend>
      <div className="pastilles">
        {BRACELETS.map((b) => (
          <label key={b} title={nomBracelet(b, METAL[modele])}>
            <input type="radio" name={nom} checked={b === valeur} onChange={() => change(b)} aria-label={nomBracelet(b, METAL[modele])} />
            <Matiere className="pastille" bracelet={b} boite={METAL[modele]} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** L'offre : d'autres bracelets avec la montre, moins chers qu'achetés à part. */
export function EnPlus({ c, change }: { c: Choix; change: (p: Bracelet[]) => void }) {
  const pris = plus(c), autres = BRACELETS.filter((b) => b !== c.bracelet), tous = pris.length === autres.length;
  const seuls = autres.reduce((n, b) => n + bracelets[b].seul, 0), ensemble = prixPlus({ ...c, plus: autres });
  return (
    <fieldset className="choix enplus">
      <legend>D’autres bracelets <span>moins chers avec la montre</span></legend>
      <ul>
        {autres.map((b) => (
          <li key={b}>
            <label>
              <input type="checkbox" checked={pris.includes(b)} onChange={(e) => change(e.target.checked ? [...pris, b] : pris.filter((x) => x !== b))} />
              <Matiere bracelet={b} boite={METAL[c.modele]} />
              <span className="enplus-nom">{nomBracelet(b, METAL[c.modele])}</span>
              <span className="enplus-prix">+ {euros(bracelets[b].avec)} <small>au lieu de {euros(bracelets[b].seul)}</small></span>
              <span className="enplus-case" aria-hidden="true" />
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="enplus-tous" aria-pressed={tous} onClick={() => change(tous ? [] : autres)}>
        {tous ? `Les quatre bracelets sont dans l’écrin` : `Prendre les quatre bracelets`} <span>+ {euros(ensemble)} au lieu de {euros(seuls)}</span>
      </button>
      <p className="invisible">Avec les quatre bracelets, {euros(REMISE)} de moins.</p>
    </fieldset>
  );
}
