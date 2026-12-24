import type { ReactNode } from "react";

/**
 * Un écran du site. Chaque pan reste en place pendant que le suivant monte dessus :
 * bord arrondi, ombre portée, flou de fusion. Le mouvement est piloté par <Defilement/>.
 */
export default function Pan({ ton = "clair", className = "", id, children }: {
  ton?: "clair" | "sombre";
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section className={`pan ${className}`} data-ton={ton} id={id}>
      <div className="pan-fusion" aria-hidden="true" />
      <div className="pan-ombre" aria-hidden="true" />
      <div className="pan-corps">
        <div className="pan-fond">{children}</div>
        <div className="pan-voile" aria-hidden="true" />
      </div>
    </section>
  );
}
