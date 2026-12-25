"use client";

import { bracelets, euros, type Bracelet } from "@/lib/catalogue";
import { usePanier } from "@/lib/panier";

export default function AjoutBracelet({ id }: { id: Bracelet }) {
  const { ajouter } = usePanier();
  return (
    <button type="button" className="bouton" onClick={() => ajouter({ type: "bracelet", bracelet: id, quantite: 1 })}>
      Ajouter, {euros(bracelets[id].seul)}
    </button>
  );
}
