"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Des chapitres qui défilent à côté d'une image fixe. L'image change avec le chapitre lu.
 * Sur téléphone, chaque chapitre garde son image au-dessus de lui.
 */
export default function Chapitres({ chapitres }: { chapitres: { id: string; image: ReactNode; texte: ReactNode }[] }) {
  const liste = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(0);
  useEffect(() => {
    const vue = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActif(Number((e.target as HTMLElement).dataset.rang))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    liste.current?.querySelectorAll("article").forEach((a) => vue.observe(a));
    return () => vue.disconnect();
  }, []);
  return (
    <div className="chapitres">
      <div className="chapitres-image" aria-hidden="true">
        <div>{chapitres.map((c, i) => <div key={c.id} data-actif={i === actif || undefined}>{c.image}</div>)}</div>
      </div>
      <div className="chapitres-texte" ref={liste}>
        {chapitres.map((c, i) => (
          <article key={c.id} id={c.id} data-rang={i}>
            <div className="chapitre-image">{c.image}</div>
            {c.texte}
          </article>
        ))}
      </div>
    </div>
  );
}
