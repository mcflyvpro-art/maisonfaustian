"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import Galerie, { type Commande } from "./Galerie";
import Montre from "./Montre";
import { EnPlus, Pastilles, Segments } from "./Options";
import { bracelets, COTES, euros, METAL, boites, mm, modeles, nommer, parId, prixMontre, type Choix } from "@/lib/catalogue";
import { useChoix } from "@/lib/choix";
import { SCENES } from "@/lib/galerie";
import { usePanier } from "@/lib/panier";

/** La montre en 3D et en photos, avec ses options. Avec `libre`, on choisit aussi le modèle. */
export default function Configurateur({ depart, libre = false, texte }: { depart: Choix; libre?: boolean; texte?: ReactNode }) {
  const [c, regler] = useChoix(depart);
  const galerie = useRef<Commande>(null);
  const { ajouter } = usePanier();
  const plusBracelet = bracelets[c.bracelet].prix, prix = euros(prixMontre(c));
  const acheter = () => ajouter({ type: "montre", choix: c, quantite: 1 });

  return (
    <div className="configurateur">
      <Galerie choix={c} depart={depart} premier={libre ? undefined : SCENES[depart.modele].poignet} ref={galerie} />

      <div className="options">
        <div className="options-tete">
          <h1>{nommer(c)}</h1>
          <p className="prix" aria-live="polite">{prix}</p>
        </div>
        {libre ? <div className="options-texte"><p>{parId(c.modele).phrase}</p></div> : texte}

        {libre && <Segments titre="Montre" valeur={c.modele} options={modeles.map((m) => ({ id: m.id, nom: m.nom }))} change={(modele) => regler({ modele })} />}

        <Pastilles choix={c} note={plusBracelet ? `, + ${euros(plusBracelet)}` : ""}
          change={(bracelet) => { regler({ bracelet }); galerie.current?.montrer(); }} />

        <p className="metal">{boites[METAL[c.modele]]}, {mm(COTES.diametre)}. <Link className="lien-texte" href="/guide-des-tailles">La voir à sa taille réelle</Link></p>

        <button type="button" className="bouton achat" onClick={acheter}>Ajouter au panier, {prix}</button>

        <EnPlus c={c} change={(plus) => regler({ plus })} />
        <ul className="garanties">
          <li>Livraison offerte et assurée en France</li>
          <li>14 jours pour changer d’avis</li>
          <li>Le bracelet se change chez soi, avec l’outil fourni</li>
          <li>Images de synthèse, en attendant les prototypes. Les poignets sont de vraies photos.</li>
        </ul>
      </div>

      {/* au téléphone : la montre choisie et son prix restent sous le pouce */}
      <div className="achat-barre">
        <Montre choix={c} nom="" sizes="64px" />
        <p><span>{nommer(c)}</span><span className="prix">{prix}</span></p>
        <button type="button" className="bouton achat" onClick={acheter}>Ajouter</button>
      </div>
    </div>
  );
}
