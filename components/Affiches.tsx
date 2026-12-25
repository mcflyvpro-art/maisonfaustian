import Image from "next/image";
import Link from "next/link";
import { bracelets, boites, cadrans, modeles, type Modele } from "@/lib/catalogue";

/** Chaque montre est une scène : un lieu, un moment, une lumière. */
export const SCENES: Record<Modele["slug"], { scene: string; ton: "clair" | "noir" | "gris"; alt: string }> = {
  garoupe: { scene: "Extérieur, jour", ton: "clair", alt: "La Garoupe en plein soleil, son ombre portée sur le mur" },
  esterel: { scene: "Extérieur, nuit", ton: "noir", alt: "L’Estérel dans la nuit, seuls les bords du cadran sont éclairés" },
  rade: { scene: "Extérieur, aube", ton: "gris", alt: "La Rade à moitié sortie de l’eau, comme un soleil qui se lève" },
};

/** Les trois montres en affiches de film. Le générique, en bas, est leur fiche technique. */
export default function Affiches() {
  return (
    <ul className="affiches" tabIndex={0} aria-label="Les affiches des trois montres">
      {modeles.map((m) => (
        <li key={m.slug}>
          <Link className="affiche" data-ton={SCENES[m.slug].ton} href={`/montres/${m.slug}`}>
            <Image src={`/images/affiche/${m.slug}.webp`} alt={SCENES[m.slug].alt} fill sizes="(max-width: 760px) 78vw, 31vw" />
            <span className="affiche-titre">{m.nom}</span>
            <span className="affiche-scene">{SCENES[m.slug].scene}</span>
            <span className="affiche-generique">
              Maison Faustian présente {m.nom}, cadran {cadrans[m.choix.cadran].nom.toLowerCase()}, boîte en {boites[m.choix.boite].nom.toLowerCase()}, bracelet en {bracelets[m.choix.bracelet].nom.toLowerCase()}, mouvement automatique, verre saphir
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
