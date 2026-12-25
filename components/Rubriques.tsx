"use client";

import { useState } from "react";
import Vignette, { type Apercu } from "./Vignette";
import { RUBRIQUES, type Rubrique } from "@/lib/rubriques";

/** Les articles du journal, tous ou par rubrique. Le plus récent est en grand. */
export default function Rubriques({ articles }: { articles: Apercu[] }) {
  const [choix, setChoix] = useState<Rubrique | null>(null);
  const [un, ...autres] = articles.filter((a) => !choix || a.rubrique === choix);
  return (
    <>
      <div className="rubriques" role="group" aria-label="Rubriques">
        {[null, ...RUBRIQUES.filter((r) => articles.some((a) => a.rubrique === r))].map((r) => (
          <button key={r ?? "tout"} type="button" aria-pressed={choix === r} onClick={() => setChoix(r)}>{r ?? "Tout"}</button>
        ))}
      </div>
      <div className="journal-liste">
        <Vignette key={un.slug} a={un} forme="une" preload={!choix} />
        {autres.map((a) => <Vignette key={a.slug} a={a} forme="carte" />)}
      </div>
    </>
  );
}
