"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Ligne from "./Ligne";
import { euros } from "@/lib/catalogue";
import { usePanier } from "@/lib/panier";

/** Le tiroir qui confirme un ajout au panier. */
export default function Tiroir() {
  const { ajout, fermer, total, nombre } = usePanier();
  const boite = useRef<HTMLDialogElement>(null);
  const chemin = usePathname();
  useEffect(() => {
    if (ajout) boite.current?.showModal();
    else boite.current?.close();
  }, [ajout]);
  useEffect(() => fermer(), [chemin, fermer]);

  return (
    <dialog className="tiroir" ref={boite} onClose={fermer} aria-label="Article ajouté" onClick={(e) => e.target === e.currentTarget && fermer()}>
      <div className="tiroir-corps">
        <h2>Ajouté au panier</h2>
        {ajout && <Ligne article={ajout} />}
        <p className="tiroir-total"><span>{nombre} article{nombre > 1 ? "s" : ""}</span><span>{euros(total)}</span></p>
        <Link href="/panier" className="bouton">Voir le panier</Link>
        <button type="button" className="lien" onClick={fermer}>Continuer mes achats</button>
      </div>
    </dialog>
  );
}
