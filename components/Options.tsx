"use client";

import { useId } from "react";
import { bracelets, braceletsDe, euros, METAL, plus, prixPlus, remise, type Boite, type Bracelet, type Choix } from "@/lib/catalogue";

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
      <legend>Bracelet <span>{bracelets[valeur].nom}{note}</span></legend>
      <div className="pastilles">
        {braceletsDe(modele).map((b) => (
          <label key={b} title={bracelets[b].nom}>
            <input type="radio" name={nom} checked={b === valeur} onChange={() => change(b)} aria-label={bracelets[b].nom} />
            <Matiere className="pastille" bracelet={b} boite={METAL[modele]} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** L'offre : d'autres bracelets avec la montre, moins chers qu'achetés à part. */
export function EnPlus({ c, change }: { c: Choix; change: (p: Bracelet[]) => void }) {
  const pris = plus(c), autres = braceletsDe(c.modele).filter((b) => b !== c.bracelet), tous = pris.length === autres.length;
  const seuls = autres.reduce((n, b) => n + bracelets[b].seul, 0), ensemble = prixPlus({ ...c, plus: autres });
  const nombre = autres.length === 3 ? "quatre" : "trois";
  return (
    <fieldset className="choix enplus">
      <legend>D’autres bracelets <span>moins chers avec la montre</span></legend>
      <ul>
        {autres.map((b) => (
          <li key={b}>
            <label>
              <input type="checkbox" checked={pris.includes(b)} onChange={(e) => change(e.target.checked ? [...pris, b] : pris.filter((x) => x !== b))} />
              <Matiere bracelet={b} boite={METAL[c.modele]} />
              <span className="enplus-nom">{bracelets[b].nom}</span>
              <span className="enplus-prix">+ {euros(bracelets[b].avec)} <small>au lieu de {euros(bracelets[b].seul)}</small></span>
              <span className="enplus-case" aria-hidden="true" />
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="enplus-tous" aria-pressed={tous} onClick={() => change(tous ? [] : autres)}>
        {tous ? `Les ${nombre} bracelets sont dans l’écrin` : `Prendre les ${nombre} bracelets`} <span>+ {euros(ensemble)} au lieu de {euros(seuls)}</span>
      </button>
      <p className="invisible">Avec les {nombre} bracelets, {euros(remise(c.modele))} de moins.</p>
    </fieldset>
  );
}
