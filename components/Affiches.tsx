import Image from "next/image";
import Link from "next/link";
import { METAL, modeles, nomBracelet, type Modele } from "@/lib/catalogue";

/** Chaque montre a son affiche. Le générique, en bas, est sa fiche technique. */
const bas = (t: string) => t[0].toLowerCase() + t.slice(1);
const AFFICHES: Record<Modele["id"], { ton: "clair" | "noir" | "gris"; alt: string }> = {
  instant: { ton: "noir", alt: "Affiche de L’Instant : la croix de Malte dorée et le doigt qui la pousse, sur fond noir" },
  noir: { ton: "gris", alt: "Affiche du Noir : la montre à moitié avalée par l’ombre" },
  seance: { ton: "clair", alt: "Affiche de La Séance : deux bobines l’une au-dessus de l’autre, un film entre elles" },
};

export default function Affiches() {
  return (
    <ul className="affiches" tabIndex={0} aria-label="Les affiches des trois montres">
      {modeles.map((m) => (
        <li key={m.slug}>
          <Link className="affiche" data-ton={AFFICHES[m.id].ton} href={`/montres/${m.slug}`}>
            <Image src={`/images/5/affiche/${m.id}.webp`} alt={AFFICHES[m.id].alt} fill sizes="(max-width: 760px) 78vw, 31vw" />
            <span className="affiche-titre">{m.nom}</span>
            <span className="affiche-generique">
              Maison Faustian présente {m.nom}, avec {bas(m.piece)}, une boîte en {bas(m.fiche.matiere)}, un bracelet en {bas(nomBracelet(m.choix.bracelet, METAL[m.id]))}, un mouvement automatique et deux verres saphir
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
