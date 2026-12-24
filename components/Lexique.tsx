"use client";

import { useMemo, useState } from "react";
import { lexique } from "@/lib/lexique";

const nu = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Les mots, par lettre, avec une recherche qui ignore les accents. */
export default function Lexique() {
  const [cherche, setCherche] = useState("");
  const lettres = useMemo(() => {
    const q = nu(cherche.trim());
    const m = new Map<string, [string, string][]>();
    for (const mot of [...lexique].sort((a, b) => a[0].localeCompare(b[0], "fr"))) {
      if (q && !nu(mot[0]).includes(q) && !nu(mot[1]).includes(q)) continue;
      const l = nu(mot[0])[0].toUpperCase();
      m.set(l, [...(m.get(l) ?? []), mot]);
    }
    return [...m];
  }, [cherche]);
  return (
    <div className="lexique">
      <label className="invisible" htmlFor="chercher">Chercher un mot</label>
      <input id="chercher" className="champ" type="search" placeholder="Chercher un mot" autoComplete="off" value={cherche} onChange={(e) => setCherche(e.target.value)} />
      {lettres.map(([l, mots]) => (
        <section key={l}>
          <h2 aria-hidden="true">{l}</h2>
          <dl>{mots.map(([mot, sens]) => <div key={mot}><dt>{mot}</dt><dd>{sens}</dd></div>)}</dl>
        </section>
      ))}
      <p className="suite" aria-live="polite">{lettres.length === 0 && "Aucun mot ne correspond. Essayez « ressort » ou « lumière »."}</p>
    </div>
  );
}
