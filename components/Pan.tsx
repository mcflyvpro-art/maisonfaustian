import type { ReactNode } from "react";

/**
 * Une partie de page.
 *   colle : reste en place pendant que la suivante monte dessus (réservé à un ou deux moments du site) ;
 *   vague : défile normalement, avec un bord arrondi. C'est elle qui recouvre un pan collé ;
 *   plat  : défile normalement, sans bord. C'est le cas ordinaire.
 * Le mouvement et la couleur de l'en-tête sont pilotés par <Defilement/>.
 */
export default function Pan({ ton = "clair", forme = "plat", className = "", id, children }: {
  ton?: "clair" | "sombre";
  forme?: "colle" | "vague" | "plat";
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section className={`pan ${forme} ${className}`} data-ton={ton} id={id}>
      {forme === "vague" && <div className="pan-fusion" aria-hidden="true" />}
      {forme === "vague" && <div className="pan-ombre" aria-hidden="true" />}
      <div className="pan-corps">
        <div className="pan-fond">{children}</div>
        {forme === "colle" && <div className="pan-voile" aria-hidden="true" />}
      </div>
    </section>
  );
}
