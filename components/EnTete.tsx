"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { fermerDialogue } from "@/lib/dialogue";
import { usePanier } from "@/lib/panier";
import Signe from "./Signe";

const GAUCHE = [
  ["/montres", "Montres"],
  ["/composer", "Composer"],
  ["/savoir-faire", "Savoir-faire"],
];
const DROITE = [
  ["/maison", "La maison"],
  ["/inspirations", "Inspirations"],
  ["/journal", "Journal"],
];
const SERVICE = [
  ["/bracelets", "Bracelets"],
  ["/guide-des-tailles", "Trouver sa taille"],
  ["/ateliers", "Les ateliers"],
  ["/lexique", "Le lexique"],
  ["/services", "Entretien et garantie"],
  ["/livraison", "Livraison et retours"],
  ["/questions", "Questions fréquentes"],
  ["/contact", "Contact"],
];

/** En-tête symétrique. Sa couleur suit le pan qui passe dessous, il s'efface quand on descend (voir Defilement). */
export default function EnTete() {
  const chemin = usePathname();
  const { nombre } = usePanier();
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => fermerDialogue(menu.current), [chemin]);

  const lien = ([href, nom]: string[]) => (
    <Link key={href} href={href} aria-current={chemin.startsWith(href) ? "page" : undefined}>{nom}</Link>
  );
  const panier = (
    <Link href="/panier" className="entete-panier" aria-label={`Panier, ${nombre} article${nombre > 1 ? "s" : ""}`}>
      Panier{nombre > 0 && <span>{nombre}</span>}
    </Link>
  );

  return (
    <header className="entete" data-accueil={chemin === "/" || undefined}>
      <nav aria-label="Navigation principale">
        <div className="entete-gauche">
          <button type="button" className="entete-menu" onClick={() => menu.current?.showModal()} aria-haspopup="dialog">Menu</button>
          {GAUCHE.map(lien)}
        </div>
        <Link href="/" className="entete-nom"><Signe fort />Maison Faustian</Link>
        <div className="entete-droite">
          {DROITE.map(lien)}
          {panier}
        </div>
      </nav>
      <dialog className="menu" onCancel={(e) => { e.preventDefault(); fermerDialogue(menu.current); }} ref={menu} aria-label="Menu" onClick={(e) => (e.target === e.currentTarget || (e.target as Element).closest("a")) && fermerDialogue(menu.current)}>
        <div className="menu-corps">
          <button type="button" className="menu-fermer" onClick={() => fermerDialogue(menu.current)}>Fermer</button>
          <nav aria-label="Menu">
            <ul className="menu-grand">
              {[...GAUCHE, ...DROITE].map((l) => <li key={l[0]}>{lien(l)}</li>)}
            </ul>
            <ul className="menu-petit">
              {SERVICE.map((l) => <li key={l[0]}>{lien(l)}</li>)}
            </ul>
            <Signe />
          </nav>
        </div>
      </dialog>
    </header>
  );
}
