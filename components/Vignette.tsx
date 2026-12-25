import Image from "next/image";
import Link from "next/link";
import Vue from "./Vue";
import { dateLongue } from "@/lib/rubriques";
import type { Article } from "@/lib/journal";

export type Apercu = Omit<Article, "corps" | "source">;

/**
 * Un article en aperçu.
 *   une : l'image et le texte côte à côte, en grand ; carte : l'image au-dessus ; ligne : une petite image à gauche.
 */
export default function Vignette({ a, forme = "ligne", preload = false }: { a: Apercu; forme?: "une" | "carte" | "ligne"; preload?: boolean }) {
  const sizes = { une: "(max-width: 760px) 100vw, 60vw", carte: "(max-width: 760px) 100vw, 32vw", ligne: "(max-width: 760px) 40vw, 24vw" }[forme];
  const ratio = { une: "16 / 10", carte: "4 / 3", ligne: "4 / 3" }[forme];
  return (
    <Link className={`vignette ${forme}`} href={`/journal/${a.slug}`}>
      {a.dessin
        ? <div className="vue croquis" style={{ "--ratio": ratio, "--ratio-m": ratio } as React.CSSProperties}><Image src={a.image} alt="" fill sizes={sizes} preload={preload} /></div>
        : <Vue src={a.image} alt="" ratio={ratio} ratioMobile={forme === "ligne" ? ratio : "16 / 10"} position={a.position} sizes={sizes} preload={preload} />}
      <div>
        <h3>{a.titre}</h3>
        <p>{a.resume}</p>
        <p className="parution"><time dateTime={a.date}>{dateLongue(a.date)}</time>, {a.rubrique.toLowerCase().replace("le sud", "le Sud")}</p>
      </div>
    </Link>
  );
}
