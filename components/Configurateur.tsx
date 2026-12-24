"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import Fond from "./Fond";
import Montre from "./Montre";
import {
  boites, bracelets, cadrans, euros, GRAVURE_MAX, nettoyerGravure, nommer, PRIX_GRAVURE, prixMontre, tailles, TAILLES,
  type Boite, type Bracelet, type Cadran, type Choix, type Taille,
} from "@/lib/catalogue";
import { usePanier } from "@/lib/panier";

function Pastilles<T extends string>({ titre, valeur, options, change }: {
  titre: string;
  valeur: T;
  options: { id: T; nom: string; image: string; plus?: number }[];
  change: (v: T) => void;
}) {
  const nom = useId();
  const actuel = options.find((o) => o.id === valeur);
  return (
    <fieldset className="choix">
      <legend>{titre} <span>{actuel?.nom}{actuel?.plus ? `, + ${euros(actuel.plus)}` : ""}</span></legend>
      <div className="pastilles">
        {options.map((o) => (
          <label key={o.id} title={o.nom}>
            <input type="radio" name={nom} checked={o.id === valeur} onChange={() => change(o.id)} aria-label={o.nom} />
            <span className="pastille"><Image src={`/images/c/pastille-${o.image}.webp`} alt="" width={128} height={128} /></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Charge les autres options en coulisse : le changement est immédiat au toucher. */
function Coulisses({ libre, boite, cadran, sizes }: { libre: boolean; boite: Boite; cadran: Cadran; sizes: string }) {
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setPret(true), 1500);
    return () => clearTimeout(id);
  }, []);
  if (!pret) return null;
  const images = [
    ...(Object.keys(bracelets) as Bracelet[]).map((b) => `bracelet-${b}-0`),
    ...(libre ? [...(Object.keys(cadrans) as Cadran[]).map((k) => `corps-${boite}-${k}-0`), ...(Object.keys(boites) as Boite[]).map((b) => `corps-${b}-${cadran}-0`)] : []),
    `fond-${boite}`,
  ];
  return (
    <div className="invisible" aria-hidden="true">
      {[...new Set(images)].map((i) => <Image key={i} src={`/images/c/${i}.webp`} alt="" fill sizes={sizes} loading="eager" />)}
    </div>
  );
}

const TAILLE_IMAGES = "(max-width: 760px) 100vw, 60vw";

/** La montre et ses options. Avec `libre`, on choisit aussi le cadran et la boîte. */
export default function Configurateur({ depart, libre = false, titre, texte }: {
  depart: Choix;
  libre?: boolean;
  titre?: string;
  texte?: ReactNode;
}) {
  const [c, setC] = useState(depart);
  const [dos, setDos] = useState(false);
  const { ajouter } = usePanier();
  const idGravure = useId();
  const idTaille = useId();
  const regler = (n: Partial<Choix>) => setC((x) => ({ ...x, ...n }));
  const nom = titre ?? nommer(c);
  const total = prixMontre(c);

  return (
    <div className="configurateur">
      <div className="vitrine">
        <div className="vitrine-montre" data-dos={dos || undefined} style={{ "--echelle": c.taille / 38 } as React.CSSProperties}>
          <div className="vitrine-face" inert={dos}>
            <Montre choix={c} nom={`${nom}, vue de face`} sizes={TAILLE_IMAGES} preload />
          </div>
          <div className="vitrine-dos" inert={!dos}>
            <Fond choix={c} sizes={TAILLE_IMAGES} />
          </div>
        </div>
        <div className="vitrine-cote" role="group" aria-label="Côté affiché">
          <button type="button" aria-pressed={!dos} onClick={() => setDos(false)}>Face</button>
          <button type="button" aria-pressed={dos} onClick={() => setDos(true)}>Dos</button>
        </div>
      </div>

      <Coulisses libre={libre} boite={c.boite} cadran={c.cadran} sizes={TAILLE_IMAGES} />

      <div className="options">
        <div className="options-tete">
          <h1>{nom}</h1>
          <p className="prix" aria-live="polite">{euros(total)}</p>
        </div>
        {texte}

        {libre && (
          <>
            <Pastilles<Cadran> titre="Cadran" valeur={c.cadran} change={(cadran) => regler({ cadran })}
              options={(Object.keys(cadrans) as Cadran[]).map((id) => ({ id, nom: cadrans[id].nom, image: `cadran-${id}` }))} />
            <Pastilles<Boite> titre="Boîte" valeur={c.boite} change={(boite) => regler({ boite })}
              options={(Object.keys(boites) as Boite[]).map((id) => ({ id, nom: boites[id].nom, image: `boite-${id}`, plus: boites[id].prix }))} />
          </>
        )}
        <Pastilles<Bracelet> titre="Bracelet" valeur={c.bracelet} change={(bracelet) => regler({ bracelet })}
          options={(Object.keys(bracelets) as Bracelet[]).map((id) => ({ id, nom: bracelets[id].nom, image: id, plus: bracelets[id].prix }))} />

        <fieldset className="choix">
          <legend>Taille <span>{tailles[c.taille].texte}</span></legend>
          <div className="segments">
            {TAILLES.map((t: Taille) => (
              <label key={t}>
                <input type="radio" name={idTaille} checked={c.taille === t} onChange={() => regler({ taille: t })} />
                <span>{t}&nbsp;mm</span>
              </label>
            ))}
          </div>
          <Link className="lien petit" href="/guide-des-tailles">Voir les tailles en vrai</Link>
        </fieldset>

        <div className="choix">
          <label className="legende" htmlFor={idGravure}>Gravure au dos <span>+ {euros(PRIX_GRAVURE)}, facultative</span></label>
          <input id={idGravure} className="champ" type="text" value={c.gravure} maxLength={GRAVURE_MAX} autoComplete="off" placeholder="Initiales, date, prénom"
            onFocus={() => setDos(true)} onChange={(e) => { setDos(true); regler({ gravure: nettoyerGravure(e.target.value) }); }} />
          <p className="aide">{c.gravure ? `${GRAVURE_MAX - c.gravure.length} signes restants. Une montre gravée n’est ni reprise ni échangée.` : `${GRAVURE_MAX} signes au plus.`}</p>
        </div>

        <button type="button" className="bouton" onClick={() => ajouter({ type: "montre", choix: { ...c, gravure: c.gravure.trim() }, quantite: 1 })}>
          Ajouter au panier
        </button>
        <ul className="garanties">
          <li>Livraison offerte et assurée en France</li>
          <li>14 jours pour changer d’avis</li>
          <li>Garantie de deux ans</li>
        </ul>
      </div>
    </div>
  );
}
