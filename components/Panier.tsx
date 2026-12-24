"use client";

import Link from "next/link";
import Ligne from "./Ligne";
import { euros } from "@/lib/catalogue";
import { cle, usePanier } from "@/lib/panier";

export default function Panier() {
  const { articles, pret, total, changer } = usePanier();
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
      <ul>
        {articles.map((a) => {
          const c = cle(a);
          return (
            <li key={c}>
              <Ligne article={a}>
                <div className="quantite">
                  <button type="button" aria-label="Retirer un exemplaire" onClick={() => changer(c, a.quantite - 1)}>−</button>
                  <span aria-live="polite">{a.quantite}</span>
                  <button type="button" aria-label="Ajouter un exemplaire" disabled={a.quantite >= 9} onClick={() => changer(c, a.quantite + 1)}>+</button>
                  <button type="button" className="lien petit" onClick={() => changer(c, 0)}>Supprimer</button>
                </div>
              </Ligne>
            </li>
          );
        })}
      </ul>
      <aside className="resume">
        <dl>
          <div><dt>Sous-total</dt><dd>{euros(total)}</dd></div>
          <div><dt>Livraison en France</dt><dd>Offerte</dd></div>
          <div className="resume-total"><dt>Total, TVA comprise</dt><dd>{euros(total)}</dd></div>
        </dl>
        <Link className="bouton" href="/commande">Passer commande</Link>
        <Link className="lien" href="/montres">Continuer mes achats</Link>
      </aside>
    </div>
  );
}
