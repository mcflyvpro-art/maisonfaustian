"use client";

import Link from "next/link";
import { useState } from "react";
import Ligne from "./Ligne";
import { euros } from "@/lib/catalogue";
import { cle, usePanier } from "@/lib/panier";

const champs: [string, string, string, string?][] = [
  ["prenom", "Prénom", "given-name"],
  ["nom", "Nom", "family-name"],
  ["email", "E-mail", "email", "email"],
  ["telephone", "Téléphone", "tel", "tel"],
  ["adresse", "Adresse", "street-address"],
  ["codepostal", "Code postal", "postal-code"],
  ["ville", "Ville", "address-level2"],
];

/** Le parcours est complet, sauf le paiement : rien n'est envoyé tant que la boutique n'est pas ouverte. */
export default function Commande() {
  const { articles, pret, total } = usePanier();
  const [ferme, setFerme] = useState(false);
  if (!pret) return <div className="panier-vide" aria-busy="true" />;
  if (articles.length === 0)
    return (
      <div className="panier-vide">
        <p>Votre panier est vide.</p>
        <Link className="bouton" href="/montres">Voir les montres</Link>
      </div>
    );
  return (
    <div className="panier">
      <form className="formulaire" onSubmit={(e) => { e.preventDefault(); setFerme(true); }}>
        <h2>Livraison</h2>
        <div className="champs">
          {champs.map(([id, nom, auto, type]) => (
            <label key={id} className={`champ-${id}`}>{nom}<input className="champ" name={id} type={type ?? "text"} autoComplete={auto} required /></label>
          ))}
        </div>
        <h2>Paiement</h2>
        <p>Carte bancaire, à l’étape suivante.</p>
        <button type="submit" className="bouton achat">Commander, {euros(total)}</button>
        {ferme && (
          <p className="message" role="status">
            La boutique n’est pas encore ouverte. Rien n’a été envoyé ni débité, et votre panier est conservé sur cet appareil.
          </p>
        )}
      </form>
      <aside className="resume">
        {articles.map((a) => <Ligne key={cle(a)} article={a} />)}
        <dl><div className="resume-total"><dt>Total, TVA comprise</dt><dd>{euros(total)}</dd></div></dl>
        <Link className="lien" href="/panier">Modifier le panier</Link>
      </aside>
    </div>
  );
}
