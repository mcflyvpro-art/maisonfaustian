"use client";

import { useEffect, useState } from "react";
import Montre from "./Montre";
import { COTES, mm, modeles } from "@/lib/catalogue";

const PIECE = 23.25; // diamètre d'une pièce de 1 euro, en millimètres

/** Voir la montre à sa taille réelle : on cale l'écran avec une pièce de 1 euro. */
export default function Regle() {
  const [pxmm, setPxmm] = useState(6);
  const [cale, setCale] = useState(false);
  useEffect(() => {
    // bon point de départ : téléphones autour de 6 px par mm, écrans d'ordinateur autour de 4
    setPxmm(innerWidth < 760 ? 6 : 4);
  }, []);
  return (
    <div className="regle">
      <div className="regle-scene">
        {cale ? (
          // l'image couvre 60 mm
          <div className="regle-montre" style={{ width: `${pxmm * 60}px` }}>
            <Montre choix={modeles[0].choix} nom={"L’Instant à sa taille réelle"} sizes="600px" />
          </div>
        ) : (
          <div className="regle-piece" style={{ width: `${PIECE * pxmm}px`, fontSize: `${PIECE * pxmm * 0.216}px` }}>1&nbsp;€</div>
        )}
      </div>
      {cale ? (
        <div className="regle-commandes">
          <p>Elle fait {mm(COTES.diametre)} de large. Sur le poignet, elle occupe {mm(COTES.longueur)} de long, d’une corne à l’autre.</p>
          <button type="button" className="lien" onClick={() => setCale(false)}>Régler à nouveau</button>
        </div>
      ) : (
        <div className="regle-commandes">
          <label htmlFor="reglage">Posez une pièce de 1&nbsp;euro sur le cercle, puis réglez jusqu’à ce qu’il disparaisse dessous.</label>
          <input id="reglage" type="range" min={2.5} max={9} step={0.02} value={pxmm} onChange={(e) => setPxmm(Number(e.target.value))} />
          <button type="button" className="bouton" onClick={() => setCale(true)}>Voir la montre</button>
        </div>
      )}
    </div>
  );
}
