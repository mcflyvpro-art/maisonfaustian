"use client";

import { useEffect, useState } from "react";
import Montre from "./Montre";
import { modeles, tailles, TAILLES, type Taille } from "@/lib/catalogue";

const PIECE = 23.25; // diamètre d'une pièce de 1 euro, en millimètres

/** Voir la montre à sa taille réelle : on cale l'écran avec une pièce de 1 euro. */
export default function Regle() {
  const [pxmm, setPxmm] = useState(6);
  const [taille, setTaille] = useState<Taille>(38);
  const [cale, setCale] = useState(false);
  useEffect(() => {
    // bon point de départ : téléphones autour de 6 px par mm, écrans d'ordinateur autour de 4
    setPxmm(innerWidth < 760 ? 6 : 4);
  }, []);
  return (
    <div className="regle">
      <div className="regle-scene">
        {cale ? (
          // le cadran 3D mesure 3.81 unités de large pour une boîte de `taille` mm, l'image en fait 7.04
          <div className="regle-montre" style={{ width: `${(taille * pxmm * 7.04) / 3.81}px` }}>
            <Montre choix={modeles[0].choix} nom={`Montre de ${taille} mm à taille réelle`} sizes="600px" />
          </div>
        ) : (
          <div className="regle-piece" style={{ width: `${PIECE * pxmm}px`, fontSize: `${PIECE * pxmm * 0.216}px` }}>1&nbsp;€</div>
        )}
      </div>
      {cale ? (
        <div className="regle-commandes">
          <div className="segments">
            {TAILLES.map((t) => (
              <label key={t}>
                <input type="radio" name="taille-reelle" checked={taille === t} onChange={() => setTaille(t)} />
                <span>{t}&nbsp;mm</span>
              </label>
            ))}
          </div>
          <p>{tailles[taille].texte}. De corne à corne, {String(tailles[taille].corne).replace(".", ",")}&nbsp;mm.</p>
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
