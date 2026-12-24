import type { Metadata } from "next";
import Link from "next/link";
import { Vignette } from "@/components/Blocs";
import Pan from "@/components/Pan";
import { carnet } from "@/lib/carnet";

export const metadata: Metadata = { title: "Le carnet", description: "Articles courts sur l’horlogerie, le cinéma et la Côte d’Azur, par Maison Faustian." };

export default function Carnet() {
  const [un, ...autres] = ["trois-lieux", "le-temps-au-cinema", "remontage-automatique", "dix-heures-dix", "grains-de-riz", "garder-une-montre-vingt-ans"].map((s) => carnet.find((a) => a.slug === s)!);
  return (
    <Pan className="ouverture carnet">
      <div className="tete">
        <h1 className="titre grand">Le carnet</h1>
        <p>Des textes courts sur les montres, le cinéma et la Côte d’Azur, à lire en deux ou trois minutes.</p>
      </div>
      <Vignette a={un} grande />
      <div className="carnet-liste">
        {autres.map((a, i) => <Vignette key={a.slug} a={a} grande={i === 2} />)}
      </div>
      <p className="suite">Un mot vous échappe ? <Link className="lien-texte" href="/lexique">Le lexique</Link></p>
    </Pan>
  );
}
