"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Ligne from "./Ligne";
import { euros } from "@/lib/catalogue";
import { fermerDialogue } from "@/lib/dialogue";
import { usePanier } from "@/lib/panier";

/** Le tiroir qui confirme un ajout au panier. */
export default function Tiroir() {
  const { ajout, fermer, total, nombre } = usePanier();
  const boite = useRef<HTMLDialogElement>(null);
  const chemin = usePathname();
  // l'article reste affiché pendant que le tiroir se referme
  const [vu, setVu] = useState(ajout);
  if (ajout && ajout !== vu) setVu(ajout);
  useEffect(() => {
    const d = boite.current;
    if (!ajout) return fermerDialogue(d);
    if (d && !d.open) d.showModal();
  }, [ajout]);
  useEffect(() => fermer(), [chemin, fermer]);

  return (
    <dialog className="tiroir" ref={boite} onClose={fermer} onCancel={(e) => { e.preventDefault(); fermer(); }} aria-label="Article ajouté" onClick={(e) => e.target === e.currentTarget && fermer()}>
      <div className="tiroir-corps">
        <h2>Ajouté au panier</h2>
        {vu && <Ligne article={vu} />}
        <p className="tiroir-total"><span>{nombre} article{nombre > 1 ? "s" : ""}</span><span>{euros(total)}</span></p>
        <Link href="/panier" className="bouton">Voir le panier</Link>
        <button type="button" className="lien" onClick={fermer}>Continuer mes achats</button>
      </div>
    </dialog>
  );
}
