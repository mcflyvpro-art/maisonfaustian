import Montre from "./Montre";
import { boites, bracelets, euros, nommer } from "@/lib/catalogue";
import { prix, type Article } from "@/lib/panier";

/** Un article du panier : vignette, nom, choix, prix. */
export default function Ligne({ article: a, children }: { article: Article; children?: React.ReactNode }) {
  return (
    <div className="ligne">
      <div className="ligne-image">
        {a.type === "montre" ? (
          <Montre choix={a.choix} nom={nommer(a.choix)} sizes="160px" />
        ) : (
          <span className="film ligne-film" data-ton={a.bracelet === "pellicule" ? "acier" : a.bracelet.slice(5)} />
        )}
      </div>
      <div className="ligne-texte">
        <h3>{a.type === "montre" ? nommer(a.choix) : `Bracelet ${bracelets[a.bracelet].court.toLowerCase()}`}</h3>
        {a.type === "montre" ? (
          <p>
            {boites[a.choix.boite].nom}, {a.choix.taille}&nbsp;mm
            <br />
            Bracelet {bracelets[a.choix.bracelet].court.toLowerCase()}
            {a.choix.gravure && <><br />Gravure «&nbsp;{a.choix.gravure}&nbsp;»</>}
          </p>
        ) : (
          <p>20&nbsp;mm, pour toutes nos montres</p>
        )}
        {children}
      </div>
      <p className="ligne-prix">{euros(prix(a) * a.quantite)}</p>
    </div>
  );
}
