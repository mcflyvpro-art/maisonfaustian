import type { Metadata } from "next";
import Link from "next/link";
import Rubriques from "@/components/Rubriques";
import Pan from "@/components/Pan";
import { journal } from "@/lib/journal";

export const metadata: Metadata = { title: "Le journal", description: "Des articles courts sur l’horlogerie, le cinéma et le Sud, par Maison Faustian." };

// la page est refaite toutes les heures : un article daté d'aujourd'hui paraît tout seul
export const revalidate = 3600;

export default async function PageJournal() {
  const articles = (await journal()).map(({ corps: _c, source: _s, ...a }) => a);
  return (
    <Pan className="ouverture journal-page">
      <div className="tete">
        <h1 className="titre grand">Le journal</h1>
        <p>L’horlogerie, le cinéma et le Sud, en deux ou trois minutes de lecture.</p>
      </div>
      <Rubriques articles={articles} />
      <p className="suite">Un mot vous échappe&nbsp;? <Link className="lien-texte" href="/lexique">Le lexique</Link></p>
    </Pan>
  );
}
