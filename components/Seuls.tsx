"use client";

import { useState } from "react";
import Fondu from "./Fondu";
import { Segments } from "./Options";
import { boites, boucles, bracelets, euros, matieres, pieces, type Boite, type Bracelet, type Matiere, type Piece } from "@/lib/catalogue";
import { detail } from "@/lib/galerie";
import { usePanier } from "@/lib/panier";

const COULEURS = (["acier", "noir"] as Boite[]).map((id) => ({ id, nom: boites[id].nom }));
const BOUCLES = (["acier", "noir"] as Boite[]).map((id) => ({ id, nom: boucles[id] }));

/** Un bracelet vendu seul. En acier, on choisit la couleur des maillons ; en cuir, la couleur de la boucle. */
export function BraceletSeul({ id, grand = false }: { id: Bracelet; grand?: boolean }) {
  const [boite, setBoite] = useState<Boite>("acier");
  const { ajouter } = usePanier();
  const b = bracelets[id], acier = id === "pellicule";
  return (
    <>
      <div className="vue etal-photo"><div className="vue-corps"><Fondu src={detail({ boite, bracelet: id })} alt={`Bracelet en ${b.nom.toLowerCase()}, vu de près${acier ? "" : `, boucle ${boucles[boite].toLowerCase()}`}`} sizes={grand ? "(max-width: 760px) 100vw, 60vw" : "(max-width: 760px) 100vw, 33vw"} /></div></div>
      <div className="etal-texte">
        <h2>Bracelet en {b.nom.toLowerCase()}</h2>
        <p>{b.texte}</p>
        <p className="matiere-ligne">{b.matiere}.</p>
        <Segments<Boite> titre={acier ? "Couleur du bracelet" : "Couleur de la boucle"} valeur={boite} options={acier ? COULEURS : BOUCLES} change={setBoite} />
        <button type="button" className="bouton achat" onClick={() => ajouter({ type: "bracelet", bracelet: id, boite, quantite: 1 })}>Ajouter, {euros(b.seul)}</button>
      </div>
    </>
  );
}

/** Une couronne ou une boucle, dans chacune de ses matières. */
export function PieceSeule({ id }: { id: Piece }) {
  const p = pieces[id], choix = Object.keys(p.prix) as Matiere[];
  const [m, setM] = useState<Matiere>(choix[0]);
  const { ajouter } = usePanier();
  return (
    <>
      <div className="vue etal-photo"><div className="vue-corps"><Fondu src={`/images/3/pieces/${id}-${m}.webp`} alt={`${p.nom} en ${matieres[m].toLowerCase()}`} sizes="(max-width: 760px) 100vw, 46vw" /></div></div>
      <div className="etal-texte">
        <h3>{p.de}</h3>
        <p>{p.texte}</p>
        <p className="matiere-ligne">{p.detail}</p>
        <Segments<Matiere> titre={id === "boucle" ? "Couleur" : "Matière"} valeur={m} options={choix.map((x) => ({ id: x, nom: id === "boucle" && x !== "titane" ? boucles[x] : matieres[x] }))} change={setM} />
        <button type="button" className="bouton achat" onClick={() => ajouter({ type: "piece", piece: id, matiere: m, quantite: 1 })}>Ajouter, {euros(p.prix[m]!)}</button>
      </div>
    </>
  );
}
