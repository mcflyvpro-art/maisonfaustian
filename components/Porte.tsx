"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pastilles, Segments } from "./Options";
import { boites, bracelets, modeles, nommer, tailles, TAILLES, type Boite, type Choix, type Taille } from "@/lib/catalogue";
import { useChoix } from "@/lib/choix";

type Portee = Pick<Choix, "modele" | "boite" | "bracelet" | "taille">;
// tailles déjà calculées ; les autres montrent la 39 en attendant
const CALCULEES: Taille[] = [39];
const image = (c: Portee) => `/images/porte/${c.modele}-${c.boite}-${c.bracelet}-${CALCULEES.includes(c.taille) ? c.taille : 39}.webp`;

/**
 * La montre au poignet. Une seule photo pour toutes : le poignet ne bouge pas, seule la montre est remplacée, sur la
 * partie de l'image où elle se trouve (`.porte-montre`). La nouvelle paraît sur l'ancienne une fois chargée.
 */
export function Porte({ choix: c, sizes, className = "" }: { choix: Portee; sizes: string; className?: string }) {
  const src = image(c);
  const [pile, setPile] = useState([src]);
  const [pret, setPret] = useState("");
  useEffect(() => setPile((p) => (p.at(-1) === src ? p : [...p.filter((s) => s !== src).slice(-1), src])), [src]);
  return (
    <div className={`porte ${className}`} data-prete={pret !== "" || undefined} role="img" aria-label={`${nommer(c)} de ${CALCULEES.includes(c.taille) ? c.taille : 39} mm au poignet, boîte ${boites[c.boite].nom.toLowerCase()}, bracelet ${bracelets[c.bracelet].court.toLowerCase()}`}>
      <div className="porte-cadre">
        <div className="porte-image">
          <Image src="/images/porte/poignet.webp" alt="" fill sizes={sizes} quality={82} />
          <div className="porte-montre">
            {pile.map((s) => <Image key={s} src={s} alt="" fill sizes={sizes} quality={82} data-cachee={(s === src && s !== pret) || undefined} onLoad={() => s === src && setPret(s)} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** La photo au poignet et les choix qui la changent. */
export default function AuPoignet({ depart }: { depart: Choix }) {
  const [c, regler] = useChoix(depart);
  const m = modeles.find((x) => x.id === c.modele) ?? modeles[0];
  return (
    <div className="aupoignet">
      <Porte choix={c} sizes="(max-width: 760px) 130vw, 62vw" className="aupoignet-photo" />
      <div className="aupoignet-choix">
        <h2 className="titre">Au poignet</h2>
        <p>Le même poignet, la même lumière. Changez la boîte, le bracelet ou la taille : seule la montre change.</p>
        <Segments<Boite> titre="Boîte" valeur={c.boite} options={(["acier", "noir"] as Boite[]).map((id) => ({ id, nom: boites[id].nom }))} change={(boite) => regler({ boite })} />
        <Pastilles valeur={c.bracelet} boite={c.boite} change={(bracelet) => regler({ bracelet })} />
        <Segments<Taille> titre="Taille" note={tailles[c.taille].texte} valeur={c.taille} options={TAILLES.map((t) => ({ id: t, nom: `${t}\u00a0mm` }))} change={(taille) => regler({ taille })} />
        <p className="aide">Le poignet est photographié. La montre est posée dessus en 3D, à sa taille, en attendant le prototype {m.de}.</p>
      </div>
    </div>
  );
}
