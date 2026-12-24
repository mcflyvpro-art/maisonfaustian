"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** En-tête symétrique. Sa couleur suit la section qui passe dessous, il s'efface quand on descend. */
export default function EnTete() {
  const chemin = usePathname();
  const [sombre, setSombre] = useState(false);
  const [cache, setCache] = useState(false);
  const [fond, setFond] = useState(false);
  const [nom, setNom] = useState(chemin !== "/");

  useEffect(() => {
    let avant = window.scrollY;
    let demande = 0;
    const lire = () => {
      demande = 0;
      const y = window.scrollY;
      const zones = document.querySelectorAll<HTMLElement>("[data-ton]");
      let ton = "clair";
      zones.forEach((z) => {
        const r = z.getBoundingClientRect();
        if (r.top <= 36 && r.bottom > 36) ton = z.dataset.ton ?? "clair";
      });
      setSombre(ton === "sombre");
      if (Math.abs(y - avant) > 6) {
        setCache(y > avant && y > 60);
        avant = y;
      }
      setFond(y > 60);
      // sur l'accueil, le nom est d'abord porté par le cadran
      setNom(chemin !== "/" || y > 60);
    };
    const planifier = () => {
      if (!demande) demande = requestAnimationFrame(lire);
    };
    lire();
    window.addEventListener("scroll", planifier, { passive: true });
    return () => {
      cancelAnimationFrame(demande);
      window.removeEventListener("scroll", planifier);
    };
  }, [chemin]);

  return (
    <header className="entete" data-sombre={sombre || undefined} data-cache={cache || undefined} data-fond={fond || undefined}>
      <nav aria-label="Navigation principale">
        <Link href="/montres" aria-current={chemin.startsWith("/montres") ? "page" : undefined}>Montres</Link>
        <Link href="/" className="entete-nom" data-visible={nom || undefined}>Maison Faustian</Link>
        <Link href="/maison" aria-current={chemin === "/maison" ? "page" : undefined}>La maison</Link>
      </nav>
    </header>
  );
}
