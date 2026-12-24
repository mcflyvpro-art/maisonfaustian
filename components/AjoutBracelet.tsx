"use client";

import { useState } from "react";
import { bracelets, euros, type Bracelet } from "@/lib/catalogue";
import { usePanier } from "@/lib/panier";

export default function AjoutBracelet({ id }: { id: Bracelet }) {
  const [largeur, setLargeur] = useState(20);
  const { ajouter } = usePanier();
  return (
    <div className="ajout-bracelet">
      <div className="segments">
        {[18, 20].map((l) => (
          <label key={l}>
            <input type="radio" name={`largeur-${id}`} checked={largeur === l} onChange={() => setLargeur(l)} />
            <span>{l}&nbsp;mm</span>
          </label>
        ))}
      </div>
      <button type="button" className="bouton" onClick={() => ajouter({ type: "bracelet", bracelet: id, largeur, quantite: 1 })}>
        Ajouter, {euros(bracelets[id].seul)}
      </button>
    </div>
  );
}
