"use client";

import { useId } from "react";
import { bracelets, BRACELETS, type Boite, type Bracelet } from "@/lib/catalogue";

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

/** Quatre bouts de pellicule pour choisir le bracelet. */
export function Pastilles({ note, valeur, boite, change }: { note?: string; valeur: Bracelet; boite: Boite; change: (b: Bracelet) => void }) {
  const nom = useId();
  return (
    <fieldset className="choix">
      <legend>Bracelet <span>{bracelets[valeur].nom}{note}</span></legend>
      <div className="pastilles">
        {BRACELETS.map((b) => (
          <label key={b} title={bracelets[b].nom}>
            <input type="radio" name={nom} checked={b === valeur} onChange={() => change(b)} aria-label={bracelets[b].nom} />
            <span className="pastille film" data-ton={b === "pellicule" ? boite : b.slice(5)} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
