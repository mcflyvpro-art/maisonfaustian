import Image from "next/image";
import Montre from "./Montre";
import { boites, boucles, COTES, euros, METAL, mm, nomBracelet, nommer, pieces, plus } from "@/lib/catalogue";
import { detail } from "@/lib/galerie";
import { prix, type Article } from "@/lib/panier";

const bas = (t: string) => t.toLowerCase();

/** Un article du panier : vignette, nom, choix, prix. */
export default function Ligne({ article: a, children }: { article: Article; children?: React.ReactNode }) {
  const enPlus = a.type === "montre" ? plus(a.choix) : [];
  return (
    <div className="ligne">
      <div className="ligne-image" data-photo={a.type !== "montre" || undefined}>
        {a.type === "montre" && <Montre choix={a.choix} nom={nommer(a.choix)} sizes="160px" />}
        {a.type === "bracelet" && <Image src={detail(a)} alt="" fill sizes="160px" />}
        {a.type === "piece" && <Image src={`/images/5/pieces/${a.piece}-${a.boite}.webp`} alt="" fill sizes="160px" />}
      </div>
      <div className="ligne-texte">
        <h3>{a.type === "montre" ? nommer(a.choix) : a.type === "bracelet" ? `Bracelet en ${bas(nomBracelet(a.bracelet, a.boite))}` : pieces[a.piece].nom}</h3>
        {a.type === "montre" && (
          <p>
            {boites[METAL[a.choix.modele]]}, {mm(COTES.diametre)}
            <br />
            Bracelet en {bas(nomBracelet(a.choix.bracelet, METAL[a.choix.modele]))}
            {enPlus.length > 0 && <><br />En plus&nbsp;: {enPlus.map((b) => bas(nomBracelet(b, METAL[a.choix.modele]))).join(", ")}</>}
          </p>
        )}
        {a.type === "bracelet" && <p>{a.bracelet === "pellicule" ? "Fermoir papillon" : a.boite === "bronze" ? "Boucle en bronze" : `Boucle ${bas(boucles[a.boite])}`}</p>}
        {a.type === "piece" && <p>{boites[a.boite]}{a.piece === "couronne" && ", pose comprise"}</p>}
        {children}
      </div>
      <p className="ligne-prix">{euros(prix(a) * a.quantite)}</p>
    </div>
  );
}
