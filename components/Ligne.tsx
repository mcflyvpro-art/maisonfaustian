import Image from "next/image";
import Montre from "./Montre";
import { boites, bracelets, cadrans, euros, nommer } from "@/lib/catalogue";
import { prix, type Article } from "@/lib/panier";

/** Un article du panier : vignette, nom, choix, prix. */
export default function Ligne({ article: a, children }: { article: Article; children?: React.ReactNode }) {
  return (
    <div className="ligne">
      <div className="ligne-image">
        {a.type === "montre" ? (
          <Montre choix={a.choix} nom={nommer(a.choix)} sizes="160px" ombre={false} />
        ) : (
          <Image src={`/images/bracelet-${a.bracelet}.webp`} alt="" fill sizes="160px" />
        )}
      </div>
      <div className="ligne-texte">
        <h3>{a.type === "montre" ? nommer(a.choix) : `Bracelet ${bracelets[a.bracelet].nom.toLowerCase()}`}</h3>
        {a.type === "montre" ? (
          <p>
            {cadrans[a.choix.cadran].nom}, {boites[a.choix.boite].nom.toLowerCase()}, {a.choix.taille}&nbsp;mm
            <br />
            Bracelet {bracelets[a.choix.bracelet].nom.toLowerCase()}
            {a.choix.gravure && <><br />Gravure «&nbsp;{a.choix.gravure}&nbsp;»</>}
          </p>
        ) : (
          <p>Largeur {a.largeur}&nbsp;mm</p>
        )}
        {children}
      </div>
      <p className="ligne-prix">{euros(prix(a) * a.quantite)}</p>
    </div>
  );
}
