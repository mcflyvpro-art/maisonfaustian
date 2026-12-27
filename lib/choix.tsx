"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Choix } from "./catalogue";

type Etat = [Choix, (n: Partial<Choix>) => void];
const Contexte = createContext<Etat | null>(null);

function useEtat(depart: Choix): Etat {
  const [c, setC] = useState(depart);
  return [c, useCallback((n: Partial<Choix>) => setC((x) => ({ ...x, ...n })), [])];
}

/** Les choix de la montre, partagés par toute la page : la 3D, la photo au poignet et les cotes changent ensemble. */
export function ChoixPartage({ depart, children }: { depart: Choix; children: ReactNode }) {
  return <Contexte.Provider value={useEtat(depart)}>{children}</Contexte.Provider>;
}

/** Les choix de la page, ou ceux du composant quand il est seul. */
export function useChoix(depart: Choix): Etat {
  const seul = useEtat(depart);
  return useContext(Contexte) ?? seul;
}
