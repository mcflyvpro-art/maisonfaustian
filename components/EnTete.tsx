"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePanier } from "@/lib/panier";

const GAUCHE = [
  ["/montres", "Montres"],
  ["/bracelets", "Bracelets"],
  ["/composer", "Composer"],
];
const DROITE = [
  ["/savoir-faire", "Savoir-faire"],
  ["/maison", "La maison"],
];
const SERVICE = [
  ["/guide-des-tailles", "Trouver sa taille"],
  ["/ateliers", "Les ateliers"],
  ["/services", "Entretien et garantie"],
  ["/livraison", "Livraison et retours"],
  ["/questions", "Questions fréquentes"],
  ["/contact", "Contact"],
];

/** En-tête symétrique. Sa couleur suit le pan qui passe dessous, il s'efface quand on descend. */
export default function EnTete() {
  const chemin = usePathname();
  const { nombre } = usePanier();
  const [etat, setEtat] = useState({ sombre: false, cache: false, pose: false });
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    menu.current?.close();
    let avant = scrollY;
    let demande = 0;
    let cache = false;
    const lire = () => {
      demande = 0;
      const y = scrollY;
      let ton = "clair";
      document.querySelectorAll<HTMLElement>(".pan").forEach((z) => {
        const r = z.getBoundingClientRect();
        if (r.top <= 38 && r.bottom > 38) ton = z.dataset.ton ?? "clair";
      });
      if (Math.abs(y - avant) > 6) {
        cache = y > avant && y > 60;
        avant = y;
      }
      setEtat((e) => {
        const n = { sombre: ton === "sombre", cache, pose: y > 10 };
        return e.sombre === n.sombre && e.cache === n.cache && e.pose === n.pose ? e : n;
      });
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(lire);
    };
    lire();
    addEventListener("scroll", planifier, { passive: true });
    return () => {
      cancelAnimationFrame(demande);
      removeEventListener("scroll", planifier);
    };
  }, [chemin]);

  const lien = ([href, nom]: string[]) => (
    <Link key={href} href={href} aria-current={chemin.startsWith(href) ? "page" : undefined}>{nom}</Link>
  );
  const panier = (
    <Link href="/panier" className="entete-panier" aria-label={`Panier, ${nombre} article${nombre > 1 ? "s" : ""}`}>
      Panier{nombre > 0 && <span>{nombre}</span>}
    </Link>
  );

  return (
    <header className="entete" data-sombre={etat.sombre || undefined} data-cache={etat.cache || undefined} data-pose={etat.pose || undefined} data-brume={(chemin === "/" && !etat.pose) || undefined}>
      <nav aria-label="Navigation principale">
        <div className="entete-gauche">
          <button type="button" className="entete-menu" onClick={() => menu.current?.showModal()} aria-haspopup="dialog">Menu</button>
          {GAUCHE.map(lien)}
        </div>
        <Link href="/" className="entete-nom" data-visible={chemin !== "/" || etat.pose || undefined}>Maison Faustian</Link>
        <div className="entete-droite">
          {DROITE.map(lien)}
          {panier}
        </div>
      </nav>
      <dialog className="menu" ref={menu} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && menu.current?.close()}>
        <div className="menu-corps">
          <button type="button" className="menu-fermer" onClick={() => menu.current?.close()}>Fermer</button>
          <nav aria-label="Menu">
            <ul className="menu-grand">
              {[...GAUCHE, ...DROITE].map((l) => <li key={l[0]}>{lien(l)}</li>)}
            </ul>
            <ul className="menu-petit">
              {SERVICE.map((l) => <li key={l[0]}>{lien(l)}</li>)}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
