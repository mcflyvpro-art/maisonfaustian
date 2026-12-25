"use client";

import Fondu from "./Fondu";
import { euros, nommer, prixMontre, type Choix } from "@/lib/catalogue";
import { useChoix } from "@/lib/choix";
import { habit, studio } from "@/lib/galerie";

const IDEES: Choix[] = [
  { modele: "instant", boite: "acier", bracelet: "cuir-marron", taille: 39, plus: [] },
  { modele: "noir", boite: "noir", bracelet: "cuir-marron", taille: 39, plus: [] },
  { modele: "seance", boite: "acier", bracelet: "cuir-blanc", taille: 39, plus: [] },
];

/** Trois montres déjà habillées. On en touche une, elle se compose au-dessus. */
export default function Idees() {
  const [c, regler] = useChoix(IDEES[0]);
  return (
    <ul className="idees">
      {IDEES.map((x) => (
        <li key={x.modele}>
          <button type="button" aria-pressed={c.modele === x.modele && c.boite === x.boite && c.bracelet === x.bracelet}
            onClick={() => { regler({ modele: x.modele, boite: x.boite, bracelet: x.bracelet }); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); }}>
            <span className="idees-photo"><Fondu src={studio("trois-quarts", x)} alt={`${nommer(x)}, ${habit(x)}`} sizes="(max-width: 760px) 78vw, 32vw" /></span>
            <span className="idees-nom">{nommer(x)}</span>
            <span className="idees-habit">{habit(x).replace("boîte", "Boîte")}</span>
            <span className="idees-habit">{euros(prixMontre(x))}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
