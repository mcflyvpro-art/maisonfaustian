"use client";

import { useState } from "react";

export default function Retractation() {
  const [ferme, setFerme] = useState(false);
  return (
    <form className="formulaire" onSubmit={(e) => { e.preventDefault(); setFerme(true); }}>
      <div className="champs">
        <label className="champ-large">Nom<input className="champ" name="nom" autoComplete="name" required /></label>
        <label className="champ-large">E-mail<input className="champ" name="email" type="email" autoComplete="email" required /></label>
        <label className="champ-large">Numéro de commande<input className="champ" name="commande" required /></label>
      </div>
      <button type="submit" className="bouton">Confirmer la rétractation</button>
      {ferme && <p className="message" role="status">La boutique n’est pas encore ouverte : aucune commande n’existe, rien n’a été envoyé.</p>}
    </form>
  );
}
